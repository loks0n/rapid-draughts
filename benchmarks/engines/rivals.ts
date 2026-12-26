import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { toKey, type Engine, type Variant } from '../engine.ts';

const require = createRequire(import.meta.url);

/** Imports a file of a package that isn't one of its entry points */
const importFile = (name: string, file: string) => {
  const directory = require.resolve
    .paths(name)!
    .map((path) => `${path}/${name}/${file}`);
  return import(
    pathToFileURL(directory.find((path) => existsSync(path))!).href
  );
};

/**
 * Numbers a square for `toKey`, given its row and column from the top left. The
 * player that opens the game starts at the bottom.
 */
const toSquare = (size: number, row: number, column: number) =>
  ((size - 1 - row) * size) / 2 + Math.floor((size - 1 - column) / 2);

/* International draughts */

const { Draughts: DraughtsJS } = await import('draughts.js');
const draughtsJS: Engine = {
  name: 'draughts.js',
  language: 'TypeScript',
  variant: 'international',
  start: () => new DraughtsJS(),
  moves: (game) => game.moves(),
  play: (game, move) => {
    game.move(move);
    return game;
  },
  undo: (game) => game.undo(),
  isOver: (game) => game.isGameOver(),
};

const Draughts = require('draughts');
const draughts: Engine = {
  name: 'draughts',
  language: 'JavaScript',
  variant: 'international',
  start: () => new Draughts(),
  moves: (game) => game.moves(),
  play: (game, move) => {
    game.move(move);
    return game;
  },
  undo: (game) => game.undo(),
  isOver: (game) => game.gameOver(),
};

const { default: DraughtsJortvl } = await import('@jortvl/draughts');
const jortvl: Engine = {
  ...draughts,
  name: '@jortvl/draughts',
  start: () => new (DraughtsJortvl as any)(),
};

const { CheckersGame } = await import('@ymir-js/checkers');
const ymir: Engine = {
  name: '@ymir-js/checkers',
  language: 'TypeScript',
  variant: 'international',
  start: () => CheckersGame.create('international'),
  moves: (game) => game.getLegalMoves(),
  play: (game, move) => {
    game.play(move);
    return game;
  },
  undo: (game) => game.undo(),
};

const { Dammen } = require('dammen/lib/dammen.js');
const dammen: Engine = {
  name: 'dammen',
  language: 'TypeScript',
  variant: 'international',
  start: () => new Dammen(),
  moves: (game) => game.getLegalMoves(),
  play: (game, move) => {
    game.move(move);
    return game;
  },
  copy: (game) =>
    Object.assign(new Dammen(), game, { board: game.boardArray.slice() }),
  player: (game) => game.turn,
  isOver: (game) => game.gameOver(),
};

const { Checkers: CheckersJS } = require('checkers.js');
const checkersJS: Engine = {
  ...draughts,
  name: 'checkers.js',
  variant: 'english',
  start: () => new CheckersJS(),
};

const { default: CheckersParty } = require('amaurycoudr-checkers');
const amaurycoudr: Engine = {
  name: 'amaurycoudr-checkers',
  language: 'TypeScript',
  variant: 'international',
  start: () => new CheckersParty(),
  moves: (game) => game.getState().plays,
  play: (game, move) => {
    game.play(move);
    return game;
  },
  copy: (game) => {
    const party = Object.assign(
      Object.create(Object.getPrototypeOf(game.party)),
      game.party,
      { turns: game.party.turns.slice() }
    );
    return Object.assign(new CheckersParty(), { party });
  },
};

/* English draughts */

const { Checkers } = await import('@ayshrj/checkers.js');
const ayshrj: Engine = {
  name: '@ayshrj/checkers.js',
  language: 'TypeScript',
  variant: 'english',
  start: () => {
    const { board, turn } = new Checkers().getCurrentState();
    return { board, turn };
  },
  moves: ({ board, turn }) => Checkers.getAllowedMovesForBoard(board, turn),
  play: ({ board, turn }, move) => ({
    board: Checkers.updateBoard(board, move),
    turn: turn === 'red' ? 'black' : 'red',
  }),
  search: ({ board, turn }, depth) =>
    Checkers.minimax(board, depth, true, turn, turn).move,
  key: ({ from, path, captures }) => {
    const square = ({ row, col }: any) => toSquare(8, row, col);
    return toKey(square(from), square(path.at(-1)), captures.map(square));
  },
};

const shashkaRules = await importFile('@shashka/cli', 'dist/rules.js');
const shashkaBoard = await importFile('@shashka/cli', 'dist/board.js');
const shashkaAI = await importFile('@shashka/cli', 'dist/ai.js');
const shashka: Engine = {
  name: '@shashka/cli',
  language: 'TypeScript',
  variant: 'english',
  start: () => shashkaBoard.createInitialState(),
  moves: (state) => shashkaRules.legalMoves(state),
  play: (state, move) => ({
    board: shashkaBoard.applyMove(state.board, move),
    turn: state.turn === 'b' ? 'w' : 'b',
  }),
  search: (state) =>
    new shashkaAI.AIPlayer(state.turn).chooseMove(
      state,
      shashkaRules.legalMoves(state)
    ),
  searchDepth: 6,
  key: ({ from, to, captures }) => toKey(from, to, captures),
};

// Its entry point exports nothing
const checkersLib = {
  ...require('checkers-lib/engine.js'),
  ...require('checkers-lib/ai.js'),
};
const CHECKERS_LIB_RULES = {
  // forcedCaptures, canCaptureBackwards, flyingKing, maxCaptures
  english: [true, false, false, false],
  russian: [true, true, true, false],
} as const;
const createCheckersLib = (variant: 'english' | 'russian'): Engine => ({
  name: 'checkers-lib',
  language: 'JavaScript',
  variant,
  start: () => ({
    board: Array.from({ length: 8 }, (_, y) =>
      Array.from({ length: 8 }, (_, x) =>
        (x + y) % 2 === 0 || y === 3 || y === 4 ? '*' : y < 3 ? 'b' : 'w'
      )
    ),
    // Black opens in English draughts, but the start position is symmetric
    turn: 'w',
  }),
  moves: ({ board, turn }) =>
    checkersLib.getMoves(board, turn, ...CHECKERS_LIB_RULES[variant]).moves,
  play: ({ board, turn }, move) => ({
    board: checkersLib.makeMove(board, move),
    turn: turn === 'w' ? 'b' : 'w',
    move,
  }),
  undo: ({ board, move }) => checkersLib.unmakeMove(board, move),
  search: ({ board, turn }, depth) =>
    checkersLib.getBestMove(board, turn, ...CHECKERS_LIB_RULES[variant], depth),
  // Lists the squares passed, with the pieces that were on them
  key: ([origin, ...path]) => {
    const square = ({ x, y }: any) => toSquare(8, y, x);
    return toKey(
      square(origin),
      square(path.at(-1)),
      path.filter(({ originalPiece }: any) => originalPiece !== '*').map(square)
    );
  },
});

const { checkers: aima } = await importFile('aima-checkers', 'index.mjs');
const aimaCheckers: Engine = {
  name: 'aima-checkers',
  language: 'JavaScript',
  variant: 'english',
  start: () => aima.initialState,
  moves: (state) => aima.actions(state),
  play: (state, move) => aima.result(state, move),
};

/* Several variants */

const sage = await import('@sagegames/game-draughts');
const createSage = (variant: 'english' | 'international'): Engine => {
  const spec = sage.DRAUGHTS_RULES[variant];
  return {
    name: '@sagegames/game-draughts',
    language: 'TypeScript',
    variant,
    start: () => ({ board: sage.initialBoard(spec.size), side: 1 }),
    moves: ({ board, side }) => sage.legalMoves(board, spec.size, side, spec),
    play: ({ board, side }, move) => ({
      board: sage.applyMove(board, move),
      side: -side,
    }),
    // The computer always plays the side at the top, so turn the board around
    search: ({ board, side }) => {
      if (side === -1)
        return sage.chooseComputerMove(
          board,
          spec.size,
          spec,
          'hard',
          'seed',
          0
        );
      const last = board.length - 1;
      const { from, path, captured, crowned } = sage.chooseComputerMove(
        board.map((piece: number) => -piece).reverse(),
        spec.size,
        spec,
        'hard',
        'seed',
        0
      );
      const flip = (square: number) => last - square;
      return {
        from: flip(from),
        path: path.map(flip),
        captured: captured.map(flip),
        crowned,
      };
    },
    searchDepth: 5,
    key: ({ from, path, captured }) => {
      const square = (index: number) =>
        toSquare(spec.size, Math.floor(index / spec.size), index % spec.size);
      return toKey(square(from), square(path.at(-1)), captured.map(square));
    },
  };
};

const { Draughts: DawikkDraughts, GAME_VARIANTS } = await importFile(
  'dawikk-draughts',
  'draughts.js'
);
const createDawikk = (
  variant: Variant,
  name: string,
  boardSize: number
): Engine => ({
  name: 'dawikk-draughts',
  language: 'JavaScript',
  variant,
  start: () =>
    new DawikkDraughts({
      variant: GAME_VARIANTS[name],
      boardSize,
    }),
  moves: (game) => game.moves(),
  play: (game, move) => {
    game.move(move);
    return game;
  },
  undo: (game) => game.undo(),
  isOver: (game) => game.isGameOver(),
});

const narabe = await import('@johnmorrisdotca/narabe');
const createNarabe = (variant: Variant, name: string): Engine => ({
  name: '@johnmorrisdotca/narabe',
  language: 'TypeScript',
  variant,
  start: () => narabe.createGame({ variant: name as any }),
  moves: (game) => {
    const choices = narabe.turnChoices(game);
    if (choices?.kind !== 'move') return [];
    return choices.pieces.flatMap((from: any) =>
      narabe.pieceMoves(game, from).map((to: any) => ({ from, to }))
    );
  },
  play: (game, { from, to }) => narabe.movePiece(game, from, to),
  player: (game) => game.toPlay,
});

const vnejs = await importFile(
  '@vnejs/plugins.logics.checkers',
  'dist/utils/board.js'
);

/* Russian draughts */

const vnejsCheckers: Engine = {
  name: '@vnejs/plugins.logics.checkers',
  language: 'TypeScript',
  variant: 'russian',
  start: () => {
    const board = vnejs.emptyBoard();
    for (let row = 0; row < 8; row++) {
      for (let column = 0; column < 8; column++) {
        if (row === 3 || row === 4 || !vnejs.isDarkSquare(row, column))
          continue;
        board[row][column] = {
          id: `${row}:${column}`,
          color: row < 3 ? 'black' : 'white',
          king: false,
        };
      }
    }
    return { board, color: 'white' };
  },
  moves: ({ board, color }) => vnejs.getAllMoves(board, color),
  play: ({ board, color }, move) => ({
    board: vnejs.applyMove(board, move),
    color: vnejs.oppositeColor(color),
  }),
};

const { default: CheckersRules, Move: CheckersMove } = require('checkersrules');
const checkersRules: Engine = {
  name: 'checkersrules',
  language: 'TypeScript',
  variant: 'russian',
  start: () => new CheckersRules(),
  moves: (board) => {
    const lastCapture = board.getLastMoveInCaptureChain();
    if (lastCapture) {
      return board.getPieceAtPosition(lastCapture.to).getAvailableCaptures();
    }
    // A piece that has moved is listed twice
    const pieces = [...new Set<any>(board.getPieces())].filter(
      (piece) => piece.side === board.getMovingSide()
    );
    const captures = pieces.flatMap((piece) => piece.getAvailableCaptures());
    if (captures.length > 0) return captures;
    return pieces.flatMap((piece) => piece.getAvailableMoves());
  },
  play: (board, { from, to, capturedPiecePosition }) => {
    board.move(new CheckersMove(board, from, to, capturedPiecePosition));
    return board;
  },
  copy: (board) => {
    const copy = new CheckersRules();
    copy.pieces = [...new Set<any>(board.pieces)].map(
      (piece) => new piece.constructor(piece.side, copy, piece.position)
    );
    copy.movingSide = board.movingSide;
    copy.activeCaptureChain = board.activeCaptureChain?.slice();
    return copy;
  },
  player: (board) => board.getMovingSide(),
};

export const rivals: Engine[] = [
  draughtsJS,
  draughts,
  jortvl,
  ymir,
  dammen,
  amaurycoudr,
  createSage('international'),
  createDawikk('international', 'INTERNATIONAL', 10),
  createNarabe('international', 'internationalDraughts'),
  ayshrj,
  checkersJS,
  createCheckersLib('english'),
  aimaCheckers,
  shashka,
  createSage('english'),
  createDawikk('english', 'AMERICAN', 8),
  createNarabe('english', 'checkers'),
  createDawikk('italian', 'ITALIAN', 8),
  createCheckersLib('russian'),
  vnejsCheckers,
  checkersRules,
  createDawikk('russian', 'RUSSIAN', 8),
  createNarabe('russian', 'russianDraughts'),
];
