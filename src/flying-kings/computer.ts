import { Bitboard } from '../bitwise/types';
import { SearchEvaluationFunction } from '../computer/computer';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { hasSquare, toAdvance, toFile, toSquares } from './board';

const MAN_WEIGHT = 100;
const KING_WEIGHT = 300;
const ADVANCE_WEIGHT = 2;
const BACK_RANK_WEIGHT = 8;
const CENTER_WEIGHT = 4;

/**
 * Creates an evaluation function, which scores a position for the player to move
 * @param size The number of ranks of the board
 */
export function createFlyingKingsEvaluation<TBitboard extends Bitboard>(
  size: number
): SearchEvaluationFunction<TBitboard> {
  // The center is the middle four files
  const centerStart = size / 2 - 2;
  const centerEnd = size / 2 + 2;

  const evaluatePieces = (
    pieces: TBitboard,
    king: TBitboard,
    player: DraughtsPlayer
  ) => {
    let score = 0;
    for (const square of toSquares(pieces)) {
      if (hasSquare(king, square)) {
        score += KING_WEIGHT;
        continue;
      }
      const advance = toAdvance(size, square, player);
      const file = toFile(size, square);
      score += MAN_WEIGHT + advance * ADVANCE_WEIGHT;
      if (advance === 0) score += BACK_RANK_WEIGHT;
      if (file >= centerStart && file < centerEnd) score += CENTER_WEIGHT;
    }
    return score;
  };

  return ({ status, data: { player, board } }) => {
    if (status === DraughtsStatus.DRAW) return 0;
    // The game is only won when the player to move has no moves left
    if (status !== DraughtsStatus.PLAYING) return Number.NEGATIVE_INFINITY;

    const score =
      evaluatePieces(board.light, board.king, DraughtsPlayer.LIGHT) -
      evaluatePieces(board.dark, board.king, DraughtsPlayer.DARK);
    return player === DraughtsPlayer.LIGHT ? score : -score;
  };
}
