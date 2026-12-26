import { createDraughts } from '../core/factory';
import { BitwiseNumber } from '../bitwise/number';
import {
  DraughtsEngineBoard,
  DraughtsEngineMove,
  DraughtsEngineMoveInput,
  DraughtsPlayer,
} from '../core/engine';
import {
  DraughtsBoard1D,
  DraughtsAdapter1D,
  DraughtsMove1D,
  DraughtsMoveInput1D,
  DraughtsGame1D,
} from '../core/game';
import { EnglishDraughtsEngineFactory } from './engine';

import { EnglishDraughtsBitSquare as S } from './utils';

const ENGLISH_DRAUGHTS_LAYOUT = [
  S[11],
  S[5],
  S[31],
  S[25],
  S[10],
  S[4],
  S[30],
  S[24],
  S[3],
  S[29],
  S[23],
  S[17],
  S[2],
  S[28],
  S[22],
  S[16],
  S[27],
  S[21],
  S[15],
  S[9],
  S[26],
  S[20],
  S[14],
  S[8],
  S[19],
  S[13],
  S[7],
  S[1],
  S[18],
  S[12],
  S[6],
  S[0],
];

const SQUARE_TO_REF: Map<number | undefined, number | undefined> = new Map(
  ENGLISH_DRAUGHTS_LAYOUT.map((square, squareIndex) => [square, squareIndex])
);

function toPosition(square: number, name: string): number {
  const position = SQUARE_TO_REF.get(square);
  if (position === undefined)
    throw new Error(`invalid move ${name}: ${square}`);
  return position;
}

function toSquare(position: number, name: string): number {
  const square = ENGLISH_DRAUGHTS_LAYOUT[position];
  if (square === undefined)
    throw new Error(`invalid move ${name}: ${position}`);
  return square;
}

export const EnglishDraughtsAdapter1D: DraughtsAdapter1D<number> = {
  toMove1D(engineMove: DraughtsEngineMove<number>): DraughtsMove1D {
    return {
      origin: toPosition(engineMove.origin, 'origin'),
      destination: toPosition(engineMove.destination, 'destination'),
      captures: BitwiseNumber.decompose(engineMove.captures).map((square) =>
        toPosition(square, 'capture')
      ),
      intermediates: engineMove.intermediates.map((square) =>
        toPosition(square, 'intermediate')
      ),
    };
  },

  toEngineMove(move: DraughtsMoveInput1D): DraughtsEngineMoveInput<number> {
    return {
      origin: toSquare(move.origin, 'origin'),
      destination: toSquare(move.destination, 'destination'),
      captures: EnglishDraughtsAdapter1D.toBitboard(move.captures),
      intermediates: move.intermediates?.map((position) =>
        toSquare(position, 'intermediate')
      ),
    };
  },

  toBitboard(positions: readonly number[]): number {
    return positions.reduce(
      (bitboard, position) => (bitboard | toSquare(position, 'position')) >>> 0,
      0
    );
  },

  toBoard1D(engineBoard: DraughtsEngineBoard<number>): DraughtsBoard1D {
    const board: DraughtsBoard1D = [];

    for (const [position, bit] of ENGLISH_DRAUGHTS_LAYOUT.entries()) {
      // light squares before
      if (Math.floor(position / 4) % 2 === 0) {
        board.push({ dark: false, piece: undefined, position: undefined });
      }

      const isLightPiece = !!(bit & engineBoard.light);
      const isDarkPiece = !!(bit & engineBoard.dark);
      const isKingPiece = !!(bit & engineBoard.king);

      // populated dark square
      board.push({
        dark: true,
        position,
        piece:
          isLightPiece || isDarkPiece
            ? {
                player: isLightPiece
                  ? DraughtsPlayer.LIGHT
                  : DraughtsPlayer.DARK,
                king: isKingPiece,
              }
            : undefined,
      });

      // light squares after
      if (Math.floor(position / 4) % 2 !== 0) {
        board.push({ dark: false, piece: undefined, position: undefined });
      }
    }

    return board;
  },
};

export type EnglishDraughtsGame = DraughtsGame1D<number>;

export const EnglishDraughts = createDraughts(
  EnglishDraughtsEngineFactory.setup,
  EnglishDraughtsAdapter1D,
  { gameType: 21 }
);
