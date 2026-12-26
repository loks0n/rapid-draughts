import { BitwiseLongAlloc as Bitwise } from '../bitwise/long';
import { Long } from '../bitwise/types';
import {
  DraughtsEngineBoard,
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsPlayer,
} from '../core/engine';
import {
  DraughtsAdapter1D,
  DraughtsBoard1D,
  DraughtsGame1D,
  DraughtsGameHistory1D,
  DraughtsMove1D,
} from '../core/game';
import { InternationalDraughtsEngineFactory } from './engine';
import Mask, { toRank } from './mask';
import {
  hasSquare,
  InternationalDraughtsBitSquare as S,
  SQUARES,
  toSquares,
} from './utils';

function toBitSquare(position: number, name: string): Long {
  const square = S[position];
  if (square === undefined)
    throw new Error(`invalid move ${name}: ${position}`);
  return square;
}

function toPosition(bitboard: Long, name: string): number {
  const squares = toSquares(bitboard);
  if (squares.length !== 1 || squares[0] >= SQUARES)
    throw new Error(`invalid move ${name}: ${bitboard}`);
  return squares[0];
}

export const InternationalDraughtsAdapter1D: DraughtsAdapter1D<Long> = {
  toMove1D(engineMove: DraughtsEngineMove<Long>): DraughtsMove1D {
    return {
      origin: toPosition(engineMove.origin, 'origin'),
      destination: toPosition(engineMove.destination, 'destination'),
      captures: toSquares(engineMove.captures),
    };
  },

  toEngineMove(move: DraughtsMove1D): DraughtsEngineMove<Long> {
    return {
      origin: toBitSquare(move.origin, 'origin'),
      destination: toBitSquare(move.destination, 'destination'),
      captures: move.captures
        .map((capture) => toBitSquare(capture, 'capture'))
        .reduce((a, b) => Bitwise.or(a, b), Mask.EMPTY),
    };
  },

  toBoard1D(engineBoard: DraughtsEngineBoard<Long>): DraughtsBoard1D {
    const board: DraughtsBoard1D = [];

    for (let position = 0; position < SQUARES; position++) {
      const isLightFirst = toRank(position) % 2 === 0;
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

export type InternationalDraughtsGame = DraughtsGame1D<Long>;

export const InternationalDraughts = {
  /**
   * Sets up a new International Draughts game
   * @param data Optional data to initialize the game engine
   * @param history Optional history to initialize the game
   * @returns The new International Draughts game
   */
  setup(
    data?: Partial<DraughtsEngineData<Long>>,
    history?: Partial<DraughtsGameHistory1D>
  ): InternationalDraughtsGame {
    const engine = InternationalDraughtsEngineFactory.setup(data);
    return new DraughtsGame1D(
      engine,
      { moves: [], boards: [], ...history },
      InternationalDraughtsAdapter1D
    );
  },
};
