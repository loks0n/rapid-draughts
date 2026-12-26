import {
  EnglishDraughts,
  EnglishDraughtsComputerFactory,
} from '../../dist/english.js';
import {
  InternationalDraughts,
  InternationalDraughtsComputerFactory,
} from '../../dist/international.js';
import {
  ItalianDraughts,
  ItalianDraughtsComputerFactory,
} from '../../dist/italian.js';
import {
  RussianDraughts,
  RussianDraughtsComputerFactory,
} from '../../dist/russian.js';
import { toKey, type Engine, type Variant } from '../engine.ts';

const VARIANTS = {
  english: [EnglishDraughts, EnglishDraughtsComputerFactory],
  italian: [ItalianDraughts, ItalianDraughtsComputerFactory],
  international: [InternationalDraughts, InternationalDraughtsComputerFactory],
  russian: [RussianDraughts, RussianDraughtsComputerFactory],
} as const;

const createEngines = (
  create: (draughts: any, computers: any) => Partial<Engine>
): Engine[] =>
  Object.entries(VARIANTS).map(
    ([variant, [draughts, computers]]) =>
      ({
        name: 'rapid-draughts',
        language: 'TypeScript',
        variant: variant as Variant,
        ...create(draughts, computers),
      }) as Engine
  );

/** The engine, which works on bitboards */
export const rapidEngines = createEngines((draughts) => ({
  start: () => draughts.setup().engine,
  moves: (engine) => engine.moves,
  play: (engine, move) => engine.next(move),
}));

/** The game, which works on square numbers and records its history */
export const rapidGames = createEngines((draughts, computers) => ({
  start: () => draughts.setup(),
  moves: (game) => game.moves,
  play: (game, move) => {
    game.move(move);
    return game;
  },
  isOver: (game) => game.status !== 'playing',
  search: (game, depth) => computers.alphaBeta({ maxDepth: depth })(game),
  key: ({ origin, destination, captures }) => {
    // Dark opens in English draughts and starts at the top of the board, while
    // light opens in the other variants and starts at the bottom
    const last = draughts.setup().board.length / 2 - 1;
    const isLight = draughts.setup().player === 'light';
    const flip = (square: number) => (isLight ? last - square : square);
    return toKey(flip(origin), flip(destination), captures.map(flip));
  },
}));
