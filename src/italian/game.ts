import { createDraughts } from '../core/factory';
import type { DraughtsGame1D } from '../core/game';
import { createAdapter1D } from '../core/adapter';
import { EnglishDraughtsLayout } from '../english/game';
import { ItalianDraughtsEngineFactory } from './engine';

// The engine reuses English's board layout, so the adapter mirrors positions
// left-right to present the board in the Italian orientation
export const ItalianDraughtsAdapter1D = createAdapter1D({
  ...EnglishDraughtsLayout,
  squares: EnglishDraughtsLayout.squares.map(
    (_, position, squares) =>
      squares[Math.floor(position / 4) * 4 + (3 - (position % 4))]
  ),
  startsDark: true,
});

export type ItalianDraughtsGame = DraughtsGame1D<number>;

export const ItalianDraughts = createDraughts(
  ItalianDraughtsEngineFactory,
  ItalianDraughtsAdapter1D,
  { gameType: 22 }
);
