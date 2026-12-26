import { Bitboard } from './types';

/**
 * Checks whether a bitboard of any width has no bits set
 */
export function isEmptyBitboard(a: Bitboard): boolean {
  return typeof a === 'number' ? a === 0 : (a[0] | a[1]) === 0;
}

/**
 * Checks whether two bitboards of any width have the same bits set
 */
export function equalBitboards(a: Bitboard, b: Bitboard): boolean {
  if (typeof a === 'number' || typeof b === 'number') return a === b;
  return a[0] === b[0] && a[1] === b[1];
}
