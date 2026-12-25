// @ts-check
// Yuva: Uzay (space). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Küçük bir ayın yüzeyi. Roket ayaklarının üstünde durur, altında uzaylı saklanır; halkalı
// gezegenin tepesinde top, hilal ayın kucağında kask takmış köpek oturur, robot erzak
// kutusunun arkasından bakar. Parktan tanıdık kedi kaskıyla havada süzülür.
// Tanıdık kelimeler yeni iş yapar: kedi, köpek ve top burada uyumaz, zıplamaz, süzülür;
// ay hem parlar hem güler; "fly" roketi göğe götürür, "land" geri kondurur.
import { noun, verb } from '../lexicon/make.js';

export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('rocket', '/ˈrɒk.ɪt/', ['rockets']),
  noun('planet', '/ˈplæn.ɪt/', ['planets']),
  noun('astronaut', '/ˈæs.trə.nɔːt/', ['astronauts']),
  noun('robot', '/ˈrəʊ.bɒt/', ['robots']),
  noun('alien', '/ˈeɪ.li.ən/', ['aliens']),
  verb('float', '/fləʊt/', ['floats', 'floating', 'floated']),
  verb('land', '/lænd/', ['lands', 'landing', 'landed']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'space',
  name: 'Uzay',
  objects: {
    sun: ['shine'],
    star: ['shine', 'fall'],
    moon: ['shine', 'smile'],
    planet: ['shine'],
    rocket: ['fly', 'land'],
    box: [],
    astronaut: ['float', 'walk'],
    robot: ['walk', 'smile'],
    alien: ['jump', 'smile'],
    cat: ['float'],
    dog: ['float', 'jump'],
    ball: ['float'],
  },
  // Gezegenin halkasındaki ışıklar "shine" hatırlandıkça yanık kalır.
  holds: { planet: 'shine' },
  movers: ['cat', 'dog', 'ball', 'robot', 'alien', 'astronaut'],
  spots: {
    rocket: ['in', 'under'],
    planet: ['on'],
    moon: ['on'],
    box: ['in', 'behind'],
  },
  home: {
    dog: { prep: 'on', target: 'moon' },
    ball: { prep: 'on', target: 'planet' },
    robot: { prep: 'behind', target: 'box' },
    alien: { prep: 'under', target: 'rocket' },
  },
  prepHint: 'Rokete, gezegene, aya ya da kutuya dokun: kim nerede, dinle.',
};
