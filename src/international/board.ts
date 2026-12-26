import { LongUtils } from '../bitwise/long';
import { createFlyingKingsBoard } from '../flying-kings/board';

export const InternationalDraughtsBoard = createFlyingKingsBoard(
  10,
  LongUtils.createAlloc
);

export const SQUARES = InternationalDraughtsBoard.squares.length;
