import { Bitboard } from '../bitwise/types';
import { DraughtsPlayer } from '../core/engine';

/** The squares passed when travelling from a square to the edge of the board */
export type Ray = readonly number[];

/**
 * A board whose squares are numbered along each rank from the top, with square
 * n on bit n of the bitboard. Dark starts at the top, light at the bottom.
 */
export type FlyingKingsBoard<TBitboard extends Bitboard> = {
  /** The number of ranks, and of files */
  readonly size: number;
  /** The bitboard without any squares */
  readonly empty: TBitboard;
  /** The bitboard of each square */
  readonly squares: readonly TBitboard[];
  /** The rays from each square: two towards the top, then two to the bottom */
  readonly rays: readonly (readonly Ray[])[];
  /** Makes a bitboard from its low and high 32 bits */
  readonly create: (low: number, high: number) => TBitboard;
};

export function createFlyingKingsBoard<TBitboard extends Bitboard>(
  size: number,
  create: (low: number, high: number) => TBitboard
): FlyingKingsBoard<TBitboard> {
  const indexes = Array.from(
    { length: (size * size) / 2 },
    (_, index) => index
  );
  return {
    size,
    create,
    empty: create(0, 0),
    squares: indexes.map((square) =>
      square < 32 ? create(1 << square, 0) : create(0, 1 << (square - 32))
    ),
    rays: indexes.map((square) => [
      createRay(size, square, -1, -1),
      createRay(size, square, -1, 1),
      createRay(size, square, 1, -1),
      createRay(size, square, 1, 1),
    ]),
  };
}

function createRay(
  size: number,
  square: number,
  rankStep: number,
  fileStep: number
): Ray {
  const ray: number[] = [];
  let rank = toRank(size, square) + rankStep;
  let file = toFile(size, square) + fileStep;
  while (rank >= 0 && rank < size && file >= 0 && file < size) {
    ray.push((rank * size) / 2 + Math.floor(file / 2));
    rank += rankStep;
    file += fileStep;
  }
  return ray;
}

/** The rank of a square, counted from the top */
export function toRank(size: number, square: number): number {
  return Math.floor((square * 2) / size);
}

/** The file of a square, counted from the left */
export function toFile(size: number, square: number): number {
  return ((square * 2) % size) + (toRank(size, square) % 2 === 0 ? 1 : 0);
}

/** The number of ranks a square is from its player's own side */
export function toAdvance(
  size: number,
  square: number,
  player: DraughtsPlayer
): number {
  const rank = toRank(size, square);
  return player === DraughtsPlayer.LIGHT ? size - 1 - rank : rank;
}

/** The low 32 bits of a bitboard, as a signed integer */
export function getLow(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? bitboard | 0 : bitboard[0] | 0;
}

/** The high 32 bits of a bitboard, as a signed integer */
export function getHigh(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? 0 : bitboard[1] | 0;
}

/** Whether a square is set in a bitboard */
export function hasSquare(bitboard: Bitboard, square: number): boolean {
  const word = square < 32 ? getLow(bitboard) : getHigh(bitboard);
  // Shifts only use the lowest five bits of the distance
  return ((word >>> square) & 1) === 1;
}

/** Returns the squares set in a bitboard, in ascending order */
export function toSquares(bitboard: Bitboard): number[] {
  const squares: number[] = [];
  for (let bits = getLow(bitboard); bits !== 0; bits &= bits - 1) {
    squares.push(31 - Math.clz32(bits & -bits));
  }
  for (let bits = getHigh(bitboard); bits !== 0; bits &= bits - 1) {
    squares.push(63 - Math.clz32(bits & -bits));
  }
  return squares;
}

/** Makes the bitboard with some squares set */
export function fromSquares<TBitboard extends Bitboard>(
  { create }: FlyingKingsBoard<TBitboard>,
  squares: readonly number[]
): TBitboard {
  let low = 0;
  let high = 0;
  for (const square of squares) {
    if (square < 32) low |= 1 << square;
    else high |= 1 << (square - 32);
  }
  return create(low, high);
}
