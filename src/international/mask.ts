import { LongUtils } from '../bitwise/long';
import { Long } from '../bitwise/types';
import { SQUARES } from './board';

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
