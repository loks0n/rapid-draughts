import { assert, describe, test } from 'vitest';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { RussianDraughtsComputerFactory } from './computer';
import { RussianDraughts } from './game';

test('the board is 8x8 with 12 pieces each, and light opens', () => {
  const { board, player } = RussianDraughts.setup();
  assert.equal(player, DraughtsPlayer.LIGHT);
  assert.lengthOf(board, 64);
  const positions = (owner: DraughtsPlayer) =>
    board
      .filter(({ piece }) => piece?.player === owner)
      .map(({ position }) => position);
  assert.sameMembers(positions(DraughtsPlayer.DARK), [...Array(12).keys()]);
  assert.sameMembers(
    positions(DraughtsPlayer.LIGHT),
    [...Array(12).keys()].map((position) => position + 20)
  );
  for (const [index, { dark }] of board.entries()) {
    assert.equal(dark, (Math.floor(index / 8) + index) % 2 === 1);
  }
});

test('invalid moves throw an error', () => {
  const draughts = RussianDraughts.setup();
  for (const destination of [12, 32]) {
    assert.throws(() =>
      draughts.move({ origin: 20, destination, captures: [] })
    );
  }
});

describe('computer', () => {
  test.each([1, 2, 3])(
    'alpha-beta beats random play (seed %i)',
    async (seed) => {
      const alphaBeta = RussianDraughtsComputerFactory.alphaBeta({
        maxDepth: 4,
      });
      const draughts = RussianDraughts.setup();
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
