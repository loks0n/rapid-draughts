import { Bitboard } from '../bitwise/types';
import { DraughtsEngineData, DraughtsPlayer } from '../core/engine';

export enum Bound {
  EXACT = 1,
  /** The true score is at least the stored score */
  LOWER = 2,
  /** The true score is at most the stored score */
  UPPER = 3,
}

const KEY_WORDS = 7;

/**
 * A fixed size table of searched positions, keyed by the whole position so
 * that a hash collision can't return the wrong entry. New entries replace old.
 */
export class TranspositionTable<TBitboard extends Bitboard> {
  private readonly mask: number;
  private readonly keys: Int32Array;
  private readonly scores: Float64Array;
  private readonly bounds: Uint8Array;
  private readonly depths: Uint8Array;
  private readonly searches: Uint8Array;
  private readonly moveIndexes: Uint16Array;

  /** The key of the last position looked up */
  private readonly key = new Int32Array(KEY_WORDS);

  /**
   * @param bits The table holds 2 ** bits positions
   */
  constructor(bits: number) {
    const size = 1 << bits;
    this.mask = size - 1;
    this.keys = new Int32Array(size * KEY_WORDS);
    this.scores = new Float64Array(size);
    this.bounds = new Uint8Array(size);
    this.depths = new Uint8Array(size);
    this.searches = new Uint8Array(size);
    this.moveIndexes = new Uint16Array(size);
  }

  /** Returns the slot that a position is, or would be, stored in */
  slot({ player, board }: DraughtsEngineData<TBitboard>): number {
    const { key } = this;
    writeWords(key, 0, board.light);
    writeWords(key, 2, board.dark);
    writeWords(key, 4, board.king);
    key[6] = player === DraughtsPlayer.LIGHT ? 1 : 2;

    let hash = 0;
    for (let index = 0; index < KEY_WORDS; index++) {
      hash = Math.imul(hash ^ key[index], 0x9e3779b1);
      hash ^= hash >>> 15;
    }
    return hash & this.mask;
  }

  /** Whether a slot holds the position last passed to `slot` */
  has(slot: number): boolean {
    const offset = slot * KEY_WORDS;
    for (let index = 0; index < KEY_WORDS; index++) {
      if (this.keys[offset + index] !== this.key[index]) return false;
    }
    return true;
  }

  /** Which move was best, or caused a cutoff, as an index of the moves */
  moveIndex(slot: number): number {
    return this.moveIndexes[slot];
  }

  /**
   * Returns the score if it settles the window, otherwise undefined. Scores are
   * only reused within a search and at the same depth, so that the same number
   * of moves has been played and the draw counters agree.
   */
  score(
    slot: number,
    search: number,
    depth: number,
    alpha: number,
    beta: number
  ): number | undefined {
    if (this.searches[slot] !== search || this.depths[slot] !== depth) return;

    const score = this.scores[slot];
    switch (this.bounds[slot]) {
      case Bound.EXACT:
        return Math.max(alpha, Math.min(beta, score));
      case Bound.LOWER:
        return score >= beta ? beta : undefined;
      case Bound.UPPER:
        return score <= alpha ? alpha : undefined;
      default:
        return undefined;
    }
  }

  store(
    data: DraughtsEngineData<TBitboard>,
    search: number,
    depth: number,
    bound: Bound,
    score: number,
    moveIndex: number
  ) {
    const slot = this.slot(data);
    this.keys.set(this.key, slot * KEY_WORDS);
    this.searches[slot] = search;
    this.depths[slot] = depth;
    this.bounds[slot] = bound;
    this.scores[slot] = score;
    this.moveIndexes[slot] = moveIndex;
  }
}

function writeWords(key: Int32Array, offset: number, bitboard: Bitboard) {
  if (typeof bitboard === 'number') {
    key[offset] = bitboard;
  } else {
    key[offset] = bitboard.low;
    key[offset + 1] = bitboard.high;
  }
}
