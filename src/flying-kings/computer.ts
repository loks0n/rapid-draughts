import { BitwiseNumber } from '../bitwise/number';
import { Bitboard } from '../bitwise/types';
import { SearchEvaluationFunction } from '../computer/computer';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { getHigh, getLow, getLowestBit, toAdvance, toFile } from './board';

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
  const lightMen = createManWeights(size, DraughtsPlayer.LIGHT);
  const darkMen = createManWeights(size, DraughtsPlayer.DARK);

  return ({ status, data: { player, board } }) => {
    if (status === DraughtsStatus.DRAW) return 0;
    // The game is only won when the player to move has no moves left
    if (status !== DraughtsStatus.PLAYING) return Number.NEGATIVE_INFINITY;

    const score =
      sumWeights(board.light, board.king, lightMen) -
      sumWeights(board.dark, board.king, darkMen);
    return player === DraughtsPlayer.LIGHT ? score : -score;
  };
}

/** Returns what a man is worth on each square */
function createManWeights(size: number, player: DraughtsPlayer): number[] {
  return Array.from({ length: (size * size) / 2 }, (_, square) => {
    const advance = toAdvance(size, square, player);
    const file = toFile(size, square);
    // The center is the middle four files
    const isCenter = file >= size / 2 - 2 && file < size / 2 + 2;
    return (
      MAN_WEIGHT +
      advance * ADVANCE_WEIGHT +
      (advance === 0 ? BACK_RANK_WEIGHT : 0) +
      (isCenter ? CENTER_WEIGHT : 0)
    );
  });
}

function sumWeights(
  pieces: Bitboard,
  king: Bitboard,
  manWeights: readonly number[]
): number {
  return (
    sumWordWeights(getLow(pieces), getLow(king), 0, manWeights) +
    sumWordWeights(getHigh(pieces), getHigh(king), 32, manWeights)
  );
}

function sumWordWeights(
  pieces: number,
  king: number,
  offset: number,
  manWeights: readonly number[]
): number {
  let sum = BitwiseNumber.cardinality(pieces & king) * KING_WEIGHT;
  for (let bits = pieces & ~king; bits !== 0; bits &= bits - 1) {
    sum += manWeights[offset + getLowestBit(bits)];
  }
  return sum;
}
