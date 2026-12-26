/**
 * Compares rapid-draughts with the other engines, and writes RESULTS.md. Pass
 * the names of benchmarks to only run those, e.g. `npm start perft games`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import type { Engine, Variant } from './engine.ts';
import { rapidEngines } from './engines/rapid-draughts.ts';
import { rivals } from './engines/rivals.ts';

const RESULTS_FILE = new URL('results.json', import.meta.url);
const REPORT_FILE = new URL('RESULTS.md', import.meta.url);

const SEARCH_DEPTH = 6;
const MATCH_OPENINGS = 25;
const DEFAULT_RIVAL_DEPTH = 6;
/** Settings that let rapid-draughts use less time than its opponent */
const MATCHES = [
  { variant: 'english', name: '@ayshrj/checkers.js', depth: 6, rivalDepth: 4 },
  { variant: 'english', name: '@sagegames/game-draughts', depth: 6 },
  { variant: 'english', name: '@shashka/cli', depth: 6 },
  { variant: 'english', name: 'checkers-lib', depth: 6 },
  { variant: 'international', name: '@sagegames/game-draughts', depth: 6 },
];

const VARIANT_NAMES: Record<Variant, string> = {
  english: 'English (8x8)',
  italian: 'Italian (8x8)',
  international: 'International (10x10)',
  russian: 'Russian (8x8)',
};

const engines = [...rapidEngines, ...rivals];

const selected = process.argv.slice(2);
const results: Record<string, any> = existsSync(RESULTS_FILE)
  ? JSON.parse(readFileSync(RESULTS_FILE, 'utf8'))
  : {};

function run(
  benchmark: string,
  { variant, name }: { variant: string; name: string },
  ...parameters: number[]
) {
  if (selected.length > 0 && !selected.includes(benchmark)) return;
  const worker = new URL('worker.ts', import.meta.url).pathname;
  const output = execFileSync(
    process.execPath,
    [
      '--no-warnings',
      worker,
      benchmark,
      variant,
      name,
      ...parameters.map(String),
    ],
    { encoding: 'utf8' }
  );
  const result = JSON.parse(output.trim().split('\n').at(-1)!);
  (results[benchmark] ??= {})[`${variant} ${name}`] = result;
  console.log(benchmark, variant, name, JSON.stringify(result));
}

for (const engine of engines) run('perft', engine);
for (const engine of engines) run('games', engine);
for (const engine of rivals.filter(({ key }) => key)) run('rules', engine);
for (const engine of engines.filter(canSearch)) {
  run('search', engine, SEARCH_DEPTH);
}
for (const match of MATCHES) {
  const rival = rivals.find(
    ({ name, variant }) => name === match.name && variant === match.variant
  )!;
  const depth = match.rivalDepth ?? rival.searchDepth ?? DEFAULT_RIVAL_DEPTH;
  run('match', match, MATCH_OPENINGS, match.depth, depth);
}

writeFileSync(RESULTS_FILE, `${JSON.stringify(results, null, 2)}\n`);
writeFileSync(REPORT_FILE, createReport());

function round(value: number): string {
  return Math.round(Number(value.toPrecision(3))).toLocaleString('en-US');
}

/** Whether an engine can look as far ahead as the search benchmark asks */
function canSearch({ name, variant, search, searchDepth }: Engine): boolean {
  if (variant !== 'english') return false;
  if (name === 'rapid-draughts') return true;
  return search !== undefined && (searchDepth ?? SEARCH_DEPTH) === SEARCH_DEPTH;
}

function getVersion(name: string): string {
  const file =
    name === 'rapid-draughts'
      ? '../package.json'
      : `node_modules/${name}/package.json`;
  return JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
    .version;
}

function createTable(header: string[], rows: string[][]): string {
  const separator = header.map(() => '---');
  return [header, separator, ...rows]
    .map((cells) => `| ${cells.join(' | ')} |`)
    .join('\n');
}

/** Whether no difference with the rules of rapid-draughts was found */
function hasSameRules({ name, variant }: Engine): boolean {
  const { counts } = results.perft[`${variant} ${name}`];
  const expected = results.perft[`${variant} rapid-draughts`].counts;
  const differences = results.rules[`${variant} ${name}`]?.differences ?? 0;
  return (
    differences === 0 &&
    counts.every((count: number, index: number) => count === expected[index])
  );
}

function formatFactor(factor: number): string {
  return `${factor < 10 ? factor.toFixed(1) : round(factor)}x`;
}

/** Ranks the engines of each variant by their rate, best first */
function createRanking(benchmark: 'perft' | 'games', unit: string): string {
  return Object.entries(VARIANT_NAMES)
    .map(([variant, title]) => {
      const rateOf = ({ name }: Engine): number =>
        results[benchmark][`${variant} ${name}`].rate;
      const ranked = engines
        .filter((engine) => engine.variant === variant)
        .sort((a, b) => rateOf(b) - rateOf(a));
      const best = rateOf(
        ranked.find(({ name }) => name === 'rapid-draughts')!
      );
      const rows = ranked.map((engine) => {
        const isRapid = engine.name === 'rapid-draughts';
        const label = `${engine.name}${hasSameRules(engine) ? '' : ' ⚠️'}`;
        return [
          isRapid ? `**${label}**` : label,
          engine.language,
          round(rateOf(engine)),
          isRapid ? '' : formatFactor(best / rateOf(engine)),
        ];
      });
      const header = [
        'Engine',
        'Language',
        unit,
        'rapid-draughts is faster by',
      ];
      return `### ${title}\n\n${createTable(header, rows)}`;
    })
    .join('\n\n');
}

function createReport(): string {
  const names = [...new Set(engines.map(({ name }) => name))];
  const splitKey = (key: string) => key.split(' ') as [Variant, string];

  const searches = Object.entries<any>(results.search)
    .sort(([, a], [, b]) => a.duration - b.duration)
    .map(([key, { duration }]) => [splitKey(key)[1], duration.toFixed(2)]);

  const matches = Object.entries<any>(results.match).map(([key, result]) => [
    splitKey(key)[1],
    VARIANT_NAMES[splitKey(key)[0]],
    ...[result.wins, result.draws, result.losses, result.illegal].map(String),
    result.duration.toFixed(1),
    result.rivalDuration.toFixed(1),
  ]);

  const rules = Object.entries<any>(results.rules).map(
    ([key, { positions, differences }]) => [
      splitKey(key)[1],
      VARIANT_NAMES[splitKey(key)[0]],
      positions.toLocaleString('en-US'),
      differences.toLocaleString('en-US'),
    ]
  );

  return `# Benchmark results

Written by \`npm start\`. See the [README](README.md) for what is measured.

- Machine: ${cpus()[0].model.trim()}, ${process.platform} ${process.arch}
- Node.js ${process.version}
- rapid-draughts as built from this repository, version ${getVersion('rapid-draughts')} or later
- Other versions: ${names
    .filter((name) => name !== 'rapid-draughts')
    .map((name) => `${name} ${getVersion(name)}`)
    .join(', ')}

⚠️ marks engines that allow different moves than the rules of the variant, in at
least one position. They may be doing less work, or more.

## Move generation

Lines of play counted from the start position (perft), per second.

${createRanking('perft', 'Lines per second')}

## Random games

Moves played per second in whole games, with random moves.

${createRanking('games', 'Moves per second')}

## Search

Average time to pick a move in English draughts, looking ${SEARCH_DEPTH} moves ahead, over 10
positions.

${createTable(['Engine', 'Milliseconds'], searches)}

## Matches

Results of rapid-draughts, and the average time each engine used per move.

${createTable(
  [
    'Opponent',
    'Variant',
    'Won',
    'Drawn',
    'Lost',
    'Stopped',
    'rapid-draughts ms',
    'Opponent ms',
  ],
  matches
)}

## Rules

Positions from random games in which the legal moves were compared. Those of
rapid-draughts were also checked against the Python library pydraughts.

${createTable(['Engine', 'Variant', 'Positions', 'Different'], rules)}
`;
}
