import { createDraughts } from '../core/factory';
import { DraughtsGame1D } from '../core/game';
import { createAdapter1D } from '../core/adapter';
import { RussianDraughtsBoard } from './board';
import { RussianDraughtsEngineFactory } from './engine';

export const RussianDraughtsAdapter1D = createAdapter1D(RussianDraughtsBoard);

export type RussianDraughtsGame = DraughtsGame1D<number>;

export const RussianDraughts = createDraughts(
  RussianDraughtsEngineFactory,
  RussianDraughtsAdapter1D,
  { gameType: 25, isAlgebraic: true }
);
