import { countBits } from '../bitwise/bitboard';
import { SearchEvaluationFunction } from '../computer/computer';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import Mask from './mask';

const PIECE_WEIGHT = 50;
const KING_WEIGHT = 77;
const BACK_RANK_WEIGHT = 40;
const MIDDLE_TWO_RANK_FOUR_FILE_WEIGHT = 25;
const MIDDLE_FOUR_RANK_TWO_FILE_WEIGHT = 5;

/** Evaluation function for the English and Italian Draughts games */
export const evaluate: SearchEvaluationFunction<number> = ({
  status,
  data: { player, board },
}) => {
  if (status === DraughtsStatus.DRAW) return 0;
  // The game is only won when the player to move has no moves left
  if (status !== DraughtsStatus.PLAYING) return Number.NEGATIVE_INFINITY;

  const score =
    scorePieces(board.light, board.king, Mask.RANK_0) -
    scorePieces(board.dark, board.king, Mask.RANK_7);
  return player === DraughtsPlayer.LIGHT ? score : -score;
};

/** Scores the pieces of a player, whose own side starts at the back rank */
function scorePieces(pieces: number, king: number, backRank: number): number {
  return (
    countBits(pieces) * PIECE_WEIGHT +
    countBits(pieces & king) * KING_WEIGHT +
    countBits(pieces & backRank) * BACK_RANK_WEIGHT +
    countBits(pieces & Mask.MIDDLE_TWO_RANK_FOUR_FILE) *
      MIDDLE_TWO_RANK_FOUR_FILE_WEIGHT +
    countBits(pieces & Mask.MIDDLE_FOUR_RANK_TWO_FILE) *
      MIDDLE_FOUR_RANK_TWO_FILE_WEIGHT
  );
}
