import { alphaBeta, AlphaBetaOptions } from '../computer/alpha-beta';
import {
  DraughtsComputer,
  DraughtsComputerFactory,
} from '../computer/computer';
import { random } from '../computer/random';
import { createFlyingKingsEvaluation } from '../flying-kings/computer';
import { RussianDraughtsBoard } from './board';
import { RussianDraughtsAdapter1D } from './game';

/** Evaluation function for the Russian Draughts game */
export const evaluate = createFlyingKingsEvaluation<number>(
  RussianDraughtsBoard.size
);

export type RussianDraughtsComputer = DraughtsComputer<number>;

export const RussianDraughtsComputerFactory = {
  /**
   * Creates a computer opponent with a random strategy
   * @returns {RussianDraughtsComputer} - A computer opponent with a random strategy
   */
  random(): RussianDraughtsComputer {
    return DraughtsComputerFactory.setup({
      adapter: RussianDraughtsAdapter1D,
      strategy: random<number>,
      options: undefined,
    });
  },
  /**
   * Creates a computer opponent with an alpha-beta pruning strategy
   * @param {Partial<AlphaBetaOptions<number>>} options - Options for the alpha-beta pruning strategy
   * @returns {RussianDraughtsComputer} - A computer opponent with an alpha-beta pruning strategy
   */
  alphaBeta(
    options: Partial<AlphaBetaOptions<number>> = {}
  ): RussianDraughtsComputer {
    return DraughtsComputerFactory.setup({
      adapter: RussianDraughtsAdapter1D,
      strategy: alphaBeta<number>,
      options: {
        maxDepth: options.maxDepth ?? 4,
        quiescence: options.quiescence ?? true,
        evaluationFunction: options.evaluationFunction ?? evaluate,
      },
    });
  },
};
