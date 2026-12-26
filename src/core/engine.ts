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

/** A position, linked to the ones before it that it could return to */
export type DraughtsEnginePosition<TBitboard extends Bitboard> = {
  readonly player: DraughtsPlayer;
  readonly board: DraughtsEngineBoard<TBitboard>;
  readonly previous?: DraughtsEnginePosition<TBitboard>;
};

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
    /** The position before the last move, unless that move can't be undone */
    previous?: DraughtsEnginePosition<TBitboard>;
  };
};

export type DraughtsEngineStrategy<TBitboard extends Bitboard> = {
  /** Returns the legal captures. They are mandatory in every variant. */
  captures: (
    engine: DraughtsEngine<TBitboard>
  ) => DraughtsEngineMove<TBitboard>[];
  /** Returns the moves that are legal if there are no captures */
  steps: (engine: DraughtsEngine<TBitboard>) => DraughtsEngineMove<TBitboard>[];
  /** Whether there is a legal move. Cheaper than listing them. */
  hasMoves: (engine: DraughtsEngine<TBitboard>) => boolean;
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

  private _captures: DraughtsEngineMove<TBitboard>[] | undefined;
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
    if (this._moves === undefined) {
      const { captures } = this;
      this._moves = captures.length > 0 ? captures : this.strategy.steps(this);
    }
    return this._moves;
  }

  /**
   * Returns the available captures. If there are any, no other move is legal.
   */
  get captures(): DraughtsEngineMove<TBitboard>[] {
    return (this._captures ??= this.strategy.captures(this));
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
    this._captures = undefined;
    this._moves = undefined;
    this._status = undefined;
  }

  /**
   * Returns a new engine with a move played, leaving this one unchanged
   * @param move A move from `moves`. It is not validated.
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
    // Moves are usually picked from the list, which is quick to recognise
    const index = (this.moves as unknown[]).indexOf(move);
    if (index !== -1) return this.moves[index];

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
    if (!this.strategy.hasMoves(this)) {
      return this.data.player === DraughtsPlayer.LIGHT
        ? DraughtsStatus.DARK_WON
        : DraughtsStatus.LIGHT_WON;
    }
    return this.isDraw() ? DraughtsStatus.DRAW : DraughtsStatus.PLAYING;
  }
}
