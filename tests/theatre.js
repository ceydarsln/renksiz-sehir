import { eq, ok, test } from './harness.js';
import { createState, goTo, migrate, sayWords } from '../src/core/learner/state.js';
import { posters, openingPlay, seeLine, deliverLine, situation } from '../src/core/learner/theatre.js';
import { PLAYS, idiomKey } from '../src/core/lexicon/idioms.js';
import { bestLine, matchLine } from '../src/core/lexicon/matcher.js';
import { DAY } from '../src/core/memory/fsrs.js';
import { stage, thumbnail } from '../src/world/theatre/stage.js';

const [rain, cake] = PLAYS;
const t = Date.UTC(2026, 11, 15);
const key = idiomKey(rain.id);
const say = (s, time) => deliverLine(s, rain, rain.phrase, time).state;

test('tiyatro: eski kayıt aynı mahalle, sözcükler ve konumlarla açılır', () => {
  const s = goTo(sayWords(createState(), 'park', 'dog under bench', t).state, 'beach');
  const old = JSON.parse(JSON.stringify(s));
  for (const p of PLAYS) delete old.words[idiomKey(p.id)];
  eq(migrate(old), s);
  eq(migrate(say(migrate(old), t)).words[key].status, 'learned');
});
test('tiyatro: her afişin iki durumu, çizimi, tek anlamlı replikleri var', () => {
  for (const p of PLAYS) {
    ok(p.situations.length >= 2);
    ok(thumbnail(p.id).includes('<svg'));
    ok(stage(p,'literal') !== stage(p,'meaning'));
    for (const text of [p.phrase, ...p.forms, p.example, ...p.situations.map((pair) => pair[1])]) {
      eq(PLAYS.filter((q) => matchLine(q, text) === 'right').map((q) => q.id), [p.id]);
    }
  }
});
test('tiyatro: apostrof, ses tanıma seçenekleri, noktalama ve büyük harfler', () => {
  eq(matchLine(rain, ' İT’S    raining cats AND dogs...'), 'right');
  eq(bestLine(rain, ['cats and dogs', 'it is raining cats and dogs']), 'it is raining cats and dogs');
  eq(matchLine(rain, 'raining dogs and cats'), 'retry');
  eq(matchLine(rain, 'raining cats and dog'), 'close');
});
test('tiyatro: tek sözcük, yakın yazım, başka bir deyim hafızayı değiştirmez', () => {
  const s = createState();
  for (const text of ['cat', 'raining cats and dog', cake.phrase]) eq(deliverLine(s, rain, text, t).state, s);
  eq(deliverLine(s, rain, cake.phrase, t).other.id, cake.id);
});
test('tiyatro: afiş kelimelerle ışıldar ama kalıp ayrı bir karttır', () => {
  const s = sayWords(createState(), 'park', 'cat dog cloud rain', t).state;
  ok(posters(s,t)[0].familiar);
  eq(s.words[key].status, 'unknown');
  const after = say(s, t);
  eq(after.words.cat, s.words.cat);
  eq(after.words[key].contexts, ['theatre']);
  eq(s.words[key].card, null);
});
test('tiyatro: izlemek tek başına kartı öğrenmez, aynı gün tekrarlamak puanı şişirmez', () => {
  const s = seeLine(createState(), rain, t);
  eq(s.words[key].status, 'heard');
  eq(s.words[key].card, null);
  const once = say(s, t);
  ok(once.words[key].card.stability < say(createState(), t).words[key].card.stability);
  eq(say(once, t + 1000).words[key].card, once.words[key].card);
  ok(situation(once, rain)[0] !== situation(s, rain)[0]);
});
test('tiyatro: solmuş bir afiş öne çıkar, ipucu hatırlama puanını değiştirir', () => {
  const s = say(seeLine(createState(), rain, t), t);
  const later = t + DAY * 8;
  ok(posters(s,later)[0].fading);
  eq(openingPlay(s,later), rain);
  eq(say(s, later).words[key].card.lapses, 0);
  const helped = say(seeLine(s, rain, later), later);
  eq(helped.words[key].card.lapses, 1);
  eq(helped.words[key].hintUsed, false);
  ok(!posters(helped,later)[0].fading);
});
