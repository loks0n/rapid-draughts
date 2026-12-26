import { Long } from '../bitwise/types';
import { alphaBeta, AlphaBetaOptions } from '../computer/alpha-beta';
import {
  DraughtsComputer,
  DraughtsComputerFactory,
} from '../computer/computer';
import { random } from '../computer/random';
import { createFlyingKingsEvaluation } from '../flying-kings/computer';
import { InternationalDraughtsBoard } from './board';
import { InternationalDraughtsAdapter1D } from './game';

/** Evaluation function for the International Draughts game */
export const evaluate = createFlyingKingsEvaluation<Long>(
  InternationalDraughtsBoard.size
);

export type InternationalDraughtsComputer = DraughtsComputer<Long>;

export const InternationalDraughtsComputerFactory = {
  /**
   * Creates a computer opponent with a random strategy
   * @returns {InternationalDraughtsComputer} - A computer opponent with a random strategy
   */
  random(): InternationalDraughtsComputer {
    return DraughtsComputerFactory.setup({
      adapter: InternationalDraughtsAdapter1D,
      strategy: random<Long>,
      options: undefined,
    });
  },
  /**
   * Creates a computer opponent with an alpha-beta pruning strategy
   * @param {Partial<AlphaBetaOptions<Long>>} options - Options for the alpha-beta pruning strategy
   * @returns {InternationalDraughtsComputer} - A computer opponent with an alpha-beta pruning strategy
   */
  alphaBeta(
    options: Partial<AlphaBetaOptions<Long>> = {}
  ): InternationalDraughtsComputer {
    return DraughtsComputerFactory.setup({
      adapter: InternationalDraughtsAdapter1D,
      strategy: alphaBeta<Long>,
      options: {
        maxDepth: options.maxDepth ?? 4,
        quiescence: options.quiescence ?? true,
        evaluationFunction: options.evaluationFunction ?? evaluate,
      },
    });
  },
};
