// @ts-check
// Sahne tanımları: hangi nesneler var ve her biri bu sahnede ne yapabiliyor.
// Aynı kelime farklı sahnede farklı işe yarar: parkta zıplayan köpek sahilde yüzer,
// parkta yüzen balık sahilde zıplar, mutfakta kavanozunda yem yer. Bu çeşitlilik
// kelimeyi bağlamından koparır.
import { PREPS } from './lexicon/words.js';
import { SLOTS } from './slots/index.js';

/**
 * @typedef {Object} SceneDef
 * @property {string} id
 * @property {string} name                       Arayüzde görünen ad
 * @property {Record<string, string[]>} objects  isim id → bu sahnede yapabildiği fiiller
 * @property {Record<string, string>} holds      Fiil öğrenildikçe kalıcı kalan durumlar (şemsiye açık kalır)
 * @property {string[]} movers                   Cümleyle yeri değişebilen nesneler
 * @property {Record<string, string[]>} spots    Yer işareti → kabul ettiği edatlar ("bench" → on, under, behind)
 * @property {Record<string, Place>} home        Nesnenin çizildiği yerin cümlesi (kedi zaten bankın üstünde).
 *                                               Taşınamayan nesnenin de evi olabilir: balık denizin içinde.
 * @property {string} prepHint                   Edatlar henüz duyulmamışken yol göstericinin cümlesi
 *
 * @typedef {{prep: string, target: string}} Place
 */

/** @type {Record<string, SceneDef>} */
export const SCENES = {
  park: {
    id: 'park',
    name: 'Park',
    objects: {
      sun: ['shine'],
      cloud: ['rain'],
      tree: ['grow'],
      apple: [],
      bird: ['fly'],
      kite: ['fly'],
      flower: ['grow'],
      bench: [],
      cat: ['sleep'],
      dog: ['jump'],
      ball: [],
      duck: ['swim'],
      fish: ['swim'],
    },
    holds: {},
    movers: ['cat', 'dog', 'ball', 'bird', 'duck'],
    spots: {
      bench: ['on', 'under', 'behind'],
      tree: ['under', 'in', 'behind'],
    },
    home: {
      cat: { prep: 'on', target: 'bench' },
      bird: { prep: 'in', target: 'tree' },
    },
    prepHint: 'Banka ya da ağaca dokun: kim nerede, dinle.',
  },
  beach: {
    id: 'beach',
    name: 'Sahil',
    objects: {
      sun: ['shine'],
      cloud: ['rain'],
      sea: [],
      boat: [],
      fish: ['jump'],
      bird: ['fly'],
      umbrella: ['open'],
      hat: ['fly'],
      shell: [],
      crab: ['walk'],
      ball: [],
      dog: ['swim', 'dig'],
    },
    holds: { umbrella: 'open' },
    movers: ['crab', 'dog', 'ball', 'shell'],
    spots: {
      umbrella: ['under'],
      boat: ['in', 'behind'],
      sea: ['in'],
      hat: ['on', 'under'],
    },
    home: {
      fish: { prep: 'in', target: 'sea' },
    },
    prepHint: 'Şemsiyeye, tekneye ya da şapkaya dokun: kim nerede, dinle.',
  },
  kitchen: {
    id: 'kitchen',
    name: 'Mutfak',
    objects: {
      sun: ['shine'],
      window: ['open'],
      bowl: [],
      fish: ['swim', 'eat'],
      pot: ['cook'],
      ball: [],
      table: [],
      cup: [],
      apple: [],
      chair: [],
      cat: ['jump', 'drink'],
      egg: [],
      box: [],
    },
    holds: { window: 'open' },
    movers: ['cat', 'apple', 'ball', 'cup', 'egg'],
    spots: {
      table: ['on', 'under'],
      chair: ['on', 'under', 'behind'],
      box: ['in', 'on'],
      bowl: ['in'],
      pot: ['in'],
    },
    home: {
      cat: { prep: 'on', target: 'chair' },
      apple: { prep: 'on', target: 'table' },
      cup: { prep: 'on', target: 'table' },
      ball: { prep: 'under', target: 'table' },
      egg: { prep: 'in', target: 'box' },
      fish: { prep: 'in', target: 'bowl' },
    },
    prepHint: 'Masaya, sandalyeye ya da kutuya dokun: kim nerede, dinle.',
  },
  farm: {
    id: 'farm',
    name: 'Çiftlik',
    objects: {
      sun: ['shine'],
      cloud: ['rain'],
      tree: ['grow'],
      barn: [],
      fence: [],
      horse: ['run'],
      cow: ['eat'],
      sheep: ['sleep'],
      pig: ['dig'],
      chicken: ['eat'],
      egg: [],
      carrot: ['grow'],
      dog: ['run'],
    },
    holds: {},
    movers: ['dog', 'pig', 'sheep', 'chicken', 'egg'],
    spots: {
      barn: ['in', 'behind'],
      fence: ['on', 'behind'],
      tree: ['under'],
    },
    home: {
      chicken: { prep: 'on', target: 'fence' },
      sheep: { prep: 'behind', target: 'fence' },
      horse: { prep: 'in', target: 'barn' },
    },
    prepHint: 'Ahıra, çite ya da ağaca dokun: kim nerede, dinle.',
  },
  zoo: {
    id: 'zoo',
    name: 'Hayvanat bahçesi',
    objects: {
      sun: ['shine'],
      tree: [],
      bird: ['fly'],
      giraffe: ['eat'],
      pool: [],
      elephant: ['drink'],
      lion: ['sleep'],
      zebra: ['run'],
      monkey: ['climb', 'eat'],
      banana: [],
      snake: ['climb'],
      apple: [],
      ball: [],
    },
    holds: {},
    movers: ['monkey', 'banana', 'apple', 'ball', 'snake'],
    spots: {
      tree: ['in', 'under', 'behind'],
      pool: ['in'],
      elephant: ['on'],
    },
    home: {
      monkey: { prep: 'in', target: 'tree' },
      banana: { prep: 'in', target: 'tree' },
      snake: { prep: 'under', target: 'tree' },
      ball: { prep: 'in', target: 'pool' },
    },
    prepHint: 'Ağaca, havuza ya da file dokun: kim nerede, dinle.',
  },
  street: {
    id: 'street',
    name: 'Sokak',
    objects: {
      sun: ['shine'],
      cloud: ['rain'],
      bird: ['fly'],
      house: [],
      shop: [],
      tree: [],
      bench: [],
      bus: ['go', 'stop'],
      car: ['go', 'stop'],
      bike: ['go'],
      girl: ['walk', 'run'],
      dog: ['run'],
      ball: [],
    },
    holds: {},
    movers: ['girl', 'dog', 'ball', 'bike'],
    spots: {
      house: ['in', 'behind'],
      bench: ['on', 'under'],
      tree: ['under'],
    },
    home: {
      girl: { prep: 'on', target: 'bench' },
      dog: { prep: 'under', target: 'tree' },
    },
    prepHint: 'Eve, banka ya da ağaca dokun: kim nerede, dinle.',
  },
  school: {
    id: 'school',
    name: 'Okul',
    objects: {
      board: [],
      clock: ['ring'],
      window: ['open'],
      door: ['open'],
      fish: ['swim'],
      teacher: ['write', 'read', 'sing'],
      desk: [],
      chair: [],
      bag: ['open'],
      book: ['open'],
      pen: ['draw'],
      apple: [],
      ball: [],
    },
    holds: { window: 'open', door: 'open' },
    movers: ['book', 'pen', 'apple', 'ball'],
    spots: {
      desk: ['on', 'under'],
      chair: ['on'],
      bag: ['in'],
      door: ['behind'],
    },
    home: {
      book: { prep: 'on', target: 'desk' },
      apple: { prep: 'on', target: 'desk' },
      pen: { prep: 'in', target: 'bag' },
      ball: { prep: 'under', target: 'desk' },
    },
    prepHint: 'Sıraya, çantaya ya da kapıya dokun: kim nerede, dinle.',
  },
  bedroom: {
    id: 'bedroom',
    name: 'Oda',
    objects: {
      moon: ['shine'],
      star: ['shine', 'fall'],
      window: ['open'],
      door: ['open'],
      clock: ['ring'],
      lamp: ['shine'],
      bed: [],
      baby: ['sleep', 'cry'],
      bear: ['fall'],
      box: [],
      book: ['open'],
      ball: [],
      cat: ['jump', 'sleep'],
    },
    holds: { lamp: 'shine', window: 'open' },
    movers: ['cat', 'ball', 'book', 'bear'],
    spots: {
      bed: ['in', 'on', 'under'],
      box: ['in', 'on'],
      door: ['behind'],
    },
    home: {
      bear: { prep: 'on', target: 'bed' },
      ball: { prep: 'under', target: 'bed' },
      book: { prep: 'on', target: 'box' },
      baby: { prep: 'in', target: 'bed' },
    },
    prepHint: 'Yatağa, kutuya ya da kapıya dokun: kim nerede, dinle.',
  },
  snow: {
    id: 'snow',
    name: 'Karlı tepe',
    objects: {
      sun: ['shine'],
      cloud: ['snow'],
      bird: ['fly'],
      tree: [],
      house: [],
      cat: ['sleep'],
      snowman: ['smile'],
      hat: ['fly'],
      carrot: [],
      boy: ['jump', 'run'],
      ball: [],
      dog: ['run', 'dig'],
    },
    holds: {},
    movers: ['hat', 'carrot', 'ball', 'dog', 'cat', 'boy'],
    spots: {
      snowman: ['on', 'behind'],
      house: ['in', 'behind'],
      tree: ['under'],
    },
    home: {
      hat: { prep: 'on', target: 'snowman' },
      carrot: { prep: 'on', target: 'snowman' },
      cat: { prep: 'in', target: 'house' },
    },
    prepHint: 'Kardan adama, eve ya da ağaca dokun: kim nerede, dinle.',
  },
  camp: {
    id: 'camp',
    name: 'Orman kampı',
    objects: {
      moon: ['shine'], star: ['fall'], tree: [], river: [], fish: ['swim'],
      tent: ['open'], fire: ['burn'], log: [], fox: ['sleep'], rabbit: ['jump'],
      bird: [], cup: [], bag: [],
    },
    holds: { tent: 'open', fire: 'burn' },
    movers: ['fox', 'rabbit', 'cup', 'bag'],
    spots: { tent: ['in', 'behind'], tree: ['under'], log: ['on', 'behind'] },
    home: { fox: { prep: 'under', target: 'tree' }, cup: { prep: 'on', target: 'log' } },
    prepHint: 'Çadıra, kütüğe ya da ağaca dokun: kim nerede, dinle.',
  },
  market: {
    id: 'market',
    name: 'Mahalle marketi',
    objects: {
      shop: ['open'], girl: ['walk', 'carry', 'pay'], cat: ['drink', 'eat', 'sleep'],
      table: [], bread: [], milk: [], cheese: [], orange: [], basket: [],
      apple: [], banana: [], box: [], bag: ['open'],
    },
    holds: { shop: 'open', bag: 'open' },
    movers: ['bread', 'milk', 'cheese', 'orange', 'apple', 'banana'],
    spots: { table: ['on', 'under'], basket: ['in'], box: ['in', 'behind'], bag: ['in'] },
    home: {
      apple: { prep: 'in', target: 'basket' },
      banana: { prep: 'on', target: 'table' },
      milk: { prep: 'on', target: 'table' },
    },
    prepHint: 'Masaya, sepete ya da çantaya dokun: kim nerede, dinle.',
  },
};

// Yuvalardaki hazır sahneler (src/core/slots/) ana sahnelerin arkasına eklenir.
for (const slot of SLOTS) if (slot.SCENE) SCENES[slot.id] = slot.SCENE;

export const SCENE_ORDER = [
  ...['park', 'beach', 'kitchen', 'farm', 'zoo', 'street', 'school', 'bedroom', 'snow', 'camp', 'market'],
  ...SLOTS.map((s) => s.id),
];

/** @param {string} sceneId */
export function nounsIn(sceneId) {
  return Object.keys(SCENES[sceneId].objects);
}

/** @param {string} sceneId */
export function verbsIn(sceneId) {
  return [...new Set(Object.values(SCENES[sceneId].objects).flat())];
}

/** Bu sahnede bu nesnenin yapabildiği fiiller. */
export function verbsOf(sceneId, nounId) {
  return SCENES[sceneId].objects[nounId] ?? [];
}

/** Bu sahnede bu fiili yapabilen nesneler. */
export function whoCan(sceneId, verbId) {
  return nounsIn(sceneId).filter((n) => verbsOf(sceneId, n).includes(verbId));
}

/** Bu sahnede kullanılan edatlar, sözlük sırasıyla. */
export function prepsIn(sceneId) {
  const used = new Set(Object.values(SCENES[sceneId].spots).flat());
  return PREPS.map((p) => p.id).filter((p) => used.has(p));
}

/** Bu yer işaretinin kabul ettiği edatlar. */
export function prepsAt(sceneId, landmark) {
  return SCENES[sceneId].spots[landmark] ?? [];
}

/** Bu nesne cümleyle yer değiştirebilir mi? */
export function isMover(sceneId, id) {
  return SCENES[sceneId].movers.includes(id);
}

/** Yeri bir cümleyle anlatılabilen nesneler: taşınabilenler ve evi olanlar. */
export function placedIn(sceneId) {
  const scene = SCENES[sceneId];
  return [...new Set([...scene.movers, ...Object.keys(scene.home)])];
}

/**
 * Nesnenin çizildiği yer bir cümleyle anlatılabiliyorsa o yer; değilse null.
 * @returns {Place|null}
 */
export function homeOf(sceneId, mover) {
  return SCENES[sceneId].home[mover] ?? null;
}
