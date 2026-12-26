import { assert, describe, test } from 'vitest';
import { BitwiseLongAlloc as Bitwise } from '../bitwise/long';
import { DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { InternationalDraughtsEngine } from './engine';
import { InternationalDraughts, InternationalDraughtsGame } from './game';
import {
  InternationalDraughtsBitSquare as S,
  InternationalDraughtsBoard,
} from './board';

const { LIGHT, DARK } = DraughtsPlayer;
const { empty } = InternationalDraughtsBoard;

/** Sets up a game from standard notation, e.g. `W:WK3,25:B12` */
function fromFen(fen: string): InternationalDraughtsGame {
  const [player, ...sides] = fen.split(':');
  const board = { W: empty, B: empty, K: empty };
  for (const side of sides) {
    for (const piece of side.slice(1).split(',')) {
      const square = S[Number(piece.replace('K', '')) - 1];
      const color = side[0] as 'W' | 'B';
      board[color] = Bitwise.or(board[color], square);
      if (piece.startsWith('K')) board.K = Bitwise.or(board.K, square);
    }
  }
  return InternationalDraughts.setup({
    player: player === 'W' ? LIGHT : DARK,
    board: { light: board.W, dark: board.B, king: board.K },
  });
}

/** Lists moves in standard notation, e.g. `32-28` or `32x23(28)` */
function notation(game: InternationalDraughtsGame): string[] {
  return game.moves
    .map(({ origin, destination, captures }) =>
      captures.length > 0
        ? `${origin + 1}x${destination + 1}(${captures.map((c) => c + 1)})`
        : `${origin + 1}-${destination + 1}`
    )
    .sort();
}

function play(game: InternationalDraughtsGame, ...moves: string[]) {
  for (const move of moves) {
    const index = game.moves.findIndex(
      ({ origin, destination }) =>
        move.split(/[-x]/).join() === `${origin + 1},${destination + 1}`
    );
    assert.notEqual(index, -1, `${move} is not legal`);
    game.move(game.moves[index]);
  }
}

function perft(engine: InternationalDraughtsEngine, depth: number): number {
  if (depth === 1) return engine.moves.length;
  let nodes = 0;
  for (const move of engine.moves) {
    const next = engine.clone();
    next.move(move);
    nodes += perft(next, depth - 1);
  }
  return nodes;
}

describe('perft', () => {
  test.each([
    ['start', undefined, [9, 81, 658, 4265, 27117]],
    [
      'woldouby',
      'W:W25,27,28,30,32,33,34,35,37,38:B12,13,14,16,18,19,21,23,24,26',
      [6, 12, 30, 73, 215, 590, 1944, 6269],
    ],
    [
      'crowded kings',
      'B:W6,9,10,11,20,21,22,23,30,K31,33,37,41,42,43,44,46:BK17,K24',
      [14, 55, 1168, 5432, 87195],
    ],
  ])('%s position', (_, fen, expected) => {
    const game = fen ? fromFen(fen) : InternationalDraughts.setup();
    assert.deepEqual(
      expected.map((_, index) => perft(game.engine, index + 1)),
      expected
    );
  });
});

describe('moves', () => {
  test('men move forwards only', () => {
    assert.deepEqual(notation(fromFen('W:W28:B1')), ['28-22', '28-23']);
    assert.deepEqual(notation(fromFen('B:W50:B23')), ['23-28', '23-29']);
  });

  test('kings fly', () => {
    assert.deepEqual(notation(fromFen('W:WK46,19:B1')), [
      '19-13',
      '19-14',
      '46-23',
      '46-28',
      '46-32',
      '46-37',
      '46-41',
    ]);
  });
});

describe('captures', () => {
  test('men capture backwards', () => {
    assert.deepEqual(notation(fromFen('W:W23:B28')), ['23x32(28)']);
  });

  test('men do not capture from a distance', () => {
    assert.deepEqual(notation(fromFen('W:W37:B28')), ['37-31', '37-32']);
  });

  test('kings capture from a distance and choose where to land', () => {
    assert.deepEqual(notation(fromFen('W:WK46:B28')), [
      '46x10(28)',
      '46x14(28)',
      '46x19(28)',
      '46x23(28)',
      '46x5(28)',
    ]);
  });

  test('two adjacent pieces cannot be jumped', () => {
    assert.deepEqual(notation(fromFen('W:WK46:B28,23')), [
      '46-32',
      '46-37',
      '46-41',
    ]);
  });

  test('the capture that takes most pieces is mandatory', () => {
    // 28x19 takes one piece, 37x17 takes two
    assert.deepEqual(notation(fromFen('W:W28,37:B23,31,21')), ['37x17(21,31)']);
  });

  test('a king counts as one piece', () => {
    assert.deepEqual(notation(fromFen('W:W28,50:BK23,44')), [
      '28x19(23)',
      '50x39(44)',
    ]);
  });

  test('a piece can capture its way back to its origin', () => {
    const game = fromFen('W:W38:B32,22,23,33');
    assert.deepEqual(notation(game), ['38x38(22,23,32,33)']);

    game.move(game.moves[0]);
    assert.deepEqual([...game.engine.data.board.light], [...S[37]]);
    assert.deepEqual([...game.engine.data.board.dark], [0, 0]);
    assert.equal(game.status, DraughtsStatus.LIGHT_WON);
  });

  test('captured pieces block until the move ends', () => {
    // From 21 the king can't go on to take 38, as the captured piece on 32
    // is still in the way
    assert.deepEqual(notation(fromFen('W:WK46:B17,18,32,38')), [
      '46x21(17,18,32)',
      '46x26(17,18,32)',
    ]);
  });
});

describe('crowning', () => {
  test('a man that ends on the far rank is crowned', () => {
    const light = fromFen('W:W7:B45');
    play(light, '7-1');
    assert.deepEqual([...light.engine.data.board.king], [...S[0]]);

    const dark = fromFen('B:W6:B44');
    play(dark, '44-50');
    assert.deepEqual([...dark.engine.data.board.king], [...S[49]]);
  });

  test('a man that passes through the far rank is not crowned', () => {
    const game = fromFen('W:W13:B7,8,45');
    assert.deepEqual(notation(game), ['13x11(7,8)']);
    play(game, '13x11');
    assert.deepEqual([...game.engine.data.board.king], [0, 0]);
  });
});

describe('status', () => {
  /** Plays moves that visit new squares, so that no position repeats thrice */
  function playUntilOver(game: InternationalDraughtsGame): number {
    const seen = new Map<string, number>();
    const visits = (board: string) => seen.get(board) ?? 0;
    let plies = 0;
    while (game.status === DraughtsStatus.PLAYING && plies < 200) {
      const options = game.engine.moves.map((move) => {
        const next = game.engine.clone();
        next.move(move);
        const { light, dark } = next.data.board;
        const isSafe = next.moves.every(
          ({ captures }) => captures[0] === 0 && captures[1] === 0
        );
        return { move, isSafe, key: `${light}:${dark}` };
      });
      const [best] = options
        .filter(({ isSafe }) => isSafe)
        .sort((a, b) => visits(a.key) - visits(b.key));
      seen.set(best.key, visits(best.key) + 1);
      game.move(game.moves[game.engine.moves.indexOf(best.move)]);
      plies++;
    }
    return plies;
  }

  test('a player without moves loses', () => {
    assert.equal(fromFen('W:W45:B40').status, DraughtsStatus.PLAYING);
    assert.equal(fromFen('W:W45:B40,34').status, DraughtsStatus.DARK_WON);
    assert.equal(fromFen('B:W11:B6,45').status, DraughtsStatus.PLAYING);
    assert.equal(fromFen('B:W11,17:B6').status, DraughtsStatus.LIGHT_WON);
  });

  test('a position that occurs three times is drawn', () => {
    const game = fromFen('W:WK46:BK1');
    const shuffle = ['46-41', '1-6', '41-46', '6-1'];
    play(game, ...shuffle, ...shuffle.slice(0, 3));
    assert.equal(game.status, DraughtsStatus.PLAYING);
    play(game, '6-1');
    assert.equal(game.status, DraughtsStatus.DRAW);
  });

  test.each([
    ['two kings against a king', 'W:WK46,K41:BK45', 10],
    ['a king against a king', 'W:WK46:BK45', 10],
    ['three kings against a king', 'W:WK46,K41,K47:BK45', 32],
    ['four kings against a king', 'W:WK46,K41,K47,K36:BK45', 50],
  ])('%s is drawn after the move limit', (_, fen, plies) => {
    const game = fromFen(fen);
    assert.equal(playUntilOver(game), plies);
    assert.equal(game.status, DraughtsStatus.DRAW);
  });

  test('a capture into an endgame restarts its move limit', () => {
    const game = fromFen('W:WK46,K47,K48:B28,K45');
    play(game, '46x23');
    assert.equal(game.engine.data.stats.sinceEndgame, 0);
    assert.equal(game.status, DraughtsStatus.PLAYING);
  });
});
