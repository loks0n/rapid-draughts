import { assert, describe, test } from 'vitest';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { toSquares } from '../flying-kings/board';
import { RussianDraughtsBitSquare as S } from './board';
import { RussianDraughtsEngine } from './engine';
import { RussianDraughts, RussianDraughtsGame } from './game';

const { LIGHT, DARK } = DraughtsPlayer;

/** The position of a square in algebraic notation */
function at(square: string): number {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  return (8 - Number(square[1])) * 4 + Math.floor(file / 2);
}

function toAlgebraic(position: number): string {
  const rank = Math.floor(position / 4);
  const file = (position % 4) * 2 + (rank % 2 === 0 ? 1 : 0);
  return `${'abcdefgh'[file]}${8 - rank}`;
}

/** Sets up a game from the pieces of each player, e.g. `Ka1 c3` */
function setup(
  player: DraughtsPlayer,
  light: string,
  dark: string
): RussianDraughtsGame {
  const place = (pieces: string[]) =>
    pieces.reduce((board, piece) => (board | S[at(piece.slice(-2))]) >>> 0, 0);
  const all = `${light} ${dark}`.split(' ');
  return RussianDraughts.setup({
    player,
    board: {
      light: place(light.split(' ')),
      dark: place(dark.split(' ')),
      king: place(all.filter((piece) => piece.startsWith('K'))),
    },
  });
}

/** Lists moves in algebraic notation, e.g. `a3-b4` or `c3:e5(d4)` */
function notation(game: RussianDraughtsGame): string[] {
  return game.moves
    .map(({ origin, destination, captures }) => {
      const [from, to] = [origin, destination].map(toAlgebraic);
      return captures.length > 0
        ? `${from}:${to}(${captures.map(toAlgebraic).sort()})`
        : `${from}-${to}`;
    })
    .sort();
}

function play(game: RussianDraughtsGame, ...moves: string[]) {
  for (const move of moves) {
    const [origin, destination] = move.split(/[-:]/).map(at);
    const legalMove = game.moves.find(
      (legal) => legal.origin === origin && legal.destination === destination
    );
    if (!legalMove) throw new Error(`${move} is not legal`);
    game.move(legalMove);
  }
}

function kings(game: RussianDraughtsGame): string[] {
  return toSquares(game.engine.data.board.king).map(toAlgebraic);
}

function perft(engine: RussianDraughtsEngine, depth: number): number {
  if (depth === 0) return 1;
  return engine.moves.reduce(
    (nodes, move) => nodes + perft(engine.next(move), depth - 1),
    0
  );
}

test('perft from the start position', () => {
  const { engine } = RussianDraughts.setup();
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6].map((depth) => perft(engine, depth)),
    [7, 49, 302, 1469, 7482, 37986]
  );
});

describe('captures', () => {
  test('men capture backwards', () => {
    assert.deepEqual(notation(setup(LIGHT, 'e5', 'd4')), ['e5:c3(d4)']);
  });

  test('any capture can be chosen, not only the longest', () => {
    assert.deepEqual(notation(setup(LIGHT, 'c3', 'b4 d4 f6')), [
      'c3:a5(b4)',
      'c3:g7(d4,f6)',
    ]);
  });

  test('a capture can not stop while there is more to take', () => {
    assert.deepEqual(notation(setup(LIGHT, 'c3', 'd4 f6')), ['c3:g7(d4,f6)']);
  });

  test('a king must land where it can go on', () => {
    assert.deepEqual(notation(setup(LIGHT, 'Ka1', 'c3 e7')), ['a1:d8(c3,e7)']);
  });

  test('captured pieces block until the move ends', () => {
    // Diagram 4 in the rules: c3 stops the king from taking d4
    const game = setup(DARK, 'c3 d4 f2 f4', 'Ka5');
    assert.include(notation(game), 'a5:e5(c3,f2,f4)');
  });
});

describe('crowning', () => {
  test('a man that ends on the far rank is crowned', () => {
    const light = setup(LIGHT, 'a7', 'h2');
    play(light, 'a7-b8');
    assert.deepEqual(kings(light), ['b8']);

    const dark = setup(DARK, 'a7', 'h2');
    play(dark, 'h2-g1');
    assert.deepEqual(kings(dark), ['g1']);
  });

  test('a man that reaches the far rank captures on as a king', () => {
    const game = setup(LIGHT, 'b6', 'c7 f6 a3');
    assert.deepEqual(notation(game), ['b6:g5(c7,f6)', 'b6:h4(c7,f6)']);
    play(game, 'b6:h4');
    assert.deepEqual(kings(game), ['h4']);
    assert.deepEqual(game.history.moves[0].intermediates, [at('d8')]);
  });
});

describe('draws', () => {
  /** Plays king moves that stay safe and visit new positions, if there are any */
  function playUntilOver(game: RussianDraughtsGame): number {
    const visits = new Map<string, number>();
    let plies = 0;
    while (game.status === DraughtsStatus.PLAYING && plies < 300) {
      const options = game.engine.moves.map((move) => {
        const next = game.engine.next(move);
        const { light, dark } = next.data.board;
        const key = `${light}:${dark}`;
        const isSafe = next.moves.every(({ captures }) => captures === 0);
        const count = visits.get(key) ?? 0;
        return { move, key, count: count + (isSafe ? 0 : 1000) };
      });
      const [best] = options.sort((a, b) => a.count - b.count);
      visits.set(best.key, (visits.get(best.key) ?? 0) + 1);
      game.engine.move(best.move);
      plies++;
    }
    return plies;
  }

  test.each([
    ['a king against a king', 'Ka3', 'Kh6', 10],
    ['two kings against a king', 'Ka3 Kc1', 'Kh6', 10],
    ['three kings against a king', 'Ka3 Kc1 Ke1', 'Kh6', 30],
    ['two kings against two kings', 'Ka3 Kc1', 'Kh6 Kf8', 30],
  ])('%s', (_, light, dark, plies) => {
    const game = setup(LIGHT, light, dark);
    assert.equal(playUntilOver(game), plies);
    assert.equal(game.status, DraughtsStatus.DRAW);
  });

  /** Whether the last of a number of quiet plies ends the game */
  function assertLimit(
    light: string,
    dark: string,
    limit: number,
    ...moves: string[]
  ) {
    for (const [sinceEndgame, status] of [
      [limit - 2, DraughtsStatus.PLAYING],
      [limit - 1, DraughtsStatus.DRAW],
    ] as const) {
      const game = setup(LIGHT, light, dark);
      Object.assign(game.engine.data.stats, { sinceEndgame });
      play(game, ...moves);
      assert.equal(game.status, status);
    }
  }

  test('four or five pieces have 30 moves', () =>
    assertLimit('Kc1 a3', 'Kh6 h8', 60, 'a3-b4'));

  test('six or seven pieces have 60 moves', () =>
    assertLimit('Kc1 a3 a1', 'Kh6 h8 b8', 120, 'a3-b4'));

  test('crowning restarts the limit', () => {
    const game = setup(LIGHT, 'Kc1 a7', 'Kh6 h4');
    Object.assign(game.engine.data.stats, { sinceEndgame: 59 });
    play(game, 'a7-b8');
    assert.equal(game.status, DraughtsStatus.PLAYING);
    assert.equal(game.engine.data.stats.sinceEndgame, 0);
  });

  test('three pieces have 5 moves against a king on the main road', () => {
    const game = setup(LIGHT, 'Ka3 Kc1 Ke1', 'Kh8');
    play(game, 'c1-d2', 'h8-g7', 'd2-c1', 'g7-h8');
    play(game, 'c1-d2', 'h8-g7', 'd2-e3', 'g7-h8');
    play(game, 'e3-g5');
    assert.equal(game.status, DraughtsStatus.PLAYING);
    play(game, 'h8-g7');
    assert.equal(game.status, DraughtsStatus.DRAW);
  });

  test('leaving the main road restarts its limit only', () => {
    const game = setup(LIGHT, 'Ka3 Kc1 Ke1', 'Kh8');
    play(game, 'c1-d2', 'h8-g7', 'd2-c1', 'g7-h6');
    assert.equal(game.engine.data.stats.sinceMainRoad, 0);
    assert.equal(game.engine.data.stats.sinceEndgame, 4);
  });

  test('a position that occurs three times is drawn', () => {
    const game = setup(LIGHT, 'Ka3 Kc1', 'Kh8');
    const shuffle = ['c1-d2', 'h8-g7', 'd2-c1', 'g7-h8'];
    play(game, ...shuffle, ...shuffle.slice(0, 3));
    assert.equal(game.status, DraughtsStatus.PLAYING);
    play(game, 'g7-h8');
    assert.equal(game.status, DraughtsStatus.DRAW);
  });
});

test('a player without moves loses', () => {
  assert.equal(setup(LIGHT, 'a3', 'b4').status, DraughtsStatus.PLAYING);
  assert.equal(setup(LIGHT, 'a3', 'b4 c5').status, DraughtsStatus.DARK_WON);
  assert.equal(setup(DARK, 'g5 f4', 'h6').status, DraughtsStatus.LIGHT_WON);
});
