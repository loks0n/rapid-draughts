import { assert, describe, test } from 'vitest';
import { EnglishDraughts } from '../english';
import { InternationalDraughts } from '../international';
import { ItalianDraughts } from '../italian';
import { RussianDraughts } from '../russian';
import { DraughtsPlayer, DraughtsStatus } from './engine';

const VARIANTS = {
  english: EnglishDraughts,
  international: InternationalDraughts,
  italian: ItalianDraughts,
  russian: RussianDraughts,
};
const EACH_VARIANT = Object.keys(VARIANTS) as (keyof typeof VARIANTS)[];

const { LIGHT, DARK } = DraughtsPlayer;

describe('FEN', () => {
  test('writes the start positions', () => {
    assert.equal(
      EnglishDraughts.setup().fen,
      'B:W21,22,23,24,25,26,27,28,29,30,31,32:B1,2,3,4,5,6,7,8,9,10,11,12'
    );
    assert.equal(
      RussianDraughts.setup().fen,
      'W:Wa3,c3,e3,g3,b2,d2,f2,h2,a1,c1,e1,g1:Bb8,d8,f8,h8,a7,c7,e7,g7,b6,d6,f6,h6'
    );
  });

  test.each(EACH_VARIANT)('%s positions survive a round trip', (variant) => {
    const { setup, setupFromFEN } = VARIANTS[variant];
    let random = 7;
    const game = setup();
    while (game.status === DraughtsStatus.PLAYING) {
      const copy = setupFromFEN(game.fen);
      assert.equal(copy.fen, game.fen);
      assert.deepEqual(copy.board, game.board);
      assert.deepEqual(copy.moves, game.moves);
      random = (random * 48271) % 2147483647;
      game.move(game.moves[random % game.moves.length]);
    }
  });

  test('reads ranges, kings, spaces and a final dot', () => {
    const start = InternationalDraughts.setupFromFEN('W:W31-50:B1-20.');
    assert.equal(start.fen, InternationalDraughts.setup().fen);

    const game = EnglishDraughts.setupFromFEN(' w : W18, K10-12 : BK29 ');
    assert.equal(game.fen, 'W:WK10,K11,K12,18:BK29');
    assert.isEmpty(game.history.moves);
  });

  test('russian reads numbers and algebraic squares', () => {
    for (const fen of ['B:WKa1,c3:Bh8', 'B:WK29,22:B4']) {
      assert.equal(RussianDraughts.setupFromFEN(fen).fen, 'B:Wc3,Ka1:Bh8');
    }
  });

  test('reads the number of quiet plies', () => {
    const game = InternationalDraughts.setupFromFEN('W:WK46:BK5:H49:F60');
    assert.equal(game.engine.data.stats.sinceNonKingAdvance, 49);
  });

  test.each([
    ['no turn', 'W21:B1'],
    ['an unknown turn', 'X:W21:B1'],
    ['one side only', 'W:W21'],
    ['a repeated side', 'W:W21:W22:B1'],
    ['an unknown field', 'W:W21:B1:X3'],
    ['a square off the board', 'W:W33:B1'],
    ['square zero', 'W:W0:B1'],
    ['a backwards range', 'W:W25-21:B1'],
    ['an empty piece', 'W:W21,,22:B1'],
    ['two pieces on a square', 'W:W21:B21'],
    ['a light man on the far rank', 'W:W4:B10'],
    ['a dark man on the far rank', 'W:W21:B29'],
    ['algebraic squares', 'W:Wc3:Bd8'],
    ['nothing', ''],
  ])('rejects %s', (_, fen) => {
    assert.throws(() => EnglishDraughts.setupFromFEN(fen));
  });
});

describe('PDN', () => {
  test('replays a game with its history', () => {
    const game = EnglishDraughts.setupFromPDN(`
      [Event "Test \\"quoted\\" [1]"]
      [GameType "21"]
      [Result "*"]

      1. 11-15 {a comment (1-2)} 23-19! 2. 8-11 $1 (2. 9-14 (9-13) 22-17) 22-17
      ; the rest of this line is ignored 1-5
      3.11-16 24-20 4. 16x23 27x11 7x16 20x11 *

      [Event "Another game"]
      1. 9-14 *
    `);
    assert.lengthOf(game.history.moves, 10);
    assert.lengthOf(game.history.boards, 10);
    assert.deepEqual(game.history.moves[0], {
      origin: 10,
      destination: 14,
      captures: [],
      intermediates: [],
    });
    assert.equal(game.player, DARK);
  });

  test('starts from the FEN tag', () => {
    const game = InternationalDraughts.setupFromPDN(
      '[GameType "20,W,10,10,N2,0"][SetUp "1"][FEN "B:W28,33:B17,1"] 17-22 28x17 2-0'
    );
    assert.equal(game.fen, 'B:W17,33:B1');
  });

  test('without moves it is the start position', () => {
    const start = EnglishDraughts.setup().fen;
    assert.equal(EnglishDraughts.setupFromPDN('').fen, start);
    assert.equal(EnglishDraughts.setupFromPDN('1/2-1/2').fen, start);
  });

  test('reads russian captures', () => {
    const game = RussianDraughts.setupFromPDN(
      '[FEN "W:Wb6:Bc7,f6,a3"] 1. b6:d8:h4'
    );
    assert.equal(game.fen, 'B:WKh4:Ba3');
  });

  const twoRoutes = '[FEN "W:WK29:B17,22,37,38,41"] ';

  test('intermediates tell captures apart', () => {
    for (const [route, taken] of [
      ['29x42x31x18', [21, 36, 37]],
      ['29x31x18', [21, 36, 37]],
      ['29x47x36x18', [21, 37, 40]],
    ] as const) {
      const game = InternationalDraughts.setupFromPDN(twoRoutes + route);
      assert.deepEqual(game.history.moves[0].captures, [...taken]);
    }
  });

  test('any route over the same pieces is accepted', () => {
    // The two directions around the loop are listed as one move
    for (const route of ['38x27x18x29x38', '38x29x18x27x38', '38x38']) {
      const game = InternationalDraughts.setupFromPDN(
        `[FEN "W:W38:B32,22,23,33"] ${route}`
      );
      assert.equal(game.fen, 'B:W38:B');
      assert.equal(game.status, DraughtsStatus.LIGHT_WON);
    }
  });

  test.each([
    ['an ambiguous move', `${twoRoutes}29x18`, /ambiguous/],
    ['a wrong route', `${twoRoutes}29x33x18`, /illegal/],
    ['an illegal move', '32-29', /illegal/],
    ['a square off the board', '31-60', /invalid square/],
    ['another variant', '[GameType "21"]', /game type/],
    ['a broken tag', '[Event Test]', /invalid PDN/],
    ['an unknown word', '32-28 hello', /invalid PDN/],
    ['an open comment', '32-28 {oops', /invalid PDN/],
    ['an open variation', '32-28 (31-27', /variation/],
    ['an invalid position', '[FEN "W:W99:B1"]', /invalid square/],
  ])('rejects %s', (_, pdn, error) => {
    assert.throws(() => InternationalDraughts.setupFromPDN(pdn), error);
  });
});

test('light and dark keep their turn', () => {
  assert.equal(EnglishDraughts.setupFromFEN('W:W21:B1').player, LIGHT);
  assert.equal(EnglishDraughts.setupFromFEN('B:W21:B1').player, DARK);
});
