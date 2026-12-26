import { withDefaults } from '../core/utils';
import { BitwiseNumber } from '../bitwise/number';
import type {
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsEngineStrategy,
} from '../core/engine';
import { DraughtsEngine, DraughtsPlayer } from '../core/engine';
import Mask from './mask';
import { EnglishDraughtsMoveGeneratorFactory } from './move-generation';

export type EnglishDraughtsEngineData = DraughtsEngineData<number>;

export type EnglishDraughtsEngine = DraughtsEngine<number>;

export const EnglishDraughtsEngineDefaultData: EnglishDraughtsEngineData = {
  player: DraughtsPlayer.DARK,
  board: {
    light: Mask.LIGHT_START,
    dark: Mask.DARK_START,
    king: 0,
  },
  stats: {
    sinceCapture: 0,
    sinceNonKingAdvance: 0,
  },
};

// WCDF rule 1.32.2: 40 moves by each player, counted in plies
const DRAW_LIMIT = 80;

export const EnglishDraughtsEngineStrategy: DraughtsEngineStrategy<number> = {
  isDraw(engine: EnglishDraughtsEngine) {
    const { sinceCapture, sinceNonKingAdvance } = engine.data.stats;
    return sinceCapture >= DRAW_LIMIT && sinceNonKingAdvance >= DRAW_LIMIT;
  },

  *moves(engine: EnglishDraughtsEngine) {
    const generator = EnglishDraughtsMoveGeneratorFactory.fromEngine(engine);

    const jumpers = generator.getJumpers();
    if (jumpers) {
      for (const jumper of BitwiseNumber.decompose(jumpers)) {
        yield* generator.getJumpsFromOrigin(jumper);
      }
      return;
    }

    for (const mover of BitwiseNumber.decompose(generator.getMovers())) {
      yield* generator.getMovesFromOrigin(mover);
    }
  },

  move(engine: EnglishDraughtsEngine, move: DraughtsEngineMove<number>) {
    const board = {
      ...engine.data.board,
    };

    const stats = { ...engine.data.stats };

    // Remove the origin and captures from the color boards
    const isKing = BitwiseNumber.and(move.origin, engine.data.board.king);
    const remaining = BitwiseNumber.not(
      BitwiseNumber.or(move.origin, move.captures)
    );

    board.light = BitwiseNumber.and(board.light, remaining);
    board.dark = BitwiseNumber.and(board.dark, remaining);
    board.king = BitwiseNumber.and(board.king, remaining);

    // Add the destination to the color board
    if (BitwiseNumber.and(move.origin, engine.data.board.light)) {
      board.light = BitwiseNumber.or(board.light, move.destination);
    } else {
      board.dark = BitwiseNumber.or(board.dark, move.destination);
    }

    if (isKing) {
      board.king = BitwiseNumber.or(board.king, move.destination);
    }

    board.king = BitwiseNumber.or(
      board.king,
      BitwiseNumber.and(
        move.destination,
        BitwiseNumber.or(Mask.RANK_0, Mask.RANK_7)
      )
    );

    if (isKing) {
      stats.sinceNonKingAdvance += 1;
    } else {
      stats.sinceNonKingAdvance = 0;
    }

    if (move.captures) {
      stats.sinceCapture = 0;
    } else {
      stats.sinceCapture += 1;
    }

    return {
      player:
        engine.data.player === DraughtsPlayer.LIGHT
          ? DraughtsPlayer.DARK
          : DraughtsPlayer.LIGHT,
      board,
      stats,
    };
  },
};

export const EnglishDraughtsEngineFactory = {
  /**
   * Set up an English Draughts engine with optional data
   * @param data Optional data for the engine
   * @returns An English Draughts engine instance
   */
  setup(data?: Partial<EnglishDraughtsEngineData>): EnglishDraughtsEngine {
    return new DraughtsEngine(
      withDefaults(EnglishDraughtsEngineDefaultData, data),
      EnglishDraughtsEngineStrategy
    );
  },
};
