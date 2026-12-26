import { isEmptyBitboard } from '../bitwise/bitboard';
import { BitwiseLongAlloc as Bitwise } from '../bitwise/long';
import { Long } from '../bitwise/types';
import type {
  DraughtsEngineBoard,
  DraughtsEngineData,
  DraughtsEngineMove,
  DraughtsEngineStrategy,
} from '../core/engine';
import { DraughtsEngine, DraughtsPlayer, DraughtsStatus } from '../core/engine';
import { compareMove } from '../core/utils';
import Mask from './mask';
import { InternationalDraughtsMoveGeneratorFactory } from './move-generation';

export type InternationalDraughtsEngineData = DraughtsEngineData<Long>;

export type InternationalDraughtsEngine = DraughtsEngine<Long>;

export const InternationalDraughtsEngineDefaultData: InternationalDraughtsEngineData =
  {
    player: DraughtsPlayer.LIGHT,
    board: {
      light: Mask.LIGHT_START,
      dark: Mask.DARK_START,
      king: Mask.EMPTY,
    },
    stats: {
      sinceCapture: 0,
      sinceNonKingAdvance: 0,
    },
  };

// Limits are in plies, so they are twice the number of moves each player gets
const KING_MOVES_LIMIT = 50;
const THREE_AGAINST_KING_LIMIT = 32;
const TWO_AGAINST_KING_LIMIT = 10;
const REPETITION_LIMIT = 3;

/**
 * Returns how many plies can be played in an endgame against a lone king
 * before it is drawn, or undefined if the board is not such an endgame.
 */
function getEndgameLimit(board: DraughtsEngineBoard<Long>): number | undefined {
  const light = Bitwise.cardinality(board.light);
  const dark = Bitwise.cardinality(board.dark);
  if (Math.min(light, dark) !== 1 || Math.max(light, dark) > 3) return;

  if (
    isEmptyBitboard(Bitwise.and(board.light, board.king)) ||
    isEmptyBitboard(Bitwise.and(board.dark, board.king))
  )
    return;

  return Math.max(light, dark) === 3
    ? THREE_AGAINST_KING_LIMIT
    : TWO_AGAINST_KING_LIMIT;
}

function getPositionKey(
  player: DraughtsPlayer,
  { light, dark, king }: DraughtsEngineBoard<Long>
): string {
  return [player, ...light, ...dark, ...king].join(':');
}

export const InternationalDraughtsEngineStrategy: DraughtsEngineStrategy<Long> =
  {
    status(engine: InternationalDraughtsEngine) {
      const { player, board, stats } = engine.data;

      if (engine.moves.length === 0) {
        return player === DraughtsPlayer.LIGHT
          ? DraughtsStatus.DARK_WON
          : DraughtsStatus.LIGHT_WON;
      }

      if (
        stats.sinceCapture >= KING_MOVES_LIMIT &&
        stats.sinceNonKingAdvance >= KING_MOVES_LIMIT
      ) {
        return DraughtsStatus.DRAW;
      }

      const endgameLimit = getEndgameLimit(board);
      if (
        endgameLimit !== undefined &&
        (stats.sinceEndgame ?? 0) >= endgameLimit
      ) {
        return DraughtsStatus.DRAW;
      }

      const positions = stats.positions ?? [];
      if (positions.length >= REPETITION_LIMIT) {
        const current = getPositionKey(player, board);
        const repetitions = positions.filter((key) => key === current).length;
        if (repetitions >= REPETITION_LIMIT) return DraughtsStatus.DRAW;
      }

      return DraughtsStatus.PLAYING;
    },

    isValidMove(
      engine: InternationalDraughtsEngine,
      move: DraughtsEngineMove<Long>
    ) {
      return engine.moves.some((validMove) => compareMove(move, validMove));
    },

    moves(engine: InternationalDraughtsEngine) {
      return InternationalDraughtsMoveGeneratorFactory.fromEngine(
        engine
      ).getMoves();
    },

    move(engine: InternationalDraughtsEngine, move: DraughtsEngineMove<Long>) {
      if (!engine.isValidMove(move)) {
        throw new Error(`invalid move: ${JSON.stringify(move)}`);
      }

      const { player, board, stats } = engine.data;
      const isLight = player === DraughtsPlayer.LIGHT;
      const isKing = !isEmptyBitboard(Bitwise.and(move.origin, board.king));
      const isCapture = !isEmptyBitboard(move.captures);

      // Remove the origin and captures, then add the destination
      const remaining = Bitwise.not(Bitwise.or(move.origin, move.captures));
      const light = Bitwise.and(board.light, remaining);
      const dark = Bitwise.and(board.dark, remaining);
      const king = Bitwise.and(board.king, remaining);

      // A man is only crowned if its move ends on the far rank
      const crowningRank = isLight ? Mask.TOP_RANK : Mask.BOTTOM_RANK;
      const isCrowned = !isEmptyBitboard(
        Bitwise.and(move.destination, crowningRank)
      );

      const nextPlayer = isLight ? DraughtsPlayer.DARK : DraughtsPlayer.LIGHT;
      const nextBoard = {
        light: isLight ? Bitwise.or(light, move.destination) : light,
        dark: isLight ? dark : Bitwise.or(dark, move.destination),
        king: isKing || isCrowned ? Bitwise.or(king, move.destination) : king,
      };

      const isSameEndgame =
        !isCapture && getEndgameLimit(board) === getEndgameLimit(nextBoard);

      // Captures and moves by men can't be undone, so no earlier position can
      // be repeated after one.
      const previousPositions =
        isCapture || !isKing
          ? []
          : (stats.positions ?? [getPositionKey(player, board)]);

      return {
        player: nextPlayer,
        board: nextBoard,
        stats: {
          sinceCapture: isCapture ? 0 : stats.sinceCapture + 1,
          sinceNonKingAdvance: isKing ? stats.sinceNonKingAdvance + 1 : 0,
          sinceEndgame: isSameEndgame ? (stats.sinceEndgame ?? 0) + 1 : 0,
          positions: [
            ...previousPositions,
            getPositionKey(nextPlayer, nextBoard),
          ],
        },
      };
    },
  };

export const InternationalDraughtsEngineFactory = {
  /**
   * Set up an International Draughts engine with optional data
   * @param data Optional data for the engine
   * @returns An International Draughts engine instance
   */
  setup(
    data?: Partial<InternationalDraughtsEngineData>
  ): InternationalDraughtsEngine {
    return new DraughtsEngine(
      { ...InternationalDraughtsEngineDefaultData, ...data },
      InternationalDraughtsEngineStrategy
    );
  },
};
