import { LongUtils } from '../bitwise/long';
import { Long } from '../bitwise/types';
import { SQUARES } from './utils';

/* We use the following bitboard layout for International Draughts
 *
 *   00  01  02  03  04
 * 05  06  07  08  09
 *   10  11  12  13  14
 * 15  16  17  18  19
 *   20  21  22  23  24
 * 25  26  27  28  29
 *   30  31  32  33  34
 * 35  36  37  38  39
 *   40  41  42  43  44
 * 45  46  47  48  49
 *
 * Square n is square n + 1 in standard notation.
 * Dark starts at the top, light starts at the bottom.
 */

const BOARD_SIZE = 10;
const RANK_SIZE = 5;

/** Bitboard with squares from (inclusive) to (exclusive) set */
function range(from: number, to: number): Long {
  let low = 0;
  let high = 0;
  for (let square = from; square < to; square++) {
    if (square < 32) low |= 1 << square;
    else high |= 1 << (square - 32);
  }
  return LongUtils.createAlloc(low, high);
}

const EMPTY = range(0, 0);
const TOP_RANK = range(0, RANK_SIZE);
const BOTTOM_RANK = range(SQUARES - RANK_SIZE, SQUARES);
const DARK_START = range(0, 20);
const LIGHT_START = range(30, SQUARES);

const Mask = {
  EMPTY,
  TOP_RANK,
  BOTTOM_RANK,
  DARK_START,
  LIGHT_START,
};

export default Mask;

/** The squares passed when travelling from a square to the edge of the board */
type Ray = readonly number[];

export function toRank(square: number): number {
  return Math.floor(square / RANK_SIZE);
}

export function toFile(square: number): number {
  return (square % RANK_SIZE) * 2 + (toRank(square) % 2 === 0 ? 1 : 0);
}

function createRays(rankStep: number, fileStep: number): readonly Ray[] {
  return Array.from({ length: SQUARES }, (_, square) => {
    const ray: number[] = [];
    let rank = toRank(square) + rankStep;
    let file = toFile(square) + fileStep;
    while (rank >= 0 && rank < BOARD_SIZE && file >= 0 && file < BOARD_SIZE) {
      ray.push(rank * RANK_SIZE + Math.floor(file / 2));
      rank += rankStep;
      file += fileStep;
    }
    return ray;
  });
}

/** Rays towards the top of the board, the direction light men move in */
export const UP_RAYS = [createRays(-1, -1), createRays(-1, 1)];
/** Rays towards the bottom of the board, the direction dark men move in */
export const DOWN_RAYS = [createRays(1, -1), createRays(1, 1)];
export const ALL_RAYS = [...UP_RAYS, ...DOWN_RAYS];
