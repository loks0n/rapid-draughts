import { DraughtsPlayer } from './engine';
import type {
  DraughtsBoard1D,
  DraughtsDarkSquare1D,
  DraughtsLightSquare1D,
} from './game';

const LIGHT_SQUARE: DraughtsLightSquare1D = Object.freeze({
  dark: false,
  piece: undefined,
  position: undefined,
});

/** Creates the 1D representation of a board, given the pieces on it */
export type BoardFactory = (
  light: readonly number[],
  dark: readonly number[],
  isKing: (position: number) => boolean
) => DraughtsBoard1D;

/**
 * Boards share their squares, which are frozen, so that a game can cheaply keep
 * every board in its history.
 * @param size The number of ranks, and of files
 * @param startsDark Whether the first square of the board is dark
 */
export function createBoardFactory(
  size: number,
  startsDark: boolean
): BoardFactory {
  const positions = Array.from(
    { length: (size * size) / 2 },
    (_, position) => position
  );
  const createSquares = (player?: DraughtsPlayer, king = false) => {
    const piece = player && Object.freeze({ player, king });
    return positions.map((position): DraughtsDarkSquare1D =>
      Object.freeze({ dark: true, position, piece })
    );
  };

  const empty = createSquares();
  const lightMen = createSquares(DraughtsPlayer.LIGHT);
  const lightKings = createSquares(DraughtsPlayer.LIGHT, true);
  const darkMen = createSquares(DraughtsPlayer.DARK);
  const darkKings = createSquares(DraughtsPlayer.DARK, true);

  // The index on the board of each position. Colors alternate between ranks.
  const indexes = positions.map((position) => {
    const rank = Math.floor((position * 2) / size);
    return position * 2 + ((rank % 2 === 0) === startsDark ? 0 : 1);
  });

  const emptyBoard = Array.from(
    { length: size * size },
    (): DraughtsBoard1D[number] => LIGHT_SQUARE
  );
  for (const position of positions) {
    emptyBoard[indexes[position]] = empty[position];
  }

  return (light, dark, isKing) => {
    const board = emptyBoard.slice();
    for (const position of light) {
      board[indexes[position]] = (isKing(position) ? lightKings : lightMen)[
        position
      ];
    }
    for (const position of dark) {
      board[indexes[position]] = (isKing(position) ? darkKings : darkMen)[
        position
      ];
    }
    return board;
  };
}
