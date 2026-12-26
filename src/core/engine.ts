import { Bitboard } from '../bitwise/types';
import { compareMove, compareRoute } from './utils';

export enum DraughtsStatus {
  PLAYING = 'playing',
  DRAW = 'draw',
  LIGHT_WON = 'light_won',
  DARK_WON = 'dark_won',
}

export type DraughtsEngineBoard<TBitboard extends Bitboard> = {
  readonly light: TBitboard;
  readonly dark: TBitboard;
  readonly king: TBitboard;
};

export type DraughtsEngineMove<TBitboard extends Bitboard> = {
  readonly origin: TBitboard;
  readonly destination: TBitboard;
  readonly captures: TBitboard;
  /** The squares a multiple capture lands on along the way, in order */
  readonly intermediates: readonly TBitboard[];
};

/** Shared by every move that has no intermediates, to save allocations */
export const NO_INTERMEDIATES: readonly never[] = Object.freeze([]);

/** A move to be played. The intermediates are only needed to pick a route. */
export type DraughtsEngineMoveInput<TBitboard extends Bitboard> = Omit<
  DraughtsEngineMove<TBitboard>,
  'intermediates'
> &
  Partial<Pick<DraughtsEngineMove<TBitboard>, 'intermediates'>>;

export enum DraughtsPlayer {
  LIGHT = 'light',
  DARK = 'dark',
}

export type DraughtsEngineData<TBitboard extends Bitboard> = {
  player: DraughtsPlayer;
  board: DraughtsEngineBoard<TBitboard>;
  stats: {
    sinceCapture: number;
    sinceNonKingAdvance: number;
    /** Plies since the current drawish endgame arose, for variants with endgame move limits */
    sinceEndgame?: number;
    /** Plies since a lone king took the main road, for variants with that limit */
    sinceMainRoad?: number;
    /** Positions since the last irreversible move, for variants with a repetition rule */
    positions?: readonly string[];
  };
};

export type DraughtsEngineStrategy<TBitboard extends Bitboard> = {
  /** Generates the legal moves. If any move is a capture, they all are. */
  moves: (
    engine: DraughtsEngine<TBitboard>
  ) => Iterable<DraughtsEngineMove<TBitboard>>;
  /** Whether a draw rule applies. A player without moves loses regardless. */
  isDraw: (engine: DraughtsEngine<TBitboard>) => boolean;
  /** Returns the data after a move, which must be legal */
  move: (
    engine: DraughtsEngine<TBitboard>,
    move: DraughtsEngineMove<TBitboard>
  ) => DraughtsEngineData<TBitboard>;
};

export class DraughtsEngine<TBitboard extends Bitboard> {
  data: DraughtsEngineData<TBitboard>;

  private strategy: DraughtsEngineStrategy<TBitboard>;

  private _moves: DraughtsEngineMove<TBitboard>[] | undefined;
  private _status: DraughtsStatus | undefined;

  constructor(
    data: DraughtsEngineData<TBitboard>,
    strategy: DraughtsEngineStrategy<TBitboard>
  ) {
    this.data = data;
    this.strategy = strategy;
  }

  /**
   * Returns the current game status
   */
  get status(): DraughtsStatus {
    return (this._status ??= this.getStatus());
  }

  /**
   * Returns the available moves
   */
  get moves(): DraughtsEngineMove<TBitboard>[] {
    return (this._moves ??= [...this.strategy.moves(this)]);
  }

  /**
   * Generates the available moves one at a time. Cheaper than `moves` if you
   * may stop before the last one.
   */
  generateMoves(): Iterable<DraughtsEngineMove<TBitboard>> {
    return this._moves ?? this.strategy.moves(this);
  }

  /**
   * Whether a draw rule applies. The game is still lost if there are no moves.
   */
  isDraw(): boolean {
    return this.strategy.isDraw(this);
  }

  /**
   * Clones the current engine instance
   * @returns A new cloned engine instance
   */
  clone(): DraughtsEngine<TBitboard> {
    return new DraughtsEngine(this.serialize(), this.strategy);
  }

  /**
   * Serializes the engine data
   * @returns The serialized engine data
   */
  serialize(): DraughtsEngineData<TBitboard> {
    return {
      board: { ...this.data.board },
      player: this.data.player,
      stats: { ...this.data.stats },
    };
  }

  /**
   * Plays a move
   * @throws If the move is not legal
   */
  move(move: DraughtsEngineMoveInput<TBitboard>): void {
    const legalMove = this.findMove(move);
    if (legalMove === undefined) {
      throw new Error(`invalid move: ${JSON.stringify(move)}`);
    }
    this.data = this.strategy.move(this, legalMove);
    this._moves = undefined;
    this._status = undefined;
  }

  /**
   * Returns a new engine with a move played, leaving this one unchanged
   * @param move A move from `moves` or `generateMoves`. It is not validated.
   */
  next(move: DraughtsEngineMove<TBitboard>): DraughtsEngine<TBitboard> {
    return new DraughtsEngine(this.strategy.move(this, move), this.strategy);
  }

  isValidMove(move: DraughtsEngineMoveInput<TBitboard>): boolean {
    return this.findMove(move) !== undefined;
  }

  /**
   * Returns the legal move with the same origin, destination and captures. If
   * there are several, the one with the same intermediates is preferred.
   */
  findMove(
    move: DraughtsEngineMoveInput<TBitboard>
  ): DraughtsEngineMove<TBitboard> | undefined {
    const candidates = this.moves.filter((legalMove) =>
      compareMove(move, legalMove)
    );
    const { intermediates } = move;
    if (candidates.length < 2 || !intermediates) return candidates[0];
    return (
      candidates.find((candidate) =>
        compareRoute(candidate.intermediates, intermediates)
      ) ?? candidates[0]
    );
  }

  private getStatus(): DraughtsStatus {
    if (this.moves.length === 0) {
      return this.data.player === DraughtsPlayer.LIGHT
        ? DraughtsStatus.DARK_WON
        : DraughtsStatus.LIGHT_WON;
    }
    return this.isDraw() ? DraughtsStatus.DRAW : DraughtsStatus.PLAYING;
  }
}
