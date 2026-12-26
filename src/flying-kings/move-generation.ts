import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsPlayer,
  NO_INTERMEDIATES,
} from '../core/engine';
import {
  FlyingKingsBoard,
  getHigh,
  getLow,
  Ray,
  toAdvance,
  toSquares,
} from './board';

export type FlyingKingsCaptureRules = {
  /** Whether only the captures that take the most pieces are legal */
  readonly isMaximumMandatory: boolean;
  /** Whether a man that reaches the far rank captures on as a king */
  readonly crownsDuringCapture: boolean;
};

/**
 * Generates moves for variants where kings fly and men capture backwards.
 * Captures are mandatory, and can't stop while there is more to take.
 *
 * Bitboards are handled as pairs of 32 bit integers, as they are updated at
 * every step of a capture and allocating them is slow.
 */
export class FlyingKingsMoveGenerator<TBitboard extends Bitboard> {
  private readonly board: FlyingKingsBoard<TBitboard>;
  private readonly rules: FlyingKingsCaptureRules;
  private readonly player: DraughtsPlayer;
  private readonly own: TBitboard;
  private readonly kingLow: number;
  private readonly kingHigh: number;
  private readonly opponentLow: number;
  private readonly opponentHigh: number;
  private emptyLow: number;
  private emptyHigh: number;

  /** The captures found so far */
  private captures: DraughtsEngineMove<TBitboard>[] = [];
  /** Whether the piece ends each capture as a king */
  private capturesEndAsKing: boolean[] = [];
  private mostCaptures = 0;

  /** The capture being searched */
  private origin = 0;
  private readonly route: TBitboard[] = [];

  constructor(
    board: FlyingKingsBoard<TBitboard>,
    rules: FlyingKingsCaptureRules,
    { player, board: { light, dark, king } }: DraughtsEngineData<TBitboard>
  ) {
    this.board = board;
    this.rules = rules;
    this.player = player;
    const isLight = player === DraughtsPlayer.LIGHT;
    this.own = isLight ? light : dark;
    const opponent = isLight ? dark : light;
    this.kingLow = getLow(king);
    this.kingHigh = getHigh(king);
    this.opponentLow = getLow(opponent);
    this.opponentHigh = getHigh(opponent);
    this.emptyLow = ~(getLow(light) | getLow(dark));
    this.emptyHigh = ~(getHigh(light) | getHigh(dark));
  }

  /** Generates the legal moves. Captures are mandatory. */
  *generate(): Generator<DraughtsEngineMove<TBitboard>> {
    const origins = toSquares(this.own);

    for (const origin of origins) this.findCaptures(origin);
    if (this.captures.length > 0) {
      yield* this.captures;
      return;
    }

    for (const origin of origins) yield* this.getSteps(origin);
  }

  /** Returns the non-capturing moves from a square */
  private getSteps(origin: number): DraughtsEngineMove<TBitboard>[] {
    const { squares, rays, empty } = this.board;
    const moves: DraughtsEngineMove<TBitboard>[] = [];
    const isKing = isSet(this.kingLow, this.kingHigh, origin);
    const isLight = this.player === DraughtsPlayer.LIGHT;
    const first = isKing || isLight ? 0 : 2;
    const last = isKing || !isLight ? 4 : 2;

    for (let direction = first; direction < last; direction++) {
      for (const destination of rays[origin][direction]) {
        if (!isSet(this.emptyLow, this.emptyHigh, destination)) break;
        moves.push({
          origin: squares[origin],
          destination: squares[destination],
          captures: empty,
          intermediates: NO_INTERMEDIATES,
        });
        if (!isKing) break;
      }
    }

    return moves;
  }

  private findCaptures(origin: number) {
    this.origin = origin;
    const isKing = isSet(this.kingLow, this.kingHigh, origin);

    // The capturing piece can pass over, or land on, the square it came from
    const { emptyLow, emptyHigh } = this;
    if (origin < 32) this.emptyLow |= 1 << origin;
    else this.emptyHigh |= 1 << (origin - 32);
    this.search(origin, isKing, 0, 0);
    this.emptyLow = emptyLow;
    this.emptyHigh = emptyHigh;
  }

  /**
   * Finds the ways to continue a capture from a square
   * @param takenLow The pieces taken so far. They leave the board after the
   * move ends. Until then they block the way and can't be jumped again.
   * @returns Whether the capture can continue
   */
  private search(
    square: number,
    isKing: boolean,
    takenLow: number,
    takenHigh: number
  ): boolean {
    const { squares, rays } = this.board;
    let canContinue = false;

    for (const ray of rays[square]) {
      const overIndex = this.findJump(ray, isKing, takenLow, takenHigh);
      if (overIndex === -1) continue;
      canContinue = true;

      const over = ray[overIndex];
      const nextLow = over < 32 ? takenLow | (1 << over) : takenLow;
      const nextHigh = over < 32 ? takenHigh : takenHigh | (1 << (over - 32));

      // A king must land where it can continue, if there is such a square
      const finalLandings: number[] = [];
      let mustContinue = false;
      let landsAsKing = isKing;
      for (let index = overIndex + 1; index < ray.length; index++) {
        const landing = ray[index];
        if (!isSet(this.emptyLow, this.emptyHigh, landing)) break;

        landsAsKing ||= this.isCrowned(landing);
        this.route.push(squares[landing]);
        if (this.search(landing, landsAsKing, nextLow, nextHigh)) {
          mustContinue = true;
        } else {
          finalLandings.push(landing);
        }
        this.route.pop();
        if (!isKing) break;
      }

      if (mustContinue) continue;
      for (const landing of finalLandings) {
        this.addCapture(landing, landsAsKing, nextLow, nextHigh);
      }
    }

    return canContinue;
  }

  /** Whether a man becomes a king by landing on a square during a capture */
  private isCrowned(square: number): boolean {
    const { size } = this.board;
    return (
      this.rules.crownsDuringCapture &&
      toAdvance(size, square, this.player) === size - 1
    );
  }

  /** Returns the index in a ray of the piece that can be jumped, or -1 */
  private findJump(
    ray: Ray,
    isKing: boolean,
    takenLow: number,
    takenHigh: number
  ): number {
    let index = 0;
    if (isKing) {
      while (
        index < ray.length &&
        isSet(this.emptyLow, this.emptyHigh, ray[index])
      ) {
        index++;
      }
    }

    // The last square of a ray has no square behind it to land on
    return index < ray.length - 1 &&
      isSet(
        this.opponentLow & ~takenLow,
        this.opponentHigh & ~takenHigh,
        ray[index]
      ) &&
      isSet(this.emptyLow, this.emptyHigh, ray[index + 1])
      ? index
      : -1;
  }

  /** Adds the current route, ending on a square, unless a better one is known */
  private addCapture(
    landing: number,
    isKing: boolean,
    takenLow: number,
    takenHigh: number
  ) {
    const { squares, create } = this.board;
    const count = this.route.length + 1;
    if (this.rules.isMaximumMandatory) {
      if (count < this.mostCaptures) return;
      if (count > this.mostCaptures) {
        this.mostCaptures = count;
        this.captures = [];
        this.capturesEndAsKing = [];
      }
    }

    const origin = squares[this.origin];
    const destination = squares[landing];
    // Different routes can take the same pieces to the same square. They are the
    // same move, unless the piece is only crowned on one of them.
    for (const [index, move] of this.captures.entries()) {
      if (
        this.capturesEndAsKing[index] === isKing &&
        move.origin === origin &&
        move.destination === destination &&
        getLow(move.captures) === takenLow &&
        getHigh(move.captures) === takenHigh
      ) {
        return;
      }
    }

    this.capturesEndAsKing.push(isKing);
    this.captures.push({
      origin,
      destination,
      captures: create(takenLow, takenHigh),
      intermediates: count > 1 ? this.route.slice() : NO_INTERMEDIATES,
    });
  }
}

/** Whether a square is set in a bitboard, given as its low and high bits */
function isSet(low: number, high: number, square: number): boolean {
  // Shifts only use the lowest five bits of the distance
  return (((square < 32 ? low : high) >>> square) & 1) === 1;
}
