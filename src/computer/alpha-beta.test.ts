import { assert, describe, test } from 'vitest';
import { isEmptyBitboard } from '../bitwise/bitboard';
import { Bitboard } from '../bitwise/types';
import { DraughtsEngine, DraughtsStatus } from '../core/engine';
import { evaluate as evaluateEnglish } from '../english/evaluation';
import { EnglishDraughtsEngineFactory } from '../english/engine';
import { EnglishDraughtsBitSquare as S } from '../english/utils';
import { evaluate as evaluateInternational } from '../international/computer';
import { InternationalDraughtsEngineFactory } from '../international/engine';
import { ItalianDraughtsEngineFactory } from '../italian/engine';
import { evaluate as evaluateRussian } from '../russian/computer';
import { RussianDraughtsEngineFactory } from '../russian/engine';
import { alphaBeta } from './alpha-beta';
import { SearchEvaluationFunction } from './computer';

/** Searches every line, without any of the shortcuts alpha-beta takes */
function minimax<TBitboard extends Bitboard>(
  engine: DraughtsEngine<TBitboard>,
  evaluate: SearchEvaluationFunction<TBitboard>,
  depth: number
): number {
  if (engine.status !== DraughtsStatus.PLAYING && depth > 0) {
    return evaluate(engine);
  }
  if (depth === 0) {
    const [move] = engine.moves;
    if (!move || isEmptyBitboard(move.captures)) return evaluate(engine);
  }
  return Math.max(
    ...engine.moves.map(
      (move) =>
        -minimax(engine.next(move), evaluate, depth === 0 ? 0 : depth - 1)
    )
  );
}

async function assertFindsBestMoves<TBitboard extends Bitboard>(
  setup: () => DraughtsEngine<TBitboard>,
  evaluationFunction: SearchEvaluationFunction<TBitboard>,
  maxDepth: number
) {
  let random = 1;
  for (let game = 0; game < 20; game++) {
    const engine = setup();
    for (let ply = 0; ply < game * 3; ply++) {
      if (engine.status !== DraughtsStatus.PLAYING) break;
      random = (random * 48271) % 2147483647;
      engine.move(engine.moves[random % engine.moves.length]);
    }
    if (engine.status !== DraughtsStatus.PLAYING) continue;

    const move = await alphaBeta({
      engine,
      options: { maxDepth, evaluationFunction },
    });
    assert.equal(
      -minimax(engine.next(move), evaluationFunction, maxDepth - 1),
      minimax(engine, evaluationFunction, maxDepth)
    );
  }
}

describe('alpha-beta finds the same score as minimax', () => {
  test('english', () =>
    assertFindsBestMoves(
      () => EnglishDraughtsEngineFactory.setup(),
      evaluateEnglish,
      4
    ));

  test('italian', () =>
    assertFindsBestMoves(
      () => ItalianDraughtsEngineFactory.setup(),
      evaluateEnglish,
      3
    ));

  test('international', () =>
    assertFindsBestMoves(
      () => InternationalDraughtsEngineFactory.setup(),
      evaluateInternational,
      2
    ));

  test('russian', () =>
    assertFindsBestMoves(
      () => RussianDraughtsEngineFactory.setup(),
      evaluateRussian,
      3
    ));
});

describe('alpha-beta', () => {
  test('avoids a draw when it is winning', async () => {
    const engine = EnglishDraughtsEngineFactory.setup({
      board: {
        light: S[11],
        dark: (S[21] | S[13] | S[17]) >>> 0,
        king: (S[11] | S[21] | S[13]) >>> 0,
      },
      stats: { sinceCapture: 79, sinceNonKingAdvance: 79 },
    });
    const move = await alphaBeta({
      engine,
      options: { maxDepth: 1, evaluationFunction: evaluateEnglish },
    });
    assert.equal(move.origin, S[17]);
  });

  test('throws when there are no moves', async () => {
    const engine = EnglishDraughtsEngineFactory.setup({
      board: { light: S[11], dark: 0, king: S[11] },
    });
    let error: unknown;
    await alphaBeta({
      engine,
      options: { maxDepth: 1, evaluationFunction: evaluateEnglish },
    }).catch((reason) => (error = reason));
    assert.instanceOf(error, Error);
  });
});
