# rapid-draughts ⚡

[![npm version](https://badge.fury.io/js/rapid-draughts.svg)](https://badge.fury.io/js/rapid-draughts)
![Downloads](https://img.shields.io/npm/dt/rapid-draughts)
![Known Vulnerabilities](https://snyk.io/test/github/loks0n/rapid-draughts/badge.svg)
[![Package quality](https://packagequality.com/shield/rapid-draughts.png)](https://packagequality.com/#?package=rapid-draughts)
![License](https://img.shields.io/github/license/loks0n/rapid-draughts?color=lightgrey)
![Benchmark](https://img.shields.io/badge/Benchmarks-Available-brightgreen)

A *super speedy, blazing fast, rocket-powered* TypeScript draughts/checkers engine with move validation, AI and game history.

- **[Fastest JavaScript engine we could find](#benchmarks)**: 3 to 7 times faster move generation than the next best on npm.
- **Four variants** with the same API: English, Italian, International and Russian.
- **Complete rules**: mandatory captures, multiple captures and every draw rule, including repetition.
- **Computer opponents**, with an alpha-beta search.
- **[FEN and PDN](#fen-and-pdn)** support.
- **No dependencies**, and written in TypeScript.

It uses bitboards, a board representation that holds the draughts board in three 32 or 64 bit integers. One for the light pieces, dark pieces and the king pieces. Bitboards enable fast move generation and have minimal memory usage.

## Variants

| Variant | Import from | Board | Rules |
| --- | --- | --- | --- |
| English draughts / American checkers | `rapid-draughts/english` | 8x8 | [WCDF](https://www.wcdf.net/rules.htm) |
| Italian draughts | `rapid-draughts/italian` | 8x8 | [FID](https://www.federdama.org/cms/index.php/federazione-1/statuti-e-regolamenti/regolamento-tecnico) |
| International draughts | `rapid-draughts/international` | 10x10 | FMJD |
| Russian draughts (shashki) | `rapid-draughts/russian` | 8x8 | Russian draughts federation |

- **English**: any complete capture may be chosen. Draws are by repetition, and by 40 king moves each.
- **Italian**: men can't capture kings, and the highest ranked capture is mandatory. Draws are by repetition, and by 40 king moves each while both players have a king.
- **International**: kings fly, men capture backwards and the longest capture is mandatory. Draws are by repetition, by 25 king moves each, and by the 16 and 5 move endgame limits.
- **Russian**: kings fly, men capture backwards and any complete capture may be chosen. A man that reaches the far rank during a capture carries on as a king. Draws are by repetition, by 15 king moves each, and by the endgame move limits.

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

### Other variants

Every variant has the same API. Only the names differ:

```typescript
import {
  InternationalDraughts,
  InternationalDraughtsComputerFactory,
} from 'rapid-draughts/international';
import {
  RussianDraughts,
  RussianDraughtsComputerFactory,
} from 'rapid-draughts/russian';

const draughts = InternationalDraughts.setup();
const computer = InternationalDraughtsComputerFactory.alphaBeta({ maxDepth: 5 });

draughts.move(await computer(draughts));
```

Dark moves first in English draughts, light in the others. Positions count from 0, so position `n` is square `n + 1` in standard notation.

### Computer opponents

`random()` plays any legal move. `alphaBeta()` searches for the best move, and takes these options:

| Option | Default | |
| --- | --- | --- |
| `maxDepth` | `4` | How many moves to look ahead, counting each player's moves |
| `quiescence` | `true` | Whether to look past that depth until there are no captures |
| `evaluationFunction` | Built in | Scores a position for the player to move |

## Benchmarks

We compared rapid-draughts with the 16 other JavaScript and TypeScript engines on npm that we could find and run. It is the fastest in every test. These are the runners-up in each variant:

| Variant | Engine | Move generation (lines per second) | Random games (moves per second) |
| --- | --- | --- | --- |
| English | **rapid-draughts** | 15,500,000 | 1,300,000 |
|  | @sagegames/game-draughts | 2,320,000 | 701,000 |
|  | checkers-lib ⚠️ | 1,990,000 | 684,000 |
|  | @shashka/cli | 634,000 | 355,000 |
| Italian | **rapid-draughts** | 4,140,000 | 1,280,000 |
|  | dawikk-draughts ⚠️ | 74,300 | 58,700 |
| International | **rapid-draughts** | 9,050,000 | 659,000 |
|  | @sagegames/game-draughts | 1,840,000 | 406,000 |
|  | dammen ⚠️ | 241,000 | 194,000 |
|  | @johnmorrisdotca/narabe | 126,000 | 61,400 |
| Russian | **rapid-draughts** | 6,780,000 | 803,000 |
|  | checkers-lib ⚠️ | 1,940,000 | 580,000 |
|  | @vnejs/plugins.logics.checkers | 771,000 | 325,000 |
|  | checkersrules | 229,000 | 198,000 |

- **Move generation** counts every line of play from the start position. **Random games** plays whole games through the public API.
- ⚠️ marks engines that allow different moves than the rules of the variant.
- It also won its matches against all four other engines with a computer opponent, using less time per move. For example, it won 42, drew 3 and lost 5 games of international draughts against `@sagegames/game-draughts`.
- Engines that aren't written in JavaScript or TypeScript, such as [Scan](https://github.com/rhalbersma/scan), were not measured. Expect them to be stronger.

See [all results](benchmarks/RESULTS.md), and [how they are measured](benchmarks/README.md) to run them yourself.

## Online Demo

rapid-draughts powers the draughts game site [draughts.org](https://draughts.org/). Check it out!
