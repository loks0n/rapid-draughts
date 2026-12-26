import { createDraughts } from '../core/factory';
import type { DraughtsGame1D } from '../core/game';
import { createAdapter1D } from '../english/adapter';
import { ENGLISH_DRAUGHTS_LAYOUT } from '../english/game';
import { ItalianDraughtsEngineFactory } from './engine';

// The engine reuses English's board layout, so the adapter mirrors positions
// left-right to present the board in the Italian orientation
export const ItalianDraughtsAdapter1D = createAdapter1D(
  ENGLISH_DRAUGHTS_LAYOUT.map(
    (_, position) =>
      ENGLISH_DRAUGHTS_LAYOUT[
        Math.floor(position / 4) * 4 + (3 - (position % 4))
      ]
  ),
  true
);

export type ItalianDraughtsGame = DraughtsGame1D<number>;

export const ItalianDraughts = createDraughts(
  ItalianDraughtsEngineFactory.setup,
  ItalianDraughtsAdapter1D,
  { gameType: 22 }
);
