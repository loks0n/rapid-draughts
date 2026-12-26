import { DraughtsEngineData } from '../core/engine';
import { DraughtsGame1D, DraughtsGameHistory1D } from '../core/game';
import { createFlyingKingsAdapter1D } from '../flying-kings/game';
import { RussianDraughtsBoard } from './board';
import { RussianDraughtsEngineFactory } from './engine';

export const RussianDraughtsAdapter1D =
  createFlyingKingsAdapter1D(RussianDraughtsBoard);

export type RussianDraughtsGame = DraughtsGame1D<number>;

export const RussianDraughts = {
  /**
   * Sets up a new Russian Draughts game
   * @param data Optional data to initialize the game engine
   * @param history Optional history to initialize the game
   * @returns The new Russian Draughts game
   */
  setup(
    data?: Partial<DraughtsEngineData<number>>,
    history?: Partial<DraughtsGameHistory1D>
  ): RussianDraughtsGame {
    const engine = RussianDraughtsEngineFactory.setup(data);
    return new DraughtsGame1D(
      engine,
      { moves: [], boards: [], ...history },
      RussianDraughtsAdapter1D
    );
  },
};
