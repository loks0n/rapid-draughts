import { createDraughts } from '../core/factory';
import { DraughtsGame1D } from '../core/game';
import { createFlyingKingsAdapter1D } from '../flying-kings/game';
import { RussianDraughtsBoard } from './board';
import { RussianDraughtsEngineFactory } from './engine';

export const RussianDraughtsAdapter1D =
  createFlyingKingsAdapter1D(RussianDraughtsBoard);

export type RussianDraughtsGame = DraughtsGame1D<number>;

export const RussianDraughts = createDraughts(
  RussianDraughtsEngineFactory.setup,
  RussianDraughtsAdapter1D,
  { gameType: 25, isAlgebraic: true }
);
