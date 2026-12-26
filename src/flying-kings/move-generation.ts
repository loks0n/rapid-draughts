import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsPlayer,
  NO_INTERMEDIATES,
} from '../core/engine';
import {
  Direction,
  FlyingKingsBoard,
  getHigh,
  getLow,
  getLowestBit,
  hasSquare,
  Ray,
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
  private readonly menLow: number;
  private readonly menHigh: number;
  private readonly kingsLow: number;
  private readonly kingsHigh: number;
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
    const own = isLight ? light : dark;
    const opponent = isLight ? dark : light;
    const kingLow = getLow(king);
    const kingHigh = getHigh(king);
    this.menLow = getLow(own) & ~kingLow;
    this.menHigh = getHigh(own) & ~kingHigh;
    this.kingsLow = getLow(own) & kingLow;
    this.kingsHigh = getHigh(own) & kingHigh;
    this.opponentLow = getLow(opponent);
    this.opponentHigh = getHigh(opponent);
    this.emptyLow = ~(getLow(own) | this.opponentLow);
    this.emptyHigh = ~(getHigh(own) | this.opponentHigh);
  }

  /** Returns the legal captures */
  getCaptures(): DraughtsEngineMove<TBitboard>[] {
    let low = 0;
    let high = 0;
    for (const direction of this.board.directions) {
      low |= this.getJumpersLow(direction);
      high |= this.getJumpersHigh(direction);
    }
    this.findCaptures(low, 0, false);
    this.findCaptures(high, 32, false);
    this.findCaptures(this.kingsLow, 0, true);
    this.findCaptures(this.kingsHigh, 32, true);
    return this.captures;
  }

  /** Returns the moves that don't capture */
  getSteps(): DraughtsEngineMove<TBitboard>[] {
    const moves: DraughtsEngineMove<TBitboard>[] = [];
    const isLight = this.player === DraughtsPlayer.LIGHT;
    for (const direction of this.board.directions) {
      if (direction.isUp !== isLight) continue;
      this.addManSteps(moves, this.getSteppersLow(direction), 0, direction);
      this.addManSteps(moves, this.getSteppersHigh(direction), 32, direction);
    }
    this.addKingSteps(moves, this.kingsLow, 0);
    this.addKingSteps(moves, this.kingsHigh, 32);
    return moves;
  }

  /** Whether there is a legal move */
  hasMoves(): boolean {
    const isLight = this.player === DraughtsPlayer.LIGHT;
    for (const direction of this.board.directions) {
      if (
        (direction.isUp === isLight &&
          (this.getSteppersLow(direction) | this.getSteppersHigh(direction)) !==
            0) ||
        (this.getJumpersLow(direction) | this.getJumpersHigh(direction)) !== 0
      ) {
        return true;
      }
    }
    if ((this.kingsLow | this.kingsHigh) === 0) return false;
    return this.getSteps().length > 0 || this.getCaptures().length > 0;
  }

  /** Returns the men on the low squares that can step in a direction */
  private getSteppersLow(direction: Direction): number {
    return this.menLow & unshiftLow(direction, this.emptyLow, this.emptyHigh);
  }

  private getSteppersHigh(direction: Direction): number {
    return this.menHigh & unshiftHigh(direction, this.emptyLow, this.emptyHigh);
  }

  /** Returns the men on the low squares that can capture in a direction */
  private getJumpersLow(direction: Direction): number {
    const { emptyLow, emptyHigh } = this;
    const low = this.opponentLow & unshiftLow(direction, emptyLow, emptyHigh);
    const high =
      this.opponentHigh & unshiftHigh(direction, emptyLow, emptyHigh);
    return this.menLow & unshiftLow(direction, low, high);
  }

  private getJumpersHigh(direction: Direction): number {
    const { emptyLow, emptyHigh } = this;
    const low = this.opponentLow & unshiftLow(direction, emptyLow, emptyHigh);
    const high =
      this.opponentHigh & unshiftHigh(direction, emptyLow, emptyHigh);
    return this.menHigh & unshiftHigh(direction, low, high);
  }

  /**
   * Adds the steps of men in a direction
   * @param men The men, as one half of a bitboard
   * @param offset The first square of that half
   */
  private addManSteps(
    moves: DraughtsEngineMove<TBitboard>[],
    men: number,
    offset: number,
    { index }: Direction
  ) {
    const { squares, rays, empty } = this.board;
    for (let bits = men; bits !== 0; bits &= bits - 1) {
      const origin = offset + getLowestBit(bits);
      moves.push({
        origin: squares[origin],
        destination: squares[rays[origin][index][0]],
        captures: empty,
        intermediates: NO_INTERMEDIATES,
      });
    }
  }

  private addKingSteps(
    moves: DraughtsEngineMove<TBitboard>[],
    kings: number,
    offset: number
  ) {
    const { squares, rays, empty } = this.board;
    for (let bits = kings; bits !== 0; bits &= bits - 1) {
      const origin = offset + getLowestBit(bits);
      for (const ray of rays[origin]) {
        for (const destination of ray) {
          if (!isSet(this.emptyLow, this.emptyHigh, destination)) break;
          moves.push({
            origin: squares[origin],
            destination: squares[destination],
            captures: empty,
            intermediates: NO_INTERMEDIATES,
          });
        }
      }
    }
  }

  private findCaptures(pieces: number, offset: number, isKing: boolean) {
    const { emptyLow, emptyHigh } = this;
    for (let bits = pieces; bits !== 0; bits &= bits - 1) {
      const origin = offset + getLowestBit(bits);
      this.origin = origin;

      // The capturing piece can pass over, or land on, the square it came from
      if (origin < 32) this.emptyLow |= 1 << origin;
      else this.emptyHigh |= 1 << (origin - 32);
      this.search(origin, isKing, 0, 0);
      this.emptyLow = emptyLow;
      this.emptyHigh = emptyHigh;
    }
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
    return (
      this.rules.crownsDuringCapture &&
      hasSquare(this.board.crowningRanks[this.player], square)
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
    for (let index = 0; index < this.captures.length; index++) {
      const move = this.captures[index];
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

/**
 * Returns the low squares whose neighbour in a direction is one of the targets.
 * Moves the targets the other way, one kind of rank at a time.
 */
function unshiftLow(
  { isUp, evenShift, oddShift, evenLow, oddLow }: Direction,
  low: number,
  high: number
): number {
  return isUp
    ? ((low << evenShift) & evenLow) | ((low << oddShift) & oddLow)
    : (((low >>> evenShift) | (high << (32 - evenShift))) & evenLow) |
        (((low >>> oddShift) | (high << (32 - oddShift))) & oddLow);
}

/** Returns the high squares whose neighbour in a direction is a target */
function unshiftHigh(
  { isUp, evenShift, oddShift, evenHigh, oddHigh }: Direction,
  low: number,
  high: number
): number {
  return isUp
    ? (((high << evenShift) | (low >>> (32 - evenShift))) & evenHigh) |
        (((high << oddShift) | (low >>> (32 - oddShift))) & oddHigh)
    : ((high >>> evenShift) & evenHigh) | ((high >>> oddShift) & oddHigh);
}
