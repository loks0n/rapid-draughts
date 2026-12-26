import { assert, describe, test } from 'vitest';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { InternationalDraughtsComputerFactory } from './computer';
import { InternationalDraughts } from './game';

describe('start position', () => {
  test('light opens', () => {
    const draughts = InternationalDraughts.setup();
    assert.equal(draughts.player, DraughtsPlayer.LIGHT);
    assert.sameDeepMembers(draughts.moves, [
      { origin: 30, destination: 25, captures: [], intermediates: [] },
      { origin: 30, destination: 26, captures: [], intermediates: [] },
      { origin: 31, destination: 26, captures: [], intermediates: [] },
      { origin: 31, destination: 27, captures: [], intermediates: [] },
      { origin: 32, destination: 27, captures: [], intermediates: [] },
      { origin: 32, destination: 28, captures: [], intermediates: [] },
      { origin: 33, destination: 28, captures: [], intermediates: [] },
      { origin: 33, destination: 29, captures: [], intermediates: [] },
      { origin: 34, destination: 29, captures: [], intermediates: [] },
    ]);
  });

  test('the board is 10x10 with 20 pieces each', () => {
    const { board } = InternationalDraughts.setup();
    assert.lengthOf(board, 100);
    for (const player of [DraughtsPlayer.LIGHT, DraughtsPlayer.DARK]) {
      assert.lengthOf(
        board.filter(({ piece }) => piece?.player === player),
        20
      );
    }
    for (const [index, { dark }] of board.entries()) {
      assert.equal(dark, (Math.floor(index / 10) + index) % 2 === 1);
    }
  });
});

describe('moves', () => {
  test('moves are played and recorded', () => {
    const draughts = InternationalDraughts.setup();
    const move = {
      origin: 31,
      destination: 27,
      captures: [],
      intermediates: [],
    };
    draughts.move(move);
    assert.equal(draughts.player, DraughtsPlayer.DARK);
    assert.deepEqual(draughts.history.moves, [move]);
  });

  test('invalid moves throw an error', () => {
    const draughts = InternationalDraughts.setup();
    for (const destination of [20, 50]) {
      assert.throws(() =>
        draughts.move({ origin: 31, destination, captures: [] })
      );
    }
  });

  test('games do not share history', () => {
    const draughts = InternationalDraughts.setup();
    draughts.move(draughts.moves[0]);
    assert.isEmpty(InternationalDraughts.setup().history.moves);
  });
});

describe('computer', () => {
  test('random computers play a full game', async () => {
    const computer = InternationalDraughtsComputerFactory.random();
    const draughts = InternationalDraughts.setup();
    while (draughts.status === DraughtsStatus.PLAYING) {
      draughts.move(await computer(draughts));
    }
    assert.notEqual(draughts.status, DraughtsStatus.PLAYING);
  });

  test.each([1, 2, 3])(
    'alpha-beta beats random play (seed %i)',
    async (seed) => {
      const alphaBeta = InternationalDraughtsComputerFactory.alphaBeta({
        maxDepth: 2,
      });
      const draughts = InternationalDraughts.setup();
      // Seeded, so that every run plays the same game
      let state = seed;
      while (draughts.status === DraughtsStatus.PLAYING) {
        if (draughts.player === DraughtsPlayer.LIGHT) {
          draughts.move(await alphaBeta(draughts));
        } else {
          state = (state * 48271) % 2147483647;
          draughts.move(draughts.moves[state % draughts.moves.length]);
        }
      }
      assert.equal(draughts.status, DraughtsStatus.LIGHT_WON);
    }
  );
});
