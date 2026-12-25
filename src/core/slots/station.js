// @ts-check
// Yuva: Tren istasyonu (station). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Küçük bir peron. Rayların karşısında istasyon binası, çatısında bir kuş. Rayda bir lokomotif ve
// uzun pencereli bir vagon. Perondaki direkte zilli büyük istasyon saati; bankta sokaktan tanıdık
// kız oturuyor, yanında bileti. Bavullu bir adam bekliyor, bir kadın trene el sallıyor, bir köpek
// peronda. Tanıdık kelimeler yeni işler yapar: "go" ve "stop" treni götürüp durdurur, "ring" istasyon
// saatini çaldırır, "fly" kuşla birlikte rüzgârdaki bileti uçurur, "open" bavulu açar (içinden çorap
// fırlar). "sit" herkesi oturtur: bankta oturan kalkıp yeniden oturur, köpek "otur" komutunu dinler.
// "wait" adamla köpeği bekletir (üç nokta belirir). Trene binen, tren gidince onunla gider.
import { noun, verb } from '../lexicon/make.js';

export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('train', '/treɪn/', ['trains']),
  noun('ticket', '/ˈtɪk.ɪt/', ['tickets']),
  noun('suitcase', '/ˈsuːt.keɪs/', ['suitcases']),
  noun('man', '/mæn/', ['men']),
  noun('woman', '/ˈwʊm.ən/', ['women']),
  verb('wait', '/weɪt/', ['waits', 'waiting', 'waited']),
  verb('wave', '/weɪv/', ['waves', 'waving', 'waved']),
  verb('sit', '/sɪt/', ['sits', 'sitting', 'sat']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'station',
  name: 'Tren istasyonu',
  objects: {
    sun: ['shine'],
    train: ['go', 'stop'],
    bird: ['fly'],
    bench: [],
    clock: ['ring'],
    ticket: ['fly'],
    girl: ['wave', 'sit'],
    man: ['wait', 'sit'],
    suitcase: ['open'],
    dog: ['wait', 'sit'],
    woman: ['wave', 'sit'],
  },
  holds: {},
  // Sıra önemli: bankta evi olanlardan kız 0. sırada (ortada), bilet 1. sırada (solunda).
  movers: ['girl', 'ticket', 'man', 'suitcase', 'woman', 'dog'],
  spots: {
    bench: ['on', 'under', 'behind'],
    clock: ['under', 'behind'],
    train: ['in'],
  },
  home: {
    girl: { prep: 'on', target: 'bench' },
    ticket: { prep: 'on', target: 'bench' },
  },
  prepHint: 'Banka, saate ya da trene dokun: kim nerede, dinle.',
};
