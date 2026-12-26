import { withDefaults } from '../core/utils';
import type {
  DraughtsEngineData,
  DraughtsEngineStrategy,
} from '../core/engine';
import { DraughtsEngine, DraughtsPlayer } from '../core/engine';
import Mask from '../english/mask';
import { EnglishDraughtsEngineStrategy } from '../english/engine';
import { getSides, hasSteps } from '../english/move-generation';
import { isThreefoldRepetition } from '../core/repetition';
import { getCaptures, hasCaptures } from './move-generation';

// 40 moves by each player, counted in plies
const DRAW_LIMIT = 80;

export type ItalianDraughtsEngineData = DraughtsEngineData<number>;

export type ItalianDraughtsEngine = DraughtsEngine<number>;

export const ItalianDraughtsEngineDefaultData: ItalianDraughtsEngineData = {
  player: DraughtsPlayer.LIGHT,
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

export const ItalianDraughtsEngineStrategy: DraughtsEngineStrategy<number> = {
  ...EnglishDraughtsEngineStrategy,

  isDraw({ data }: ItalianDraughtsEngine) {
    const { light, dark, king } = data.board;
    const { sinceCapture, sinceNonKingAdvance } = data.stats;
    // Moves are only counted while both players have a king
    return (
      ((light & king) !== 0 &&
        (dark & king) !== 0 &&
        sinceCapture >= DRAW_LIMIT &&
        sinceNonKingAdvance >= DRAW_LIMIT) ||
      isThreefoldRepetition(data)
    );
  },

  captures({ data: { player, board } }: ItalianDraughtsEngine) {
    return getCaptures(player, board);
  },

  hasMoves({ data: { player, board } }: ItalianDraughtsEngine) {
    return hasSteps(getSides(player, board)) || hasCaptures(player, board);
  },
};

export const ItalianDraughtsEngineFactory = {
  /**
   * Set up an Italian Draughts engine with optional data
   * @param data Optional data for the engine
   * @returns An Italian Draughts engine instance
   */
  setup(data?: Partial<ItalianDraughtsEngineData>): ItalianDraughtsEngine {
    return new DraughtsEngine(
      withDefaults(ItalianDraughtsEngineDefaultData, data),
      ItalianDraughtsEngineStrategy
    );
  },
};
