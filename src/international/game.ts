import { Long } from '../bitwise/types';
import { DraughtsEngineData } from '../core/engine';
import { DraughtsGame1D, DraughtsGameHistory1D } from '../core/game';
import { createFlyingKingsAdapter1D } from '../flying-kings/game';
import { InternationalDraughtsBoard } from './board';
import { InternationalDraughtsEngineFactory } from './engine';

export const InternationalDraughtsAdapter1D = createFlyingKingsAdapter1D(
  InternationalDraughtsBoard
);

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
