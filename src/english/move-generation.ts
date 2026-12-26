import { BitwiseNumber } from '../bitwise/number';
import {
  DraughtsEngineMove,
  DraughtsPlayer,
  NO_INTERMEDIATES,
} from '../core/engine';
import { compareMove } from '../core/utils';
import { EnglishDraughtsEngine } from './engine';
import Mask from './mask';

export type EnglishDraughtsBoardIntermediates = {
  /** Own pieces that move up the board */
  forward: number;
  /** Own pieces that move down the board */
  backward: number;
  opponent: number;
  empty: number;
};

/** A complete capture, with the pieces in the order they are taken */
export type JumpChain = DraughtsEngineMove<number> & {
  readonly orderedCaptures: readonly number[];
};

type Direction = {
  /** The squares that have a neighbour in this direction */
  readonly mask: number;
  /** The left rotation that moves a piece one square in this direction */
  readonly shift: number;
};

const FORWARD: readonly Direction[] = [
  { mask: Mask.FORWARD_LEFT, shift: 7 },
  { mask: Mask.FORWARD_RIGHT, shift: 1 },
];
const BACKWARD: readonly Direction[] = [
  { mask: Mask.BACKWARD_LEFT, shift: 31 },
  { mask: Mask.BACKWARD_RIGHT, shift: 25 },
];
const BOTH = [...FORWARD, ...BACKWARD];

const { rotLeft, rotRight } = BitwiseNumber;

export class EnglishDraughtsMoveGenerator {
  private readonly forward: number;
  private readonly backward: number;
  private readonly opponent: number;
  private readonly empty: number;

  constructor(intermediates: EnglishDraughtsBoardIntermediates) {
    this.forward = intermediates.forward;
    this.backward = intermediates.backward;
    this.opponent = intermediates.opponent;
    this.empty = intermediates.empty;
  }

  /** Returns the pieces that can capture */
  getJumpers(): number {
    let jumpers = 0;
    for (const { mask, shift } of FORWARD) {
      const captures = rotRight(this.empty, shift) & this.opponent & mask;
      jumpers |= rotRight(captures, shift) & this.forward & mask;
    }
    for (const { mask, shift } of BACKWARD) {
      const captures = rotRight(this.empty, shift) & this.opponent & mask;
      jumpers |= rotRight(captures, shift) & this.backward & mask;
    }
    return jumpers >>> 0;
  }

  /** Returns the pieces that can move without capturing */
  getMovers(): number {
    let movers = 0;
    for (const { mask, shift } of FORWARD) {
      movers |= rotRight(this.empty, shift) & this.forward & mask;
    }
    for (const { mask, shift } of BACKWARD) {
      movers |= rotRight(this.empty, shift) & this.backward & mask;
    }
    return movers >>> 0;
  }

  getMovesFromOrigin(origin: number): DraughtsEngineMove<number>[] {
    const moves: DraughtsEngineMove<number>[] = [];
    for (const { mask, shift } of this.getDirections(origin)) {
      const destination = (rotLeft(origin & mask, shift) & this.empty) >>> 0;
      if (destination === 0) continue;
      moves.push({
        origin,
        destination,
        captures: 0,
        intermediates: NO_INTERMEDIATES,
      });
    }
    return moves;
  }

  getJumpsFromOrigin(origin: number): DraughtsEngineMove<number>[] {
    return toEngineMoves(this.getJumpChains(origin));
  }

  /** Returns every route a piece can capture by, each as long as it can be */
  getJumpChains(origin: number): JumpChain[] {
    const directions = this.getDirections(origin);
    // The jumping piece can pass over, or land on, the square it came from
    const empty = this.empty | origin;
    const chains: JumpChain[] = [];
    const orderedCaptures: number[] = [];
    const route: number[] = [];

    const search = (square: number, captures: number) => {
      const opponent = this.opponent & ~captures;
      let isComplete = true;

      for (const { mask, shift } of directions) {
        const capture = rotLeft(square & mask, shift) & opponent;
        const landing = (rotLeft(capture & mask, shift) & empty) >>> 0;
        if (landing === 0) continue;

        isComplete = false;
        orderedCaptures.push(capture >>> 0);
        route.push(landing);
        search(landing, captures | capture);
        orderedCaptures.pop();
        route.pop();
      }

      if (isComplete && captures !== 0) {
        chains.push({
          origin,
          destination: square,
          captures: captures >>> 0,
          intermediates:
            route.length > 1 ? route.slice(0, -1) : NO_INTERMEDIATES,
          orderedCaptures: orderedCaptures.slice(),
        });
      }
    };
    search(origin, 0);

    return chains;
  }

  private getDirections(origin: number): readonly Direction[] {
    if ((origin & this.forward) === 0) return BACKWARD;
    return (origin & this.backward) === 0 ? FORWARD : BOTH;
  }
}

/** Drops routes that take the same pieces to the same square as another */
export function toEngineMoves(
  chains: readonly JumpChain[]
): DraughtsEngineMove<number>[] {
  const moves: DraughtsEngineMove<number>[] = [];
  for (const chain of chains) {
    if (moves.some((move) => compareMove(move, chain))) continue;
    const { origin, destination, captures, intermediates } = chain;
    moves.push({ origin, destination, captures, intermediates });
  }
  return moves;
}

export const EnglishDraughtsMoveGeneratorFactory = {
  fromEngine(engine: EnglishDraughtsEngine): EnglishDraughtsMoveGenerator {
    const { player, board } = engine.data;
    const isLight = player === DraughtsPlayer.LIGHT;
    return new EnglishDraughtsMoveGenerator({
      forward: isLight ? board.light : board.dark & board.king,
      backward: isLight ? board.light & board.king : board.dark,
      opponent: isLight ? board.dark : board.light,
      empty: ~(board.light | board.dark),
    });
  },
};
