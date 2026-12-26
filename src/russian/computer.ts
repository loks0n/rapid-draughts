import { DraughtsComputer } from '../computer/computer';
import { createComputerFactory } from '../computer/factory';
import { createFlyingKingsEvaluation } from '../flying-kings/computer';
import { RussianDraughtsBoard } from './board';
import { RussianDraughtsAdapter1D } from './game';

/** Evaluation function for the Russian Draughts game */
export const evaluate = createFlyingKingsEvaluation<number>(
  RussianDraughtsBoard.size
);

export type RussianDraughtsComputer = DraughtsComputer<number>;

export const RussianDraughtsComputerFactory = createComputerFactory(
  RussianDraughtsAdapter1D,
  evaluate
);
