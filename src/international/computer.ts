import { Long } from '../bitwise/types';
import { alphaBeta, AlphaBetaOptions } from '../computer/alpha-beta';
import {
  DraughtsComputer,
  DraughtsComputerFactory,
  SearchEvaluationFunction,
} from '../computer/computer';
import { random } from '../computer/random';
import { DraughtsEngine, DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { InternationalDraughtsAdapter1D } from './game';
import { toFile, toRank } from '../flying-kings/board';
import { InternationalDraughtsBoard } from './board';
import { hasSquare, toSquares } from './utils';

const MAN_WEIGHT = 100;
const KING_WEIGHT = 300;
const ADVANCE_WEIGHT = 2;
const BACK_RANK_WEIGHT = 8;
const CENTER_WEIGHT = 4;

/**
 * Evaluation function for the International Draughts game
 *
 * @param {DraughtsEngine<Long>} engine - The game engine
 * @returns {number} - Evaluation score for the player to move
 */
export const evaluate: SearchEvaluationFunction<Long> = (
  engine: DraughtsEngine<Long>
) => {
  const { status } = engine;
  if (status === DraughtsStatus.DRAW) return 0;
  // The game is only won when the player to move has no moves left
  if (status !== DraughtsStatus.PLAYING) return Number.NEGATIVE_INFINITY;

  const { player, board } = engine.data;
  const score =
    evaluatePieces(board.light, board.king, DraughtsPlayer.LIGHT) -
    evaluatePieces(board.dark, board.king, DraughtsPlayer.DARK);
  return player === DraughtsPlayer.LIGHT ? score : -score;
};

function evaluatePieces(
  pieces: Long,
  king: Long,
  player: DraughtsPlayer
): number {
  let score = 0;
  for (const square of toSquares(pieces)) {
    if (hasSquare(king, square)) {
      score += KING_WEIGHT;
      continue;
    }

    const rank = toRank(InternationalDraughtsBoard.size, square);
    const file = toFile(InternationalDraughtsBoard.size, square);
    const advance = player === DraughtsPlayer.LIGHT ? 9 - rank : rank;

    score += MAN_WEIGHT + advance * ADVANCE_WEIGHT;
    if (advance === 0) score += BACK_RANK_WEIGHT;
    if (file >= 3 && file <= 6) score += CENTER_WEIGHT;
  }
  return score;
}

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
