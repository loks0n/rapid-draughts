import { DraughtsComputer } from '../computer/computer';
import { createComputerFactory } from '../computer/factory';
import { evaluate } from '../english/evaluation';
import { ItalianDraughtsAdapter1D } from './game';

export type ItalianDraughtsComputer = DraughtsComputer<number>;

export const ItalianDraughtsComputerFactory = createComputerFactory(
  ItalianDraughtsAdapter1D,
  evaluate
);
