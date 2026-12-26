import { BitwiseLongAlloc as Bitwise } from '../bitwise/long';
import { Long } from '../bitwise/types';
import { DraughtsEngineMove, DraughtsPlayer } from '../core/engine';
import type { InternationalDraughtsEngine } from './engine';
import Mask, { ALL_RAYS, DOWN_RAYS, UP_RAYS } from './mask';
import {
  hasSquare,
  InternationalDraughtsBitSquare as S,
  toSquares,
} from './utils';

export type InternationalDraughtsBoardIntermediates = {
  player: DraughtsPlayer;
  own: Long;
  opponent: Long;
  king: Long;
  empty: Long;
};

type Jump = {
  over: number;
  destination: number;
};

export class InternationalDraughtsMoveGenerator {
  private readonly intermediates: InternationalDraughtsBoardIntermediates;

  constructor(intermediates: InternationalDraughtsBoardIntermediates) {
    this.intermediates = intermediates;
  }

  /**
   * Returns every legal move. Capturing is mandatory, and only the captures
   * that take the most pieces are legal.
   */
  getMoves(): DraughtsEngineMove<Long>[] {
    const origins = toSquares(this.intermediates.own);

    let mostCaptures = 0;
    let captures: DraughtsEngineMove<Long>[] = [];
    for (const origin of origins) {
      const { count, moves } = this.getCapturesFromOrigin(origin);
      if (count === 0 || count < mostCaptures) continue;
      if (count > mostCaptures) {
        mostCaptures = count;
        captures = [];
      }
      captures.push(...moves);
    }
    if (mostCaptures > 0) return captures;

    return origins.flatMap((origin) => this.getStepsFromOrigin(origin));
  }

  /** Returns the non-capturing moves from a square */
  private getStepsFromOrigin(origin: number): DraughtsEngineMove<Long>[] {
    const { player, king, empty } = this.intermediates;
    const moves: DraughtsEngineMove<Long>[] = [];

    const isKing = hasSquare(king, origin);
    const forward = player === DraughtsPlayer.LIGHT ? UP_RAYS : DOWN_RAYS;

    for (const rays of isKing ? ALL_RAYS : forward) {
      for (const destination of rays[origin]) {
        if (!hasSquare(empty, destination)) break;
        moves.push({
          origin: S[origin],
          destination: S[destination],
          captures: Mask.EMPTY,
        });
        if (!isKing) break;
      }
    }

    return moves;
  }

  /** Returns the longest captures from a square, and how many pieces they take */
  private getCapturesFromOrigin(origin: number): {
    count: number;
    moves: DraughtsEngineMove<Long>[];
  } {
    const isKing = hasSquare(this.intermediates.king, origin);
    // The capturing piece may pass over, or land on, the square it came from
    const empty = Bitwise.or(this.intermediates.empty, S[origin]);

    let count = 0;
    // Different routes can take the same pieces to the same square. These are
    // the same move, so key by outcome.
    let moves = new Map<string, DraughtsEngineMove<Long>>();

    const search = (square: number, captures: Long, depth: number) => {
      // Captured pieces leave the board after the move ends. Until then they
      // block the way and cannot be jumped again.
      const opponent = Bitwise.and(
        this.intermediates.opponent,
        Bitwise.not(captures)
      );
      const jumps = getJumps(square, isKing, opponent, empty);

      for (const { over, destination } of jumps) {
        search(destination, Bitwise.or(captures, S[over]), depth + 1);
      }

      if (jumps.length > 0 || depth === 0 || depth < count) return;
      if (depth > count) {
        count = depth;
        moves = new Map();
      }
      moves.set(`${square}:${captures[0]}:${captures[1]}`, {
        origin: S[origin],
        destination: S[square],
        captures,
      });
    };
    search(origin, Mask.EMPTY, 0);

    return { count, moves: [...moves.values()] };
  }
}

/** Returns the single jumps from a square */
function getJumps(
  origin: number,
  isKing: boolean,
  opponent: Long,
  empty: Long
): Jump[] {
  const jumps: Jump[] = [];

  for (const rays of ALL_RAYS) {
    const ray = rays[origin];

    let index = 0;
    if (isKing) {
      while (index < ray.length && hasSquare(empty, ray[index])) index++;
    }
    // The last square of a ray has no square behind it to land on
    if (index >= ray.length - 1 || !hasSquare(opponent, ray[index])) continue;

    const over = ray[index];
    for (index++; index < ray.length; index++) {
      if (!hasSquare(empty, ray[index])) break;
      jumps.push({ over, destination: ray[index] });
      if (!isKing) break;
    }
  }

  return jumps;
}

export const InternationalDraughtsMoveGeneratorFactory = {
  fromEngine(
    engine: InternationalDraughtsEngine
  ): InternationalDraughtsMoveGenerator {
    const { player, board } = engine.data;
    const isLight = player === DraughtsPlayer.LIGHT;
    return new InternationalDraughtsMoveGenerator({
      player,
      own: isLight ? board.light : board.dark,
      opponent: isLight ? board.dark : board.light,
      king: board.king,
      empty: Bitwise.not(Bitwise.or(board.light, board.dark)),
    });
  },
};
