import { BitwiseNumber } from '../bitwise/number';
import { DraughtsEngineMove, DraughtsPlayer } from '../core/engine';
import {
  EnglishDraughtsMoveGenerator,
  JumpChain,
  toEngineMoves,
} from '../english/move-generation';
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

type RankedChain = JumpChain & { originIsKing: boolean };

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
      opponent: opponent & ~opponentKing,
      empty,
    });
    const kings = new EnglishDraughtsMoveGenerator({
      forward: king,
      backward: king,
      opponent,
      empty,
    });

    const chains = [
      ...getRankedChains(men, false),
      ...getRankedChains(kings, true),
    ];
    return toEngineMoves(keepLegalChains(chains, opponentKing));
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

function getRankedChains(
  generator: EnglishDraughtsMoveGenerator,
  originIsKing: boolean
): RankedChain[] {
  return BitwiseNumber.decompose(generator.getJumpers()).flatMap((origin) =>
    generator.getJumpChains(origin).map((chain) => ({ ...chain, originIsKing }))
  );
}

function keepLegalChains(
  chains: RankedChain[],
  opponentKing: number
): RankedChain[] {
  let best: RankedChain[] = [];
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
  first: RankedChain,
  second: RankedChain,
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
