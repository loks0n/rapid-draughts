import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngine,
  DraughtsEngineData,
  DraughtsEngineStrategy,
} from './engine';
import {
  DraughtsAdapter1D,
  DraughtsGame1D,
  DraughtsGameHistory1D,
} from './game';
import {
  DraughtsNotation,
  findRecordedMove,
  parseFEN,
  parsePDN,
} from './notation';

export type DraughtsEngineFactory<TBitboard extends Bitboard> = {
  /**
   * Sets up an engine
   * @param data Optional data for the engine
   * @returns The engine
   */
  setup: (
    data?: Partial<DraughtsEngineData<TBitboard>>
  ) => DraughtsEngine<TBitboard>;
};

/**
 * Creates the function that sets up engines of a variant
 * @param defaults The data of the start position
 * @param strategy The rules of the variant
 */
export function createEngineFactory<TBitboard extends Bitboard>(
  defaults: DraughtsEngineData<TBitboard>,
  strategy: DraughtsEngineStrategy<TBitboard>
): DraughtsEngineFactory<TBitboard> {
  return {
    setup: (data) =>
      new DraughtsEngine(
        {
          ...defaults,
          ...data,
          // Copied, so that games never share them
          stats: { ...defaults.stats, ...data?.stats },
        },
        strategy
      ),
  };
}

export type DraughtsFactory<TBitboard extends Bitboard> = {
  /**
   * Sets up a new game
   * @param data Optional data to initialize the game engine
   * @param history Optional history to initialize the game
   * @returns The new game
   */
  setup: (
    data?: Partial<DraughtsEngineData<TBitboard>>,
    history?: Partial<DraughtsGameHistory1D>
  ) => DraughtsGame1D<TBitboard>;

  /**
   * Sets up a game from a position in FEN
   * @param fen The position, e.g. `W:W31-50:B1-20` or `B:WK3,25:B12`
   * @returns The new game, without history
   * @throws If the position is invalid
   */
  setupFromFEN: (fen: string) => DraughtsGame1D<TBitboard>;

  /**
   * Sets up a game from PDN, by playing its moves. Only the first game is read,
   * and comments and variations are skipped.
   * @param pdn The game, optionally with a `FEN` tag for the start position
   * @returns The game after the last move, with its history
   * @throws If the PDN is invalid, or has an illegal or ambiguous move
   */
  setupFromPDN: (pdn: string) => DraughtsGame1D<TBitboard>;
};

/**
 * Creates the functions that set up games of a variant
 * @param engineFactory Sets up engines of the variant
 * @param adapter Translates between the engine and the 1D representation
 * @param notation How games of the variant are written down
 */
export function createDraughts<TBitboard extends Bitboard>(
  engineFactory: DraughtsEngineFactory<TBitboard>,
  adapter: DraughtsAdapter1D<TBitboard>,
  notation: DraughtsNotation
): DraughtsFactory<TBitboard> {
  const setup = (
    data?: Partial<DraughtsEngineData<TBitboard>>,
    history?: Partial<DraughtsGameHistory1D>
  ): DraughtsGame1D<TBitboard> =>
    new DraughtsGame1D(
      engineFactory.setup(data),
      { moves: [], boards: [], ...history },
      adapter,
      notation
    );

  const countSquares = () => setup().board.length / 2;

  const setupFromFEN = (fen: string): DraughtsGame1D<TBitboard> => {
    const position = parseFEN(fen, countSquares(), notation);
    return setup({
      player: position.player,
      board: {
        light: adapter.toBitboard(position.light),
        dark: adapter.toBitboard(position.dark),
        king: adapter.toBitboard(position.king),
      },
      stats: {
        sinceCapture: position.quietPlies,
        sinceNonKingAdvance: position.quietPlies,
      },
    });
  };

  const setupFromPDN = (pdn: string): DraughtsGame1D<TBitboard> => {
    const { fen, moves } = parsePDN(pdn, countSquares(), notation);
    const game = fen === undefined ? setup() : setupFromFEN(fen);
    for (const move of moves) {
      game.move(findRecordedMove(game.board, game.moves, move));
    }
    return game;
  };

  return { setup, setupFromFEN, setupFromPDN };
}
