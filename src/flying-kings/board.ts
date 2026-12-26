import { Bitboard } from '../bitwise/types';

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
