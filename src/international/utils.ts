import { Long } from '../bitwise/types';
import { InternationalDraughtsBoard } from './board';

/**
 * The bitboard of each square. Square n is bit n of the 64 bit board.
 */
export const InternationalDraughtsBitSquare: readonly Long[] =
  InternationalDraughtsBoard.squares;

/** Whether a square is set in a bitboard */
export function hasSquare(bitboard: Long, square: number): boolean {
  return ((bitboard[square >>> 5] >>> (square & 31)) & 1) === 1;
}

/** The indexes of the squares set in a bitboard, in ascending order */
export function toSquares(bitboard: Long): number[] {
  const squares: number[] = [];
  for (let word = 0; word < 2; word++) {
    let remaining = bitboard[word];
    while (remaining !== 0) {
      const bit = 31 - Math.clz32(remaining & -remaining);
      squares.push(word * 32 + bit);
      remaining &= remaining - 1;
    }
  }
  return squares;
}
