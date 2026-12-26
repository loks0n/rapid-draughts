import { describe, beforeEach, test, assert } from 'vitest';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import {
  EnglishDraughtsEngineFactory as EngineFactory,
  EnglishDraughtsEngine,
} from './engine';

import { EnglishDraughtsBitSquare as S } from './utils';
import { BitwiseNumber } from '../bitwise/number';

/* We use the following bitboard layout for English Draughts
 *
 *   11  05  31  25
 * 10  04  30  24
 *   03  29  23  17
 * 02  28  22  16
 *   27  21  15  09
 * 26  20  14  08
 *   19  13  07  01
 * 18  12  06  00
 *
 * Access the uint32 value of a square with S[n]
 *
 * A move forward to the left is a rotate left 7 bits.
 * A move forward to the right is a rotate left 1 bit.
 */

describe('possible openings', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup();
  });

  test('correct dark moves', () => {
    assert.equal(engine.data.player, DraughtsPlayer.DARK);
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[3],
        destination: S[2],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[3],
        destination: S[28],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[29],
        destination: S[28],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[29],
        destination: S[22],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[23],
        destination: S[22],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[23],
        destination: S[16],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[17],
        destination: S[16],
        captures: 0,
        intermediates: [],
      },
    ]);
  });

  test('correct board after move', () => {
    engine.move({
      origin: S[3],
      destination: S[2],
      captures: 0,
    });
    assert.equal(engine.data.player, DraughtsPlayer.LIGHT);

    assert.equal(
      engine.data.board.dark,
      (S[2] |
        S[29] |
        S[23] |
        S[17] |
        S[10] |
        S[4] |
        S[30] |
        S[24] |
        S[11] |
        S[5] |
        S[31] |
        S[25]) >>>
        0
    );
    assert.equal(engine.data.board.king, 0);
  });

  test('correct light moves', () => {
    engine.move({
      origin: S[3],
      destination: S[2],
      captures: 0,
    });
    assert.equal(engine.data.player, DraughtsPlayer.LIGHT);
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[26],
        destination: S[27],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[20],
        destination: S[27],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[20],
        destination: S[21],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[14],
        destination: S[21],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[14],
        destination: S[15],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[8],
        destination: S[15],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[8],
        destination: S[9],
        captures: 0,
        intermediates: [],
      },
    ]);
  });
});

describe('simple move', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[21] | S[0],
        dark: S[24],
        king: 0,
      },
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[24],
        destination: S[23],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[24],
        destination: S[17],
        captures: 0,
        intermediates: [],
      },
    ]);
  });

  test('correct board after move', () => {
    engine.move({
      origin: S[24],
      destination: S[23],
      captures: 0,
    });
    assert.equal(engine.data.board.light, S[21] | S[0]);
    assert.equal(engine.data.board.dark, S[23]);
    assert.equal(engine.data.board.king, 0);
  });
});

describe('tricky move', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[30],
        dark: S[21],
        king: 0,
      },
      player: DraughtsPlayer.LIGHT,
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[30],
        destination: S[31],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[30],
        destination: S[5],
        captures: 0,
        intermediates: [],
      },
    ]);
  });
});

describe('tricky move 2', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[12],
        dark: S[31],
        king: 0,
      },
      player: DraughtsPlayer.DARK,
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[31],
        destination: S[30],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[31],
        destination: S[24],
        captures: 0,
        intermediates: [],
      },
    ]);
  });
});

describe('simple jump', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[21] | S[0],
        dark: S[22],
        king: 0,
      },
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[22],
        destination: S[20],
        captures: S[21],
        intermediates: [],
      },
    ]);
  });
});

describe('jump and become king', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[17],
        dark: S[24] | S[14],
        king: 0,
      },
      player: DraughtsPlayer.LIGHT,
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[17],
        destination: S[31],
        captures: S[24],
        intermediates: [],
      },
    ]);
  });
});

describe('move king', () => {
  let engine: EnglishDraughtsEngine;

  beforeEach(() => {
    engine = EngineFactory.setup({
      board: {
        light: S[11],
        dark: BitwiseNumber.or(S[24], S[14]),
        king: S[11],
      },
      player: DraughtsPlayer.LIGHT,
    });
  });

  test('correct moves', () => {
    assert.sameDeepMembers(engine.moves, [
      {
        origin: S[11],
        destination: S[10],
        captures: 0,
        intermediates: [],
      },
      {
        origin: S[11],
        destination: S[4],
        captures: 0,
        intermediates: [],
      },
    ]);

    engine.move({
      origin: S[11],
      destination: S[4],
      captures: 0,
    });

    assert.equal(engine.data.board.light, S[4]);
    assert.equal(engine.data.board.dark, BitwiseNumber.or(S[24], S[14]));
    assert.equal(engine.data.board.king, S[4]);
  });
});

describe('draw counters', () => {
  const stats = { sinceCapture: 78, sinceNonKingAdvance: 78 };

  test('a man move resets sinceNonKingAdvance', () => {
    const engine = EngineFactory.setup({ stats });
    engine.move({ origin: S[3], destination: S[2], captures: 0 });
    assert.equal(engine.data.stats.sinceCapture, 79);
    assert.equal(engine.data.stats.sinceNonKingAdvance, 0);
    assert.equal(engine.status, DraughtsStatus.PLAYING);
  });

  test('a move that crowns a man resets sinceNonKingAdvance', () => {
    const engine = EngineFactory.setup({
      player: DraughtsPlayer.LIGHT,
      board: { light: S[24], dark: S[0], king: 0 },
      stats,
    });
    engine.move({ origin: S[24], destination: S[25], captures: 0 });
    assert.equal(engine.data.board.king, S[25]);
    assert.equal(engine.data.stats.sinceNonKingAdvance, 0);
  });

  test('a king move increments sinceNonKingAdvance', () => {
    const engine = EngineFactory.setup({
      player: DraughtsPlayer.LIGHT,
      board: { light: S[21], dark: S[25], king: S[21] },
      stats,
    });
    engine.move({ origin: S[21], destination: S[22], captures: 0 });
    assert.equal(engine.data.stats.sinceCapture, 79);
    assert.equal(engine.data.stats.sinceNonKingAdvance, 79);
  });

  const shuffle = [
    { origin: S[0], destination: S[1], captures: 0 },
    { origin: S[11], destination: S[10], captures: 0 },
    { origin: S[1], destination: S[0], captures: 0 },
    { origin: S[10], destination: S[11], captures: 0 },
  ];
  const kings = {
    player: DraughtsPlayer.LIGHT,
    board: { light: S[0], dark: S[11], king: BitwiseNumber.or(S[0], S[11]) },
  };

  test('the game is drawn after 40 king moves by each player', () => {
    const engine = EngineFactory.setup({ ...kings, stats });
    engine.move(shuffle[0]);
    assert.equal(engine.status, DraughtsStatus.PLAYING);
    engine.move(shuffle[1]);
    assert.equal(engine.status, DraughtsStatus.DRAW);
  });

  test('a position that occurs three times is drawn', () => {
    const engine = EngineFactory.setup(kings);
    for (let ply = 0; ply < 8; ply++) {
      assert.equal(engine.status, DraughtsStatus.PLAYING);
      engine.move(shuffle[ply % 4]);
    }
    assert.equal(engine.status, DraughtsStatus.DRAW);
  });
});

describe('captures that end where they began', () => {
  test('a king can take four pieces in a loop', () => {
    const captures = (S[21] | S[29] | S[23] | S[15]) >>> 0;
    const engine = EngineFactory.setup({
      board: { light: S[14], dark: captures, king: S[14] },
      player: DraughtsPlayer.LIGHT,
    });
    // The loop can be taken in either direction, but it is one move
    assert.deepEqual(engine.moves, [
      {
        origin: S[14],
        destination: S[14],
        captures,
        intermediates: [S[28], S[30], S[16]],
      },
    ]);

    engine.move(engine.moves[0]);
    assert.deepEqual(engine.data.board, {
      light: S[14],
      dark: 0,
      king: S[14],
    });
    assert.equal(engine.status, DraughtsStatus.LIGHT_WON);
  });
});
