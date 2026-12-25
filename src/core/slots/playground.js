// @ts-check
// Yuva: Oyun parkı (playground). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Güneşli bir oyun parkı: kaydırağın tepesinde kedi, salıncakta kız, salıncağın arkasında onu
// sallamaya hazır çocuk, kum havuzunda köpek, su birikintisinde top; boş bir tahterevalli bekliyor.
// Parktan tanıdık kelimeler (güneş, uçurtma, kedi, köpek, top) burada oyun oynar:
//   play   herkes kendi yerinde oynar: kız salıncakta sallanır, kedi kaydıraktan kayar,
//          tahterevallideki iner kalkar; boş yerde dönüp zıplar.
//   push   çocuk salıncağı iter, kız sallanır. Salıncağın arkasında değilse boşluğu itip sendeler.
//   throw  kız bir frizbi fırlatır; catch: köpek havaya sıçrayıp frizbiyi ağzıyla yakalar.
//   jump   çocuk zıplar; su birikintisindeyse su sıçratır. dig: köpek kazar (birikintide su sıçrar).
// Tahterevalli boşken sol ucu yerdedir; birini üstüne koyunca ağırlığıyla öbür yana devrilir,
// altındakini de ezip yassılaştırır (komik ve mantıklı bir yanlış).
import { noun, verb } from '../lexicon/make.js';

export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('slide', '/slaɪd/', ['slides']),
  noun('swing', '/swɪŋ/', ['swings']),
  noun('seesaw', '/ˈsiː.sɔː/', ['seesaws']),
  noun('sandbox', '/ˈsænd.bɒks/', ['sandboxes', 'sandpit', 'sandpits']),
  noun('puddle', '/ˈpʌd.əl/', ['puddles']),
  verb('play', '/pleɪ/', ['plays', 'playing', 'played']),
  verb('push', '/pʊʃ/', ['pushes', 'pushing', 'pushed']),
  verb('throw', '/θrəʊ/', ['throws', 'throwing', 'threw', 'thrown']),
  verb('catch', '/kætʃ/', ['catches', 'catching', 'caught']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'playground',
  name: 'Oyun parkı',
  objects: {
    sun: ['shine'],
    kite: ['fly'],
    slide: [],
    cat: ['play'],
    boy: ['push', 'play', 'jump'],
    swing: [],
    girl: ['play', 'throw'],
    seesaw: [],
    sandbox: [],
    dog: ['catch', 'dig'],
    puddle: [],
    ball: [],
  },
  holds: {},
  movers: ['girl', 'boy', 'dog', 'cat', 'ball'],
  spots: {
    slide: ['on', 'under'],
    swing: ['on', 'behind'],
    seesaw: ['on', 'under'],
    sandbox: ['in'],
    puddle: ['in'],
  },
  home: {
    girl: { prep: 'on', target: 'swing' },
    boy: { prep: 'behind', target: 'swing' },
    dog: { prep: 'in', target: 'sandbox' },
    cat: { prep: 'on', target: 'slide' },
    ball: { prep: 'in', target: 'puddle' },
  },
  prepHint: 'Kaydırağa, salıncağa ya da tahterevalliye dokun: kim nerede, dinle.',
};
