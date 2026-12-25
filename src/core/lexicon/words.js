// @ts-check
// Bütün sahnelerin kelimeleri. Bir kelimenin hafızası tektir; hangi sahnede
// görünürse görünsün aynı kartı paylaşır. Hangi nesnenin ne yapabildiği
// sahneye bağlıdır ve src/core/scenes.js'te tanımlıdır.
// Yuvalardaki sahneler (src/core/slots/) yeni kelimelerini kendi dosyalarında getirir.
import { noun, prep, verb } from './make.js';
import { SLOTS } from '../slots/index.js';

/**
 * @typedef {Object} Word
 * @property {string} id
 * @property {string} lemma      Sahnede görünen ve seslendirilen biçim
 * @property {'noun'|'verb'|'prep'} pos
 * @property {string} ipa
 * @property {string[]} forms    Eşleşmede kabul edilen diğer biçimler (çoğul, -ing, geçmiş...)
 */

/** Ana sözlük; yuva sahnelerinin kelimeleri aşağıda eklenir. @type {Word[]} */
const BASE = [
  // Park
  noun('sun', '/sʌn/', ['suns']),
  noun('cloud', '/klaʊd/', ['clouds']),
  noun('tree', '/triː/', ['trees']),
  noun('apple', '/ˈæp.əl/', ['apples']),
  noun('bird', '/bɜːd/', ['birds']),
  noun('kite', '/kaɪt/', ['kites']),
  noun('flower', '/ˈflaʊ.ər/', ['flowers']),
  noun('bench', '/bentʃ/', ['benches']),
  noun('cat', '/kæt/', ['cats']),
  noun('dog', '/dɒɡ/', ['dogs']),
  noun('ball', '/bɔːl/', ['balls']),
  noun('duck', '/dʌk/', ['ducks']),
  noun('fish', '/fɪʃ/', ['fishes']),
  // Sahil
  noun('sea', '/siː/', ['seas']),
  noun('boat', '/bəʊt/', ['boats']),
  noun('hat', '/hæt/', ['hats']),
  noun('umbrella', '/ʌmˈbrel.ə/', ['umbrellas']),
  noun('shell', '/ʃel/', ['shells']),
  noun('crab', '/kræb/', ['crabs']),
  // Mutfak
  noun('window', '/ˈwɪn.dəʊ/', ['windows']),
  noun('table', '/ˈteɪ.bəl/', ['tables']),
  noun('chair', '/tʃeər/', ['chairs']),
  noun('box', '/bɒks/', ['boxes']),
  noun('bowl', '/bəʊl/', ['bowls']),
  noun('pot', '/pɒt/', ['pots']),
  noun('cup', '/kʌp/', ['cups']),
  noun('egg', '/eɡ/', ['eggs']),
  // Çiftlik
  noun('cow', '/kaʊ/', ['cows']),
  noun('horse', '/hɔːs/', ['horses']),
  noun('sheep', '/ʃiːp/', []),
  noun('pig', '/pɪɡ/', ['pigs']),
  noun('chicken', '/ˈtʃɪk.ɪn/', ['chickens', 'hen', 'hens']),
  noun('barn', '/bɑːn/', ['barns']),
  noun('fence', '/fens/', ['fences']),
  noun('carrot', '/ˈkær.ət/', ['carrots']),
  // Hayvanat bahçesi
  noun('lion', '/ˈlaɪ.ən/', ['lions']),
  noun('elephant', '/ˈel.ɪ.fənt/', ['elephants']),
  noun('monkey', '/ˈmʌŋ.ki/', ['monkeys']),
  noun('giraffe', '/dʒɪˈrɑːf/', ['giraffes']),
  noun('snake', '/sneɪk/', ['snakes']),
  noun('zebra', '/ˈzeb.rə/', ['zebras']),
  noun('banana', '/bəˈnɑː.nə/', ['bananas']),
  noun('pool', '/puːl/', ['pools']),
  // Sokak
  noun('house', '/haʊs/', ['houses']),
  noun('shop', '/ʃɒp/', ['shops']),
  noun('car', '/kɑːr/', ['cars']),
  noun('bus', '/bʌs/', ['buses']),
  noun('bike', '/baɪk/', ['bikes', 'bicycle', 'bicycles']),
  noun('girl', '/ɡɜːl/', ['girls']),
  // Okul
  noun('board', '/bɔːd/', ['boards']),
  noun('desk', '/desk/', ['desks']),
  noun('pen', '/pen/', ['pens']),
  noun('bag', '/bæɡ/', ['bags']),
  noun('teacher', '/ˈtiː.tʃər/', ['teachers']),
  noun('book', '/bʊk/', ['books']),
  noun('clock', '/klɒk/', ['clocks']),
  noun('door', '/dɔːr/', ['doors']),
  // Oda (gece)
  noun('moon', '/muːn/', ['moons']),
  noun('star', '/stɑːr/', ['stars']),
  noun('bed', '/bed/', ['beds']),
  noun('lamp', '/læmp/', ['lamps']),
  noun('baby', '/ˈbeɪ.bi/', ['babies']),
  noun('bear', '/beər/', ['bears', 'teddy']),
  // Karlı tepe
  noun('snowman', '/ˈsnəʊ.mæn/', ['snowmen']),
  noun('boy', '/bɔɪ/', ['boys']),
  // Orman kampı
  noun('tent', '/tent/', ['tents']),
  noun('fire', '/faɪər/', ['fires']),
  noun('river', '/ˈrɪv.ər/', ['rivers']),
  noun('fox', '/fɒks/', ['foxes']),
  noun('rabbit', '/ˈræb.ɪt/', ['rabbits']),
  noun('log', '/lɒɡ/', ['logs']),
  // Mahalle marketi
  noun('bread', '/bred/', []),
  noun('milk', '/mɪlk/', []),
  noun('cheese', '/tʃiːz/', ['cheeses']),
  noun('orange', '/ˈɒr.ɪndʒ/', ['oranges']),
  noun('basket', '/ˈbɑː.skɪt/', ['baskets']),

  verb('shine', '/ʃaɪn/', ['shines', 'shining', 'shone', 'shined']),
  verb('rain', '/reɪn/', ['rains', 'raining', 'rained']),
  verb('grow', '/ɡrəʊ/', ['grows', 'growing', 'grew', 'grown']),
  verb('fly', '/flaɪ/', ['flies', 'flying', 'flew', 'flown']),
  verb('sleep', '/sliːp/', ['sleeps', 'sleeping', 'slept']),
  verb('jump', '/dʒʌmp/', ['jumps', 'jumping', 'jumped']),
  verb('swim', '/swɪm/', ['swims', 'swimming', 'swam', 'swum']),
  verb('dig', '/dɪɡ/', ['digs', 'digging', 'dug']),
  verb('walk', '/wɔːk/', ['walks', 'walking', 'walked']),
  verb('open', '/ˈəʊ.pən/', ['opens', 'opening', 'opened']),
  verb('drink', '/drɪŋk/', ['drinks', 'drinking', 'drank', 'drunk']),
  verb('eat', '/iːt/', ['eats', 'eating', 'ate', 'eaten']),
  verb('cook', '/kʊk/', ['cooks', 'cooking', 'cooked']),
  verb('run', '/rʌn/', ['runs', 'running', 'ran']),
  verb('climb', '/klaɪm/', ['climbs', 'climbing', 'climbed']),
  verb('go', '/ɡəʊ/', ['goes', 'going', 'went', 'gone']),
  verb('stop', '/stɒp/', ['stops', 'stopping', 'stopped']),
  verb('write', '/raɪt/', ['writes', 'writing', 'wrote', 'written']),
  verb('read', '/riːd/', ['reads', 'reading']),
  verb('draw', '/drɔː/', ['draws', 'drawing', 'drew', 'drawn']),
  verb('ring', '/rɪŋ/', ['rings', 'ringing', 'rang', 'rung']),
  verb('sing', '/sɪŋ/', ['sings', 'singing', 'sang', 'sung']),
  verb('cry', '/kraɪ/', ['cries', 'crying', 'cried']),
  verb('fall', '/fɔːl/', ['falls', 'falling', 'fell', 'fallen']),
  verb('snow', '/snəʊ/', ['snows', 'snowing', 'snowed']),
  verb('smile', '/smaɪl/', ['smiles', 'smiling', 'smiled']),
  verb('burn', '/bɜːn/', ['burns', 'burning', 'burned', 'burnt']),
  verb('carry', '/ˈkær.i/', ['carries', 'carrying', 'carried']),
  verb('pay', '/peɪ/', ['pays', 'paying', 'paid']),

  // Cümle tezgâhı: kim nerede?
  prep('on', '/ɒn/', ['onto']),
  prep('in', '/ɪn/', ['into', 'inside']),
  prep('under', '/ˈʌn.dər/', ['below', 'beneath']),
  prep('behind', '/bɪˈhaɪnd/', []),
];

/** @type {Word[]} */
export const WORDS = [...BASE, ...SLOTS.flatMap((s) => s.WORDS)];

/** @type {Record<string, Word>} */
export const WORDS_BY_ID = Object.fromEntries(WORDS.map((w) => [w.id, w]));
export const NOUNS = WORDS.filter((w) => w.pos === 'noun');
export const VERBS = WORDS.filter((w) => w.pos === 'verb');
export const PREPS = WORDS.filter((w) => w.pos === 'prep');
