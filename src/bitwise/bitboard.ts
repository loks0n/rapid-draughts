import { Bitboard } from './types';

/**
 * Checks whether a bitboard of any width has no bits set
 */
export function isEmptyBitboard(a: Bitboard): boolean {
  return typeof a === 'number' ? a === 0 : (a.low | a.high) === 0;
}

/**
 * Checks whether two bitboards of any width have the same bits set
 */
export function equalBitboards(a: Bitboard, b: Bitboard): boolean {
  if (a === b) return true;
  if (typeof a === 'number' || typeof b === 'number') return false;
  return a.low === b.low && a.high === b.high;
}
