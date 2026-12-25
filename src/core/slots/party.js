// @ts-check
// Yuva: Doğum günü (party). Kurallar ve yeni kelimeler burada; ortak dosyalara dokunma.
// Ayrıntı: src/core/slots/index.js. Örnek sahneler: src/core/scenes.js (mutfak, çiftlik, okul...).
//
// Neşeli bir parti odası. Masada pasta, pastanın üstünde tek bir mum, yanında hediye bir oyuncak ayı;
// masanın altında bir hediye, sandalyede parti şapkası, sandalyenin arkasına bağlı bir balon, kutuda kedi. Tanıdık kelimeler
// burada başka işler yapar: kedi, köpek ve oyuncak ayı dans eder; köpek şarkıya uluyarak katılır;
// parkta kuşun yaptığı "fly" burada balonun işi, kampta ateşin yaptığı "burn" mumun.
// "burn" hatırlandıkça mum yanık kalır (kampta öğrenilen "burn" mumu ilk girişte yakar).
// "blow": kız mumu üfler, alev söner, duman tüter, sonra mum kendiliğinden yeniden yanar
// (şakacı doğum günü mumu); oğlan düdüğünü öttürür.
import { noun, verb } from '../lexicon/make.js';

export const READY = true;

/** Bu sahnenin sözlüğe getirdiği yeni kelimeler. @type {import('../lexicon/words.js').Word[]} */
export const WORDS = [
  noun('cake', '/keɪk/', ['cakes']),
  noun('candle', '/ˈkæn.dəl/', ['candles']),
  noun('balloon', '/bəˈluːn/', ['balloons']),
  noun('present', '/ˈprez.ənt/', ['presents', 'gift', 'gifts']),
  verb('dance', '/dɑːns/', ['dances', 'dancing', 'danced']),
  verb('clap', '/klæp/', ['claps', 'clapping', 'clapped']),
  verb('blow', '/bləʊ/', ['blows', 'blowing', 'blew', 'blown']),
];

/** @type {import('../scenes.js').SceneDef|null} */
export const SCENE = {
  id: 'party',
  name: 'Doğum günü',
  objects: {
    balloon: ['fly'],
    chair: [],
    bear: ['dance'],
    girl: ['dance', 'clap', 'blow', 'sing'],
    present: ['open'],
    table: [],
    cake: [],
    candle: ['burn'],
    hat: [],
    boy: ['dance', 'clap', 'blow', 'sing'],
    cat: ['dance'],
    box: [],
    dog: ['dance', 'sing'],
  },
  holds: { candle: 'burn' },
  movers: ['cat', 'dog', 'balloon', 'present', 'hat', 'bear'],
  spots: {
    table: ['on', 'under'],
    chair: ['on', 'under', 'behind'],
    box: ['in'],
    cake: ['on'],
  },
  home: {
    cat: { prep: 'in', target: 'box' },
    balloon: { prep: 'behind', target: 'chair' },
    present: { prep: 'under', target: 'table' },
    hat: { prep: 'on', target: 'chair' },
    bear: { prep: 'on', target: 'table' },
    cake: { prep: 'on', target: 'table' },
    candle: { prep: 'on', target: 'cake' },
  },
  prepHint: 'Masaya, sandalyeye ya da pastaya dokun: kim nerede, dinle.',
};
