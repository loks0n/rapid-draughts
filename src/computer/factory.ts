import { Bitboard } from '../bitwise/types';
import { DraughtsAdapter1D } from '../core/game';
import { alphaBeta, AlphaBetaOptions } from './alpha-beta';
import {
  DraughtsComputer,
  DraughtsComputerStrategy,
  SearchEvaluationFunction,
} from './computer';
import { random } from './random';

const DEFAULT_MAX_DEPTH = 4;

export type DraughtsComputerFactory<TBitboard extends Bitboard> = {
  /**
   * Creates a computer opponent that plays random moves
   * @returns The computer opponent
   */
  random: () => DraughtsComputer<TBitboard>;

  /**
   * Creates a computer opponent that searches for the best move
   * @param options Options for the alpha-beta search
   * @returns The computer opponent
   */
  alphaBeta: (
    options?: Partial<AlphaBetaOptions<TBitboard>>
  ) => DraughtsComputer<TBitboard>;
};

/**
 * Creates the functions that set up computer opponents of a variant
 * @param adapter Translates between the engine and the 1D representation
 * @param evaluate The evaluation function that is used by default
 */
export function createComputerFactory<TBitboard extends Bitboard>(
  adapter: DraughtsAdapter1D<TBitboard>,
  evaluate: SearchEvaluationFunction<TBitboard>
): DraughtsComputerFactory<TBitboard> {
  const createComputer =
    <TOptions>(
      strategy: DraughtsComputerStrategy<TBitboard, TOptions>,
      options: TOptions
    ): DraughtsComputer<TBitboard> =>
    async ({ engine }) =>
      adapter.toMove1D(await strategy({ engine, options }));

  return {
    random: () => createComputer(random<TBitboard>, undefined),

    alphaBeta: (options = {}) =>
      createComputer(alphaBeta<TBitboard>, {
        maxDepth: options.maxDepth ?? DEFAULT_MAX_DEPTH,
        quiescence: options.quiescence ?? true,
        evaluationFunction: options.evaluationFunction ?? evaluate,
      }),
  };
}
