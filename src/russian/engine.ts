import { withDefaults } from '../core/utils';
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
import { MAIN_ROAD, RussianDraughtsBoard } from './board';

export type RussianDraughtsEngineData = DraughtsEngineData<number>;

export type RussianDraughtsEngine = DraughtsEngine<number>;

export const RussianDraughtsStart =
  createFlyingKingsStart(RussianDraughtsBoard);

const THREE_KINGS_LIMIT = 30;
const MAIN_ROAD_LIMIT = 10;

/** Limits how long the balance of forces can stay the same */
function getEndgameLimit({
  light,
  dark,
  king,
}: DraughtsEngineBoard<number>): number | undefined {
  const lightKings = countPieces(light & king);
  const darkKings = countPieces(dark & king);
  if (lightKings === 0 || darkKings === 0) return;

  const lightCount = countPieces(light);
  const darkCount = countPieces(dark);
  if (
    (lightCount === 1 && darkKings >= 3) ||
    (darkCount === 1 && lightKings >= 3)
  ) {
    return THREE_KINGS_LIMIT;
  }

  const count = lightCount + darkCount;
  if (count <= 3) return 10;
  if (count <= 5) return 60;
  return count <= 7 ? 120 : undefined;
}

/** Whether a lone king is on the main road, against three pieces */
function isMainRoadHeld({
  light,
  dark,
  king,
}: DraughtsEngineBoard<number>): boolean {
  const lightCount = countPieces(light);
  const darkCount = countPieces(dark);
  const road = king & MAIN_ROAD;
  return (
    (lightCount === 1 && darkCount === 3 && (light & road) !== 0) ||
    (darkCount === 1 && lightCount === 3 && (dark & road) !== 0)
  );
}

/** The rules of the Russian draughts federation, article 2.1 */
export const RussianDraughtsStrategy = createFlyingKingsStrategy(
  RussianDraughtsBoard,
  { isMaximumMandatory: false, crownsDuringCapture: true },
  {
    kingMovesLimit: 30,
    getEndgameLimit,
    crowningRestartsEndgame: true,
    mainRoad: { limit: MAIN_ROAD_LIMIT, isHeld: isMainRoadHeld },
  }
);

export const RussianDraughtsEngineFactory = {
  /**
   * Set up a Russian Draughts engine with optional data
   * @param data Optional data for the engine
   * @returns A Russian Draughts engine instance
   */
  setup(data?: Partial<RussianDraughtsEngineData>): RussianDraughtsEngine {
    return new DraughtsEngine(
      withDefaults(RussianDraughtsStart, data),
      RussianDraughtsStrategy
    );
  },
};
