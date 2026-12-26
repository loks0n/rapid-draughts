import { createDraughts } from '../core/factory';
import { Long } from '../bitwise/types';
import { DraughtsGame1D } from '../core/game';
import { createFlyingKingsAdapter1D } from '../flying-kings/game';
import { InternationalDraughtsBoard } from './board';
import { InternationalDraughtsEngineFactory } from './engine';

export const InternationalDraughtsAdapter1D = createFlyingKingsAdapter1D(
  InternationalDraughtsBoard
);

export type InternationalDraughtsGame = DraughtsGame1D<Long>;

export const InternationalDraughts = createDraughts(
  InternationalDraughtsEngineFactory.setup,
  InternationalDraughtsAdapter1D,
  { gameType: 20 }
);
