import {
  DraughtsEngineBoard,
  DraughtsEngineMove,
  DraughtsPlayer,
} from '../core/engine';
import {
  addCapture,
  EnglishDraughtsSides,
  getJumpers,
  visitCaptures,
} from '../english/move-generation';

type Capture = {
  readonly origin: number;
  readonly route: readonly number[];
  readonly taken: readonly number[];
  readonly isByKing: boolean;
};

/**
 * Pieces move and jump as in English Draughts, except that men can't capture
 * kings, so men and kings each see a different opponent.
 */
function getCapturingSides(
  player: DraughtsPlayer,
  { light, dark, king }: DraughtsEngineBoard<number>
): { men: EnglishDraughtsSides; kings: EnglishDraughtsSides } {
  const isLight = player === DraughtsPlayer.LIGHT;
  const own = isLight ? light : dark;
  const opponent = isLight ? dark : light;
  const ownMen = own & ~king;
  const ownKings = own & king;
  const empty = ~(light | dark);
  return {
    men: {
      forward: isLight ? ownMen : 0,
      backward: isLight ? 0 : ownMen,
      opponent: opponent & ~king,
      empty,
    },
    kings: { forward: ownKings, backward: ownKings, opponent, empty },
  };
}

export function hasCaptures(
  player: DraughtsPlayer,
  board: DraughtsEngineBoard<number>
): boolean {
  const { men, kings } = getCapturingSides(player, board);
  return (getJumpers(men) | getJumpers(kings)) !== 0;
}

/** Returns the captures with the highest rank, which are the only legal ones */
export function getCaptures(
  player: DraughtsPlayer,
  board: DraughtsEngineBoard<number>
): DraughtsEngineMove<number>[] {
  const { men, kings } = getCapturingSides(player, board);

  let best: Capture[] = [];
  const collect = (isByKing: boolean) => {
    visitCaptures(isByKing ? kings : men, (origin, route, taken) => {
      const capture = { origin, route, taken, isByKing };
      const rank =
        best.length === 0 ? 1 : rankCaptures(capture, best[0], board.king);
      if (rank < 0) return;
      if (rank > 0) best = [];
      best.push({ ...capture, route: route.slice(), taken: taken.slice() });
    });
  };
  collect(false);
  collect(true);

  const moves: DraughtsEngineMove<number>[] = [];
  for (const { origin, route, taken } of best) {
    addCapture(moves, origin, route, taken);
  }
  return moves;
}

/**
 * Positive when the first capture outranks the second, negative when the second
 * does, zero when they tie. Follows FID articles 1.1.6.6 to 1.1.6.10.
 */
function rankCaptures(first: Capture, second: Capture, king: number): number {
  // More captured pieces outranks fewer
  if (first.taken.length !== second.taken.length) {
    return first.taken.length - second.taken.length;
  }

  // Moving a king outranks moving a man
  if (first.isByKing !== second.isByKing) return first.isByKing ? 1 : -1;

  // More captured kings outranks fewer
  const isKing = (piece: number) => (piece & king) !== 0;
  const difference =
    first.taken.filter(isKing).length - second.taken.filter(isKing).length;
  if (difference !== 0) return difference;

  // Taking a king earlier outranks taking one later
  for (let index = 0; index < first.taken.length; index++) {
    const takesKing = isKing(first.taken[index]);
    if (takesKing !== isKing(second.taken[index])) return takesKing ? 1 : -1;
  }
  return 0;
}
