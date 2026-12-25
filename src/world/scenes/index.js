// @ts-check
// Sahne çizimlerinin kaydı. Sahnenin kuralları src/core/scenes.js'te, çizimi burada.
import { BEACH_SVG, LAYOUT as BEACH_LAYOUT } from './beach.js';
import { BEDROOM_SVG, LAYOUT as BEDROOM_LAYOUT } from './bedroom.js';
import { CAMP_SVG, LAYOUT as CAMP_LAYOUT } from './camp.js';
import { FARM_SVG, LAYOUT as FARM_LAYOUT } from './farm.js';
import { KITCHEN_SVG, LAYOUT as KITCHEN_LAYOUT } from './kitchen.js';
import { MARKET_SVG, LAYOUT as MARKET_LAYOUT } from './market.js';
import { PARK_SVG, LAYOUT as PARK_LAYOUT } from './park.js';
import { SCHOOL_SVG, LAYOUT as SCHOOL_LAYOUT } from './school.js';
import { SNOW_SVG, LAYOUT as SNOW_LAYOUT } from './snow.js';
import { STREET_SVG, LAYOUT as STREET_LAYOUT } from './street.js';
import { ZOO_SVG, LAYOUT as ZOO_LAYOUT } from './zoo.js';
// Yuva çizimleri (kuralları src/core/slots/): çizimi olan her yuva kaydolur, sahne sırasına girip girmemesi READY'ye bağlı.
import * as party from './party.js';
import * as bathroom from './bathroom.js';
import * as underwater from './underwater.js';
import * as playground from './playground.js';
import * as station from './station.js';
import * as space from './space.js';

/** @type {Record<string, string>} */
export const SCENE_SVG = {
  park: PARK_SVG,
  beach: BEACH_SVG,
  kitchen: KITCHEN_SVG,
  farm: FARM_SVG,
  zoo: ZOO_SVG,
  street: STREET_SVG,
  school: SCHOOL_SVG,
  bedroom: BEDROOM_SVG,
  snow: SNOW_SVG,
  camp: CAMP_SVG,
  market: MARKET_SVG,
};

/** Cümle tezgâhı: taşınabilen nesnelerin ve yerlerin sahnedeki koordinatları. */
/** @type {Record<string, import('../engine/scene.js').Layout>} */
export const SCENE_LAYOUT = {
  park: PARK_LAYOUT,
  beach: BEACH_LAYOUT,
  kitchen: KITCHEN_LAYOUT,
  farm: FARM_LAYOUT,
  zoo: ZOO_LAYOUT,
  street: STREET_LAYOUT,
  school: SCHOOL_LAYOUT,
  bedroom: BEDROOM_LAYOUT,
  snow: SNOW_LAYOUT,
  camp: CAMP_LAYOUT,
  market: MARKET_LAYOUT,
};

for (const [id, art] of Object.entries({ party, bathroom, underwater, playground, station, space })) {
  if (!art.SVG) continue;
  SCENE_SVG[id] = art.SVG;
  SCENE_LAYOUT[id] = art.LAYOUT;
}
