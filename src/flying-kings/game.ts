import { Bitboard } from '../bitwise/types';
import { createBoardFactory } from '../core/board';
import { DraughtsEngineMove, DraughtsEngineMoveInput } from '../core/engine';
import {
  DraughtsAdapter1D,
  DraughtsMove1D,
  DraughtsMoveInput1D,
} from '../core/game';
import {
  FlyingKingsBoard,
  fromSquares,
  getHigh,
  getLow,
  getLowestBit,
  hasSquare,
  toSquares,
} from './board';

import { countPieces } from './engine';

export function createFlyingKingsAdapter1D<TBitboard extends Bitboard>(
  layout: FlyingKingsBoard<TBitboard>
): DraughtsAdapter1D<TBitboard> {
  const { size, squares } = layout;
  const createBoard = createBoardFactory(size, false);

  const toBitSquare = (position: number, name: string): TBitboard => {
    const square = squares[position];
    if (square === undefined)
      throw new Error(`invalid move ${name}: ${position}`);
    return square;
  };

  const toPosition = (bitboard: TBitboard, name: string): number => {
    const low = getLow(bitboard);
    const high = getHigh(bitboard);
    const position = low !== 0 ? getLowestBit(low) : 32 + getLowestBit(high);
    // The lookup fails for squares that are not on the board
    if (countPieces(bitboard) !== 1 || squares[position] === undefined)
      throw new Error(`invalid move ${name}: ${JSON.stringify(bitboard)}`);
    return position;
  };

  const toBitboard = (positions: readonly number[]): TBitboard => {
    positions.forEach((position) => toBitSquare(position, 'position'));
    return fromSquares(layout, positions);
  };

  return {
    toBitboard,

    toMove1D(engineMove: DraughtsEngineMove<TBitboard>): DraughtsMove1D {
      return {
        origin: toPosition(engineMove.origin, 'origin'),
        destination: toPosition(engineMove.destination, 'destination'),
        captures: toSquares(engineMove.captures),
        intermediates: engineMove.intermediates.map((square) =>
          toPosition(square, 'intermediate')
        ),
      };
    },

    toEngineMove(
      move: DraughtsMoveInput1D
    ): DraughtsEngineMoveInput<TBitboard> {
      return {
        origin: toBitSquare(move.origin, 'origin'),
        destination: toBitSquare(move.destination, 'destination'),
        captures: toBitboard(move.captures),
        intermediates: move.intermediates?.map((position) =>
          toBitSquare(position, 'intermediate')
        ),
      };
    },

    toBoard1D: ({ light, dark, king }) =>
      createBoard(toSquares(light), toSquares(dark), (position) =>
        hasSquare(king, position)
      ),
  };
}
