// @ts-check
// FSRS-5 aralıklı tekrar modelinin küçük bir uygulaması.
// Kaynak: open-spaced-repetition/fsrs4anki wiki, "The Algorithm" (FSRS-5 varsayılan ağırlıkları).
// Node kurulunca ts-fsrs paketine geçilebilir; arayüz (review, retrievability) aynı kalır.

export const Rating = Object.freeze({ Again: 1, Hard: 2, Good: 3, Easy: 4 });

const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
  1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
];
const DECAY = -0.5;
const FACTOR = 19 / 81; // R(S, S) = 0.9 olacak şekilde
export const DAY = 86_400_000;

/**
 * @typedef {Object} Card
 * @property {number} stability   Gün cinsinden: hatırlama olasılığının %90'a düştüğü süre
 * @property {number} difficulty  1..10
 * @property {number} lastReview  ms
 * @property {number} reps
 * @property {number} lapses
 */

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/**
 * Şu anda hatırlama olasılığı (0..1).
 * @param {Card|null} card
 * @param {number} now ms
 */
export function retrievability(card, now) {
  if (!card) return 0;
  const days = Math.max(0, (now - card.lastReview) / DAY);
  return Math.pow(1 + (FACTOR * days) / card.stability, DECAY);
}

/** Hedef hatırlama oranına göre bir sonraki tekrar aralığı (gün). */
export function intervalDays(stability, retention = 0.9) {
  return (stability / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1);
}

const initStability = (g) => Math.max(W[g - 1], 0.1);
const initDifficulty = (g) => clamp(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10);

function nextDifficulty(d, g) {
  const moved = d + (-W[6] * (g - 3) * (10 - d)) / 9;
  return clamp(W[7] * initDifficulty(Rating.Easy) + (1 - W[7]) * moved, 1, 10);
}

function recallStability(d, s, r, g) {
  const hard = g === Rating.Hard ? W[15] : 1;
  const easy = g === Rating.Easy ? W[16] : 1;
  return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy + 1);
}

function forgetStability(d, s, r) {
  const next = W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r));
  return Math.min(s, next);
}

const sameDayStability = (s, g) => s * Math.exp(W[17] * (g - 3 + W[18]));

/**
 * Bir tekrarın sonucunu karta işler. Kart yoksa ilk öğrenmedir.
 * @param {Card|null} card
 * @param {1|2|3|4} rating
 * @param {number} now ms
 * @returns {Card}
 */
export function review(card, rating, now) {
  const lapse = rating === Rating.Again ? 1 : 0;
  if (!card) {
    return { stability: initStability(rating), difficulty: initDifficulty(rating), lastReview: now, reps: 1, lapses: lapse };
  }
  const elapsedDays = (now - card.lastReview) / DAY;
  const r = retrievability(card, now);
  let s;
  if (elapsedDays < 1) s = sameDayStability(card.stability, rating);
  else if (rating === Rating.Again) s = forgetStability(card.difficulty, card.stability, r);
  else s = recallStability(card.difficulty, card.stability, r, rating);
  return {
    stability: Math.max(0.1, s),
    difficulty: nextDifficulty(card.difficulty, rating),
    lastReview: now,
    reps: card.reps + 1,
    lapses: card.lapses + lapse,
  };
}
