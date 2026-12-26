import { describe, beforeEach, test, assert } from 'vitest';
import { DraughtsPlayer } from '../core/engine';

import { EnglishDraughts, EnglishDraughtsGame } from './game';

describe('start position', () => {
  let draughts: EnglishDraughtsGame;

  beforeEach(() => {
    draughts = EnglishDraughts.setup();
  });

  test('corect opening player', () => {
    assert.equal(draughts.player, DraughtsPlayer.DARK);
  });

  test('correct opening moves', () => {
    assert.sameDeepMembers(draughts.moves, [
      { origin: 8, destination: 12, captures: [], intermediates: [] },
      { origin: 8, destination: 13, captures: [], intermediates: [] },
      { origin: 11, destination: 15, captures: [], intermediates: [] },
      { origin: 10, destination: 14, captures: [], intermediates: [] },
      { origin: 10, destination: 15, captures: [], intermediates: [] },
      { origin: 9, destination: 13, captures: [], intermediates: [] },
      { origin: 9, destination: 14, captures: [], intermediates: [] },
    ]);
  });

  test('can make opening move', () => {
    assert.doesNotThrow(() => {
      draughts.move({ origin: 8, destination: 12, captures: [] });
      assert.equal(draughts.player, DraughtsPlayer.LIGHT);
    });
  });

  test('invalid move throws an error', () => {
    assert.throws(() => {
      draughts.move({ origin: 8, destination: 14, captures: [] });
    });
  });
});

describe('history', () => {
  test('games do not share history', () => {
    const draughts = EnglishDraughts.setup();
    draughts.move(draughts.moves[0]);
    assert.lengthOf(draughts.history.moves, 1);

    const { history } = EnglishDraughts.setup();
    assert.isEmpty(history.moves);
    assert.isEmpty(history.boards);
  });
});
