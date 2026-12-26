import { LongUtils } from '../bitwise/long';
import { Long } from '../bitwise/types';
import { createFlyingKingsBoard } from '../flying-kings/board';

/** We use the following bitboard layout for International Draughts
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
export const InternationalDraughtsBoard = createFlyingKingsBoard<Long>(
  10,
  LongUtils.createAlloc
);

/** The bitboard of each square */
export const InternationalDraughtsBitSquare =
  InternationalDraughtsBoard.squares;
