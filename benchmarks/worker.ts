/**
 * Runs one benchmark for one engine, and prints the result as JSON. Every
 * measurement gets its own process, as code that has already run with another
 * engine is compiled differently.
 */
import {
  createRandom,
  findMove,
  perft,
  playRandomGame,
  type Engine,
} from './engine.ts';
import { rapidEngines, rapidGames } from './engines/rapid-draughts.ts';

const DURATION = 3_000;
const MAX_GAME_LENGTH = 200;
const MAX_PERFT_DEPTH = 7;
const OPENING_COUNT = 10;
const OPENING_LENGTH = 10;

const [benchmark, variant, name, ...parameters] = process.argv.slice(2);

const isVariant = (engine: Engine) => engine.variant === variant;
const [rapidEngine] = rapidEngines.filter(isVariant);
const [rapidGame] = rapidGames.filter(isVariant);

const isRapid = name === 'rapid-draughts';
const rivals = isRapid ? [] : (await import('./engines/rivals.ts')).rivals;
const rival = rivals.find(
  (engine) => isVariant(engine) && engine.name === name
);

/** Lines of play that lead to different positions, as keys of moves */
function createOpenings(count: number, length: number): string[][] {
  const random = createRandom(1);
  return Array.from({ length: count }, () => {
    const state = rapidGame.start();
    return Array.from({ length }, () => {
      const moves = rapidGame.moves(state);
      const move = moves[Math.floor(random() * moves.length)];
      const key = rapidGame.key!(move, state);
      rapidGame.play(state, move);
      return key;
    });
  });
}

function playOpening(engine: Engine, opening: readonly string[]): any {
  return opening.reduce(
    (state, key) => engine.play(state, findMove(engine, state, key)),
    engine.start()
  );
}

/** Repeats a task for a while, and returns the best rate per second */
function measure(task: () => number): number {
  let best = 0;
  const end = performance.now() + DURATION;
  do {
    const start = performance.now();
    const count = task();
    best = Math.max(best, (count / (performance.now() - start)) * 1000);
  } while (performance.now() < end);
  return best;
}

const benchmarks = {
  /** Lines of play counted per second */
  perft() {
    const engine = rival ?? rapidEngine;
    const counts: number[] = [];
    let duration = 0;
    // Go deep enough to compare the rules, and to measure reliably
    while (duration < 200 && counts.length < MAX_PERFT_DEPTH) {
      const start = performance.now();
      counts.push(perft(engine, engine.start(), counts.length + 1));
      duration = performance.now() - start;
    }
    const rate = measure(() => perft(engine, engine.start(), counts.length));
    return { rate, counts };
  },

  /** Compares the legal moves in every position of random games */
  rules() {
    const random = createRandom(1);
    const keysOf = (engine: Engine, state: any) =>
      new Set(engine.moves(state).map((move) => engine.key!(move, state)));
    let positions = 0;
    let differences = 0;
    const end = performance.now() + DURATION;
    while (performance.now() < end) {
      let game = rapidGame.start();
      let state = rival!.start();
      while (game.status === 'playing') {
        const keys = keysOf(rapidGame, game);
        const rivalKeys = keysOf(rival!, state);
        const shared = [...keys].filter((key) => rivalKeys.has(key));
        positions++;
        if (keys.size !== rivalKeys.size || keys.size !== shared.length) {
          differences++;
        }
        if (shared.length === 0) break;
        const key = shared[Math.floor(random() * shared.length)];
        game = rapidGame.play(game, findMove(rapidGame, game, key));
        state = rival!.play(state, findMove(rival!, state, key));
      }
    }
    return { positions, differences };
  },

  /** Moves played per second in games with random moves */
  games() {
    const engine = rival ?? rapidGame;
    let seed = 0;
    let count = 0;
    const start = performance.now();
    let warm = start;
    do {
      count += playRandomGame(engine, createRandom(++seed), MAX_GAME_LENGTH);
      if (warm === start && performance.now() - start > DURATION / 3) {
        warm = performance.now();
        count = 0;
      }
    } while (performance.now() - start < DURATION);
    return { rate: (count / (performance.now() - warm)) * 1000, games: seed };
  },

  /** Average milliseconds to find a move, looking a number of plies ahead */
  async search() {
    const depth = Number(parameters[0]);
    const engine = rival ?? rapidGame;
    const states = createOpenings(OPENING_COUNT, OPENING_LENGTH).map(
      (opening) => playOpening(engine, opening)
    );
    let best = Infinity;
    const end = performance.now() + DURATION;
    let round = 0;
    do {
      const start = performance.now();
      for (const state of states) await engine.search!(state, depth);
      best = Math.min(best, (performance.now() - start) / states.length);
    } while (++round < 2 || performance.now() < end);
    return { duration: best };
  },

  /** Games between rapid-draughts and a rival */
  async match() {
    const [openingCount, depth, rivalDepth] = parameters.map(Number);
    const players = [rapidGame, rival!];
    const depths = [depth, rivalDepth];
    const durations = [0, 0];
    const moveCounts = [0, 0];
    const result = { wins: 0, draws: 0, losses: 0, illegal: 0 };

    for (const opening of createOpenings(openingCount, 4)) {
      for (const first of [0, 1]) {
        const states = players.map((engine) => playOpening(engine, opening));
        const [game] = states;
        let turn = first;
        let length = 0;
        let isIllegal = false;
        while (game.status === 'playing' && length++ < MAX_GAME_LENGTH) {
          const engine = players[turn];
          const start = performance.now();
          const move = await engine.search!(states[turn], depths[turn]);
          durations[turn] += performance.now() - start;
          moveCounts[turn]++;
          const key = engine.key!(move, states[turn]);
          try {
            players.forEach((player, index) => {
              const legalMove = findMove(player, states[index], key);
              states[index] = player.play(states[index], legalMove);
            });
          } catch {
            // The engines disagree on the rules
            isIllegal = true;
            break;
          }
          turn = 1 - turn;
        }
        // The player to move has lost
        if (isIllegal) result.illegal++;
        else if (!game.status.endsWith('won')) result.draws++;
        else if (turn === 1) result.wins++;
        else result.losses++;
      }
    }
    return {
      ...result,
      duration: durations[0] / moveCounts[0],
      rivalDuration: durations[1] / moveCounts[1],
    };
  },
};

const result = await benchmarks[benchmark as keyof typeof benchmarks]();
console.log(JSON.stringify(result));
