// @ts-check
// Ses girdisi (konuşma tanıma) ve ses çıktısı (seslendirme). İkisi de tarayıcının kendi API'si.

const SR = /** @type {any} */ (window).SpeechRecognition || /** @type {any} */ (window).webkitSpeechRecognition;

/** Tarayıcı konuşma tanımayı destekliyor mu? Desteklemiyorsa öğrenci yazarak oynar. */
export const canListen = Boolean(SR);

/**
 * Bir kez dinler. Dönen fonksiyon dinlemeyi durdurur.
 * @param {{onResult:(alternatives:string[])=>void, onError?:(code:string)=>void, onEnd?:()=>void}} handlers
 */
export function listen({ onResult, onError, onEnd }) {
  const rec = new SR();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.onresult = (e) => onResult([...e.results[0]].map((a) => a.transcript));
  rec.onerror = (e) => onError?.(e.error);
  rec.onend = () => onEnd?.();
  rec.start();
  return () => rec.abort();
}

/** @type {SpeechSynthesisVoice|undefined} */
let voice;
function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  voice =
    voices.find((v) => v.lang === 'en-US' && /Samantha|Google US|Aria|Jenny/i.test(v.name)) ??
    voices.find((v) => v.lang === 'en-US') ??
    voices.find((v) => v.lang.startsWith('en'));
}
window.speechSynthesis?.addEventListener?.('voiceschanged', pickVoice);

/** Kelimeyi İngilizce, biraz yavaş seslendirir. */
export function speak(text) {
  const synth = window.speechSynthesis;
  if (!synth) return;
  if (!voice) pickVoice();
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  if (voice) u.voice = voice;
  u.rate = 0.85;
  synth.speak(u);
}
