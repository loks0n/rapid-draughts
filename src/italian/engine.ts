import { withDefaults } from '../core/utils';
import type {
  DraughtsEngineData,
  DraughtsEngineStrategy,
} from '../core/engine';
import { DraughtsEngine, DraughtsPlayer } from '../core/engine';
import Mask from '../english/mask';
import { EnglishDraughtsEngineStrategy } from '../english/engine';
import { ItalianDraughtsMoveGeneratorFactory } from './move-generation';

export type ItalianDraughtsEngineData = DraughtsEngineData<number>;

export type ItalianDraughtsEngine = DraughtsEngine<number>;

export const ItalianDraughtsEngineDefaultData: ItalianDraughtsEngineData = {
  player: DraughtsPlayer.LIGHT,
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

export const ItalianDraughtsEngineStrategy: DraughtsEngineStrategy<number> = {
  ...EnglishDraughtsEngineStrategy,

  isDraw(engine: ItalianDraughtsEngine) {
    const { light, dark, king } = engine.data.board;
    // Moves are only counted while both players have a king
    return (
      (light & king) !== 0 &&
      (dark & king) !== 0 &&
      EnglishDraughtsEngineStrategy.isDraw(engine)
    );
  },

  moves(engine: ItalianDraughtsEngine) {
    const generator = ItalianDraughtsMoveGeneratorFactory.fromEngine(engine);
    const jumps = generator.getJumps();
    return jumps.length > 0 ? jumps : generator.getSteps();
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
