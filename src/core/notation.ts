import { DraughtsPlayer } from './engine';
import type { DraughtsBoard1D, DraughtsMove1D } from './game';

/** How a variant writes its games down, following https://pdn.fmjd.org */
export type DraughtsNotation = {
  /** The number of the variant in the GameType tag of PDN */
  readonly gameType: number;
  /** Whether squares are written like `c3`, instead of as a number */
  readonly isAlgebraic?: boolean;
};

export type DraughtsPosition = {
  readonly player: DraughtsPlayer;
  readonly light: readonly number[];
  readonly dark: readonly number[];
  readonly king: readonly number[];
  /** Plies since the last capture or move by a man, if known */
  readonly quietPlies: number;
};

/** A game read from PDN. Moves are lists of the squares they visit. */
export type DraughtsRecord = {
  readonly fen: string | undefined;
  readonly moves: readonly { text: string; route: readonly number[] }[];
};

const SQUARE = String.raw`(?:\d+|[a-h][1-8])`;
const SQUARE_RANGE = new RegExp(`^(K?)(${SQUARE})(?:-(${SQUARE}))?$`, 'i');
const MOVE = new RegExp(`^${SQUARE}(?:[-x:*]${SQUARE})+$`, 'i');
const RESULT = /^(?:\*|[012]-[012]|1\/2-1\/2)$/;

// Comments, variations, annotations and move numbers
const TAG = /\[\s*(\w+)\s*"((?:\\.|[^"\\])*)"\s*\]/y;
const COMMENT = /\{[^}]*\}|;[^\n]*/y;
const ANNOTATION = /\$\d+|[!?]+|\d+\.+/y;
const WORD = /[^\s{}()[\];!?$]+/y;

/** Writes the position of a square, e.g. `32` or `c3` */
function formatSquare(position: number, { isAlgebraic }: DraughtsNotation) {
  if (!isAlgebraic) return `${position + 1}`;
  const rank = Math.floor(position / 4);
  const file = (position % 4) * 2 + (rank % 2 === 0 ? 1 : 0);
  return `${'abcdefgh'[file]}${8 - rank}`;
}

/** Reads the position of a square. Numbers are always accepted. */
function parseSquare(
  text: string,
  squareCount: number,
  notation: DraughtsNotation
): number {
  const square = text.toLowerCase();
  for (let position = 0; position < squareCount; position++) {
    if (
      square === `${position + 1}` ||
      (notation.isAlgebraic && square === formatSquare(position, notation))
    ) {
      return position;
    }
  }
  throw new Error(`invalid square: ${text}`);
}

/** Writes a position as FEN, e.g. `W:W31,K40:B1,2` */
export function formatFEN(
  board: DraughtsBoard1D,
  player: DraughtsPlayer,
  notation: DraughtsNotation
): string {
  const formatPieces = (owner: DraughtsPlayer) =>
    board
      .flatMap(({ piece, position }) =>
        piece?.player === owner && position !== undefined
          ? `${piece.king ? 'K' : ''}${formatSquare(position, notation)}`
          : []
      )
      .join(',');

  const turn = player === DraughtsPlayer.LIGHT ? 'W' : 'B';
  const light = formatPieces(DraughtsPlayer.LIGHT);
  const dark = formatPieces(DraughtsPlayer.DARK);
  return `${turn}:W${light}:B${dark}`;
}

/**
 * Reads a position from FEN, e.g. `W:W31-50,K12:B1-20`. The optional `H` field
 * of some servers, with the number of quiet plies, is supported too.
 */
export function parseFEN(
  fen: string,
  squareCount: number,
  notation: DraughtsNotation
): DraughtsPosition {
  const [turn, ...fields] = fen
    .replace(/\s/g, '')
    .replace(/\.$/, '')
    .toUpperCase()
    .split(':');
  if (turn !== 'W' && turn !== 'B') throw new Error(`invalid FEN turn: ${fen}`);

  const pieces: Record<'W' | 'B', number[]> = { W: [], B: [] };
  const king: number[] = [];
  const seen = new Set<string>();
  let quietPlies = 0;

  for (const field of fields) {
    const [name] = field;
    const content = field.slice(1);
    if (seen.has(name)) throw new Error(`repeated FEN field: ${field}`);
    seen.add(name);

    if ((name === 'H' || name === 'F') && /^\d+$/.test(content)) {
      if (name === 'H') quietPlies = Number(content);
      continue;
    }
    if (name !== 'W' && name !== 'B')
      throw new Error(`invalid FEN field: ${field}`);

    for (const item of content === '' ? [] : content.split(',')) {
      const match = SQUARE_RANGE.exec(item);
      if (!match) throw new Error(`invalid FEN piece: ${item}`);
      const first = parseSquare(match[2], squareCount, notation);
      const last = parseSquare(match[3] ?? match[2], squareCount, notation);
      if (last < first) throw new Error(`invalid FEN range: ${item}`);

      for (let position = first; position <= last; position++) {
        if (pieces.W.includes(position) || pieces.B.includes(position))
          throw new Error(`FEN square has two pieces: ${item}`);
        pieces[name].push(position);
        if (match[1]) king.push(position);
      }
    }
  }
  if (!seen.has('W') || !seen.has('B'))
    throw new Error(`FEN needs the pieces of both players: ${fen}`);

  // A rank holds as many pieces as half of its files
  const rankSize = Math.sqrt(squareCount / 2);
  const isUncrowned = (position: number) => !king.includes(position);
  if (
    pieces.W.some((square) => square < rankSize && isUncrowned(square)) ||
    pieces.B.some(
      (square) => square >= squareCount - rankSize && isUncrowned(square)
    )
  ) {
    throw new Error(`FEN has a man on the rank where it is crowned: ${fen}`);
  }

  return {
    player: turn === 'W' ? DraughtsPlayer.LIGHT : DraughtsPlayer.DARK,
    light: pieces.W,
    dark: pieces.B,
    king,
    quietPlies,
  };
}

/** Reads the first game in a PDN document */
export function parsePDN(
  pdn: string,
  squareCount: number,
  notation: DraughtsNotation
): DraughtsRecord {
  const tags = new Map<string, string>();
  const moves: { text: string; route: number[] }[] = [];

  let index = 0;
  let variationDepth = 0;
  const read = (pattern: RegExp) => {
    pattern.lastIndex = index;
    const match = pattern.exec(pdn);
    if (match) index = pattern.lastIndex;
    return match;
  };

  while (index < pdn.length) {
    if (read(/\s+/y) || read(COMMENT) || read(ANNOTATION)) continue;

    if (pdn[index] === '(' || pdn[index] === ')') {
      variationDepth += pdn[index] === '(' ? 1 : -1;
      if (variationDepth < 0) break;
      index++;
      continue;
    }

    if (variationDepth === 0 && pdn[index] === '[') {
      if (moves.length > 0) break; // The next game
      const tag = read(TAG);
      if (!tag) throw invalidPDN(pdn, index);
      tags.set(tag[1].toLowerCase(), tag[2].replace(/\\(.)/g, '$1'));
      continue;
    }

    const start = index;
    const word = read(WORD)?.[0];
    if (word === undefined) throw invalidPDN(pdn, start);
    if (variationDepth > 0) continue;
    if (RESULT.test(word)) break;
    if (!MOVE.test(word)) throw invalidPDN(pdn, start);
    moves.push({
      text: word,
      route: word
        .split(/[-x:*]/i)
        .map((square) => parseSquare(square, squareCount, notation)),
    });
  }
  if (variationDepth !== 0) throw new Error('unbalanced variation in PDN');

  const gameType = tags.get('gametype');
  if (gameType !== undefined && parseInt(gameType) !== notation.gameType) {
    throw new Error(
      `PDN is for game type ${gameType}, not ${notation.gameType}`
    );
  }

  return {
    fen: tags.get('setup') === '0' ? undefined : tags.get('fen'),
    moves,
  };
}

function invalidPDN(pdn: string, index: number): Error {
  return new Error(`invalid PDN: ${pdn.slice(index, index + 20)}`);
}

/**
 * Finds the legal move that visits some squares. Squares on the way may be left
 * out, unless that makes the move ambiguous.
 */
export function findRecordedMove(
  board: DraughtsBoard1D,
  legalMoves: readonly DraughtsMove1D[],
  { text, route }: DraughtsRecord['moves'][number]
): DraughtsMove1D {
  const intermediates = route.slice(1, -1);
  let candidates = legalMoves.filter(
    ({ origin, destination }) =>
      origin === route[0] && destination === route[route.length - 1]
  );

  if (intermediates.length > 0) {
    // Moves list one route each, so compare what the written route captures
    const jumped = getJumpedPositions(board, route);
    candidates = candidates.filter(
      (move) =>
        includesInOrder(move.intermediates, intermediates) ||
        (move.captures.length === jumped.length &&
          move.captures.every((capture) => jumped.includes(capture)))
    );
  }

  if (candidates.length === 0) throw new Error(`illegal move: ${text}`);
  if (candidates.length > 1) {
    const sameRoute = candidates.filter(
      (move) => move.intermediates.join() === intermediates.join()
    );
    if (sameRoute.length !== 1) throw new Error(`ambiguous move: ${text}`);
    return sameRoute[0];
  }
  return candidates[0];
}

/** Whether a list has some items in the same order, possibly with gaps */
function includesInOrder(list: readonly number[], items: readonly number[]) {
  let found = 0;
  for (const item of list) if (item === items[found]) found++;
  return found === items.length;
}

/** Returns the positions of the pieces that a route passes over */
function getJumpedPositions(
  board: DraughtsBoard1D,
  route: readonly number[]
): number[] {
  const size = Math.sqrt(board.length);
  const indexes = route.map((position) =>
    board.findIndex((square) => square.position === position)
  );

  const jumped: number[] = [];
  for (let leg = 1; leg < indexes.length; leg++) {
    const [from, to] = [indexes[leg - 1], indexes[leg]];
    const ranks = Math.floor(to / size) - Math.floor(from / size);
    const files = (to % size) - (from % size);
    if (ranks === 0 || Math.abs(ranks) !== Math.abs(files)) return [];

    const step = Math.sign(ranks) * size + Math.sign(files);
    for (let index = from + step; index !== to; index += step) {
      const { piece, position } = board[index];
      if (piece && position !== route[0]) jumped.push(position);
    }
  }
  return jumped;
}
