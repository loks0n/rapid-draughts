import { createFlyingKingsBoard } from '../flying-kings/board';

/** We use the following bitboard layout for Russian Draughts
 *
 *   00  01  02  03
 * 04  05  06  07
 *   08  09  10  11
 * 12  13  14  15
 *   16  17  18  19
 * 20  21  22  23
 *   24  25  26  27
 * 28  29  30  31
 *
 * Square n is square n + 1 in numeric notation, and square 0 is b8.
 * Dark starts at the top, light starts at the bottom.
 */
export const RussianDraughtsBoard = createFlyingKingsBoard<number>(
  8,
  (low) => low >>> 0
);

/** The bitboard of each square */
export const RussianDraughtsBitSquare = RussianDraughtsBoard.squares;

/** The long diagonal, from a1 to h8 */
export const MAIN_ROAD = RussianDraughtsBoard.squares
  .filter((_, square) => [3, 7, 10, 14, 17, 21, 24, 28].includes(square))
  .reduce((road, square) => (road | square) >>> 0);
