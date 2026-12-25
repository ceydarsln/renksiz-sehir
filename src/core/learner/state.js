// @ts-check
// Oyunun saf mantığı: dokunma ve söyleme → yeni durum + sahnenin oynatacağı olaylar.
// DOM'a dokunmaz; testler doğrudan bu dosyayı çalıştırır.
//
// Hafıza kelime başınadır ve sahneler arasında paylaşılır: parkta öğrenilen "dog"
// sahilde de renklidir. Her kelime ayrıca hangi sahnelerde kullanıldığını (contexts)
// tutar; bilinen bir kelime ilk kez yeni bir sahnede kullanılınca "transfer" olayı doğar.
//
// Cümle tezgâhı: "cat under bench" kediyi bankın altına taşır. Edat, sahnedeki bir yer
// işaretinin (bank, ağaç, şemsiye...) kabul ettiği bir yer olmalıdır; değilse nesne
// oraya gitmeye çalışıp geri seker ("cat in bench").
import { PREPS, VERBS, WORDS, WORDS_BY_ID } from '../lexicon/words.js';
import { matchSequence, matchWords, nearMatch } from '../lexicon/matcher.js';
import { PLAYS, idiomKey } from '../lexicon/idioms.js';
import { review } from '../memory/fsrs.js';
import { needsRefresh, ratingFor, saturationFor } from '../memory/policy.js';
import {
  SCENES,
  SCENE_ORDER,
  homeOf,
  isMover,
  nounsIn,
  placedIn,
  prepsAt,
  prepsIn,
  verbsIn,
  verbsOf,
  whoCan,
} from '../scenes.js';

export const STATE_VERSION = 2;

/**
 * @typedef {Object} Entry
 * @property {import('../memory/policy.js').Status} status
 * @property {import('../memory/fsrs.js').Card|null} card
 * @property {boolean} hintUsed   Solmuş kelimeyi hatırlamak için "dinle"ye basıldı mı
 * @property {string[]} contexts  Öğrencinin bu kelimeyi kullandığı sahneler
 * @property {number} taps        Canlı nesneye kaç kez dokunuldu (hareketler sırayla gösterilir)
 *
 * @typedef {Object} State
 * @property {number} version
 * @property {Record<string, Entry>} words
 * @property {number} clockOffset  Geliştirici zaman makinesi (ms)
 * @property {string} scene        Öğrencinin bulunduğu sahne
 * @property {Record<string, Record<string, Place>>} positions  sahne → taşınan nesne → yeri (evinde olanlar yazılmaz)
 *
 * @typedef {import('../scenes.js').Place} Place
 *
 * @typedef {{type:'speak', text:string}
 *   | {type:'label', target:string, text:string, around?:string[]}
 *   | {type:'hint', target:string, wordId:string}
 *   | {type:'revive', target:string}
 *   | {type:'transfer', target:string}
 *   | {type:'invite', target:string}
 *   | {type:'act', verb:string, targets:string[]}
 *   | {type:'bounce', target:string}
 *   | {type:'wiggle', target:string}
 *   | {type:'almost', target:string, text:string}
 *   | {type:'echo', text:string}
 *   | {type:'place', movers:string[], prep:string, target:string}
 *   | {type:'bump', target:string, toward:string}} GameEvent
 *
 * @typedef {{state: State, events: GameEvent[]}} Step
 */

/** @returns {State} */
export function createState() {
  /** @type {Record<string, Entry>} */
  const words = {};
  for (const w of WORDS) words[w.id] = blank();
  for (const play of PLAYS) words[idiomKey(play.id)] = blank();
  return { version: STATE_VERSION, words, clockOffset: 0, scene: SCENE_ORDER[0], positions: {} };
}

/**
 * Kayıttan gelen durumu doğrular, eski sürümü yükseltir, sözlüğe yeni kelime eklendiyse tamamlar.
 * @returns {State|null}
 */
export function migrate(raw) {
  if (!raw || typeof raw.words !== 'object') return null;
  let s = clone(raw);
  if (s.version === 1) {
    // v1'de tek sahne vardı: öğrenilmiş her kelime parkta kullanılmıştır.
    for (const e of Object.values(s.words)) e.contexts = e.status === 'learned' ? ['park'] : [];
    s.scene = 'park';
    s.version = 2;
  }
  if (s.version !== STATE_VERSION) return null;
  for (const w of WORDS) s.words[w.id] = { ...blank(), ...s.words[w.id] };
  for (const play of PLAYS) {
    const id = idiomKey(play.id);
    s.words[id] = { ...blank(), ...s.words[id] };
  }
  if (!SCENES[s.scene]) s.scene = SCENE_ORDER[0];
  s.clockOffset = Number(s.clockOffset) || 0;
  s.positions = cleanPositions(s.positions);
  return s;
}

/** Oyunun saati (zaman makinesi dahil). */
export function now(state, real = Date.now()) {
  return real + state.clockOffset;
}

/** Başka bir sahneye geç. */
export function goTo(prev, sceneId) {
  if (!SCENES[sceneId]) return prev;
  return { ...prev, scene: sceneId };
}

/**
 * Bir nesneye dokunmak.
 * Gri nesne → adını duyar. Canlı nesne → ne yaptığını görür. Solan nesne → hatırlamaya çalışır.
 * @param {State} prev
 * @param {string} sceneId
 * @param {string} nounId
 * @param {number} t
 * @returns {Step}
 */
export function tapObject(prev, sceneId, nounId, t) {
  if (!nounsIn(sceneId).includes(nounId)) return { state: prev, events: [] };
  const state = clone(prev);
  const noun = WORDS_BY_ID[nounId];
  const e = state.words[nounId];
  /** @type {GameEvent[]} */
  const events = [];

  if (e.status !== 'learned') {
    e.status = 'heard';
    events.push({ type: 'speak', text: noun.lemma }, { type: 'label', target: nounId, text: noun.lemma });
    return { state, events };
  }
  if (needsRefresh(e.status, e.card, t)) {
    events.push({ type: 'wiggle', target: nounId }, { type: 'hint', target: nounId, wordId: nounId });
    return { state, events };
  }
  const verbs = verbsOf(sceneId, nounId).map((v) => WORDS_BY_ID[v]);
  const fresh = verbs.find((v) => state.words[v.id].status !== 'learned');
  if (fresh) {
    state.words[fresh.id].status = 'heard';
    events.push(
      { type: 'act', verb: fresh.id, targets: [nounId] },
      { type: 'speak', text: fresh.lemma },
      { type: 'label', target: nounId, text: fresh.lemma },
    );
    return { state, events };
  }
  const fading = verbs.find((v) => isFading(state.words[v.id], t));
  if (fading) {
    events.push({ type: 'wiggle', target: nounId }, { type: 'hint', target: nounId, wordId: fading.id });
    return { state, events };
  }
  const told = tellPlace(state, sceneId, nounId, t);
  if (told) return { state, events: told };

  // Her şey biliniyor: hareketlerini ve üstündekileri sırayla göstersin
  // (sahilde köpek bir yüzer, bir kazar; ağaç bir büyür, bir "The bird is in the tree.").
  /** @type {GameEvent[][]} */
  const options = [
    ...verbs.map((v) => /** @type {GameEvent[]} */ ([{ type: 'act', verb: v.id, targets: [nounId] }, { type: 'speak', text: v.lemma }])),
    ...groupsAt(state, sceneId, nounId, t).map((g) => describe(g.nouns, g.prep, nounId)),
  ];
  if (options.length) {
    const pick = options[e.taps % options.length];
    e.taps += 1;
    return { state, events: pick };
  }
  events.push({ type: 'bounce', target: nounId }, { type: 'speak', text: noun.lemma });
  return { state, events };
}

/**
 * Canlı bir yer işaretine dokunmak (bank, ağaç...): dünya kendini bir cümleyle anlatır.
 * Ben yaparım: önce orada zaten duran birini anlatır ("The cat is on the bench."),
 * kimse yoksa canlı birini oraya taşıyıp anlatır. Solan edat varsa hatırlatmaya çağırır.
 * @param {State} state  Yerinde değiştirilir
 * @returns {GameEvent[]|null}
 */
function tellPlace(state, sceneId, landmark, t) {
  const preps = prepsAt(sceneId, landmark);
  if (!preps.length) return null;
  const fadingPrep = preps.find((p) => isFading(state.words[p], t));
  if (fadingPrep) return [{ type: 'wiggle', target: landmark }, { type: 'hint', target: landmark, wordId: fadingPrep }];

  const fresh = preps.filter((p) => state.words[p].status !== 'learned');
  const groups = groupsAt(state, sceneId, landmark, t);
  for (const p of fresh) {
    const g = groups.find((x) => x.prep === p);
    if (!g) continue;
    state.words[p].status = 'heard';
    return describe(g.nouns, p, landmark);
  }
  for (const p of fresh) {
    const mover = SCENES[sceneId].movers.find((m) => isAlive(state.words[m], t) && positionOf(state, sceneId, m)?.target !== landmark);
    if (!mover) break;
    state.words[p].status = 'heard';
    setPosition(state, sceneId, mover, { prep: p, target: landmark });
    const text = sentence([mover], p, landmark);
    return [
      { type: 'place', movers: [mover], prep: p, target: landmark },
      { type: 'speak', text },
      { type: 'label', target: landmark, text, around: [mover] },
    ];
  }
  return null;
}

/** Yerinde duranları anlatır: kısa bir zıplama ve cümle. */
function describe(nouns, prep, landmark) {
  const text = sentence(nouns, prep, landmark);
  /** @type {GameEvent[]} */
  const events = nouns.map((n) => ({ type: 'bounce', target: n }));
  events.push({ type: 'speak', text }, { type: 'label', target: landmark, text, around: nouns });
  return events;
}

/**
 * "Dinle" ipucu: solan kelimeyi duyurur. Sonradan söylenirse "unutmuştu" sayılır.
 * @param {State} prev
 * @param {string} wordId
 * @param {string} target  İpucunun gösterildiği nesne
 * @param {number} _t
 * @returns {Step}
 */
export function useHint(prev, wordId, target, _t) {
  const state = clone(prev);
  const w = WORDS_BY_ID[wordId];
  state.words[wordId].hintUsed = true;
  /** @type {GameEvent[]} */
  const events = [];
  if (w.pos === 'verb') events.push({ type: 'act', verb: wordId, targets: [target] });
  let text = w.lemma;
  /** @type {string[]} */
  let around = [];
  if (w.pos === 'prep') {
    // Edat tek başına anlamsız; orada duranlarla birlikte cümle olarak duyulsun.
    const g = groupsAt(state, state.scene, target, _t).find((x) => x.prep === wordId);
    if (g) {
      text = sentence(g.nouns, wordId, target);
      around = g.nouns;
    }
  }
  events.push({ type: 'speak', text }, { type: 'label', target, text, around });
  return { state, events };
}

/**
 * Söylenen ya da yazılan metin. İsimler önce işlenir; böylece "dog jump"
 * köpeği hem canlandırır hem zıplatır.
 * @param {State} prev
 * @param {string} sceneId
 * @param {string} text
 * @param {number} t
 * @returns {Step}
 */
export function sayWords(prev, sceneId, text, t) {
  const state = clone(prev);
  /** @type {GameEvent[]} */
  const events = [];
  const ids = matchWords(text);
  const here = nounsIn(sceneId);

  if (ids.length === 0) {
    const near = nearMatch(text);
    const target = near && targetFor(state, sceneId, near);
    if (near && target) events.push({ type: 'almost', target, text: WORDS_BY_ID[near].lemma });
    else if (text.trim()) events.push({ type: 'echo', text: text.trim() });
    return { state, events };
  }

  // Cümledeki isimler tek tek seslendirilmez; cümlenin kendisi seslendirilir.
  const clauses = parseClauses(matchSequence(text));
  const inClause = new Set(clauses.flatMap((c) => (c.target ? [...c.nouns, c.target] : c.nouns)));

  const revived = [];
  for (const id of ids.filter((i) => WORDS_BY_ID[i].pos === 'noun')) {
    if (!here.includes(id)) {
      // Bu sahnede öyle bir şey yok: söz yankılanıp söner.
      events.push({ type: 'echo', text: id });
      continue;
    }
    const quiet = inClause.has(id);
    const r = learn(state.words[id], sceneId, t);
    if (r.alive) {
      if (!quiet) events.push({ type: 'bounce', target: id }, { type: 'speak', text: id });
    } else {
      events.push({ type: 'revive', target: id });
      if (!quiet) events.push({ type: 'speak', text: id });
      revived.push(id);
    }
    if (r.transfer) events.push({ type: 'transfer', target: id });
  }

  for (const c of clauses) events.push(...placeClause(state, sceneId, c, t));

  for (const id of ids.filter((i) => WORDS_BY_ID[i].pos === 'verb')) {
    const targets = whoCan(sceneId, id).filter((n) => state.words[n].status === 'learned');
    if (targets.length === 0) {
      // Bu hareketi yapabilecek canlı kimse yok.
      events.push({ type: 'echo', text: id });
      continue;
    }
    const r = learn(state.words[id], sceneId, t);
    events.push({ type: 'act', verb: id, targets }, { type: 'speak', text: id });
    if (r.transfer) for (const target of targets) events.push({ type: 'transfer', target });
  }

  // Yeni canlanan nesnenin bu sahnede henüz bilinmeyen bir hareketi varsa, dokunmaya davet etsin.
  for (const id of revived) {
    if (verbsOf(sceneId, id).some((v) => state.words[v].status !== 'learned')) events.push({ type: 'invite', target: id });
  }
  return { state, events };
}

/**
 * Sahnenin o anki görünümü.
 * @param {State} state
 * @param {string} sceneId
 * @param {number} t
 */
export function viewOf(state, sceneId, t) {
  const nouns = nounsIn(sceneId);
  const words = [...nouns, ...verbsIn(sceneId), ...prepsIn(sceneId)];
  /** @type {Record<string, number>} */
  const sats = {};
  let sum = 0;
  for (const id of words) {
    const e = state.words[id];
    const s = saturationFor(e.status, e.card, t);
    if (nouns.includes(id)) sats[id] = s;
    sum += s;
  }
  const fading = nouns.filter(
    (n) =>
      isFading(state.words[n], t) ||
      verbsOf(sceneId, n).some((v) => isFading(state.words[v], t)) ||
      prepsAt(sceneId, n).some((p) => isFading(state.words[p], t)),
  );
  const learned = words.filter((id) => state.words[id].status === 'learned');
  /** @type {Record<string, string>} */
  const holds = {};
  for (const [obj, verb] of Object.entries(SCENES[sceneId].holds)) {
    const e = state.words[verb];
    if (e.status === 'learned' && !isFading(e, t)) holds[obj] = verb;
  }
  return { sats, color: sum / words.length, fading, learned, holds, positions: positionsOf(state, sceneId) };
}

/**
 * Taşınan nesnelerin yeri ve aynı yerde kaçıncı oldukları (yan yana dursunlar diye).
 * Evinde duran nesne yazılmaz ama sırasını tutar: bankın üstündeki kedi 0, sonradan gelen köpek 1.
 * Bir yeri evi bilen birden çok nesne varsa (masadaki elma ve fincan) sıraları sabittir: 0, 1...
 * Evinden ayrılanın sırası boşalır, sonradan gelen ilk boş sıraya oturur.
 * @returns {Record<string, Place & {slot: number}>}
 */
function positionsOf(state, sceneId) {
  const moved = state.positions[sceneId] ?? {};
  /** @type {Record<string, Set<number>>} */
  const taken = {};
  /** @type {Record<string, number>} */
  const homes = {};
  const key = (/** @type {Place} */ p) => `${p.target}:${p.prep}`;
  for (const n of placedIn(sceneId)) {
    const home = homeOf(sceneId, n);
    if (!home) continue;
    const k = key(home);
    const slot = homes[k] ?? 0;
    homes[k] = slot + 1;
    if (!moved[n]) (taken[k] ??= new Set()).add(slot);
  }
  /** @type {Record<string, Place & {slot: number}>} */
  const out = {};
  for (const m of SCENES[sceneId].movers) {
    const p = moved[m];
    if (!p) continue;
    const used = (taken[key(p)] ??= new Set());
    let slot = 0;
    while (used.has(slot)) slot++;
    used.add(slot);
    out[m] = { prep: p.prep, target: p.target, slot };
  }
  return out;
}

/**
 * Kart tezgâhı: öğrencinin dokunarak cümle kurabileceği canlı kelimeler.
 * Duyulmuş ama henüz söylenmemiş ya da solan kelimeler burada yoktur; onları öğrenci kendisi söyler.
 * @returns {{id: string, text: string, pos: string}[]}
 */
export function trayOf(state, sceneId, t) {
  const ids = [...nounsIn(sceneId), ...prepsIn(sceneId), ...verbsIn(sceneId)];
  return ids
    .filter((id) => isAlive(state.words[id], t))
    .map((id) => ({ id, text: WORDS_BY_ID[id].lemma, pos: WORDS_BY_ID[id].pos }));
}

/** Sahne seçicide her yerin rengi ve kaç solan şey beklediği. */
export function placesOf(state, t) {
  return SCENE_ORDER.map((id) => {
    const v = viewOf(state, id, t);
    return { id, name: SCENES[id].name, color: v.color, fading: v.fading.length, current: state.scene === id };
  });
}

/**
 * Ekrandaki tek satırlık yol gösterici. Ben yaparım → sen yaparsın sırasını izler;
 * öğrenci adımı yaptıkça kendiliğinden kaybolur.
 * @param {State} state
 * @param {string} sceneId
 * @param {number} t
 */
export function coachFor(state, sceneId, t) {
  const nouns = nounsIn(sceneId);
  const verbs = verbsIn(sceneId);
  const st = (id) => state.words[id].status;
  if ([...nouns, ...verbs].every((id) => st(id) === 'unknown')) return 'Gri bir şeye dokun.';
  // Solan kelimeler tekrar zamanı gelmiş kelimelerdir; yarım kalmış bir dokunuştan önce gelir.
  if (viewOf(state, sceneId, t).fading.length > 0) return 'Solan şeylere dokun, adlarını hatırla.';
  if (nouns.some((id) => st(id) === 'heard')) return 'Duyduğun kelimeyi sen söyle ya da yaz.';
  if (verbs.some((id) => st(id) === 'heard')) return 'Gördüğün hareketi söyle, yeniden yapsın.';
  const heardPrep = prepsIn(sceneId).find((p) => st(p) === 'heard');
  if (heardPrep) {
    const idea = suggestion(state, sceneId, heardPrep, t);
    return idea ? `Şimdi sen kur: "${idea}"` : 'Duyduğun cümleyi sen söyle ya da yaz.';
  }
  if (VERBS.every((v) => st(v.id) === 'unknown') && nouns.some((n) => st(n) === 'learned' && verbsOf(sceneId, n).length))
    return 'Canlanan bir şeye dokun: ne yaptığını gör.';
  const firstVisit = !WORDS.some((w) => state.words[w.id].contexts.includes(sceneId));
  if (firstVisit && nouns.some((n) => st(n) === 'learned') && nouns.some((n) => st(n) !== 'learned'))
    return 'Bildiğin kelimeler burada da canlı. Gri olanlara dokun.';
  const alive = (id) => isAlive(state.words[id], t);
  if (
    PREPS.every((p) => st(p.id) === 'unknown') &&
    Object.keys(SCENES[sceneId].spots).some(alive) &&
    placedIn(sceneId).some(alive)
  )
    return SCENES[sceneId].prepHint;
  return '';
}

/**
 * Duyulan edatla öğrencinin kurabileceği, sahnede bir şeyi değiştirecek kısa bir cümle.
 * Önce henüz orada olmayan bir canlıyı dener ("dog on bench"); yoksa orada duranı anlatır.
 */
function suggestion(state, sceneId, prep, t) {
  const alive = (id) => isAlive(state.words[id], t);
  const landmarks = Object.keys(SCENES[sceneId].spots).filter((l) => alive(l) && prepsAt(sceneId, l).includes(prep));
  for (const l of landmarks) {
    const m = SCENES[sceneId].movers.find((x) => {
      const at = positionOf(state, sceneId, x);
      return alive(x) && x !== l && !(at && at.target === l && at.prep === prep);
    });
    if (m) return `${m} ${prep} ${l}`;
  }
  for (const l of landmarks) {
    const g = groupsAt(state, sceneId, l, t).find((x) => x.prep === prep);
    if (g) return `${g.nouns[0]} ${prep} ${l}`;
  }
  return null;
}

// ---- yardımcılar ----

/** @returns {Entry} */
function blank() {
  return { status: 'unknown', card: null, hintUsed: false, contexts: [], taps: 0 };
}

/** @param {Entry} e */
function isFading(e, t) {
  return needsRefresh(e.status, e.card, t);
}

/** Öğrenilmiş ve solmamış: cümlede adı söylenebilir, tezgâhta kartı olur. */
function isAlive(e, t) {
  return e.status === 'learned' && !isFading(e, t);
}

/**
 * Söylenenleri cümleciklere ayırır: edattan önceki isimler taşınacaklar, edattan
 * sonraki ilk isim yer işaretidir. "the cat and the dog are under the tree" →
 * {nouns: [cat, dog], prep: under, target: tree}. Arada fiil olabilir ("dog jumps on bench").
 * @param {string[]} seq
 * @returns {{nouns: string[], prep: string, target: string|null}[]}
 */
function parseClauses(seq) {
  const clauses = [];
  /** @type {string[]} */
  let pending = [];
  for (let i = 0; i < seq.length; i++) {
    const pos = WORDS_BY_ID[seq[i]].pos;
    if (pos === 'noun') {
      if (!pending.includes(seq[i])) pending.push(seq[i]);
      continue;
    }
    if (pos !== 'prep') continue;
    const prep = seq[i];
    let target = null;
    for (let k = i + 1; k < seq.length; k++) {
      const p = WORDS_BY_ID[seq[k]].pos;
      if (p === 'prep') break;
      if (p === 'noun') {
        target = seq[k];
        i = k;
        break;
      }
    }
    clauses.push({ nouns: pending, prep, target });
    pending = [];
  }
  return clauses;
}

/**
 * Bir cümleciği sahnede uygular.
 * Geçerli yer → taşınır, edat öğrenilir, cümle seslendirilir.
 * Yer işaretinde öyle bir yer yok ("cat in bench") → nesne oraya atılıp geri seker.
 * Taşınamayan nesne ya da yer işareti eksik → nesne yerinde kıpırdar.
 * @param {State} state  Yerinde değiştirilir
 * @param {{nouns: string[], prep: string, target: string|null}} clause
 * @returns {GameEvent[]}
 */
function placeClause(state, sceneId, { nouns, prep, target }, t) {
  const here = nounsIn(sceneId);
  const present = nouns.filter((n) => here.includes(n) && n !== target);
  /** @type {GameEvent[]} */
  const events = [];
  if (!target || !here.includes(target) || present.length === 0) {
    // Nereye ya da kim belli değil: söylenen yerinde kıpırdar, edat yankılanır.
    for (const n of present) events.push({ type: 'wiggle', target: n });
    if (!present.length) events.push({ type: 'echo', text: WORDS_BY_ID[prep].lemma });
    return events;
  }
  const fits = prepsAt(sceneId, target).includes(prep);
  const placed = [];
  for (const n of present) {
    const at = positionOf(state, sceneId, n);
    const already = at !== null && at.target === target && at.prep === prep;
    if (already) placed.push(n);
    else if (!isMover(sceneId, n)) events.push({ type: 'wiggle', target: n });
    else if (!fits) events.push({ type: 'bump', target: n, toward: target });
    else {
      setPosition(state, sceneId, n, { prep, target });
      placed.push(n);
    }
  }
  if (!placed.length) return events;
  const r = learn(state.words[prep], sceneId, t);
  const text = sentence(placed, prep, target);
  const moving = placed.filter((n) => isMover(sceneId, n));
  if (moving.length) events.push({ type: 'place', movers: moving, prep, target });
  events.push({ type: 'speak', text }, { type: 'label', target, text, around: placed });
  if (r.transfer) events.push({ type: 'transfer', target });
  return events;
}

/** "The cat is under the bench." / "The cat and the dog are under the tree." */
export function sentence(nouns, prep, target) {
  const names = nouns.map((n) => `the ${WORDS_BY_ID[n].lemma}`);
  const subject = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  const text = `${subject} ${names.length === 1 ? 'is' : 'are'} ${WORDS_BY_ID[prep].lemma} the ${WORDS_BY_ID[target].lemma}.`;
  return text[0].toUpperCase() + text.slice(1);
}

/**
 * Nesnenin şu anki yeri: taşındıysa yeni yeri, değilse evi (evi yoksa null).
 * @returns {Place|null}
 */
function positionOf(state, sceneId, noun) {
  return state.positions[sceneId]?.[noun] ?? homeOf(sceneId, noun);
}

/** Evine dönen nesnenin kaydı silinir; kayıtta yalnızca evinden uzaktakiler kalır. */
function setPosition(state, sceneId, mover, /** @type {Place} */ place) {
  const map = (state.positions[sceneId] ??= {});
  const home = homeOf(sceneId, mover);
  if (home && home.prep === place.prep && home.target === place.target) delete map[mover];
  else map[mover] = { prep: place.prep, target: place.target };
}

/**
 * Bir yer işaretinde duran canlılar, edatlarına göre gruplanmış.
 * @returns {{prep: string, nouns: string[]}[]}
 */
function groupsAt(state, sceneId, landmark, t) {
  /** @type {{prep: string, nouns: string[]}[]} */
  const groups = [];
  for (const n of placedIn(sceneId)) {
    const at = positionOf(state, sceneId, n);
    if (!at || at.target !== landmark || !isAlive(state.words[n], t)) continue;
    const g = groups.find((x) => x.prep === at.prep);
    if (g) g.nouns.push(n);
    else groups.push({ prep: at.prep, nouns: [n] });
  }
  return groups;
}

/** Kayıttan gelen yerleri doğrular: sahnede olmayan ya da artık geçersiz yerler atılır. */
function cleanPositions(raw) {
  /** @type {Record<string, Record<string, Place>>} */
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const sceneId of SCENE_ORDER) {
    for (const [m, p] of Object.entries(raw[sceneId] ?? {})) {
      if (!isMover(sceneId, m) || !p || !prepsAt(sceneId, p.target).includes(p.prep)) continue;
      (out[sceneId] ??= {})[m] = { prep: p.prep, target: p.target };
    }
  }
  return out;
}

/**
 * Öğrencinin kelimeyi kullandığını işler. Hafıza yalnızca kelime yeni ya da
 * solmaya başlamışsa güncellenir; canlı kelimeyi tekrar söylemek kartı değiştirmez.
 * @param {Entry} e
 * @param {string} sceneId
 * @returns {{alive: boolean, transfer: boolean}}
 */
export function learn(e, sceneId, t) {
  const known = e.status === 'learned';
  const transfer = known && !e.contexts.includes(sceneId);
  if (!e.contexts.includes(sceneId)) e.contexts.push(sceneId);
  if (known && !isFading(e, t)) return { alive: true, transfer };
  e.card = review(e.card, ratingFor(e.status, e.hintUsed), t);
  e.status = 'learned';
  e.hintUsed = false;
  return { alive: false, transfer };
}

/** "Neredeyse" doğru yazılan kelimenin gösterileceği nesne. */
function targetFor(state, sceneId, wordId) {
  const w = WORDS_BY_ID[wordId];
  if (w.pos === 'noun') return nounsIn(sceneId).includes(wordId) ? wordId : null;
  return whoCan(sceneId, wordId).find((n) => state.words[n].status === 'learned') ?? null;
}

/** @template T @param {T} x @returns {T} */
function clone(x) {
  return JSON.parse(JSON.stringify(x));
}
