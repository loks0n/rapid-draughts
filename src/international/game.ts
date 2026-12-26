import { createDraughts } from '../core/factory';
import { Long } from '../bitwise/types';
import { DraughtsGame1D } from '../core/game';
import { createAdapter1D } from '../core/adapter';
import { InternationalDraughtsBoard } from './board';
import { InternationalDraughtsEngineFactory } from './engine';

export const InternationalDraughtsAdapter1D = createAdapter1D(
  InternationalDraughtsBoard
);

export type InternationalDraughtsGame = DraughtsGame1D<Long>;

export const InternationalDraughts = createDraughts(
  InternationalDraughtsEngineFactory,
  InternationalDraughtsAdapter1D,
  { gameType: 20 }
);
