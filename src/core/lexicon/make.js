// @ts-check
// Kelime kaydı yardımcıları: sözlük (words.js) ve sahne yuvaları (core/slots/) aynı biçimde kelime tanımlar.

/** @typedef {import('./words.js').Word} Word */

/** @param {string} lemma @param {string} ipa @param {string[]} forms @returns {Word} */
export function noun(lemma, ipa, forms) {
  return { id: lemma, lemma, pos: 'noun', ipa, forms };
}

/** @param {string} lemma @param {string} ipa @param {string[]} forms @returns {Word} */
export function verb(lemma, ipa, forms) {
  return { id: lemma, lemma, pos: 'verb', ipa, forms };
}

/** @param {string} lemma @param {string} ipa @param {string[]} forms @returns {Word} */
export function prep(lemma, ipa, forms) {
  return { id: lemma, lemma, pos: 'prep', ipa, forms };
}
