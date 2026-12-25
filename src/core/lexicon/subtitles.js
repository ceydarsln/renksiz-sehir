// @ts-check
import { PLAYS } from './idioms.js';
import { matchWords, phraseIn } from './matcher.js';

/** VTT saat kısmını atlayabilir, SRT milisaniyeden önce virgül kullanır. */
function seconds(stamp) {
  const m = /^(?:(\d+):)?([0-5]?\d):([0-5]\d)[.,](\d{1,3})$/.exec(stamp);
  return m ? Number(m[1] || 0)*3600 + Number(m[2])*60 + Number(m[3]) + Number('0.' + m[4]) : NaN;
}

/** Altyazı dosyasındaki biçimlendirme hiçbir zaman HTML olarak işlenmez. */
export function parseSubtitles(raw) {
  const cues = [];
  for (const block of raw.replace(/\r\n?/g, '\n').trim().split(/\n[ \t]*\n+/)) {
    const lines = block.split('\n');
    if (/^(NOTE|STYLE|REGION|WEBVTT)(\s|$)/.test(lines[0])) continue;
    const i = lines[0].includes('-->') ? 0 : 1;
    const stamps = lines[i]?.trim().match(/^(\S+)\s*-->\s*(\S+)/);
    if (!stamps) continue;
    const start = seconds(stamps[1]);
    const end = seconds(stamps[2]);
    const text = lines.slice(i + 1).join(' ').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&(?:apos|#39);/g, "'").replace(/\s+/g, ' ').trim();
    if (text && end > start) cues.push({start, end, text, plays: PLAYS.filter((play) => phraseIn(play, text))});
  }
  return cues.sort((a,b) => a.start - b.start);
}

export function cueAt(cues, t) {
  let lo = 0, hi = cues.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (cues[mid].start <= t) lo = mid+1;
    else hi = mid;
  }
  return lo && cues[lo-1].end > t ? lo-1 : -1;
}

export function captionParts(text, words) {
  return text.split(/([a-zA-Z]+(?:['’][a-zA-Z]+)?)/).filter(Boolean).map((part) => {
    const id = matchWords(part)[0];
    return { text: part, learned: !!id && words[id]?.status === 'learned' };
  });
}
