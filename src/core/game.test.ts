import { assert, describe, test } from 'vitest';
import { Bitboard } from '../bitwise/types';
import { EnglishDraughts } from '../english';
import { InternationalDraughts } from '../international';
import { ItalianDraughts } from '../italian';
import { RussianDraughts } from '../russian';
import { DraughtsStatus } from './engine';
import { DraughtsBoard1D, DraughtsGame1D, DraughtsMove1D } from './game';

/** Follows a move over the board and returns the positions it jumps over */
function followRoute(board: DraughtsBoard1D, move: DraughtsMove1D): number[] {
  const size = Math.sqrt(board.length);
  const indexOf = (position: number) =>
    board.findIndex((square) => square.position === position);

  const route = [move.origin, ...move.intermediates, move.destination];
  const jumped: number[] = [];
  for (let leg = 1; leg < route.length; leg++) {
    const from = indexOf(route[leg - 1]);
    const to = indexOf(route[leg]);
    const ranks = Math.floor(to / size) - Math.floor(from / size);
    const files = (to % size) - (from % size);
    assert.equal(Math.abs(ranks), Math.abs(files), 'legs are diagonal');

    const step = Math.sign(ranks) * size + Math.sign(files);
    for (let index = from + step; index !== to; index += step) {
      const { piece, position } = board[index];
      if (piece && position !== move.origin) jumped.push(position);
    }
  }
  return jumped;
}

function assertRoutesAreValid<TBitboard extends Bitboard>(
  setup: () => DraughtsGame1D<TBitboard>
) {
  let random = 1;
  let multipleCaptures = 0;
  for (let count = 0; count < 60; count++) {
    const game = setup();
    for (let ply = 0; ply < 150; ply++) {
      if (game.status !== DraughtsStatus.PLAYING) break;
      for (const move of game.moves) {
        assert.sameMembers(followRoute(game.board, move), move.captures);
        assert.lengthOf(
          move.intermediates,
          Math.max(0, move.captures.length - 1)
        );
        if (move.captures.length > 1) multipleCaptures++;
      }
      random = (random * 48271) % 2147483647;
      game.move(game.moves[random % game.moves.length]);
    }
  }
  assert.isAbove(multipleCaptures, 20);
}

describe('move intermediates describe a route over the captures', () => {
  test('english', () => assertRoutesAreValid(() => EnglishDraughts.setup()));
  test('italian', () => assertRoutesAreValid(() => ItalianDraughts.setup()));
  test('international', () =>
    assertRoutesAreValid(() => InternationalDraughts.setup()));
  test('russian', () => assertRoutesAreValid(() => RussianDraughts.setup()));
});

describe('playing moves', () => {
  test('intermediates are optional, and recorded in the history', () => {
    const game = InternationalDraughts.setup();
    const move = { origin: 31, destination: 27, captures: [] };
    game.move(move);
    assert.deepEqual(game.history.moves, [{ ...move, intermediates: [] }]);
  });
});

test('games do not share stats', () => {
  EnglishDraughts.setup().engine.data.stats.sinceCapture = 10;
  assert.equal(EnglishDraughts.setup().engine.data.stats.sinceCapture, 0);
});
