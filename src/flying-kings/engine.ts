import { BitwiseNumber } from '../bitwise/number';
import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngineBoard,
  DraughtsEngineData,
  DraughtsEngineStrategy,
  DraughtsPlayer,
} from '../core/engine';
import {
  FlyingKingsBoard,
  fromSquares,
  getHigh,
  getLow,
  toAdvance,
  toSquares,
} from './board';
import {
  FlyingKingsCaptureRules,
  FlyingKingsMoveGenerator,
} from './move-generation';

const REPETITION_LIMIT = 3;

/** Limits are in plies, so they are twice the number of moves each player gets */
export type FlyingKingsDrawRules<TBitboard extends Bitboard> = {
  /** Consecutive plies of only king moves, without captures */
  readonly kingMovesLimit: number;
  /** Plies that can be played in an endgame, or undefined if there is no limit */
  readonly getEndgameLimit: (
    board: DraughtsEngineBoard<TBitboard>
  ) => number | undefined;
  /** Whether an endgame limit starts again when a man is crowned */
  readonly crowningRestartsEndgame: boolean;
  /** The limit for a lone king that holds the main road, if there is one */
  readonly mainRoad?: {
    readonly limit: number;
    readonly isHeld: (board: DraughtsEngineBoard<TBitboard>) => boolean;
  };
};

/** Creates the starting data, with men on all but the middle two ranks */
export function createFlyingKingsStart<TBitboard extends Bitboard>(
  board: FlyingKingsBoard<TBitboard>
): DraughtsEngineData<TBitboard> {
  const squares = [...board.squares.keys()];
  const menPerPlayer = (squares.length - board.size) / 2;
  return {
    player: DraughtsPlayer.LIGHT,
    board: {
      light: fromSquares(board, squares.slice(-menPerPlayer)),
      dark: fromSquares(board, squares.slice(0, menPerPlayer)),
      king: board.empty,
    },
    stats: { sinceCapture: 0, sinceNonKingAdvance: 0 },
  };
}

export function createFlyingKingsStrategy<TBitboard extends Bitboard>(
  layout: FlyingKingsBoard<TBitboard>,
  captureRules: FlyingKingsCaptureRules,
  drawRules: FlyingKingsDrawRules<TBitboard>
): DraughtsEngineStrategy<TBitboard> {
  const { create, size } = layout;

  const isOnFarRank = (bitboard: TBitboard, player: DraughtsPlayer) => {
    const [square] = toSquares(bitboard);
    return toAdvance(size, square, player) === size - 1;
  };

  return {
    isDraw({ data: { player, board, stats } }) {
      if (
        stats.sinceCapture >= drawRules.kingMovesLimit &&
        stats.sinceNonKingAdvance >= drawRules.kingMovesLimit
      ) {
        return true;
      }

      const endgameLimit = drawRules.getEndgameLimit(board);
      if (
        endgameLimit !== undefined &&
        (stats.sinceEndgame ?? 0) >= endgameLimit
      ) {
        return true;
      }

      if (
        drawRules.mainRoad &&
        (stats.sinceMainRoad ?? 0) >= drawRules.mainRoad.limit
      ) {
        return true;
      }

      const positions = stats.positions ?? [];
      if (positions.length < REPETITION_LIMIT) return false;
      const current = getPositionKey(player, board);
      return (
        positions.filter((key) => key === current).length >= REPETITION_LIMIT
      );
    },

    moves(engine) {
      return new FlyingKingsMoveGenerator(
        layout,
        captureRules,
        engine.data
      ).generate();
    },

    move({ data: { player, board, stats } }, move) {
      const isLight = player === DraughtsPlayer.LIGHT;
      const originLow = getLow(move.origin);
      const originHigh = getHigh(move.origin);
      const capturesLow = getLow(move.captures);
      const capturesHigh = getHigh(move.captures);
      const destinationLow = getLow(move.destination);
      const destinationHigh = getHigh(move.destination);

      const isCapture = (capturesLow | capturesHigh) !== 0;
      const isKing =
        ((getLow(board.king) & originLow) |
          (getHigh(board.king) & originHigh)) !==
        0;
      const isCrowned =
        !isKing &&
        (isOnFarRank(move.destination, player) ||
          (captureRules.crownsDuringCapture &&
            move.intermediates.some((square) => isOnFarRank(square, player))));

      // Remove the origin and captures, then add the destination
      const keepLow = ~(originLow | capturesLow);
      const keepHigh = ~(originHigh | capturesHigh);
      const update = (bitboard: TBitboard, isAdded: boolean) => {
        const low = getLow(bitboard) & keepLow;
        const high = getHigh(bitboard) & keepHigh;
        return isAdded
          ? create(low | destinationLow, high | destinationHigh)
          : create(low, high);
      };
      const nextPlayer = isLight ? DraughtsPlayer.DARK : DraughtsPlayer.LIGHT;
      const nextBoard = {
        light: update(board.light, isLight),
        dark: update(board.dark, !isLight),
        king: update(board.king, isKing || isCrowned),
      };

      const isSameEndgame =
        !isCapture &&
        !(isCrowned && drawRules.crowningRestartsEndgame) &&
        drawRules.getEndgameLimit(board) ===
          drawRules.getEndgameLimit(nextBoard);

      // Captures and moves by men can't be undone, so no earlier position can
      // be repeated after one. The position itself is added by the next move.
      const positions =
        isCapture || !isKing
          ? []
          : [
              ...(stats.positions?.length
                ? stats.positions
                : [getPositionKey(player, board)]),
              getPositionKey(nextPlayer, nextBoard),
            ];

      return {
        player: nextPlayer,
        board: nextBoard,
        stats: {
          sinceCapture: isCapture ? 0 : stats.sinceCapture + 1,
          sinceNonKingAdvance: isKing ? stats.sinceNonKingAdvance + 1 : 0,
          sinceEndgame: isSameEndgame ? (stats.sinceEndgame ?? 0) + 1 : 0,
          ...(drawRules.mainRoad && {
            sinceMainRoad:
              drawRules.mainRoad.isHeld(board) &&
              drawRules.mainRoad.isHeld(nextBoard)
                ? (stats.sinceMainRoad ?? 0) + 1
                : 0,
          }),
          positions,
        },
      };
    },
  };
}

function getPositionKey(
  player: DraughtsPlayer,
  { light, dark, king }: DraughtsEngineBoard<Bitboard>
): string {
  return `${player}:${light}:${dark}:${king}`;
}

export function countPieces(bitboard: Bitboard): number {
  return (
    BitwiseNumber.cardinality(getLow(bitboard)) +
    BitwiseNumber.cardinality(getHigh(bitboard))
  );
}

/** Whether two bitboards have a square in common */
export function overlaps(a: Bitboard, b: Bitboard): boolean {
  return ((getLow(a) & getLow(b)) | (getHigh(a) & getHigh(b))) !== 0;
}
