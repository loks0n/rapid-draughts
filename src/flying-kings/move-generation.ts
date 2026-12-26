import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsPlayer,
  NO_INTERMEDIATES,
} from '../core/engine';
import { FlyingKingsBoard, Ray } from './board';

/**
 * Generates moves for variants where kings fly and men capture backwards. Only
 * the captures that take the most pieces are legal.
 *
 * Bitboards are handled as pairs of 32 bit integers, as they are updated at
 * every step of a capture and allocating them is slow.
 */
export class FlyingKingsMoveGenerator<TBitboard extends Bitboard> {
  private readonly board: FlyingKingsBoard<TBitboard>;
  private readonly isLight: boolean;
  private readonly ownLow: number;
  private readonly ownHigh: number;
  private readonly kingLow: number;
  private readonly kingHigh: number;
  private readonly opponentLow: number;
  private readonly opponentHigh: number;
  private emptyLow: number;
  private emptyHigh: number;

  /** The captures found so far */
  private captures: DraughtsEngineMove<TBitboard>[] = [];
  private mostCaptures = 0;

  /** The capture being searched */
  private origin = 0;
  private originIsKing = false;
  private readonly route: TBitboard[] = [];

  constructor(
    board: FlyingKingsBoard<TBitboard>,
    { player, board: { light, dark, king } }: DraughtsEngineData<TBitboard>
  ) {
    this.board = board;
    this.isLight = player === DraughtsPlayer.LIGHT;
    const own = this.isLight ? light : dark;
    const opponent = this.isLight ? dark : light;
    this.ownLow = getLow(own);
    this.ownHigh = getHigh(own);
    this.kingLow = getLow(king);
    this.kingHigh = getHigh(king);
    this.opponentLow = getLow(opponent);
    this.opponentHigh = getHigh(opponent);
    this.emptyLow = ~(this.ownLow | this.opponentLow);
    this.emptyHigh = ~(this.ownHigh | this.opponentHigh);
  }

  /** Generates the legal moves. Captures are mandatory. */
  *generate(): Generator<DraughtsEngineMove<TBitboard>> {
    const origins = [
      ...toSquares(this.ownLow, 0),
      ...toSquares(this.ownHigh, 32),
    ];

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
    const isKing = hasSquare(this.kingLow, this.kingHigh, origin);
    const first = isKing || this.isLight ? 0 : 2;
    const last = isKing || !this.isLight ? 4 : 2;

    for (let direction = first; direction < last; direction++) {
      for (const destination of rays[origin][direction]) {
        if (!hasSquare(this.emptyLow, this.emptyHigh, destination)) break;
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
    this.originIsKing = hasSquare(this.kingLow, this.kingHigh, origin);

    // The capturing piece can pass over, or land on, the square it came from
    const { emptyLow, emptyHigh } = this;
    if (origin < 32) this.emptyLow |= 1 << origin;
    else this.emptyHigh |= 1 << (origin - 32);
    this.search(origin, 0, 0);
    this.emptyLow = emptyLow;
    this.emptyHigh = emptyHigh;
  }

  /**
   * Finds the ways to continue a capture from a square
   * @param takenLow The pieces taken so far. They leave the board after the
   * move ends. Until then they block the way and can't be jumped again.
   * @returns Whether the capture can continue
   */
  private search(square: number, takenLow: number, takenHigh: number): boolean {
    const { squares, rays } = this.board;
    let canContinue = false;

    for (const ray of rays[square]) {
      const overIndex = this.findJump(ray, takenLow, takenHigh);
      if (overIndex === -1) continue;
      canContinue = true;

      const over = ray[overIndex];
      const nextLow = over < 32 ? takenLow | (1 << over) : takenLow;
      const nextHigh = over < 32 ? takenHigh : takenHigh | (1 << (over - 32));

      for (let index = overIndex + 1; index < ray.length; index++) {
        const landing = ray[index];
        if (!hasSquare(this.emptyLow, this.emptyHigh, landing)) break;

        this.route.push(squares[landing]);
        if (!this.search(landing, nextLow, nextHigh)) {
          this.addCapture(nextLow, nextHigh);
        }
        this.route.pop();
        if (!this.originIsKing) break;
      }
    }

    return canContinue;
  }

  /** Returns the index in a ray of the piece that can be jumped, or -1 */
  private findJump(ray: Ray, takenLow: number, takenHigh: number): number {
    let index = 0;
    if (this.originIsKing) {
      while (
        index < ray.length &&
        hasSquare(this.emptyLow, this.emptyHigh, ray[index])
      ) {
        index++;
      }
    }

    // The last square of a ray has no square behind it to land on
    return index < ray.length - 1 &&
      hasSquare(
        this.opponentLow & ~takenLow,
        this.opponentHigh & ~takenHigh,
        ray[index]
      ) &&
      hasSquare(this.emptyLow, this.emptyHigh, ray[index + 1])
      ? index
      : -1;
  }

  /** Adds the current route, if it takes as many pieces as any other */
  private addCapture(takenLow: number, takenHigh: number) {
    const { route } = this;
    if (route.length < this.mostCaptures) return;
    if (route.length > this.mostCaptures) {
      this.mostCaptures = route.length;
      this.captures = [];
    }

    const origin = this.board.squares[this.origin];
    const destination = route[route.length - 1];
    // Different routes can take the same pieces to the same square
    for (const move of this.captures) {
      if (
        move.origin === origin &&
        move.destination === destination &&
        getLow(move.captures) === takenLow &&
        getHigh(move.captures) === takenHigh
      ) {
        return;
      }
    }

    this.captures.push({
      origin,
      destination,
      captures: this.board.create(takenLow, takenHigh),
      intermediates: route.length > 1 ? route.slice(0, -1) : NO_INTERMEDIATES,
    });
  }
}

function getLow(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? bitboard | 0 : bitboard[0] | 0;
}

function getHigh(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? 0 : bitboard[1] | 0;
}

function hasSquare(low: number, high: number, square: number): boolean {
  // Shifts only use the lowest five bits of the distance
  return (((square < 32 ? low : high) >>> square) & 1) === 1;
}

function toSquares(word: number, offset: number): number[] {
  const squares: number[] = [];
  for (let remaining = word; remaining !== 0; remaining &= remaining - 1) {
    squares.push(offset + 31 - Math.clz32(remaining & -remaining));
  }
  return squares;
}
