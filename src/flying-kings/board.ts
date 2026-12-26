import { Bitboard } from '../bitwise/types';
import { DraughtsPlayer } from '../core/engine';

/** The squares passed when travelling from a square to the edge of the board */
export type Ray = readonly number[];

/** One of the diagonal directions */
export type Direction = {
  /** The index of the direction in the rays of a square */
  readonly index: number;
  /** Whether it leads towards the top, where the lower squares are */
  readonly isUp: boolean;
  /**
   * How far the number of a square changes after one step. This differs between
   * ranks, as the dark squares of every second rank are shifted by half a square.
   */
  readonly evenShift: number;
  readonly oddShift: number;
  /** The squares on ranks of each kind that have a neighbour in this direction */
  readonly evenLow: number;
  readonly evenHigh: number;
  readonly oddLow: number;
  readonly oddHigh: number;
};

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
  /** The rays from each square, in the order of the directions */
  readonly rays: readonly (readonly Ray[])[];
  /** Two directions towards the top, then two towards the bottom */
  readonly directions: readonly Direction[];
  /** The ranks where the men of each player are crowned */
  readonly crowningRanks: Readonly<Record<DraughtsPlayer, TBitboard>>;
  /** Makes a bitboard from its low and high 32 bits */
  readonly create: (low: number, high: number) => TBitboard;
};

const STEPS = [
  { rankStep: -1, fileStep: -1 },
  { rankStep: -1, fileStep: 1 },
  { rankStep: 1, fileStep: -1 },
  { rankStep: 1, fileStep: 1 },
];

export function createFlyingKingsBoard<TBitboard extends Bitboard>(
  size: number,
  create: (low: number, high: number) => TBitboard
): FlyingKingsBoard<TBitboard> {
  const indexes = Array.from(
    { length: (size * size) / 2 },
    (_, index) => index
  );
  const rays = indexes.map((square) =>
    STEPS.map(({ rankStep, fileStep }) =>
      createRay(size, square, rankStep, fileStep)
    )
  );
  return {
    size,
    create,
    empty: create(0, 0),
    squares: indexes.map((square) => fromSquares({ create }, [square])),
    rays,
    directions: STEPS.map((_, index) => createDirection(size, rays, index)),
    crowningRanks: {
      [DraughtsPlayer.LIGHT]: fromSquares(
        { create },
        indexes.slice(0, size / 2)
      ),
      [DraughtsPlayer.DARK]: fromSquares({ create }, indexes.slice(-size / 2)),
    },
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

function createDirection(
  size: number,
  rays: FlyingKingsBoard<Bitboard>['rays'],
  index: number
): Direction {
  const describe = (parity: number) => {
    const squares = [...rays.keys()].filter(
      (square) =>
        toRank(size, square) % 2 === parity && rays[square][index].length > 0
    );
    const [square] = squares;
    return {
      shift: Math.abs(rays[square][index][0] - square),
      ...toWords(squares),
    };
  };
  const even = describe(0);
  const odd = describe(1);
  return {
    index,
    isUp: STEPS[index].rankStep < 0,
    evenShift: even.shift,
    oddShift: odd.shift,
    evenLow: even.low,
    evenHigh: even.high,
    oddLow: odd.low,
    oddHigh: odd.high,
  };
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
  return typeof bitboard === 'number' ? bitboard | 0 : bitboard.low;
}

/** The high 32 bits of a bitboard, as a signed integer */
export function getHigh(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? 0 : bitboard.high;
}

/** The index of the lowest bit that is set */
export function getLowestBit(bits: number): number {
  return 31 - Math.clz32(bits & -bits);
}

/** Whether a square is set in a bitboard */
export function hasSquare(bitboard: Bitboard, square: number): boolean {
  const word = square < 32 ? getLow(bitboard) : getHigh(bitboard);
  // Shifts only use the lowest five bits of the distance
  return ((word >>> square) & 1) === 1;
}

/** Whether two bitboards have a square in common */
export function overlaps(a: Bitboard, b: Bitboard): boolean {
  return ((getLow(a) & getLow(b)) | (getHigh(a) & getHigh(b))) !== 0;
}

/** Returns the squares set in a bitboard, in ascending order */
export function toSquares(bitboard: Bitboard): number[] {
  const squares: number[] = [];
  for (let bits = getLow(bitboard); bits !== 0; bits &= bits - 1) {
    squares.push(getLowestBit(bits));
  }
  for (let bits = getHigh(bitboard); bits !== 0; bits &= bits - 1) {
    squares.push(32 + getLowestBit(bits));
  }
  return squares;
}

/** Makes the bitboard with some squares set */
export function fromSquares<TBitboard extends Bitboard>(
  { create }: Pick<FlyingKingsBoard<TBitboard>, 'create'>,
  squares: readonly number[]
): TBitboard {
  const { low, high } = toWords(squares);
  return create(low, high);
}

function toWords(squares: readonly number[]): { low: number; high: number } {
  let low = 0;
  let high = 0;
  for (const square of squares) {
    if (square < 32) low |= 1 << square;
    else high |= 1 << (square - 32);
  }
  return { low, high };
}
