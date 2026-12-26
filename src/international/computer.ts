import { Long } from '../bitwise/types';
import { DraughtsComputer } from '../computer/computer';
import { createComputerFactory } from '../computer/factory';
import { createFlyingKingsEvaluation } from '../flying-kings/computer';
import { InternationalDraughtsBoard } from './board';
import { InternationalDraughtsAdapter1D } from './game';

/** Evaluation function for the International Draughts game */
export const evaluate = createFlyingKingsEvaluation<Long>(
  InternationalDraughtsBoard.size
);

export type InternationalDraughtsComputer = DraughtsComputer<Long>;

export const InternationalDraughtsComputerFactory = createComputerFactory(
  InternationalDraughtsAdapter1D,
  evaluate
);
