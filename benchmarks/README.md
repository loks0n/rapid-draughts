# Benchmarks

Compares rapid-draughts with the other draughts and checkers engines on npm that
can list and play legal moves from code. The latest results are in [RESULTS.md](RESULTS.md).

```bash
npm install                                      # in the root of the repository
cd benchmarks
npm install --ignore-scripts --legacy-peer-deps
npm start
```

It needs Node.js 22.18 or later, and an otherwise idle machine. A full run takes
about six minutes.

## What is measured

- **Move generation** counts every line of play from the start position to a
  fixed depth, known as perft. Every last move is also played. rapid-draughts is
  measured through its engine, `game.engine`.
- **Random games** plays whole games with random moves, up to 200 moves each.
  rapid-draughts is measured through its game, which also records the history and
  checks for draws. Several others only offer functions without either.
- **Search** is the time to pick a move, looking the same number of moves ahead.
  rapid-draughts keeps its default settings, so unlike the others it also looks
  past that depth until there are no captures.
- **Matches** plays 50 games against each engine with a computer opponent: 25
  random openings, with each engine playing both sides. The depths are chosen so
  that rapid-draughts uses less time than its opponent. Games are drawn after 200
  moves, and stopped if an engine plays an illegal move.
- **Rules** compares the legal moves in every position of random games.

Every measurement runs in its own process. Rates are the best of several rounds
for move generation, and the average after a warm-up for random games. Libraries
are used as they are published, through the fastest API they offer that fits.

## What is not included

- [Scan](https://github.com/rhalbersma/scan) and other engines in C++, also when
  they are compiled to WebAssembly, such as `scan3.1.js`. They are not
  TypeScript, and are expected to play much better. That package only runs in a
  browser, and its data files are not published.
- Packages that can't list the legal moves, only check or mark them:
  `checkerslibrary`, `@llmletsplay/versus-checkers` and `@mrlhumphreys/jcheckers`.
- Packages for other variants, such as `damas-board`, which plays by Brazilian
  rules.
- `tiqtak`, which is published without its engine, and `jocly`, a large
  collection of games with a user interface.
- Apps, user interfaces and wrappers of other engines.
- Engines that are not on npm.

To add an engine, describe it in [engines/rivals.ts](engines/rivals.ts).
