import {
  DraughtsComputerStrategyArgs,
  SearchEvaluationFunction,
} from './computer';
import { DraughtsEngine, DraughtsEngineMove } from '../core/engine';
import { isEmptyBitboard } from '../bitwise/bitboard';
import { Bitboard } from '../bitwise/types';
import { Bound, TranspositionTable } from './transposition-table';

export type AlphaBetaOptions<TBitboard extends Bitboard> = {
  /** How many moves to look ahead, counting each player's moves */
  maxDepth: number;
  /** Scores a position for the player to move. Infinity is a won game. */
  evaluationFunction: SearchEvaluationFunction<TBitboard>;
  /** Whether to look past the maximum depth until there are no captures */
  quiescence?: boolean;
};

/** Positions this close to the horizon are cheaper to search than look up */
const MIN_TABLE_DEPTH = 2;
const MAX_TABLE_BITS = 16;

export async function alphaBeta<TBitboard extends Bitboard>({
  options,
  engine,
}: DraughtsComputerStrategyArgs<
  TBitboard,
  AlphaBetaOptions<TBitboard>
>): Promise<DraughtsEngineMove<TBitboard>> {
  return new AlphaBetaSearch(options).findBestMove(engine);
}

class AlphaBetaSearch<TBitboard extends Bitboard> {
  private readonly maxDepth: number;
  private readonly evaluate: SearchEvaluationFunction<TBitboard>;
  private readonly quiescence: boolean;
  private readonly table: TranspositionTable<TBitboard>;

  /** The depth of the current search */
  private searchDepth = 0;

  constructor({
    maxDepth,
    evaluationFunction,
    quiescence = true,
  }: AlphaBetaOptions<TBitboard>) {
    this.maxDepth = maxDepth;
    this.evaluate = evaluationFunction;
    this.quiescence = quiescence;
    this.table = new TranspositionTable(
      Math.min(MAX_TABLE_BITS, 2 + maxDepth * 2)
    );
  }

  /**
   * Searches one move deeper at a time. The earlier searches pay for
   * themselves, as they find which moves to try first in the later ones. They
   * also find the quickest win, and the slowest loss.
   */
  findBestMove(
    engine: DraughtsEngine<TBitboard>
  ): DraughtsEngineMove<TBitboard> {
    let { moves } = engine;
    if (moves.length === 0) throw new Error('no available moves');

    for (let depth = 1; depth <= this.maxDepth; depth++) {
      this.searchDepth = depth;
      let alpha = Number.NEGATIVE_INFINITY;
      let best = -1;

      for (const [index, move] of moves.entries()) {
        const score = -this.search(
          engine.next(move),
          Number.NEGATIVE_INFINITY,
          -alpha,
          depth - 1
        );
        if (score > alpha) {
          alpha = score;
          best = index;
        }
      }

      // Every move loses, so keep the one that held out the longest
      if (best === -1) break;
      moves = moveToFront(moves, best);
      if (alpha === Number.POSITIVE_INFINITY) break;
    }

    return moves[0];
  }

  /** Returns the score for the player to move, clamped between alpha and beta */
  private search(
    engine: DraughtsEngine<TBitboard>,
    alpha: number,
    beta: number,
    depth: number
  ): number {
    if (depth === 0) {
      return this.quiescence
        ? this.searchCaptures(engine, alpha, beta)
        : clamp(this.evaluate(engine), alpha, beta);
    }
    if (engine.isDraw()) return clamp(this.evaluate(engine), alpha, beta);

    let firstIndex = 0;
    if (depth >= MIN_TABLE_DEPTH) {
      const slot = this.table.slot(engine.data);
      if (this.table.has(slot)) {
        const score = this.table.score(
          slot,
          this.searchDepth,
          depth,
          alpha,
          beta
        );
        if (score !== undefined) return score;
        firstIndex = this.table.moveIndex(slot);
      }
    }

    // Generating moves as they are needed saves work when there is a cutoff
    const moves =
      firstIndex > 0
        ? moveToFront(engine.moves, firstIndex)
        : engine.generateMoves();

    let bound = Bound.UPPER;
    let best = 0;
    let count = 0;
    for (const move of moves) {
      const score = -this.search(engine.next(move), -beta, -alpha, depth - 1);
      if (score > alpha) {
        alpha = score;
        best = count;
        bound = Bound.EXACT;
      }
      count++;
      if (score >= beta) {
        bound = Bound.LOWER;
        break;
      }
    }
    // The player to move has lost
    if (count === 0) return clamp(this.evaluate(engine), alpha, beta);

    if (depth >= MIN_TABLE_DEPTH) {
      this.table.store(
        engine.data,
        this.searchDepth,
        depth,
        bound,
        alpha,
        // Undo the reordering
        best === 0 ? firstIndex : best <= firstIndex ? best - 1 : best
      );
    }
    return alpha;
  }

  /** Plays out captures, which are mandatory, then evaluates the position */
  private searchCaptures(
    engine: DraughtsEngine<TBitboard>,
    alpha: number,
    beta: number
  ): number {
    let isCapture = false;
    for (const move of engine.generateMoves()) {
      if (isEmptyBitboard(move.captures)) break;
      isCapture = true;
      const score = -this.searchCaptures(engine.next(move), -beta, -alpha);
      if (score >= beta) return beta;
      alpha = Math.max(score, alpha);
    }
    return isCapture ? alpha : clamp(this.evaluate(engine), alpha, beta);
  }
}

function clamp(score: number, alpha: number, beta: number): number {
  return Math.max(alpha, Math.min(beta, score));
}

function moveToFront<T>(items: readonly T[], index: number): T[] {
  return [items[index], ...items.slice(0, index), ...items.slice(index + 1)];
}
