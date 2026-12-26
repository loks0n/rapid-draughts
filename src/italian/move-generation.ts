import { BitwiseNumber } from '../bitwise/number';
import { DraughtsEngineMove, DraughtsPlayer } from '../core/engine';
import { compareMove } from '../core/utils';
import { EnglishDraughtsMoveGenerator } from '../english/move-generation';
import { ItalianDraughtsEngine } from './engine';

export type ItalianDraughtsBoardIntermediates = {
  /** Own men that move up the board */
  forwardMen: number;
  /** Own men that move down the board */
  backwardMen: number;
  king: number;
  opponent: number;
  opponentKing: number;
  empty: number;
};

type CaptureChain = {
  origin: number;
  destination: number;
  originIsKing: boolean;
  orderedCaptures: number[];
};

/**
 * Pieces move and jump as in English Draughts, except that men can't capture
 * kings, and that only the highest ranked captures are legal.
 */
export class ItalianDraughtsMoveGenerator {
  private readonly intermediates: ItalianDraughtsBoardIntermediates;

  constructor(intermediates: ItalianDraughtsBoardIntermediates) {
    this.intermediates = intermediates;
  }

  /** Returns the legal captures */
  getJumps(): DraughtsEngineMove<number>[] {
    const { forwardMen, backwardMen, king, opponent, opponentKing, empty } =
      this.intermediates;

    const men = new EnglishDraughtsMoveGenerator({
      forward: forwardMen,
      backward: backwardMen,
      opponent: BitwiseNumber.and(opponent, BitwiseNumber.not(opponentKing)),
      empty,
    });
    const kings = new EnglishDraughtsMoveGenerator({
      forward: king,
      backward: king,
      opponent,
      empty,
    });
    // A king can pass over, or land on, the square it came from. Men only
    // capture forwards, so they never get back to theirs.
    const kingsFrom = (origin: number) =>
      new EnglishDraughtsMoveGenerator({
        forward: king,
        backward: king,
        opponent,
        empty: BitwiseNumber.or(empty, origin),
      });

    const chains = [
      ...BitwiseNumber.decompose(men.getJumpers()).flatMap((origin) =>
        getCaptureChains(men, origin, false)
      ),
      ...BitwiseNumber.decompose(kings.getJumpers()).flatMap((origin) =>
        getCaptureChains(kingsFrom(origin), origin, true)
      ),
    ];

    return deduplicateMoves(
      keepLegalChains(chains, opponentKing).map(chainToEngineMove)
    );
  }

  /** Returns the non-capturing moves */
  getSteps(): DraughtsEngineMove<number>[] {
    const { forwardMen, backwardMen, king, opponent, empty } =
      this.intermediates;
    const generator = new EnglishDraughtsMoveGenerator({
      forward: BitwiseNumber.or(forwardMen, king),
      backward: BitwiseNumber.or(backwardMen, king),
      opponent,
      empty,
    });
    return BitwiseNumber.decompose(generator.getMovers()).flatMap((mover) =>
      generator.getMovesFromOrigin(mover)
    );
  }
}

/** Returns every complete capture from a square, in the order pieces are taken */
function getCaptureChains(
  generator: EnglishDraughtsMoveGenerator,
  origin: number,
  originIsKing: boolean
): CaptureChain[] {
  const chains: CaptureChain[] = [];

  const search = (
    board: EnglishDraughtsMoveGenerator,
    square: number,
    orderedCaptures: number[]
  ) => {
    const jumps = board.getSingleJumpFromOrigin(square);
    for (const jump of jumps) {
      search(board.applyUnfinishedCapture(jump), jump.destination, [
        ...orderedCaptures,
        jump.captures,
      ]);
    }
    if (jumps.length === 0 && orderedCaptures.length > 0) {
      chains.push({
        origin,
        destination: square,
        originIsKing,
        orderedCaptures,
      });
    }
  };
  search(generator, origin, []);

  return chains;
}

function keepLegalChains(
  chains: CaptureChain[],
  opponentKing: number
): CaptureChain[] {
  let best: CaptureChain[] = [];
  for (const chain of chains) {
    const rank =
      best.length === 0 ? 1 : rankCaptureChains(chain, best[0], opponentKing);
    if (rank > 0) best = [chain];
    else if (rank === 0) best.push(chain);
  }
  return best;
}

/**
 * Positive when the first chain outranks the second, negative when the second
 * does, zero when they tie. Follows FID articles 1.1.6.6 to 1.1.6.10.
 */
function rankCaptureChains(
  first: CaptureChain,
  second: CaptureChain,
  opponentKing: number
): number {
  // More captured pieces outranks fewer
  if (first.orderedCaptures.length !== second.orderedCaptures.length) {
    return first.orderedCaptures.length - second.orderedCaptures.length;
  }

  // Moving a king outranks moving a man
  if (first.originIsKing !== second.originIsKing) {
    return first.originIsKing ? 1 : -1;
  }

  // More captured kings outranks fewer
  const isKing = (capture: number) =>
    BitwiseNumber.and(capture, opponentKing) !== 0;
  const firstKings = first.orderedCaptures.map(isKing);
  const secondKings = second.orderedCaptures.map(isKing);
  const kingCountDifference =
    firstKings.filter(Boolean).length - secondKings.filter(Boolean).length;
  if (kingCountDifference !== 0) return kingCountDifference;

  // Taking a king earlier in the chain outranks taking one later
  for (const [index, takesKing] of firstKings.entries()) {
    if (takesKing !== secondKings[index]) return takesKing ? 1 : -1;
  }

  return 0;
}

function chainToEngineMove(chain: CaptureChain): DraughtsEngineMove<number> {
  return {
    origin: chain.origin,
    destination: chain.destination,
    captures: chain.orderedCaptures.reduce((a, b) => BitwiseNumber.or(a, b)),
  };
}

/** Different capture paths may produce the same engine move */
function deduplicateMoves(
  moves: DraughtsEngineMove<number>[]
): DraughtsEngineMove<number>[] {
  return moves.filter(
    (move, index) =>
      moves.findIndex((other) => compareMove(move, other)) === index
  );
}

export const ItalianDraughtsMoveGeneratorFactory = {
  fromEngine(engine: ItalianDraughtsEngine): ItalianDraughtsMoveGenerator {
    const { player, board } = engine.data;
    const isLight = player === DraughtsPlayer.LIGHT;
    const own = isLight ? board.light : board.dark;
    const opponent = isLight ? board.dark : board.light;
    const men = BitwiseNumber.and(own, BitwiseNumber.not(board.king));

    return new ItalianDraughtsMoveGenerator({
      forwardMen: isLight ? men : 0,
      backwardMen: isLight ? 0 : men,
      king: BitwiseNumber.and(own, board.king),
      opponent,
      opponentKing: BitwiseNumber.and(opponent, board.king),
      empty: BitwiseNumber.not(BitwiseNumber.or(board.light, board.dark)),
    });
  },
};
