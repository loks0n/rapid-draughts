import { DraughtsComputer } from '../computer/computer';
import { createComputerFactory } from '../computer/factory';
import { evaluate } from './evaluation';
import { EnglishDraughtsAdapter1D } from './game';

export type EnglishDraughtsComputer = DraughtsComputer<number>;

export const EnglishDraughtsComputerFactory = createComputerFactory(
  EnglishDraughtsAdapter1D,
  evaluate
);
