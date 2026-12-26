import {
  DraughtsEngineBoard,
  DraughtsEngineMove,
  DraughtsPlayer,
  NO_INTERMEDIATES,
} from '../core/engine';
import { compareMove } from '../core/utils';
import Mask from './mask';

/** The pieces on the board, from the side of the player to move */
export type EnglishDraughtsSides = {
  /** Own pieces that move up the board */
  readonly forward: number;
  /** Own pieces that move down the board */
  readonly backward: number;
  readonly opponent: number;
  readonly empty: number;
};

/**
 * Called for every complete capture
 * @param route The squares landed on, the last of which is the destination
 * @param taken The captured pieces, in order
 */
export type CaptureVisitor = (
  origin: number,
  route: readonly number[],
  taken: readonly number[]
) => void;

const { FORWARD_LEFT, FORWARD_RIGHT, BACKWARD_LEFT, BACKWARD_RIGHT } = Mask;

// The left rotations that move a piece one square in each direction
const FORWARD_LEFT_SHIFT = 7;
const FORWARD_RIGHT_SHIFT = 1;
const BACKWARD_LEFT_SHIFT = 31;
const BACKWARD_RIGHT_SHIFT = 25;

export function getSides(
  player: DraughtsPlayer,
  { light, dark, king }: DraughtsEngineBoard<number>
): EnglishDraughtsSides {
  const isLight = player === DraughtsPlayer.LIGHT;
  return {
    forward: isLight ? light : dark & king,
    backward: isLight ? light & king : dark,
    opponent: isLight ? dark : light,
    empty: ~(light | dark),
  };
}

/** Moves every piece one square, except those that would leave the board */
function shift(pieces: number, mask: number, rotation: number): number {
  const moving = pieces & mask;
  return (moving << rotation) | (moving >>> (32 - rotation));
}

/** Returns the squares whose neighbour in a direction is one of the targets */
function unshift(targets: number, mask: number, rotation: number): number {
  return ((targets >>> rotation) | (targets << (32 - rotation))) & mask;
}

/** Returns the squares from which a target is one jump away in a direction */
function unjump(
  empty: number,
  opponent: number,
  mask: number,
  rotation: number
): number {
  return unshift(unshift(empty, mask, rotation) & opponent, mask, rotation);
}

/** Returns the pieces that can capture */
export function getJumpers(sides: EnglishDraughtsSides): number {
  const { forward, backward, opponent, empty } = sides;
  return (
    ((unjump(empty, opponent, FORWARD_LEFT, FORWARD_LEFT_SHIFT) |
      unjump(empty, opponent, FORWARD_RIGHT, FORWARD_RIGHT_SHIFT)) &
      forward) |
    ((unjump(empty, opponent, BACKWARD_LEFT, BACKWARD_LEFT_SHIFT) |
      unjump(empty, opponent, BACKWARD_RIGHT, BACKWARD_RIGHT_SHIFT)) &
      backward)
  );
}

/** Whether a piece can move without capturing */
export function hasSteps(sides: EnglishDraughtsSides): boolean {
  const { forward, backward, empty } = sides;
  return (
    (((unshift(empty, FORWARD_LEFT, FORWARD_LEFT_SHIFT) |
      unshift(empty, FORWARD_RIGHT, FORWARD_RIGHT_SHIFT)) &
      forward) |
      ((unshift(empty, BACKWARD_LEFT, BACKWARD_LEFT_SHIFT) |
        unshift(empty, BACKWARD_RIGHT, BACKWARD_RIGHT_SHIFT)) &
        backward)) !==
    0
  );
}

/** Returns the moves that don't capture */
export function getSteps(
  sides: EnglishDraughtsSides
): DraughtsEngineMove<number>[] {
  const { forward, backward, empty } = sides;
  const moves: DraughtsEngineMove<number>[] = [];
  if (forward !== 0) {
    addSteps(moves, forward, empty, FORWARD_LEFT, FORWARD_LEFT_SHIFT);
    addSteps(moves, forward, empty, FORWARD_RIGHT, FORWARD_RIGHT_SHIFT);
  }
  if (backward !== 0) {
    addSteps(moves, backward, empty, BACKWARD_LEFT, BACKWARD_LEFT_SHIFT);
    addSteps(moves, backward, empty, BACKWARD_RIGHT, BACKWARD_RIGHT_SHIFT);
  }
  return moves;
}

function addSteps(
  moves: DraughtsEngineMove<number>[],
  pieces: number,
  empty: number,
  mask: number,
  rotation: number
) {
  let origins = unshift(empty, mask, rotation) & pieces;
  while (origins !== 0) {
    const origin = origins & -origins;
    origins ^= origin;
    moves.push({
      origin: origin >>> 0,
      destination: shift(origin, mask, rotation) >>> 0,
      captures: 0,
      intermediates: NO_INTERMEDIATES,
    });
  }
}

/** Finds every way to capture, each going on for as long as it can */
export function visitCaptures(
  sides: EnglishDraughtsSides,
  visit: CaptureVisitor
) {
  let jumpers = getJumpers(sides);
  if (jumpers === 0) return;

  const route: number[] = [];
  const taken: number[] = [];

  while (jumpers !== 0) {
    const origin = jumpers & -jumpers;
    jumpers ^= origin;
    const isForward = (origin & sides.forward) !== 0;
    const isBackward = (origin & sides.backward) !== 0;
    // The capturing piece can pass over, or land on, the square it came from
    const empty = sides.empty | origin;

    const jump = (
      square: number,
      opponent: number,
      mask: number,
      rotation: number
    ): boolean => {
      const over = shift(square, mask, rotation) & opponent;
      const landing = shift(over, mask, rotation) & empty;
      if (landing === 0) return false;

      route.push(landing >>> 0);
      taken.push(over >>> 0);
      if (!search(landing, opponent ^ over)) {
        visit(origin >>> 0, route, taken);
      }
      route.pop();
      taken.pop();
      return true;
    };

    /** Returns whether the capture can go on from a square */
    const search = (square: number, opponent: number): boolean => {
      let canJump = false;
      if (isForward) {
        if (jump(square, opponent, FORWARD_LEFT, FORWARD_LEFT_SHIFT))
          canJump = true;
        if (jump(square, opponent, FORWARD_RIGHT, FORWARD_RIGHT_SHIFT))
          canJump = true;
      }
      if (isBackward) {
        if (jump(square, opponent, BACKWARD_LEFT, BACKWARD_LEFT_SHIFT))
          canJump = true;
        if (jump(square, opponent, BACKWARD_RIGHT, BACKWARD_RIGHT_SHIFT))
          canJump = true;
      }
      return canJump;
    };

    search(origin, sides.opponent);
  }
}

/** Adds a capture, unless another route takes the same pieces to the same square */
export function addCapture(
  moves: DraughtsEngineMove<number>[],
  origin: number,
  route: readonly number[],
  taken: readonly number[]
) {
  let captures = 0;
  for (const piece of taken) captures |= piece;

  const move = {
    origin,
    destination: route[route.length - 1],
    captures: captures >>> 0,
    intermediates: route.length > 1 ? route.slice(0, -1) : NO_INTERMEDIATES,
  };
  if (!moves.some((other) => compareMove(other, move))) moves.push(move);
}
