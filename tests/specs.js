import './cinema.js';
import './theatre.js';
import { eq, near, ok, test } from './harness.js';
import { DAY, Rating, intervalDays, retrievability, review } from '../src/core/memory/fsrs.js';
import { ratingFor, saturationFor } from '../src/core/memory/policy.js';
import { bestAlternative, matchSequence, matchWords, nearMatch } from '../src/core/lexicon/matcher.js';
import { WORDS, WORDS_BY_ID, NOUNS, VERBS, PREPS } from '../src/core/lexicon/words.js';
import { SCENES, SCENE_ORDER, homeOf, nounsIn, prepsIn, verbsIn } from '../src/core/scenes.js';
import {
  coachFor,
  createState,
  goTo,
  migrate,
  placesOf,
  sayWords,
  sentence,
  tapObject,
  trayOf,
  useHint,
  viewOf,
} from '../src/core/learner/state.js';
import { SCENE_LAYOUT, SCENE_SVG } from '../src/world/scenes/index.js';
import { panSize, scrollTarget, splitInTwo } from '../src/world/engine/scene.js';
import { SLOTS } from '../src/core/slots/index.js';
// Sahne yuvalarının kendi testleri (src/core/slots/). Hazır olmayan yuvanın dosyası boştur.
import './slots/party.js';
import './slots/bathroom.js';
import './slots/underwater.js';
import './slots/playground.js';
import './slots/station.js';
import './slots/space.js';

const T0 = Date.UTC(2026, 11, 3, 9);
const P = 'park';
const B = 'beach';
const K = 'kitchen';
const types = (events) => events.map((e) => e.type);
/** Bir dizi söylemeyi art arda uygular. */
const sayAll = (s, scene, texts, t = T0) => texts.reduce((acc, x) => sayWords(acc, scene, x, t).state, s);

// ---------- sözlük ve sahneler ----------
test('ana sözlükte 109 kelime var: 76 isim, 29 fiil, 4 edat (yuvaların getirdikleri hariç)', () => {
  const base = (list) => list.filter((w) => !SLOTS.some((s) => s.WORDS.includes(w))).length;
  eq([base(WORDS), base(NOUNS), base(VERBS), base(PREPS)], [109, 76, 29, 4]);
});
test('sözlükte her kelime bir kez var (iki yuva aynı kelimeyi getiremez)', () => {
  const ids = WORDS.map((w) => w.id);
  eq(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});
test('sahneler yalnızca sözlükteki kelimeleri doğru türde kullanır', () => {
  for (const id of SCENE_ORDER) {
    for (const n of nounsIn(id)) eq(WORDS_BY_ID[n]?.pos, 'noun', `${id}/${n}`);
    for (const v of verbsIn(id)) eq(WORDS_BY_ID[v]?.pos, 'verb', `${id}/${v}`);
    for (const [obj, verb] of Object.entries(SCENES[id].holds)) ok(SCENES[id].objects[obj].includes(verb), `${id} hold ${obj}`);
    for (const p of prepsIn(id)) eq(WORDS_BY_ID[p]?.pos, 'prep', `${id}/${p}`);
  }
});
test('cümle tezgâhı: taşınanlar, yerler ve evler sahnede var; her birinin çizimde yeri var', () => {
  for (const id of SCENE_ORDER) {
    const sc = SCENES[id];
    const here = nounsIn(id);
    const layout = SCENE_LAYOUT[id];
    const drawn = [...SCENE_SVG[id].matchAll(/id="obj-([\w-]+)"/g)].map((match) => match[1]);
    eq(drawn.sort(), here.sort(), `${id} çizilen nesneler`);
    for (const m of sc.movers) {
      ok(here.includes(m), `${id} taşınan ${m}`);
      ok(layout.movers[m], `${id} çizimde ayak yok: ${m}`);
    }
    for (const [landmark, preps] of Object.entries(sc.spots)) {
      ok(here.includes(landmark) && !sc.movers.includes(landmark), `${id} yer işareti ${landmark}`);
      for (const p of preps) ok(layout.spots[`${landmark}:${p}`], `${id} çizimde yer yok: ${landmark}:${p}`);
    }
    for (const [n, place] of Object.entries(sc.home)) ok(sc.spots[place.target]?.includes(place.prep), `${id} ev ${n}`);
    eq(Object.keys(layout.spots).filter((k) => !sc.spots[k.split(':')[0]]?.includes(k.split(':')[1])), [], `${id} fazla yer`);
  }
});
test('her kelime en az bir sahnede var; her sahnede 24 kelime', () => {
  const all = (id) => [...nounsIn(id), ...verbsIn(id), ...prepsIn(id)];
  const used = new Set(SCENE_ORDER.flatMap(all));
  eq(WORDS.filter((w) => !used.has(w.id)).map((w) => w.id), []);
  eq(SCENE_ORDER.map((id) => all(id).length), SCENE_ORDER.map(() => 24));
});
test('sahil parkla 15 kelimeyi paylaşır (dört edat dahil)', () => {
  const park = new Set([...nounsIn(P), ...verbsIn(P), ...prepsIn(P)]);
  eq([...nounsIn(B), ...verbsIn(B), ...prepsIn(B)].filter((w) => park.has(w)).length, 15);
});
test('mutfak parkla 12, sahille 11 kelimeyi paylaşır', () => {
  const words = (id) => new Set([...nounsIn(id), ...verbsIn(id), ...prepsIn(id)]);
  const kitchen = [...words(K)];
  eq([kitchen.filter((w) => words(P).has(w)).length, kitchen.filter((w) => words(B).has(w)).length], [12, 11]);
});

// ---------- FSRS ----------
test('FSRS: kararlılık kadar gün geçince hatırlama %90', () => {
  const card = review(null, Rating.Good, T0);
  near(retrievability(card, T0 + card.stability * DAY), 0.9, 1e-9);
});
test('FSRS: %90 hedefte tekrar aralığı = kararlılık', () => {
  near(intervalDays(7.5, 0.9), 7.5, 1e-9);
});
test('FSRS: ilk puanlara göre kararlılık sırası Again < Hard < Good < Easy', () => {
  const s = [1, 2, 3, 4].map((g) => review(null, /** @type any */ (g), T0).stability);
  eq(s.map((x) => Math.round(x * 1000) / 1000), [0.403, 1.184, 3.173, 15.691]);
});
test('FSRS: vaktinde Good kararlılığı artırır, Again düşürür', () => {
  const c = review(null, Rating.Good, T0);
  const later = T0 + 4 * DAY;
  ok(review(c, Rating.Good, later).stability > c.stability, 'Good artırmalı');
  ok(review(c, Rating.Again, later).stability < c.stability, 'Again düşürmeli');
  eq(review(c, Rating.Again, later).lapses, 1);
});
test('FSRS: zorluk 1..10 aralığında kalır', () => {
  let a = review(null, Rating.Again, T0);
  let e = review(null, Rating.Easy, T0);
  for (let i = 1; i <= 30; i++) {
    a = review(a, Rating.Again, T0 + i * 2 * DAY);
    e = review(e, Rating.Easy, T0 + i * 2 * DAY);
  }
  ok(a.difficulty <= 10 && a.difficulty >= 1 && e.difficulty >= 1 && e.difficulty <= 10, `${a.difficulty} / ${e.difficulty}`);
});

// ---------- renk politikası ----------
test('renk: bilinmeyen 0, duyulmuş 0.3, yeni öğrenilmiş tam renk', () => {
  const c = review(null, Rating.Good, T0);
  eq([saturationFor('unknown', null, T0), saturationFor('heard', null, T0)], [0, 0.3]);
  near(saturationFor('learned', c, T0), 1);
});
test('renk: zamanla solar ama öğrenilmiş kelime hiç tam griye düşmez', () => {
  const c = review(null, Rating.Hard, T0);
  const week = saturationFor('learned', c, T0 + 7 * DAY);
  const year = saturationFor('learned', c, T0 + 365 * DAY);
  ok(week < 1 && week > year, `hafta ${week}, yıl ${year}`);
  near(year, 0.15);
});
test('puan: duymadan söyledi Easy, duyup söyledi Hard, hatırladı Good, ipucuyla Again', () => {
  eq([ratingFor('unknown', false), ratingFor('heard', false), ratingFor('learned', false), ratingFor('learned', true)], [4, 2, 3, 1]);
});

// ---------- eşleştirme ----------
test('eşleştirme: çoğul ve -ing biçimleri, sırayla', () => {
  eq(matchWords('The dogs are jumping!'), ['dog', 'jump']);
  eq(matchWords('crabs walking, she dug'), ['crab', 'walk', 'dig']);
});
test('eşleştirme: Türkçe klavyeyle yazılan büyük İ / ı', () => {
  eq(matchWords('FİSH'), ['fish']);
  eq(matchWords('fısh'), ['fish']);
});
test('eşleştirme: tek harf hata 4+ harfte yakalanır, kısa kelimede yakalanmaz', () => {
  eq(nearMatch('flwer'), 'flower');
  eq(nearMatch('umbrela'), 'umbrella');
  eq(nearMatch('cap'), null);
});
test('eşleştirme: cümle sırası tekrarlarıyla korunur; edat biçimleri tanınır', () => {
  eq(matchSequence('Dog on bench, cat onto the bench!'), ['dog', 'on', 'bench', 'cat', 'on', 'bench']);
  eq(matchSequence('the crab is beneath the hat, inside the boat'), ['crab', 'under', 'hat', 'in', 'boat']);
});
test('eşleştirme: mutfak kelimelerinin biçimleri', () => {
  eq(matchWords('eggs, boxes, she ate, cooking, the cat drank'), ['egg', 'box', 'eat', 'cook', 'cat', 'drink']);
});
test('konuşma: en çok kelime tanınan aday seçilir', () => {
  eq(bestAlternative(['dock jump', 'dog jump', 'doc']), 'dog jump');
});

// ---------- park akışı ----------
test('gri nesneye dokunmak: adını söyler ve yazar, nesne "duyuldu" olur', () => {
  const s0 = createState();
  const { state, events } = tapObject(s0, P, 'dog', T0);
  eq(types(events), ['speak', 'label']);
  eq(state.words.dog.status, 'heard');
  eq(s0.words.dog.status, 'unknown', 'önceki durum değişmemeli');
});
test('sahnede olmayan nesneye dokunmak hiçbir şey yapmaz', () => {
  const s0 = createState();
  eq(tapObject(s0, P, 'crab', T0).events, []);
});
test('duyduğunu söylemek: canlanır, Hard ile öğrenilir, fiilini denemeye çağırır', () => {
  const s = tapObject(createState(), P, 'dog', T0).state;
  const { state, events } = sayWords(s, P, 'dog', T0 + 5000);
  eq(types(events), ['revive', 'speak', 'invite']);
  eq(state.words.dog.status, 'learned');
  eq(state.words.dog.contexts, ['park']);
  near(state.words.dog.card.stability, 1.18385);
});
test('hiç duymadan söylemek: zaten biliyor, Easy', () => {
  const { state } = sayWords(createState(), P, 'cat', T0);
  near(state.words.cat.card.stability, 15.69105);
});
test('canlı nesneye dokunmak fiilini gösterir; fiili söylemek onu yaptırır', () => {
  const s = sayWords(createState(), P, 'dog', T0).state;
  const tap = tapObject(s, P, 'dog', T0 + 1000);
  eq(tap.events[0], { type: 'act', verb: 'jump', targets: ['dog'] });
  eq(tap.state.words.jump.status, 'heard');
  const said = sayWords(tap.state, P, 'jump', T0 + 2000);
  eq(said.events[0], { type: 'act', verb: 'jump', targets: ['dog'] });
  eq(said.state.words.jump.status, 'learned');
});
test('"dog jump" tek seferde: önce canlanır, sonra zıplar, davet gerekmez', () => {
  const { events } = sayWords(createState(), P, 'dog jump', T0);
  eq(types(events), ['revive', 'speak', 'act', 'speak']);
});
test('yapabilecek canlı yoksa fiil yankılanıp söner, öğrenilmez', () => {
  const { state, events } = sayWords(createState(), P, 'fly', T0);
  eq(events, [{ type: 'echo', text: 'fly' }]);
  eq(state.words.fly.status, 'unknown');
});
test('aynı fiil farklı nesnelerde: parkta "fly" kuşu ve uçurtmayı birlikte uçurur', () => {
  const s = sayWords(createState(), P, 'bird kite', T0).state;
  eq(sayWords(s, P, 'fly', T0 + 1000).events[0], { type: 'act', verb: 'fly', targets: ['bird', 'kite'] });
});
test('tanınmayan söz yankılanır; tek harf hatalı yazım doğru yazılışı gösterir', () => {
  eq(sayWords(createState(), P, 'hello', T0).events, [{ type: 'echo', text: 'hello' }]);
  const almost = sayWords(createState(), P, 'flwer', T0);
  eq(almost.events, [{ type: 'almost', target: 'flower', text: 'flower' }]);
  eq(almost.state.words.flower.status, 'unknown');
});
test('solma: bir hafta sonra köpek solar; dokununca ipucu çıkar, ipucuyla söylemek Again sayılır', () => {
  let s = tapObject(createState(), P, 'dog', T0).state;
  s = sayWords(s, P, 'dog', T0).state;
  const later = T0 + 8 * DAY;
  ok(viewOf(s, P, later).fading.includes('dog'), 'köpek solmalı');
  const tap = tapObject(s, P, 'dog', later);
  eq(types(tap.events), ['wiggle', 'hint']);
  const hinted = useHint(tap.state, 'dog', 'dog', later);
  eq(types(hinted.events), ['speak', 'label']);
  const said = sayWords(hinted.state, P, 'dog', later + 3000);
  eq(said.state.words.dog.card.lapses, 1);
  eq(said.state.words.dog.hintUsed, false);
  ok(!viewOf(said.state, P, later + 3000).fading.includes('dog'), 'yeniden canlanmalı');
});
test('solma: ipucusuz hatırlamak Good sayılır ve kararlılığı büyütür', () => {
  const s = sayWords(tapObject(createState(), P, 'dog', T0).state, P, 'dog', T0).state;
  const said = sayWords(s, P, 'dog', T0 + 8 * DAY);
  eq(said.state.words.dog.card.lapses, 0);
  ok(said.state.words.dog.card.stability > 5, `kararlılık ${said.state.words.dog.card.stability}`);
});
test('canlı kelimeyi yeniden söylemek hafızayı değiştirmez (aşırı tekrar yok)', () => {
  const s = sayWords(createState(), P, 'sun', T0).state;
  const again = sayWords(s, P, 'sun', T0 + 60_000);
  eq(again.state.words.sun.card, s.words.sun.card);
  eq(types(again.events), ['bounce', 'speak']);
});
test('yol gösterici: dokun → söyle → canlıya dokun → hareketi söyle → sessiz', () => {
  let s = createState();
  eq(coachFor(s, P, T0), 'Gri bir şeye dokun.');
  s = tapObject(s, P, 'dog', T0).state;
  eq(coachFor(s, P, T0), 'Duyduğun kelimeyi sen söyle ya da yaz.');
  s = sayWords(s, P, 'dog', T0).state;
  eq(coachFor(s, P, T0), 'Canlanan bir şeye dokun: ne yaptığını gör.');
  s = tapObject(s, P, 'dog', T0).state;
  eq(coachFor(s, P, T0), 'Gördüğün hareketi söyle, yeniden yapsın.');
  s = sayWords(s, P, 'jump', T0).state;
  eq(coachFor(s, P, T0), '');
});

// ---------- sahil: yeni bağlam ----------
test('parkta öğrenilen kelime sahile renkli gelir; parkta olmayanlar gri', () => {
  const s = sayAll(createState(), P, ['dog sun ball']);
  const v = viewOf(s, B, T0);
  eq([v.sats.dog, v.sats.sun, v.sats.ball], [1, 1, 1]);
  eq([v.sats.crab, v.sats.sea], [0, 0]);
});
test('sahilde bilinen kelimeyi ilk kez söylemek "transfer" olayı doğurur, hafızayı değiştirmez', () => {
  const s = sayAll(createState(), P, ['dog']);
  const { state, events } = sayWords(s, B, 'dog', T0 + 60_000);
  eq(types(events), ['bounce', 'speak', 'transfer']);
  eq(state.words.dog.contexts, ['park', 'beach']);
  eq(state.words.dog.card, s.words.dog.card);
  eq(types(sayWords(state, B, 'dog', T0 + 120_000).events), ['bounce', 'speak'], 'ikinci kez transfer yok');
});
test('solan kelimeyi yeni sahnede hatırlamak: hem tazelenir hem transfer sayılır', () => {
  const s = sayAll(createState(), P, ['dog']);
  const later = T0 + 40 * DAY;
  ok(viewOf(s, B, later).fading.includes('dog'), 'sahilde de solmuş olmalı');
  const { state, events } = sayWords(s, B, 'dog', later);
  eq(types(events), ['revive', 'speak', 'transfer', 'invite']);
  eq(state.words.dog.card.reps, 2);
});
test('sahilde aynı kelimeler başka iş yapar: köpek yüzer ve kazar, balık zıplar', () => {
  let s = sayAll(createState(), B, ['dog fish']);
  const tap1 = tapObject(s, B, 'dog', T0);
  eq(tap1.events[0], { type: 'act', verb: 'swim', targets: ['dog'] });
  s = sayWords(tap1.state, B, 'swim', T0).state;
  const tap2 = tapObject(s, B, 'dog', T0);
  eq(tap2.events[0], { type: 'act', verb: 'dig', targets: ['dog'] });
  s = sayAll(tap2.state, B, ['dig', 'jump']);
  eq(sayWords(s, B, 'jump', T0).events[0], { type: 'act', verb: 'jump', targets: ['fish'] });
});
test('her şeyi bilinen canlıya dokunmak hareketlerini sırayla oynatır', () => {
  const s = sayAll(createState(), B, ['dog', 'swim', 'dig']);
  const a = tapObject(s, B, 'dog', T0);
  const b = tapObject(a.state, B, 'dog', T0);
  const c = tapObject(b.state, B, 'dog', T0);
  eq([a, b, c].map((x) => x.events[0].verb), ['swim', 'dig', 'swim']);
});
test('sahilde "fly" kuşla birlikte şapkayı da uçurur', () => {
  const s = sayAll(createState(), B, ['bird hat']);
  eq(sayWords(s, B, 'fly', T0).events[0], { type: 'act', verb: 'fly', targets: ['bird', 'hat'] });
});
test('sahnede olmayan isim yankılanır ve öğrenilmez', () => {
  const { state, events } = sayWords(createState(), B, 'duck', T0);
  eq(events, [{ type: 'echo', text: 'duck' }]);
  eq(state.words.duck.status, 'unknown');
});
test('şemsiye: "open" öğrenilince açık kalır, fiil solunca kapanır', () => {
  let s = sayAll(createState(), B, ['umbrella']);
  eq(viewOf(s, B, T0).holds, {});
  s = tapObject(s, B, 'umbrella', T0).state;
  s = sayWords(s, B, 'open', T0).state;
  eq(viewOf(s, B, T0).holds, { umbrella: 'open' });
  eq(viewOf(s, B, T0 + 30 * DAY).holds, {});
});
test('yerler: her sahnenin rengi ve solan sayısı ayrı hesaplanır', () => {
  let s = sayAll(createState(), P, ['tree']);
  s = tapObject(s, P, 'dog', T0).state;
  s = sayWords(s, P, 'dog', T0).state;
  const places = placesOf(s, T0 + 8 * DAY);
  eq(
    places.slice(0, 11).map((p) => [p.id, p.fading, p.current]),
    [
      ['park', 1, true],
      ['beach', 1, false],
      ['kitchen', 0, false],
      ['farm', 1, false],
      ['zoo', 0, false],
      ['street', 1, false],
      ['school', 0, false],
      ['bedroom', 0, false],
      ['snow', 1, false],
      ['camp', 0, false],
      ['market', 0, false],
    ],
  );
  ok(places[0].color > places[1].color, 'ağaç yalnızca parkı renklendirir');
});
test('yol gösterici: sahile ilk gelişte bilinenlerin renkli olduğunu söyler', () => {
  let s = sayAll(createState(), P, ['dog jump']);
  s = goTo(s, B);
  eq(s.scene, B);
  eq(coachFor(s, B, T0), 'Bildiğin kelimeler burada da canlı. Gri olanlara dokun.');
  s = sayWords(s, B, 'crab', T0).state;
  eq(coachFor(s, B, T0), '', 'sahilde bir şey kullanınca ilk geliş mesajı kalkar');
});
test('yol gösterici: solan kelime, yarım kalmış bir dokunuştan önce gelir', () => {
  let s = sayAll(createState(), P, ['tree']);
  s = tapObject(s, P, 'cat', T0).state; // dokundu ama söylemedi
  eq(coachFor(s, P, T0), 'Duyduğun kelimeyi sen söyle ya da yaz.');
  eq(coachFor(s, P, T0 + 60 * DAY), 'Solan şeylere dokun, adlarını hatırla.');
});

// ---------- kayıt ----------
test('kayıt: bozuk kayıt reddedilir, eksik kelime tamamlanır', () => {
  eq(migrate(null), null);
  eq(migrate({ version: 99, words: {} }), null);
  const s = createState();
  delete s.words.fish;
  eq(migrate(s).words.fish, { status: 'unknown', card: null, hintUsed: false, contexts: [], taps: 0 });
});
test('kayıt: tek sahneli v1 kaydı yükseltilir, öğrenilenler parkta kullanılmış sayılır', () => {
  const v1 = {
    version: 1,
    clockOffset: 0,
    words: { dog: { status: 'learned', card: review(null, Rating.Hard, T0), hintUsed: false }, cat: { status: 'heard', card: null, hintUsed: false } },
  };
  const s = migrate(v1);
  eq([s.version, s.scene], [2, 'park']);
  eq(s.words.dog.contexts, ['park']);
  eq(s.words.cat.contexts, []);
  eq(s.words.crab.status, 'unknown');
});

// ---------- cümle tezgâhı ----------
test('cümle: "dog under bench" köpeği bankın altına taşır, edat duymadan söylendiği için Easy', () => {
  const s = sayAll(createState(), P, ['dog bench']);
  const { state, events } = sayWords(s, P, 'the dog is under the bench', T0);
  eq(types(events), ['place', 'speak', 'label']);
  eq(events[0], { type: 'place', movers: ['dog'], prep: 'under', target: 'bench' });
  eq(events[1].text, 'The dog is under the bench.');
  eq(events[2].around, ['dog']);
  eq(state.positions.park.dog, { prep: 'under', target: 'bench' });
  near(state.words.under.card.stability, 15.69105);
  eq(viewOf(state, P, T0).positions, { dog: { prep: 'under', target: 'bench', slot: 0 } });
});
test('cümle: gri nesneler aynı cümlede hem canlanır hem yer değiştirir', () => {
  const { state, events } = sayWords(createState(), P, 'the dog is under the bench', T0);
  eq(types(events), ['revive', 'revive', 'place', 'speak', 'label', 'invite']);
  eq([state.words.dog.status, state.words.bench.status, state.words.under.status], ['learned', 'learned', 'learned']);
});
test('cümle: olmayan yer ("cat in bench") kediyi oraya atıp geri sektirir; edat öğrenilmez', () => {
  const s = sayAll(createState(), P, ['cat bench']);
  const { state, events } = sayWords(s, P, 'cat in bench', T0);
  eq(events, [{ type: 'bump', target: 'cat', toward: 'bench' }]);
  eq(state.words.in.status, 'unknown');
  eq(state.positions, {});
});
test('cümle: taşınamayan nesne yerinde kıpırdar; yer ya da kim eksikse bir şey taşınmaz', () => {
  const s = sayAll(createState(), P, ['cat tree bench']);
  eq(sayWords(s, P, 'tree under bench', T0).events, [{ type: 'wiggle', target: 'tree' }]);
  eq(sayWords(s, P, 'cat under', T0).events, [{ type: 'wiggle', target: 'cat' }]);
  eq(sayWords(s, P, 'under the bench', T0).events, [{ type: 'echo', text: 'under' }]);
  eq(sayWords(s, P, 'under the bench', T0).state.words.under.status, 'unknown');
});
test('cümle: sahnede olmayan yer işareti yankılanır, kedi yerinde kıpırdar', () => {
  const s = sayAll(createState(), P, ['cat']);
  eq(sayWords(s, P, 'cat under umbrella', T0).events, [{ type: 'echo', text: 'umbrella' }, { type: 'wiggle', target: 'cat' }]);
});
test('cümle: birkaç nesne birlikte taşınır ve yan yana dizilir', () => {
  const s = sayAll(createState(), P, ['cat dog ball tree']);
  const { state, events } = sayWords(s, P, 'the cat and the dog and the ball are under the tree', T0);
  eq(events.find((e) => e.type === 'speak').text, 'The cat, the dog and the ball are under the tree.');
  eq(
    Object.entries(viewOf(state, P, T0).positions).map(([m, p]) => [m, p.slot]),
    [['cat', 0], ['dog', 1], ['ball', 2]],
  );
});
test('cümle: iki cümlecik tek seferde; evinde duranın yanına gelen sıra alır', () => {
  const s = sayAll(createState(), P, ['cat dog ball bench']);
  const { state } = sayWords(s, P, 'dog on bench, ball under bench', T0);
  eq(viewOf(state, P, T0).positions, {
    dog: { prep: 'on', target: 'bench', slot: 1 },
    ball: { prep: 'under', target: 'bench', slot: 0 },
  });
});
test('cümle: kedi evine (bankın üstüne) dönünce kaydı silinir', () => {
  let s = sayAll(createState(), P, ['cat bench tree', 'cat under tree']);
  eq(viewOf(s, P, T0).positions.cat, { prep: 'under', target: 'tree', slot: 0 });
  s = sayWords(s, P, 'cat on the bench', T0).state;
  eq(s.positions.park, {});
  eq(viewOf(s, P, T0).positions, {});
});
test('cümle: zaten doğru olan cümle de geçerlidir (sahilde balık denizin içinde)', () => {
  const s = sayAll(createState(), B, ['fish sea']);
  const { state, events } = sayWords(s, B, 'the fish is in the sea', T0);
  eq(types(events), ['speak', 'label']);
  eq(events[0].text, 'The fish is in the sea.');
  eq(state.words.in.status, 'learned');
});
test('dokunma: canlı yer işareti kendini cümleyle anlatır (ben yaparım), kedi yerinden oynamaz', () => {
  const s = sayAll(createState(), P, ['cat bench']);
  const { state, events } = tapObject(s, P, 'bench', T0);
  eq(events, [
    { type: 'bounce', target: 'cat' },
    { type: 'speak', text: 'The cat is on the bench.' },
    { type: 'label', target: 'bench', text: 'The cat is on the bench.', around: ['cat'] },
  ]);
  eq(state.words.on.status, 'heard');
  eq(state.positions, {});
  eq(coachFor(state, P, T0), 'Şimdi sen kur: "cat on bench"');
});
test('dokunma: altında kimse yoksa dünya canlı birini oraya taşıyıp anlatır', () => {
  const s = sayAll(createState(), P, ['dog tree', 'grow']);
  const { state, events } = tapObject(s, P, 'tree', T0);
  eq(events[0], { type: 'place', movers: ['dog'], prep: 'under', target: 'tree' });
  eq(events[1], { type: 'speak', text: 'The dog is under the tree.' });
  eq(state.positions.park.dog, { prep: 'under', target: 'tree' });
  eq(state.words.under.status, 'heard');
});
test('dokunma: solmamış fiil ve gri nesne cümlede kullanılmaz', () => {
  const s = sayAll(createState(), P, ['tree']);
  eq(types(tapObject(s, P, 'tree', T0).events), ['act', 'speak', 'label'], 'önce ağacın kendi fiili: grow');
  const s2 = sayAll(createState(), P, ['tree', 'grow']);
  eq(types(tapObject(s2, P, 'tree', T0).events), ['act', 'speak'], 'canlı taşınacak kimse yok');
});
test('dokunma: her şey biliniyorsa yer işareti hareketini ve üstündekileri sırayla gösterir', () => {
  const s = sayAll(createState(), P, ['bird tree', 'grow', 'bird in tree']);
  const a = tapObject(s, P, 'tree', T0);
  const b = tapObject(a.state, P, 'tree', T0);
  eq(types(a.events), ['act', 'speak']);
  eq(b.events[1], { type: 'speak', text: 'The bird is in the tree.' });
});
test('solma: edat solunca yer işareti kıpırdar; ipucu cümleyi duyurur, ipucuyla söylemek Again', () => {
  let s = sayAll(createState(), P, ['cat dog bench']);
  s = tapObject(s, P, 'bench', T0).state; // on: duyuldu
  s = sayWords(s, P, 'dog on bench', T0).state; // on: Hard
  const later = T0 + 3 * DAY;
  eq(viewOf(s, P, later).fading, ['bench']);
  const tap = tapObject(s, P, 'bench', later);
  eq(tap.events, [{ type: 'wiggle', target: 'bench' }, { type: 'hint', target: 'bench', wordId: 'on' }]);
  const hinted = useHint(tap.state, 'on', 'bench', later);
  eq(hinted.events[0], { type: 'speak', text: 'The cat and the dog are on the bench.' });
  const said = sayWords(hinted.state, P, 'dog on bench', later);
  eq(said.state.words.on.card.lapses, 1);
});
test('transfer: parkta öğrenilen edat sahilde ilk kullanılınca altın halka', () => {
  let s = sayAll(createState(), P, ['cat bench', 'cat under bench']);
  s = sayAll(s, B, ['crab hat']);
  const { events } = sayWords(s, B, 'crab under hat', T0);
  eq(types(events), ['place', 'speak', 'label', 'transfer']);
  eq(events[3], { type: 'transfer', target: 'hat' });
});
test('yol gösterici: canlı bir yer işareti ve taşınacak biri varsa edatlara çağırır', () => {
  let s = sayAll(createState(), P, ['cat bench']);
  s = tapObject(s, P, 'cat', T0).state;
  s = sayWords(s, P, 'sleep', T0).state;
  eq(coachFor(s, P, T0), SCENES[P].prepHint);
  s = tapObject(s, P, 'bench', T0).state;
  eq(coachFor(s, P, T0), 'Şimdi sen kur: "cat on bench"', 'evindeki kediden başka canlı yok');
  s = sayWords(s, P, 'dog', T0).state;
  eq(coachFor(s, P, T0), 'Şimdi sen kur: "dog on bench"', 'yeni gelen köpek bankta değil');
});
test('tezgâh: yalnızca canlı kelimeler; duyulmuş ve solan kelimeler yok', () => {
  let s = sayAll(createState(), P, ['cat bench']);
  s = tapObject(s, P, 'dog', T0).state;
  s = sayWords(tapObject(s, P, 'bench', T0).state, P, 'cat on bench', T0).state;
  eq(trayOf(s, P, T0).map((c) => [c.text, c.pos]), [['bench', 'noun'], ['cat', 'noun'], ['on', 'prep']]);
  eq(trayOf(s, P, T0 + 3 * DAY).map((c) => c.text), ['bench', 'cat'], 'Hard öğrenilen "on" solmuş');
});
test('cümle kurucu: tek, iki ve üç özne', () => {
  eq(sentence(['cat'], 'on', 'bench'), 'The cat is on the bench.');
  eq(sentence(['cat', 'dog'], 'behind', 'tree'), 'The cat and the dog are behind the tree.');
  eq(sentence(['crab', 'shell', 'ball'], 'under', 'umbrella'), 'The crab, the shell and the ball are under the umbrella.');
});
test('kayıt: yerler doğrulanır; geçersiz yer ve taşınamayan nesne atılır', () => {
  const s = createState();
  delete s.positions;
  eq(migrate(s).positions, {});
  s.positions = { park: { dog: { prep: 'under', target: 'tree' }, tree: { prep: 'on', target: 'bench' }, cat: { prep: 'in', target: 'bench' } }, moon: { x: {} } };
  eq(migrate(s).positions, { park: { dog: { prep: 'under', target: 'tree' } } });
  eq(homeOf(P, 'cat'), { prep: 'on', target: 'bench' });
});

// ---------- dikey ekran ----------
test('dikey ekran: geniş kutuda sahne sığar, dar kutuda yüksekliği doldurup kayar', () => {
  eq(panSize(1200, 700), null, 'masaüstü');
  eq(panSize(900, 700), null, 'oran 1,25 üstü: sığar');
  eq(panSize(375, 520), { width: 867, height: 520 }, 'telefon: sahnenin %43ü görünür');
  eq(panSize(768, 760), { width: 1267, height: 760 }, 'dikey tablet');
  eq(panSize(300, 900), { width: 750, height: 450 }, 'çok uzun ekranda en az %40 görünsün');
  eq(panSize(0, 500), null);
});
test('dikey ekran: görünen şey için kaydırma yok, kısmen görünene en az kaydırma, dışarıdakini ortalar', () => {
  eq(scrollTarget(100, 400, 200, 300), null);
  eq(scrollTarget(100, 400, 450, 560), 184, 'sağdan taşan: sağ kenar + pay');
  eq(scrollTarget(100, 400, 60, 150), 36, 'soldan taşan: sol kenar - pay');
  eq(scrollTarget(100, 400, 800, 900), 650, 'tamamen dışarıda: ortala');
  eq(scrollTarget(100, 400, 0, 600), 100, 'ekrandan geniş: ortası ortaya');
});
test('dikey ekran: uzun cümle balonu iki eşit satıra bölünür', () => {
  eq(splitInTwo('The dog is under the tree.'), ['The dog is', 'under the tree.']);
  eq(splitInTwo('The cat, the dog and the ball are under the tree.'), ['The cat, the dog and the', 'ball are under the tree.']);
  eq(splitInTwo('umbrella'), ['umbrella']);
});

// ---------- mutfak ----------
test('mutfak: masaya dokunmak üstündeki iki şeyi birlikte anlatır', () => {
  const s = sayAll(createState(), K, ['apple cup table']);
  const { events } = tapObject(s, K, 'table', T0);
  eq(events, [
    { type: 'bounce', target: 'apple' },
    { type: 'bounce', target: 'cup' },
    { type: 'speak', text: 'The apple and the cup are on the table.' },
    { type: 'label', target: 'table', text: 'The apple and the cup are on the table.', around: ['apple', 'cup'] },
  ]);
});
test('mutfak: parkta uyuyan kedi burada süt içer; parkta öğrenilen "jump" mutfakta transfer olur', () => {
  let s = sayAll(createState(), P, ['cat dog', 'jump']);
  const tap = tapObject(s, K, 'cat', T0);
  eq(tap.events[0], { type: 'act', verb: 'drink', targets: ['cat'] });
  s = tap.state;
  const jump = sayWords(s, K, 'jump', T0 + 1000);
  eq(jump.events, [
    { type: 'act', verb: 'jump', targets: ['cat'] },
    { type: 'speak', text: 'jump' },
    { type: 'transfer', target: 'cat' },
  ]);
  eq(jump.state.words.jump.card, s.words.jump.card, 'canlı kelime: hafıza değişmez');
});
test('mutfak: balık kavanozda yüzer ve yem yer; tencere pişirir', () => {
  let s = sayAll(createState(), K, ['fish pot']);
  eq(tapObject(s, K, 'fish', T0).events[0], { type: 'act', verb: 'swim', targets: ['fish'] });
  s = sayWords(s, K, 'swim', T0).state;
  eq(tapObject(s, K, 'fish', T0).events[0], { type: 'act', verb: 'eat', targets: ['fish'] });
  eq(sayWords(s, K, 'the fish eats', T0).events.find((e) => e.type === 'act'), { type: 'act', verb: 'eat', targets: ['fish'] });
  eq(sayWords(s, K, 'cook', T0).events[0], { type: 'act', verb: 'cook', targets: ['pot'] });
});
test('mutfak: "open" öğrenilince pencere açık kalır', () => {
  let s = sayAll(createState(), K, ['window']);
  eq(viewOf(s, K, T0).holds, {});
  s = sayWords(s, K, 'open the window', T0).state;
  eq(viewOf(s, K, T0).holds, { window: 'open' });
});
test('mutfak: yumurta tencereye, elma balığın kavanozuna; balık kavanozda kendi sırasını tutar', () => {
  const s = sayAll(createState(), K, ['egg pot apple bowl fish']);
  const { state, events } = sayWords(s, K, 'the egg is in the pot and the apple is in the bowl', T0);
  eq(events.filter((e) => e.type === 'speak').map((e) => e.text), ['The egg is in the pot.', 'The apple is in the bowl.']);
  eq(viewOf(state, K, T0).positions, {
    apple: { prep: 'in', target: 'bowl', slot: 1 },
    egg: { prep: 'in', target: 'pot', slot: 0 },
  });
  eq(sayWords(state, K, 'fish in pot', T0).events, [{ type: 'wiggle', target: 'fish' }], 'balık taşınmaz');
});
test('mutfak: masada evi olan iki nesne; gidenin yerine yeni gelen oturur, dönen yerini geri alır', () => {
  let s = sayAll(createState(), K, ['apple cup ball table box']);
  s = sayWords(s, K, 'cup in the box, ball on the table', T0).state;
  eq(viewOf(s, K, T0).positions, {
    ball: { prep: 'on', target: 'table', slot: 1 },
    cup: { prep: 'in', target: 'box', slot: 1 },
  });
  s = sayWords(s, K, 'cup on the table', T0).state;
  eq(viewOf(s, K, T0).positions, { ball: { prep: 'on', target: 'table', slot: 2 } }, 'fincan evine döndü, top yana kaydı');
});
test('mutfak: olmayan yer ("egg under bowl") yumurtayı atıp geri sektirir', () => {
  const s = sayAll(createState(), K, ['egg bowl']);
  eq(sayWords(s, K, 'egg under the bowl', T0).events, [{ type: 'bump', target: 'egg', toward: 'bowl' }]);
});

// ---------- sahneler ----------
test('her sahne en az dört kelimeyi daha önceki sahnelerden alır, en az dört yeni kelime getirir', () => {
  const seen = new Set();
  for (const id of SCENE_ORDER) {
    const all = [...nounsIn(id), ...verbsIn(id), ...prepsIn(id)];
    const fresh = all.filter((w) => !seen.has(w));
    if (id !== SCENE_ORDER[0]) ok(all.length - fresh.length >= 4 && fresh.length >= 4, `${id}: ${fresh.length} yeni`);
    all.forEach((w) => seen.add(w));
  }
});
test('eşleştirme: yeni fiil ve isim biçimleri', () => {
  eq(matchWords('the buses went, she ran, he wrote, it rang, the sheep fell'), ['bus', 'go', 'run', 'write', 'ring', 'sheep', 'fall']);
  eq(matchWords('bicycle snowmen hens teddy'), ['bike', 'snowman', 'chicken', 'bear']);
});
test('çiftlik: "run" atı ve köpeği birlikte koşturur; at ahırda durur ve taşınmaz', () => {
  const s = sayAll(createState(), 'farm', ['dog horse barn fence']);
  eq(sayWords(s, 'farm', 'run', T0).events[0], { type: 'act', verb: 'run', targets: ['horse', 'dog'] });
  eq(sayWords(s, 'farm', 'the horse is in the barn', T0).events.find((e) => e.type === 'speak').text, 'The horse is in the barn.');
  eq(sayWords(s, 'farm', 'horse behind the fence', T0).events, [{ type: 'wiggle', target: 'horse' }]);
});
test('hayvanat bahçesi: ağaç maymunu ve muzu birlikte anlatır; maymun filin sırtına çıkar', () => {
  const s = sayAll(createState(), 'zoo', ['monkey banana tree elephant']);
  eq(tapObject(s, 'zoo', 'tree', T0).events.find((e) => e.type === 'speak').text, 'The monkey and the banana are in the tree.');
  const { state } = sayWords(s, 'zoo', 'the monkey is on the elephant', T0);
  eq(viewOf(state, 'zoo', T0).positions.monkey, { prep: 'on', target: 'elephant', slot: 0 });
  eq(sayWords(s, 'zoo', 'monkey climbs', T0).events.find((e) => e.type === 'act'), { type: 'act', verb: 'climb', targets: ['monkey'] });
});
test('sokak: "go" otobüsü, arabayı ve bisikleti birlikte götürür; "stop" bisikleti durdurmaz', () => {
  const s = sayAll(createState(), 'street', ['bus car bike']);
  eq(sayWords(s, 'street', 'go', T0).events[0], { type: 'act', verb: 'go', targets: ['bus', 'car', 'bike'] });
  eq(sayWords(s, 'street', 'stop', T0).events[0], { type: 'act', verb: 'stop', targets: ['bus', 'car'] });
});
test('sokak: kız banktan kalkıp ağacın altına, köpeğin yanına gider', () => {
  const s = sayAll(createState(), 'street', ['girl dog tree bench']);
  const { state } = sayWords(s, 'street', 'the girl is under the tree', T0);
  eq(viewOf(state, 'street', T0).positions, { girl: { prep: 'under', target: 'tree', slot: 1 } });
  eq(tapObject(state, 'street', 'tree', T0).events.find((e) => e.type === 'speak').text, 'The girl and the dog are under the tree.');
});
test('okul: sıranın üstünde kitap ve elma; "open" pencereyi ve kapıyı açık bırakır', () => {
  let s = sayAll(createState(), 'school', ['book apple desk window door bag']);
  eq(tapObject(s, 'school', 'desk', T0).events.find((e) => e.type === 'speak').text, 'The book and the apple are on the desk.');
  s = sayWords(s, 'school', 'open', T0).state;
  eq(viewOf(s, 'school', T0).holds, { window: 'open', door: 'open' });
  eq(sayWords(s, 'school', 'teacher', T0).events.filter((e) => e.type === 'invite').length, 1, 'öğretmenin fiillerine davet');
});
test('oda: parkta öğrenilen "shine" lambayı odaya ilk girişte yakar; bebek yatağın içinde, ayıcık üstünde', () => {
  let s = sayAll(createState(), P, ['sun', 'shine']);
  eq(viewOf(s, 'bedroom', T0).holds, { lamp: 'shine' });
  s = sayAll(s, 'bedroom', ['bed baby bear']);
  const tap = tapObject(s, 'bedroom', 'bed', T0);
  eq(tap.events.find((e) => e.type === 'speak').text, 'The baby is in the bed.');
  const said = sayWords(tap.state, 'bedroom', 'baby in bed', T0).state;
  eq(tapObject(said, 'bedroom', 'bed', T0).events.find((e) => e.type === 'speak').text, 'The bear is on the bed.');
});
test('karlı tepe: şapka ve havuç kardan adamın üstünde; şapka uçar, kardan adam güler', () => {
  const s = sayAll(createState(), 'snow', ['hat carrot snowman']);
  eq(tapObject(s, 'snow', 'snowman', T0).events.find((e) => e.type === 'act'), { type: 'act', verb: 'smile', targets: ['snowman'] });
  eq(sayWords(s, 'snow', 'fly', T0).events[0], { type: 'act', verb: 'fly', targets: ['hat'] });
  eq(sayWords(s, 'snow', 'the hat is on the snowman', T0).events.find((e) => e.type === 'speak').text, 'The hat is on the snowman.');
});
test('karlı tepe: kar yağdırmak bulutun işi; sahnede bulut yoksa "snow" yankılanır', () => {
  const s = sayAll(createState(), 'snow', ['cloud']);
  eq(sayWords(s, 'snow', 'snow', T0).events[0], { type: 'act', verb: 'snow', targets: ['cloud'] });
  eq(sayWords(createState(), 'snow', 'snow', T0).events, [{ type: 'echo', text: 'snow' }]);
});
test('orman kampı: çadır açık ve ateş yanık kalır, tavşan çadıra girer', () => {
  const s = sayAll(createState(), 'camp', ['tent open', 'fire burns', 'rabbit in tent']);
  const view = viewOf(s, 'camp', T0);
  eq(view.holds, { tent: 'open', fire: 'burn' });
  eq(view.positions.rabbit, { prep: 'in', target: 'tent', slot: 0 });
});
test('mahalle marketi: peynir sepette elmanın yanına gider, kız ödeme yapar', () => {
  const s = sayAll(createState(), 'market', ['apple', 'cheese in basket', 'girl']);
  eq(viewOf(s, 'market', T0).positions.cheese, { prep: 'in', target: 'basket', slot: 1 });
  eq(sayWords(s, 'market', 'girl paid', T0).events.find((event) => event.type === 'act'), { type: 'act', verb: 'pay', targets: ['girl'] });
});
