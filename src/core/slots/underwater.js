// @ts-check
// Yuva: Deniz altı (underwater). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Güneşli bir deniz dibi. Sahilin teknesi tepede, su yüzünde yüzer. Büyük bir kayanın üstünde
// deniz yıldızı, altındaki oyukta yengeç, arkasında ahtapot saklanır. Sandıkta hazine, kumda
// istiridye. Tanıdık kelimeler yeni işler yapar: yıldız gökte değil kayada parlar, "sing" bu kez
// balinanın şarkısıdır, "jump" balinayı su yüzüne fırlatır. Yeni fiil "hide": ahtapot mürekkep
// püskürtüp kaybolur, kaplumbağa başını kabuğuna çeker, balık kaçıp saklanır.
import { noun, verb } from '../lexicon/make.js';

/** Sahne bitip testleri ve önizlemesi tamamlanınca true yap. */
export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('octopus', '/ˈɒk.tə.pəs/', ['octopuses', 'octopi']),
  noun('turtle', '/ˈtɜː.təl/', ['turtles']),
  noun('shark', '/ʃɑːk/', ['sharks']),
  noun('whale', '/weɪl/', ['whales']),
  noun('treasure', '/ˈtreʒ.ər/', ['treasures']),
  noun('rock', '/rɒk/', ['rocks']),
  verb('hide', '/haɪd/', ['hides', 'hiding', 'hid', 'hidden']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'underwater',
  name: 'Deniz altı',
  objects: {
    sun: ['shine'],
    boat: [],
    whale: ['sing', 'jump'],
    shark: ['swim'],
    turtle: ['swim', 'hide'],
    fish: ['swim', 'hide'],
    octopus: ['hide', 'swim'],
    rock: [],
    star: ['shine'],
    crab: ['walk', 'dig'],
    treasure: ['open'],
    shell: ['open'],
  },
  holds: { treasure: 'open', shell: 'open' },
  movers: ['fish', 'octopus', 'crab', 'star', 'turtle', 'shell'],
  spots: {
    rock: ['on', 'under', 'behind'],
    treasure: ['in'],
    boat: ['in'],
  },
  home: {
    star: { prep: 'on', target: 'rock' },
    crab: { prep: 'under', target: 'rock' },
    octopus: { prep: 'behind', target: 'rock' },
  },
  prepHint: 'Kayaya, sandığa ya da tekneye dokun: kim nerede, dinle.',
};
