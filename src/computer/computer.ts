import { Bitboard } from '../bitwise/types';
import { DraughtsEngine, DraughtsEngineMove } from '../core/engine';
import { DraughtsGame1D, DraughtsMove1D } from '../core/game';

export type SearchEvaluationFunction<TBitboard extends Bitboard> = (
  engine: DraughtsEngine<TBitboard>
) => number;

export type DraughtsComputerStrategyArgs<
  TBitboard extends Bitboard,
  TOptions,
> = {
  options: TOptions;
  engine: DraughtsEngine<TBitboard>;
};

export type DraughtsComputerStrategy<TBitboard extends Bitboard, TOptions> = (
  args: DraughtsComputerStrategyArgs<TBitboard, TOptions>
) => Promise<DraughtsEngineMove<TBitboard>>;

export type DraughtsComputer<TBitboard extends Bitboard> = (
  game: DraughtsGame1D<TBitboard>
) => Promise<DraughtsMove1D>;
