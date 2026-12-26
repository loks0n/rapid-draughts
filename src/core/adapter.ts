import {
  equalBitboards,
  getHigh,
  getLow,
  getLowestBit,
  isBitSet,
  mapBits,
} from '../bitwise/bitboard';
import { Bitboard } from '../bitwise/types';
import { createBoardFactory } from './board';
import type { DraughtsAdapter1D } from './game';

export type DraughtsLayout<TBitboard extends Bitboard> = {
  /** The number of ranks, and of files */
  readonly size: number;
  /** The bitboard of each position */
  readonly squares: readonly TBitboard[];
  /** Makes a bitboard from its low and high 32 bits */
  readonly create: (low: number, high: number) => TBitboard;
  /** Whether the top left square is dark. It is light by default. */
  readonly startsDark?: boolean;
};

/** Creates the translation between the engine and the 1D representation */
export function createAdapter1D<TBitboard extends Bitboard>({
  size,
  squares,
  create,
  startsDark = false,
}: DraughtsLayout<TBitboard>): DraughtsAdapter1D<TBitboard> {
  const createBoard = createBoardFactory(size, startsDark);

  const getBit = (square: TBitboard): number => {
    const low = getLow(square);
    return low !== 0 ? getLowestBit(low) : 32 + getLowestBit(getHigh(square));
  };

  // The bit of each position, and the position of each bit
  const bits = squares.map(getBit);
  const positions: number[] = [];
  bits.forEach((bit, position) => {
    positions[bit] = position;
  });

  const toPosition = (square: TBitboard, name: string): number => {
    const position = positions[getBit(square)];
    // Fails if there are other bits, or none
    if (position === undefined || !equalBitboards(squares[position], square))
      throw new Error(`invalid move ${name}: ${JSON.stringify(square)}`);
    return position;
  };

  const toSquare = (position: number, name: string): TBitboard => {
    const square = squares[position];
    if (square === undefined)
      throw new Error(`invalid move ${name}: ${position}`);
    return square;
  };

  const toBitboard = (positions: readonly number[], name = 'position') => {
    let low = 0;
    let high = 0;
    for (const position of positions) {
      const square = toSquare(position, name);
      low |= getLow(square);
      high |= getHigh(square);
    }
    return create(low, high);
  };

  return {
    toBitboard: (positions) => toBitboard(positions),

    toMove1D: ({ origin, destination, captures, intermediates }) => ({
      origin: toPosition(origin, 'origin'),
      destination: toPosition(destination, 'destination'),
      captures: mapBits(captures, positions),
      intermediates: intermediates.map((square) =>
        toPosition(square, 'intermediate')
      ),
    }),

    toEngineMove: ({ origin, destination, captures, intermediates }) => ({
      origin: toSquare(origin, 'origin'),
      destination: toSquare(destination, 'destination'),
      captures: toBitboard(captures, 'capture'),
      intermediates: intermediates?.map((position) =>
        toSquare(position, 'intermediate')
      ),
    }),

    toBoard1D: ({ light, dark, king }) => {
      const kingLow = getLow(king);
      const kingHigh = getHigh(king);
      return createBoard(
        mapBits(light, positions),
        mapBits(dark, positions),
        (position) => isBitSet(kingLow, kingHigh, bits[position])
      );
    },
  };
}
