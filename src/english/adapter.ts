import { createBoardFactory } from '../core/board';
import type { DraughtsAdapter1D } from '../core/game';

const BOARD_SIZE = 8;

/**
 * Creates an adapter for an 8x8 board
 * @param layout The bitboard of each position
 * @param startsDark Whether the top left square is dark
 */
export function createAdapter1D(
  layout: readonly number[],
  startsDark: boolean
): DraughtsAdapter1D<number> {
  const createBoard = createBoardFactory(BOARD_SIZE, startsDark);

  // The position of each bit
  const positions: number[] = [];
  layout.forEach((square, position) => {
    positions[31 - Math.clz32(square)] = position;
  });

  const toPosition = (square: number, name: string): number => {
    if (square === 0 || (square & (square - 1)) !== 0)
      throw new Error(`invalid move ${name}: ${square}`);
    return positions[31 - Math.clz32(square)];
  };

  const toSquare = (position: number, name: string): number => {
    const square = layout[position];
    if (square === undefined)
      throw new Error(`invalid move ${name}: ${position}`);
    return square;
  };

  const toPositions = (bitboard: number): number[] => {
    const result: number[] = [];
    for (let bits = bitboard; bits !== 0; bits &= bits - 1) {
      result.push(positions[31 - Math.clz32(bits & -bits)]);
    }
    return result;
  };

  const toBitboard = (positions: readonly number[]): number => {
    let bitboard = 0;
    for (const position of positions) {
      bitboard |= toSquare(position, 'position');
    }
    return bitboard >>> 0;
  };

  return {
    toBitboard,

    toMove1D: ({ origin, destination, captures, intermediates }) => ({
      origin: toPosition(origin, 'origin'),
      destination: toPosition(destination, 'destination'),
      captures: toPositions(captures),
      intermediates: intermediates.map((square) =>
        toPosition(square, 'intermediate')
      ),
    }),

    toEngineMove: ({ origin, destination, captures, intermediates }) => ({
      origin: toSquare(origin, 'origin'),
      destination: toSquare(destination, 'destination'),
      captures: toBitboard(captures),
      intermediates: intermediates?.map((position) =>
        toSquare(position, 'intermediate')
      ),
    }),

    toBoard1D: ({ light, dark, king }) =>
      createBoard(
        toPositions(light),
        toPositions(dark),
        (position) => (layout[position] & king) !== 0
      ),
  };
}
