import type {
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsEngineStrategy,
} from '../core/engine';
import { DraughtsEngine, DraughtsPlayer } from '../core/engine';
import { isThreefoldRepetition } from '../core/repetition';
import { withDefaults } from '../core/utils';
import Mask from './mask';
import {
  addCapture,
  getJumpers,
  getSides,
  getSteps,
  hasSteps,
  visitCaptures,
} from './move-generation';

export type EnglishDraughtsEngineData = DraughtsEngineData<number>;

export type EnglishDraughtsEngine = DraughtsEngine<number>;

export const EnglishDraughtsEngineDefaultData: EnglishDraughtsEngineData = {
  player: DraughtsPlayer.DARK,
  board: {
    light: Mask.LIGHT_START >>> 0,
    dark: Mask.DARK_START >>> 0,
    king: 0,
  },
  stats: {
    sinceCapture: 0,
    sinceNonKingAdvance: 0,
  },
};

// WCDF rule 1.32.2: 40 moves by each player, counted in plies
const DRAW_LIMIT = 80;

const CROWNING_RANKS = Mask.RANK_0 | Mask.RANK_7;

export const EnglishDraughtsEngineStrategy: DraughtsEngineStrategy<number> = {
  isDraw({ data }: EnglishDraughtsEngine) {
    const { sinceCapture, sinceNonKingAdvance } = data.stats;
    return (
      (sinceCapture >= DRAW_LIMIT && sinceNonKingAdvance >= DRAW_LIMIT) ||
      isThreefoldRepetition(data)
    );
  },

  captures({ data: { player, board } }: EnglishDraughtsEngine) {
    const moves: DraughtsEngineMove<number>[] = [];
    visitCaptures(getSides(player, board), (origin, route, taken) =>
      addCapture(moves, origin, route, taken)
    );
    return moves;
  },

  steps({ data: { player, board } }: EnglishDraughtsEngine) {
    return getSteps(getSides(player, board));
  },

  hasMoves({ data: { player, board } }: EnglishDraughtsEngine) {
    const sides = getSides(player, board);
    return hasSteps(sides) || getJumpers(sides) !== 0;
  },

  move(
    { data: { player, board, stats } }: EnglishDraughtsEngine,
    { origin, destination, captures }: DraughtsEngineMove<number>
  ) {
    const isLight = player === DraughtsPlayer.LIGHT;
    const isKing = (origin & board.king) !== 0;
    const isCapture = captures !== 0;

    // Remove the origin and captures, then add the destination
    const remaining = ~(origin | captures);
    const crowned = isKing ? destination : destination & CROWNING_RANKS;
    return {
      player: isLight ? DraughtsPlayer.DARK : DraughtsPlayer.LIGHT,
      board: {
        light: isLight
          ? ((board.light & remaining) | destination) >>> 0
          : (board.light & remaining) >>> 0,
        dark: isLight
          ? (board.dark & remaining) >>> 0
          : ((board.dark & remaining) | destination) >>> 0,
        king: ((board.king & remaining) | crowned) >>> 0,
      },
      stats: {
        sinceCapture: isCapture ? 0 : stats.sinceCapture + 1,
        sinceNonKingAdvance: isKing ? stats.sinceNonKingAdvance + 1 : 0,
        previous:
          isKing && !isCapture
            ? { player, board, previous: stats.previous }
            : undefined,
      },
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
