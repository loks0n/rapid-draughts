# Benchmark results

Written by `npm start`. See the [README](README.md) for what is measured.

- Machine: Intel(R) Xeon(R) Processor @ 2.10GHz, linux x64
- Node.js v22.24.0
- rapid-draughts as built from this repository, version 1.0.6 or later
- Other versions: draughts.js 0.1.0, draughts 0.2.1, @jortvl/draughts 0.4.2, @ymir-js/checkers 0.14.0, dammen 1.2.3, amaurycoudr-checkers 2.9.20, @sagegames/game-draughts 2.8.1, dawikk-draughts 0.2.1, @johnmorrisdotca/narabe 1.6.1, @ayshrj/checkers.js 1.0.3, checkers.js 0.0.1, checkers-lib 1.0.5, aima-checkers 0.1.13, @shashka/cli 0.2.2, @vnejs/plugins.logics.checkers 0.2.24, checkersrules 3.7.0

⚠️ marks engines that allow different moves than the rules of the variant, in at
least one position. They may be doing less work, or more.

## Move generation

Lines of play counted from the start position (perft), per second.

### English (8x8)

| Engine | Language | Lines per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 15,500,000 |  |
| @sagegames/game-draughts | TypeScript | 2,320,000 | 6.7x |
| checkers-lib ⚠️ | JavaScript | 1,990,000 | 7.8x |
| @shashka/cli | TypeScript | 634,000 | 24x |
| @johnmorrisdotca/narabe | TypeScript | 266,000 | 58x |
| @ayshrj/checkers.js | TypeScript | 212,000 | 73x |
| dawikk-draughts ⚠️ | JavaScript | 71,100 | 218x |
| checkers.js ⚠️ | JavaScript | 45,000 | 344x |
| aima-checkers | JavaScript | 1,300 | 11,900x |

### Italian (8x8)

| Engine | Language | Lines per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 4,140,000 |  |
| dawikk-draughts ⚠️ | JavaScript | 74,300 | 56x |

### International (10x10)

| Engine | Language | Lines per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 9,050,000 |  |
| @sagegames/game-draughts | TypeScript | 1,840,000 | 4.9x |
| dammen ⚠️ | TypeScript | 241,000 | 38x |
| @johnmorrisdotca/narabe | TypeScript | 126,000 | 72x |
| draughts.js | TypeScript | 53,200 | 170x |
| dawikk-draughts ⚠️ | JavaScript | 43,100 | 210x |
| @jortvl/draughts | JavaScript | 32,100 | 282x |
| draughts | JavaScript | 22,200 | 408x |
| @ymir-js/checkers | TypeScript | 5,620 | 1,610x |
| amaurycoudr-checkers | TypeScript | 744 | 12,200x |

### Russian (8x8)

| Engine | Language | Lines per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 6,780,000 |  |
| checkers-lib ⚠️ | JavaScript | 1,940,000 | 3.5x |
| @vnejs/plugins.logics.checkers | TypeScript | 771,000 | 8.8x |
| checkersrules | TypeScript | 229,000 | 30x |
| @johnmorrisdotca/narabe | TypeScript | 129,000 | 52x |
| dawikk-draughts ⚠️ | JavaScript | 62,400 | 109x |

## Random games

Moves played per second in whole games, with random moves.

### English (8x8)

| Engine | Language | Moves per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 1,300,000 |  |
| @sagegames/game-draughts | TypeScript | 701,000 | 1.9x |
| checkers-lib ⚠️ | JavaScript | 684,000 | 1.9x |
| @shashka/cli | TypeScript | 355,000 | 3.7x |
| @ayshrj/checkers.js | TypeScript | 224,000 | 5.8x |
| @johnmorrisdotca/narabe | TypeScript | 121,000 | 11x |
| dawikk-draughts ⚠️ | JavaScript | 51,300 | 25x |
| checkers.js ⚠️ | JavaScript | 32,800 | 40x |
| aima-checkers | JavaScript | 1,600 | 814x |

### Italian (8x8)

| Engine | Language | Moves per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 1,280,000 |  |
| dawikk-draughts ⚠️ | JavaScript | 58,700 | 22x |

### International (10x10)

| Engine | Language | Moves per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 659,000 |  |
| @sagegames/game-draughts | TypeScript | 406,000 | 1.6x |
| dammen ⚠️ | TypeScript | 194,000 | 3.4x |
| draughts.js | TypeScript | 80,100 | 8.2x |
| @johnmorrisdotca/narabe | TypeScript | 61,400 | 11x |
| dawikk-draughts ⚠️ | JavaScript | 40,600 | 16x |
| @jortvl/draughts | JavaScript | 16,200 | 41x |
| draughts | JavaScript | 14,300 | 46x |
| @ymir-js/checkers | TypeScript | 5,900 | 112x |
| amaurycoudr-checkers | TypeScript | 376 | 1,750x |

### Russian (8x8)

| Engine | Language | Moves per second | rapid-draughts is faster by |
| --- | --- | --- | --- |
| **rapid-draughts** | TypeScript | 803,000 |  |
| checkers-lib ⚠️ | JavaScript | 580,000 | 1.4x |
| @vnejs/plugins.logics.checkers | TypeScript | 325,000 | 2.5x |
| checkersrules | TypeScript | 198,000 | 4.1x |
| @johnmorrisdotca/narabe | TypeScript | 75,200 | 11x |
| dawikk-draughts ⚠️ | JavaScript | 56,900 | 14x |

## Search

Average time to pick a move in English draughts, looking 6 moves ahead, over 10
positions.

| Engine | Milliseconds |
| --- | --- |
| rapid-draughts | 0.44 |
| checkers-lib | 0.72 |
| @shashka/cli | 5.11 |
| @ayshrj/checkers.js | 240.10 |

## Matches

Results of rapid-draughts, and the average time each engine used per move.

| Opponent | Variant | Won | Drawn | Lost | Stopped | rapid-draughts ms | Opponent ms |
| --- | --- | --- | --- | --- | --- | --- | --- |
| @ayshrj/checkers.js | English (8x8) | 43 | 6 | 1 | 0 | 0.7 | 5.0 |
| @sagegames/game-draughts | English (8x8) | 21 | 26 | 3 | 0 | 0.7 | 1.8 |
| @shashka/cli | English (8x8) | 18 | 29 | 3 | 0 | 0.9 | 6.3 |
| checkers-lib | English (8x8) | 29 | 18 | 3 | 0 | 0.8 | 1.1 |
| @sagegames/game-draughts | International (10x10) | 42 | 3 | 5 | 0 | 4.0 | 9.6 |

## Rules

Positions from random games in which the legal moves were compared. Those of
rapid-draughts were also checked against the Python library pydraughts.

| Engine | Variant | Positions | Different |
| --- | --- | --- | --- |
| @sagegames/game-draughts | International (10x10) | 167,957 | 0 |
| @ayshrj/checkers.js | English (8x8) | 193,464 | 0 |
| checkers-lib | English (8x8) | 287,587 | 2 |
| @shashka/cli | English (8x8) | 246,045 | 0 |
| @sagegames/game-draughts | English (8x8) | 321,993 | 0 |
| checkers-lib | Russian (8x8) | 270,750 | 4,366 |
