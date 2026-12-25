// @ts-check
// Sahne yuvaları: her yeni sahne kendi kurallarını ve yeni kelimelerini kendi dosyasında getirir,
// böylece birkaç kişi (ya da oturum) aynı anda farklı sahneler yazarken ortak dosyalara dokunmaz.
//
// Bir yuva dosyası şunları dışa verir:
//   READY  true olunca sahne uygulamada ve testlerde görünür. Yarım sahne false kalır.
//   SCENE  SceneDef (src/core/scenes.js'teki biçim) ya da henüz null.
//   WORDS  Bu sahnenin sözlüğe getirdiği yeni kelimeler (make.js yardımcılarıyla).
// Çizimi src/world/scenes/<id>.js, hareketleri styles/<id>.css, testleri tests/slots/<id>.js.
//
// Hazır olmayan bir yuvayı denemek için: jsc -m tests/cli.js -- <id>   (ya da tools/preview.sh <id>)

import * as party from './party.js';
import * as bathroom from './bathroom.js';
import * as underwater from './underwater.js';
import * as playground from './playground.js';
import * as station from './station.js';
import * as space from './space.js';

/** Testler ve önizleme hazır olmayan bir yuvayı adıyla açabilir (globalThis.RS_DEV_SLOTS). */
const dev = /** @type {string[]} */ (/** @type {any} */ (globalThis).RS_DEV_SLOTS ?? []);

/**
 * Sırası sabit; sahne sırası (SCENE_ORDER) ana sahnelerden sonra bu sırayla devam eder.
 * @type {{id: string, READY: boolean, SCENE: import('../scenes.js').SceneDef|null, WORDS: import('../lexicon/words.js').Word[]}[]}
 */
const ALL = [
  { id: 'party', ...party },
  { id: 'bathroom', ...bathroom },
  { id: 'underwater', ...underwater },
  { id: 'playground', ...playground },
  { id: 'station', ...station },
  { id: 'space', ...space },
];

/** Açık yuvalar: hazır olanlar ve geliştirilmekte olup adıyla açılanlar. */
export const SLOTS = ALL.filter((s) => s.SCENE && (s.READY || dev.includes(s.id)));
export const SLOT_IDS = ALL.map((s) => s.id);
