import { createDraughts } from '../core/factory';
import type { DraughtsGame1D } from '../core/game';
import { createAdapter1D, DraughtsLayout } from '../core/adapter';
import { EnglishDraughtsEngineFactory } from './engine';
import { EnglishDraughtsBitSquare as S } from './utils';

/** The bitboard of each position */
const POSITIONS = [
  S[11],
  S[5],
  S[31],
  S[25],
  S[10],
  S[4],
  S[30],
  S[24],
  S[3],
  S[29],
  S[23],
  S[17],
  S[2],
  S[28],
  S[22],
  S[16],
  S[27],
  S[21],
  S[15],
  S[9],
  S[26],
  S[20],
  S[14],
  S[8],
  S[19],
  S[13],
  S[7],
  S[1],
  S[18],
  S[12],
  S[6],
  S[0],
];

export const EnglishDraughtsLayout: DraughtsLayout<number> = {
  size: 8,
  squares: POSITIONS,
  create: (low) => low >>> 0,
};

export const EnglishDraughtsAdapter1D = createAdapter1D(EnglishDraughtsLayout);

export type EnglishDraughtsGame = DraughtsGame1D<number>;

export const EnglishDraughts = createDraughts(
  EnglishDraughtsEngineFactory,
  EnglishDraughtsAdapter1D,
  { gameType: 21 }
);
