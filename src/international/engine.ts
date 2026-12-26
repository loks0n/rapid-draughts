import { overlaps } from '../flying-kings/board';
import { withDefaults } from '../core/utils';
import { Long } from '../bitwise/types';
import {
  DraughtsEngine,
  DraughtsEngineBoard,
  DraughtsEngineData,
} from '../core/engine';
import {
  countPieces,
  createFlyingKingsStart,
  createFlyingKingsStrategy,
} from '../flying-kings/engine';
import { InternationalDraughtsBoard } from './board';

export type InternationalDraughtsEngineData = DraughtsEngineData<Long>;

export type InternationalDraughtsEngine = DraughtsEngine<Long>;

export const InternationalDraughtsStart = createFlyingKingsStart(
  InternationalDraughtsBoard
);

const THREE_AGAINST_KING_LIMIT = 32;
const TWO_AGAINST_KING_LIMIT = 10;

/** Limits how long an endgame against a lone king can go on */
function getEndgameLimit({
  light,
  dark,
  king,
}: DraughtsEngineBoard<Long>): number | undefined {
  const lightCount = countPieces(light);
  const darkCount = countPieces(dark);
  const most = Math.max(lightCount, darkCount);
  if (Math.min(lightCount, darkCount) !== 1 || most > 3) return;
  if (!overlaps(light, king) || !overlaps(dark, king)) return;
  return most === 3 ? THREE_AGAINST_KING_LIMIT : TWO_AGAINST_KING_LIMIT;
}

/** The rules of the FMJD */
export const InternationalDraughtsStrategy = createFlyingKingsStrategy(
  InternationalDraughtsBoard,
  { isMaximumMandatory: true, crownsDuringCapture: false },
  { kingMovesLimit: 50, getEndgameLimit, crowningRestartsEndgame: false }
);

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
      withDefaults(InternationalDraughtsStart, data),
      InternationalDraughtsStrategy
    );
  },
};
