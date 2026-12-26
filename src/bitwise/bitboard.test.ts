import { assert, describe, test } from 'vitest';
import {
  countBits,
  countPieces,
  equalBitboards,
  getLowestBit,
  isBitSet,
  isEmptyBitboard,
  mapBits,
  overlaps,
} from './bitboard';

const TOP_BIT = 0x80000000;

describe('bitboards', () => {
  test('isEmptyBitboard looks at every bit', () => {
    assert.isTrue(isEmptyBitboard(0));
    assert.isFalse(isEmptyBitboard(TOP_BIT));
    assert.isTrue(isEmptyBitboard({ low: 0, high: 0 }));
    assert.isFalse(isEmptyBitboard({ low: 1, high: 0 }));
    assert.isFalse(isEmptyBitboard({ low: 0, high: 1 }));
  });

  test('equalBitboards ignores the sign of a number', () => {
    assert.isTrue(equalBitboards(TOP_BIT, TOP_BIT | 0));
    assert.isFalse(equalBitboards(1, 2));
    assert.isTrue(equalBitboards({ low: 1, high: 2 }, { low: 1, high: 2 }));
    assert.isFalse(equalBitboards({ low: 1, high: 2 }, { low: 1, high: 3 }));
    assert.isFalse(equalBitboards({ low: 1, high: 2 }, { low: 3, high: 2 }));
  });

  test('overlaps needs a shared bit in the same half', () => {
    assert.isTrue(overlaps(0b110, 0b011));
    assert.isTrue(overlaps(TOP_BIT, TOP_BIT));
    assert.isFalse(overlaps(0b100, 0b011));
    assert.isTrue(overlaps({ low: 0, high: 1 }, { low: 1, high: 1 }));
    assert.isFalse(overlaps({ low: 0, high: 1 }, { low: 1, high: 0 }));
  });

  test('isBitSet reads from either half', () => {
    assert.isTrue(isBitSet(TOP_BIT, 0, 31));
    assert.isFalse(isBitSet(1, 0, 32));
    assert.isTrue(isBitSet(0, 1, 32));
    assert.isFalse(isBitSet(0, 1, 0));
  });

  test('getLowestBit returns the index of the lowest bit', () => {
    assert.equal(getLowestBit(1), 0);
    assert.equal(getLowestBit(0b1100), 2);
    assert.equal(getLowestBit(TOP_BIT), 31);
  });

  test('countBits and countPieces count every bit', () => {
    assert.equal(countBits(0), 0);
    assert.equal(countBits(0b1010), 2);
    assert.equal(countBits(0xffffffff), 32);
    assert.equal(countBits(-1), 32);
    assert.equal(countPieces(0xffffffff), 32);
    assert.equal(countPieces({ low: -1, high: 0b101 }), 34);
  });

  test('mapBits lists the values of the bits of both halves in order', () => {
    const values = Array.from({ length: 64 }, (_, bit) => `bit ${bit}`);
    assert.deepEqual(mapBits(0, values), []);
    assert.deepEqual(mapBits(0b1010, values), ['bit 1', 'bit 3']);
    assert.deepEqual(mapBits(TOP_BIT, values), ['bit 31']);
    assert.deepEqual(mapBits({ low: 1 | TOP_BIT, high: 0b10001 }, values), [
      'bit 0',
      'bit 31',
      'bit 32',
      'bit 36',
    ]);
  });
});
