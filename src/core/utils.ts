import { equalBitboards } from '../bitwise/bitboard';
import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineData,
  DraughtsEngineMoveInput,
  DraughtsPlayer,
} from './engine';
import { DraughtsBoard1D } from './game';

/** Whether two moves have the same outcome, whichever route they take */
export function compareMove(
  moveA: DraughtsEngineMoveInput<Bitboard>,
  moveB: DraughtsEngineMoveInput<Bitboard>
): boolean {
  return (
    equalBitboards(moveA.origin, moveB.origin) &&
    equalBitboards(moveA.destination, moveB.destination) &&
    equalBitboards(moveA.captures, moveB.captures)
  );
}

export function compareRoute(
  routeA: readonly Bitboard[],
  routeB: readonly Bitboard[]
): boolean {
  return (
    routeA.length === routeB.length &&
    routeA.every((square, index) => equalBitboards(square, routeB[index]))
  );
}

export function formatBoard(board: DraughtsBoard1D) {
  const boardSize = Math.floor(Math.sqrt(board.length));
  const div = '-'.repeat(1 + boardSize * 4);
  let str = `${div}\n`;

  for (const [ref, square] of board.entries()) {
    // is start of row
    if (ref % boardSize === 0) {
      str += `|`;
    }

    // output square
    if (square.piece) {
      let char = square.piece.player === DraughtsPlayer.LIGHT ? 'x' : 'o';
      char = square.piece.king ? char.toUpperCase() : char;
      str += ` ${char} |`;
    } else {
      str += '   |';
    }

    // is end of row
    if (ref % boardSize === boardSize - 1) {
      str += ` \n${div}\n`;
    }
  }

  return str;
}

/** Fills in missing engine data. The stats are copied, so games never share them. */
export function withDefaults<TBitboard extends Bitboard>(
  defaults: DraughtsEngineData<TBitboard>,
  data?: Partial<DraughtsEngineData<TBitboard>>
): DraughtsEngineData<TBitboard> {
  return {
    ...defaults,
    ...data,
    stats: { ...defaults.stats, ...data?.stats },
  };
}
