// @ts-check
// Yuva: Banyo (bathroom). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Pembe ayaklı bir küvet köpükle dolu: içinde bebek yıkanır, plastik ördek yüzer, köpükten
// baloncuklar uçar. Lavabonun üstündeki bardakta diş fırçası, yanında buğulu ayna; kapının yanında
// askıda havlu. Tanıdık nesneler yeni iş yapar: parkta uyuyan kedi burada kendini yıkar (pati yalar),
// ördek parktaki gölden sonra küvette yüzer, top küvetin altına kaçmıştır.
// Edatlar: küvetin içinde / üstünde (kenarında) / altında, bardağın içinde, kapının arkasında.
import { noun, verb } from '../lexicon/make.js';

export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('bath', '/bɑːθ/', ['baths', 'bathtub', 'bathtubs']),
  noun('soap', '/səʊp/', ['soaps']),
  noun('towel', '/ˈtaʊ.əl/', ['towels']),
  noun('toothbrush', '/ˈtuːθ.brʌʃ/', ['toothbrushes']),
  noun('mirror', '/ˈmɪr.ər/', ['mirrors']),
  noun('bubble', '/ˈbʌb.əl/', ['bubbles']),
  verb('wash', '/wɒʃ/', ['washes', 'washing', 'washed']),
  verb('brush', '/brʌʃ/', ['brushes', 'brushing', 'brushed']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'bathroom',
  name: 'Banyo',
  objects: {
    window: ['open'],
    mirror: ['shine'],
    door: ['open'],
    towel: ['fall'],
    toothbrush: ['brush'],
    cup: [],
    baby: ['wash'],
    duck: ['swim'],
    ball: [],
    bath: [],
    soap: ['fall'],
    bubble: ['fly'],
    cat: ['wash'],
  },
  // Pencere açık kalır (buhar dışarı süzülür); "shine" hatırlandıkça ayna buğusuz parlar.
  holds: { window: 'open', mirror: 'shine' },
  movers: ['duck', 'soap', 'ball', 'toothbrush', 'cat'],
  spots: {
    bath: ['in', 'on', 'under'],
    cup: ['in'],
    door: ['behind'],
  },
  home: {
    duck: { prep: 'in', target: 'bath' },
    soap: { prep: 'on', target: 'bath' },
    ball: { prep: 'under', target: 'bath' },
    toothbrush: { prep: 'in', target: 'cup' },
    baby: { prep: 'in', target: 'bath' },
  },
  prepHint: 'Küvete, bardağa ya da kapıya dokun: kim nerede, dinle.',
};
