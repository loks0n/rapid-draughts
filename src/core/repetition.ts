import { equalBitboards } from '../bitwise/bitboard';
import { Bitboard } from '../bitwise/types';
import { DraughtsEngineData } from './engine';

/** A position returns after four plies at the earliest */
const SHORTEST_CYCLE = 4;

/** Whether the position has occurred three times, with the same player to move */
export function isThreefoldRepetition<TBitboard extends Bitboard>({
  board,
  stats,
}: DraughtsEngineData<TBitboard>): boolean {
  if (
    stats.sinceCapture < 2 * SHORTEST_CYCLE ||
    stats.sinceNonKingAdvance < 2 * SHORTEST_CYCLE
  ) {
    return false;
  }

  let occurrences = 1;
  // Players alternate, so only every second position has the same one to move
  let position = stats.previous?.previous;
  while (position !== undefined) {
    if (
      equalBitboards(position.board.light, board.light) &&
      equalBitboards(position.board.dark, board.dark) &&
      equalBitboards(position.board.king, board.king)
    ) {
      occurrences++;
      if (occurrences === 3) return true;
    }
    position = position.previous?.previous;
  }
  return false;
}
