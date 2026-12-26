export type Variant = 'english' | 'italian' | 'international' | 'russian';

/** A library under test, driven through its public API */
export type Engine<State = any, Move = any> = {
  /** The npm package */
  name: string;
  language: 'TypeScript' | 'JavaScript';
  variant: Variant;
  /** Sets up the start position */
  start: () => State;
  moves: (state: State) => readonly Move[];
  /** Plays a move, and returns the state to continue from */
  play: (state: State, move: Move) => State;
  /** Takes back the last move, for libraries that change their state */
  undo?: (state: State) => void;
  /** Copies the game, for libraries that change it and can't take moves back */
  copy?: (state: State) => State;
  /**
   * The player to move, for libraries that play a multiple capture one jump at
   * a time. The turn is only over once this changes.
   */
  player?: (state: State) => unknown;
  isOver?: (state: State) => boolean;
  /** Finds the best move, looking a number of plies ahead */
  search?: (state: State, depth: number) => Move | Promise<Move>;
  /** How far the search looks, for libraries where this can't be changed */
  searchDepth?: number;
  /**
   * Describes a move in a way that is the same for every library, so that they
   * can play each other. See `toKey`.
   */
  key?: (move: Move, state: State) => string;
};

/**
 * Describes a move by its squares, numbered along each rank from the side of
 * the player that opens the game
 */
export function toKey(
  origin: number,
  destination: number,
  captures: readonly number[]
): string {
  const sorted = [...captures].sort((a, b) => a - b);
  return `${origin}-${destination}x${sorted.join()}`;
}

/** Returns the legal move with a key */
export function findMove(engine: Engine, state: any, key: string): any {
  const move = engine
    .moves(state)
    .find((candidate) => engine.key!(candidate, state) === key);
  if (move === undefined) throw new Error(`${engine.name} rejects ${key}`);
  return move;
}

/** A pseudorandom number generator with a seed (Mulberry32) */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let bits = Math.imul(state ^ (state >>> 15), 1 | state);
    bits = (bits + Math.imul(bits ^ (bits >>> 7), 61 | bits)) ^ bits;
    return ((bits ^ (bits >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Counts the lines of play of a depth. Every last move is played too. */
export function perft(engine: Engine, state: any, depth: number): number {
  if (depth === 0) return 1;
  const player = engine.player?.(state);
  let lines = 0;
  for (const move of engine.moves(state)) {
    const next = engine.play(engine.copy?.(state) ?? state, move);
    const isTurnOver = !engine.player || engine.player(next) !== player;
    lines += perft(engine, next, isTurnOver ? depth - 1 : depth);
    engine.undo?.(next);
  }
  return lines;
}

/** Plays a game with random moves, and returns the number of moves */
export function playRandomGame(
  engine: Engine,
  random: () => number,
  maxMoves: number
): number {
  let state = engine.start();
  for (let count = 0; count < maxMoves; count++) {
    if (engine.isOver?.(state)) return count;
    const moves = engine.moves(state);
    if (moves.length === 0) return count;
    state = engine.play(state, moves[Math.floor(random() * moves.length)]);
  }
  return maxMoves;
}
