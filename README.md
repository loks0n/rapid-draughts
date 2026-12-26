# rapid-draughts ⚡

[![npm version](https://badge.fury.io/js/rapid-draughts.svg)](https://badge.fury.io/js/rapid-draughts)
![Downloads](https://img.shields.io/npm/dt/rapid-draughts)
![Known Vulnerabilities](https://snyk.io/test/github/loks0n/rapid-draughts/badge.svg)
[![Package quality](https://packagequality.com/shield/rapid-draughts.png)](https://packagequality.com/#?package=rapid-draughts)
![License](https://img.shields.io/github/license/loks0n/rapid-draughts?color=lightgrey)
![Benchmark](https://img.shields.io/badge/Benchmarks-Available-brightgreen)

A *super speedy, blazing fast, rocket-powered* TypeScript draughts/checkers engine with move validation, AI and game history.

It uses bitboards, a board representation that holds the draughts board in three 32 or 64 bit unsigned integers. One for the light pieces, dark pieces and the king pieces. Bitboards enable fast move generation and have minimal memory usage.

The english draughts / american checkers engine follows the [WCDF ruleset](https://www.wcdf.net/rules.htm).

The italian draughts engine follows the [FID ruleset](https://www.federdama.org/cms/index.php/federazione-1/statuti-e-regolamenti/regolamento-tecnico), exported from `rapid-draughts/italian`.

The international draughts (10x10) engine follows the FMJD ruleset: flying kings, men that capture backwards, mandatory maximum captures, and draws by repetition, by 25 king moves each, and by the 16 and 5 move endgame limits.

The russian draughts (shashki) engine follows the ruleset of the Russian draughts federation, exported from `rapid-draughts/russian`. Any complete capture may be chosen, and a man that reaches the far rank during a capture carries on as a king. Draws are by repetition, by 15 king moves each, and by the endgame move limits.

## Installing

Run the following command inside your node project:
```bash
npm install rapid-draughts
```

## How To Use

```typescript
import { DraughtsPlayer, DraughtsStatus } from 'rapid-draughts';
import {
  EnglishDraughts as Draughts,
  EnglishDraughtsComputerFactory as ComputerFactory,
} from 'rapid-draughts/english';

// Initialise the game
const draughts = Draughts.setup();

// Show the available moves and play one.
console.table(draughts.moves);
draughts.move(draughts.moves[0]);

// Initialise two computer players
const weakComputer = ComputerFactory.random();
const strongComputer = ComputerFactory.alphaBeta({
  maxDepth: 7,
});

// Play with the AIs until there is a winner
while (draughts.status === DraughtsStatus.PLAYING) {
  console.log(`${draughts.asciiBoard()}`);
  console.log(`to_move = ${draughts.player}`);

  const computerPlayer =
    draughts.player === DraughtsPlayer.LIGHT ? weakComputer : strongComputer;

  const move = await computerPlayer(draughts);
  if (move) draughts.move(move);
}

// Announce the winner
console.log(`${draughts.asciiBoard()}`);
console.log(`status = ${draughts.status}`);
console.log(`ended after ${draughts.history.moves.length} moves`);
```

### Moves

```typescript
{
  origin: 21,
  destination: 7,
  captures: [10, 17],
  intermediates: [14], // where a multiple capture lands along the way
}
```

Use `intermediates` to draw a multiple capture step by step. You can leave it out when you play a move. If the same pieces can be taken by more than one route, only one of them is listed.

### FEN and PDN

Every variant can start from a position in [FEN](https://pdn.fmjd.org/fen.html), or replay a game in [PDN](https://pdn.fmjd.org/):

```typescript
const position = Draughts.setupFromFEN('B:W18,24,27,28,K10,K15:B12,16,20,K22,K25,K29');
console.log(position.fen);

const game = Draughts.setupFromPDN('1. 11-15 23-19 2. 8-11 22-17');
console.log(game.history.moves);
```

- Both throw an error if the input is invalid.
- PDN with a `FEN` tag starts from that position. If there are several games, only the first is read.
- Russian draughts uses squares like `c3`, but reads numbers too.

### International draughts (10x10)

International draughts has the same API, exported from `rapid-draughts/international`:

```typescript
import {
  InternationalDraughts as Draughts,
  InternationalDraughtsComputerFactory as ComputerFactory,
} from 'rapid-draughts/international';

const draughts = Draughts.setup();
const computer = ComputerFactory.alphaBeta({ maxDepth: 5 });

draughts.move(await computer(draughts));
```

Light moves first. Positions run from 0 to 49, so position `n` is square `n + 1` in standard notation.

## Online Demo

rapid-draughts powers the draughts game site [draughts.org](https://draughts.org/). Check it out!
