// @ts-check
// Söylenen ya da yazılan metni sözlükteki kelimelere bağlar.
import { WORDS } from './words.js';

/** biçim → kelime id */
const INDEX = new Map();
for (const w of WORDS) for (const f of [w.lemma, ...w.forms]) INDEX.set(f, w.id);

const TR = { ı: 'i', İ: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u' };

/** @param {string} text */
export function tokenize(text) {
  return String(text ?? '')
    .replace(/[ıİşçğöü]/g, (c) => TR[c])
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Metindeki tanınan kelimeler, sırayla ve tekrarsız.
 * @param {string} text
 * @returns {string[]}
 */
export function matchWords(text) {
  const ids = [];
  for (const tok of tokenize(text)) {
    const id = INDEX.get(tok);
    if (id && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/**
 * Metindeki tanınan kelimeler, tekrarlarıyla birlikte ve sırayla.
 * Cümle çözümlemesi için: "dog on bench, cat on bench" iki ayrı cümlecik içerir.
 * @param {string} text
 * @returns {string[]}
 */
export function matchSequence(text) {
  return tokenize(text)
    .map((tok) => INDEX.get(tok))
    .filter(Boolean);
}

/**
 * Konuşma tanıma birkaç aday döndürür; en çok kelime tanınanı seç.
 * @param {string[]} alternatives
 */
export function bestAlternative(alternatives) {
  let best = alternatives[0] ?? '';
  let score = -1;
  for (const alt of alternatives) {
    const n = matchWords(alt).length;
    if (n > score) {
      best = alt;
      score = n;
    }
  }
  return best;
}

/**
 * Tek harf farkla yazılmış kelime ("flwer" → flower). Kısa kelimelerde
 * yanlış eşleşme çok olacağı için yalnızca 4+ harfte bakılır.
 * @param {string} text
 * @returns {string|null}
 */
export function nearMatch(text) {
  for (const tok of tokenize(text)) {
    if (tok.length < 4) continue;
    for (const [form, id] of INDEX) {
      if (form.length >= 4 && Math.abs(form.length - tok.length) <= 1 && distance(tok, form) === 1) return id;
    }
  }
  return null;
}

/** Levenshtein uzaklığı */
export function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// Deyimde sıra ve bütünlük önemli. Tek tek bilinen kelimeler puan kazandırmaz.
function phraseKey(text) {
  return tokenize(text.replace(/['’]/g, '')).join(' ');
}
export function phraseIn(play, text) {
  const value = ' ' + phraseKey(text) + ' ';
  return [play.phrase, ...play.forms].some((f) => value.includes(' ' + phraseKey(f) + ' '));
}

export function matchLine(play, text) {
  const key = phraseKey(text);
  const forms = [play.phrase, ...play.forms].map(phraseKey);
  // Örnek bir cümleyle de cevap verilebilir. Eşleşme sözcük sınırlarında kalır.
  if (phraseIn(play, text)) return 'right';
  if (forms.some((f) => Math.abs(f.length - key.length) <= 1 && distance(f, key) === 1)) return 'close';
  return 'retry';
}

export function bestLine(play, alternatives) {
  const lines = alternatives.map((text) => ({ text, result: matchLine(play, text) }));
  return (lines.find((x) => x.result === 'right') ?? lines.find((x) => x.result === 'close') ?? lines[0])?.text ?? '';
}
