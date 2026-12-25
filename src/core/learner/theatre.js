// @ts-check
import { PLAYS, idiomKey } from '../lexicon/idioms.js';
import { matchLine } from '../lexicon/matcher.js';
import { learn } from './state.js';
import { needsRefresh, saturationFor } from '../memory/policy.js';

/** @typedef {import('./state.js').State} State */
/** @typedef {typeof PLAYS[number]} Play */

/** Afişler bir kapı değildir. Sözcükleri henüz bilmeyen biri de oyunu seyredebilir.
 * @param {State} state
 */
export function posters(state, t) {
  return PLAYS.map((play) => {
    const e = state.words[idiomKey(play.id)];
    const familiar = play.keys.every((k) => state.words[k]?.status === 'learned');
    return {
      play, familiar, learned: e.status === 'learned',
      fading: needsRefresh(e.status, e.card, t),
      color: saturationFor(e.status, e.card, t),
    };
  });
}

/** @param {State} state */
export function openingPlay(state, t) {
  const list = posters(state, t);
  return (list.find((p) => p.fading) ?? list.find((p) => p.familiar && !p.learned)
    ?? list.find((p) => !p.learned) ?? list[0]).play;
}

/** @param {State} prev @param {Play} play */
function update(prev, play, change) {
  const id = idiomKey(play.id);
  const entry = { ...prev.words[id], contexts: [...prev.words[id].contexts] };
  change(entry);
  return { ...prev, words: { ...prev.words, [id]: entry } };
}

/** Metni görme, ipucu ve dinleme aynı olaydır. Kart sadece doğru cevapta yazılır.
 * @param {State} prev @param {Play} play */
export function seeLine(prev, play, t) {
  const e = prev.words[idiomKey(play.id)];
  if (e.status === 'unknown') return update(prev, play, (x) => { x.status = 'heard'; });
  if (!e.hintUsed && needsRefresh(e.status, e.card, t)) return update(prev, play, (x) => { x.hintUsed = true; });
  return prev;
}

/** @param {State} state @param {Play} play */
export function situation(state, play) {
  return play.situations[state.words[idiomKey(play.id)].taps % play.situations.length];
}

/** @param {State} prev @param {Play} play */
export function deliverLine(prev, play, text, t) {
  const result = matchLine(play, text);
  if (result !== 'right') {
    const other = PLAYS.find((p) => p !== play && matchLine(p, text) === 'right');
    return { state: prev, result, other };
  }
  const state = update(prev, play, (e) => {
    learn(e, 'theatre', t);
    e.taps++;
  });
  return { state, result, other: undefined };
}
