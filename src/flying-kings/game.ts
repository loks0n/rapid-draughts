import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineBoard,
  DraughtsEngineMove,
  DraughtsEngineMoveInput,
  DraughtsPlayer,
} from '../core/engine';
import {
  DraughtsAdapter1D,
  DraughtsBoard1D,
  DraughtsMove1D,
  DraughtsMoveInput1D,
} from '../core/game';
import {
  FlyingKingsBoard,
  fromSquares,
  hasSquare,
  toRank,
  toSquares,
} from './board';

export function createFlyingKingsAdapter1D<TBitboard extends Bitboard>(
  layout: FlyingKingsBoard<TBitboard>
): DraughtsAdapter1D<TBitboard> {
  const { size, squares } = layout;

  const toBitSquare = (position: number, name: string): TBitboard => {
    const square = squares[position];
    if (square === undefined)
      throw new Error(`invalid move ${name}: ${position}`);
    return square;
  };

  const toPosition = (bitboard: TBitboard, name: string): number => {
    const positions = toSquares(bitboard);
    if (positions.length !== 1 || positions[0] >= squares.length)
      throw new Error(`invalid move ${name}: ${bitboard}`);
    return positions[0];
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

    toBoard1D(engineBoard: DraughtsEngineBoard<TBitboard>): DraughtsBoard1D {
      const board: DraughtsBoard1D = [];

      for (let position = 0; position < squares.length; position++) {
        const isLightFirst = toRank(size, position) % 2 === 0;
        const isLightPiece = hasSquare(engineBoard.light, position);
        const isDarkPiece = hasSquare(engineBoard.dark, position);

        if (isLightFirst) {
          board.push({ dark: false, piece: undefined, position: undefined });
        }

        board.push({
          dark: true,
          position,
          piece:
            isLightPiece || isDarkPiece
              ? {
                  player: isLightPiece
                    ? DraughtsPlayer.LIGHT
                    : DraughtsPlayer.DARK,
                  king: hasSquare(engineBoard.king, position),
                }
              : undefined,
        });

        if (!isLightFirst) {
          board.push({ dark: false, piece: undefined, position: undefined });
        }
      }

      return board;
    },
  };
}
