import { isEmptyBitboard } from '../bitwise/bitboard';
import { isThreefoldRepetition } from '../core/repetition';
import { BitwiseNumber } from '../bitwise/number';
import { Bitboard } from '../bitwise/types';
import {
  DraughtsEngine,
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
  overlaps,
} from './board';
import {
  FlyingKingsCaptureRules,
  FlyingKingsMoveGenerator,
} from './move-generation';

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
  const { create, crowningRanks, empty } = layout;
  const { kingMovesLimit, getEndgameLimit, mainRoad } = drawRules;

  const createGenerator = ({ data }: DraughtsEngine<TBitboard>) =>
    new FlyingKingsMoveGenerator(layout, captureRules, data);

  return {
    isDraw({ data }) {
      const { board, stats } = data;
      // Every limit is about endgames with kings
      if (isEmptyBitboard(board.king)) return false;

      const endgameLimit = getEndgameLimit(board);
      return (
        (stats.sinceCapture >= kingMovesLimit &&
          stats.sinceNonKingAdvance >= kingMovesLimit) ||
        (endgameLimit !== undefined &&
          (stats.sinceEndgame ?? 0) >= endgameLimit) ||
        (mainRoad !== undefined &&
          (stats.sinceMainRoad ?? 0) >= mainRoad.limit) ||
        isThreefoldRepetition(data)
      );
    },

    captures: (engine) => createGenerator(engine).getCaptures(),

    steps: (engine) => createGenerator(engine).getSteps(),

    hasMoves: (engine) => createGenerator(engine).hasMoves(),

    move({ data: { player, board, stats } }, move) {
      const isLight = player === DraughtsPlayer.LIGHT;
      const isCapture = !isEmptyBitboard(move.captures);
      const isKing = overlaps(move.origin, board.king);
      const isCrowned =
        !isKing &&
        (overlaps(move.destination, crowningRanks[player]) ||
          (captureRules.crownsDuringCapture &&
            move.intermediates.some((square) =>
              overlaps(square, crowningRanks[player])
            )));

      const own = replaceSquare(
        isLight ? board.light : board.dark,
        move.origin,
        move.destination
      );
      const other = isLight ? board.dark : board.light;
      const opponent = isCapture ? remove(other, move.captures) : other;
      const kings = isKing
        ? replaceSquare(board.king, move.origin, move.destination)
        : isCrowned
          ? add(board.king, move.destination)
          : board.king;

      const nextBoard = {
        light: isLight ? own : opponent,
        dark: isLight ? opponent : own,
        king: isCapture ? remove(kings, move.captures) : kings,
      };

      const hasKings = !isEmptyBitboard(nextBoard.king);
      const isSameEndgame =
        hasKings &&
        !isCapture &&
        !(isCrowned && drawRules.crowningRestartsEndgame) &&
        getEndgameLimit(board) === getEndgameLimit(nextBoard);
      const isMainRoadHeld =
        hasKings &&
        mainRoad !== undefined &&
        mainRoad.isHeld(board) &&
        mainRoad.isHeld(nextBoard);

      return {
        player: isLight ? DraughtsPlayer.DARK : DraughtsPlayer.LIGHT,
        board: nextBoard,
        stats: {
          sinceCapture: isCapture ? 0 : stats.sinceCapture + 1,
          sinceNonKingAdvance: isKing ? stats.sinceNonKingAdvance + 1 : 0,
          sinceEndgame: isSameEndgame ? (stats.sinceEndgame ?? 0) + 1 : 0,
          sinceMainRoad: isMainRoadHeld ? (stats.sinceMainRoad ?? 0) + 1 : 0,
          previous:
            isKing && !isCapture
              ? { player, board, previous: stats.previous }
              : undefined,
        },
      };
    },
  };

  function add(bitboard: TBitboard, squares: TBitboard): TBitboard {
    return create(
      getLow(bitboard) | getLow(squares),
      getHigh(bitboard) | getHigh(squares)
    );
  }

  function remove(bitboard: TBitboard, squares: TBitboard): TBitboard {
    // Most positions have no kings, so this avoids making a new bitboard
    if (isEmptyBitboard(bitboard)) return empty;
    return create(
      getLow(bitboard) & ~getLow(squares),
      getHigh(bitboard) & ~getHigh(squares)
    );
  }

  function replaceSquare(
    bitboard: TBitboard,
    from: TBitboard,
    to: TBitboard
  ): TBitboard {
    return create(
      (getLow(bitboard) & ~getLow(from)) | getLow(to),
      (getHigh(bitboard) & ~getHigh(from)) | getHigh(to)
    );
  }
}

export function countPieces(bitboard: Bitboard): number {
  return (
    BitwiseNumber.cardinality(getLow(bitboard)) +
    BitwiseNumber.cardinality(getHigh(bitboard))
  );
}
