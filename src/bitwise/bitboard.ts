import { Bitboard } from './types';

/** The low 32 bits of a bitboard, as a signed integer */
export function getLow(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? bitboard | 0 : bitboard.low;
}

/** The high 32 bits of a bitboard, as a signed integer */
export function getHigh(bitboard: Bitboard): number {
  return typeof bitboard === 'number' ? 0 : bitboard.high;
}

/** Whether a bitboard has no bits set */
export function isEmptyBitboard(bitboard: Bitboard): boolean {
  return (getLow(bitboard) | getHigh(bitboard)) === 0;
}

/** Whether two bitboards have the same bits set */
export function equalBitboards(a: Bitboard, b: Bitboard): boolean {
  // Squares are usually the same object, which is quick to recognise
  return a === b || (getLow(a) === getLow(b) && getHigh(a) === getHigh(b));
}

/** Whether two bitboards have a bit in common */
export function overlaps(a: Bitboard, b: Bitboard): boolean {
  return ((getLow(a) & getLow(b)) | (getHigh(a) & getHigh(b))) !== 0;
}

/** Whether a bit is set in a bitboard, given as its low and high 32 bits */
export function isBitSet(low: number, high: number, bit: number): boolean {
  // Shifts only use the lowest five bits of the distance
  return (((bit < 32 ? low : high) >>> bit) & 1) === 1;
}

/** The index of the lowest bit that is set in a 32 bit integer */
export function getLowestBit(bits: number): number {
  return 31 - Math.clz32(bits & -bits);
}

/** The number of bits set in a 32 bit integer */
export function countBits(bits: number): number {
  let count = bits - ((bits >>> 1) & 0x55555555);
  count = (count & 0x33333333) + ((count >>> 2) & 0x33333333);
  return (((count + (count >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

/** The number of pieces on a bitboard */
export function countPieces(bitboard: Bitboard): number {
  return countBits(getLow(bitboard)) + countBits(getHigh(bitboard));
}

/**
 * Lists a value for each bit set in a bitboard, from the lowest bit to the highest
 * @param values The value of each bit
 */
export function mapBits<T>(bitboard: Bitboard, values: readonly T[]): T[] {
  const result: T[] = [];
  for (let bits = getLow(bitboard); bits !== 0; bits &= bits - 1) {
    result.push(values[getLowestBit(bits)]);
  }
  for (let bits = getHigh(bitboard); bits !== 0; bits &= bits - 1) {
    result.push(values[32 + getLowestBit(bits)]);
  }
  return result;
}
