// @ts-check
// Hafızayı dünyaya çeviren kurallar: hatırlama olasılığı → renk,
// öğrencinin ne yaptığı → FSRS puanı. Öğrenci hiçbir zaman puan butonu görmez.
import { Rating, retrievability } from './fsrs.js';

/** Bu olasılığın üstünde kelime "canlı": tam renk, tekrar gerekmez. */
export const ALIVE_R = 0.9;
/** Bu olasılığın altında nesne neredeyse tamamen gri. */
export const GREY_R = 0.5;

/** @typedef {'unknown'|'heard'|'learned'} Status */

const clamp01 = (x) => Math.min(1, Math.max(0, x));

/**
 * Nesnenin renk doygunluğu (0 gri, 1 tam renk).
 * @param {Status} status
 * @param {import('./fsrs.js').Card|null} card
 * @param {number} now
 */
export function saturationFor(status, card, now) {
  if (status === 'unknown') return 0;
  if (status === 'heard') return 0.3;
  const r = retrievability(card, now);
  return 0.15 + 0.85 * clamp01((r - GREY_R) / (ALIVE_R - GREY_R));
}

/** Öğrenilmiş ama solmaya başlamış mı? */
export function needsRefresh(status, card, now) {
  return status === 'learned' && retrievability(card, now) < ALIVE_R;
}

/**
 * Öğrenci kelimeyi söylediğinde hangi FSRS puanı yazılır:
 * - hiç duymadan söyledi → zaten biliyordu (Easy)
 * - az önce duyup tekrarladı → yeni öğreniyor (Hard)
 * - solmuş kelimeyi kendisi hatırladı → Good
 * - solmuş kelimeyi ancak dinleyince söyleyebildi → unutmuştu (Again)
 * @param {Status} status
 * @param {boolean} hintUsed
 * @returns {1|2|3|4}
 */
export function ratingFor(status, hintUsed) {
  if (status === 'unknown') return Rating.Easy;
  if (status === 'heard') return Rating.Hard;
  return hintUsed ? Rating.Again : Rating.Good;
}
