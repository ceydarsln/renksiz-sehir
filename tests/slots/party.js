// Yuva testleri: Doğum günü (party). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- party
import { eq, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';
import { SCENES } from '../../src/core/scenes.js';
import { SCENE_LAYOUT } from '../../src/world/scenes/index.js';

const T0 = Date.UTC(2026, 11, 3, 9);
const P = 'party';
const sayAll = (s, scene, texts, t = T0) => texts.reduce((acc, x) => sayWords(acc, scene, x, t).state, s);
const speech = (events) => events.filter((e) => e.type === 'speak').map((e) => e.text);
const act = (events) => events.find((e) => e.type === 'act');

if (SCENES[P]) {
  test('doğum günü: "dance" iki çocuğu, kediyi, köpeği ve oyuncak ayıyı birlikte dans ettirir', () => {
    const s = sayAll(createState(), P, ['girl boy cat dog bear']);
    eq(act(sayWords(s, P, 'dance', T0).events), { type: 'act', verb: 'dance', targets: ['bear', 'girl', 'boy', 'cat', 'dog'] });
    eq(act(sayWords(s, P, 'they are singing', T0).events), { type: 'act', verb: 'sing', targets: ['girl', 'boy', 'dog'] }, 'köpek şarkıya katılır');
    eq(act(sayWords(s, P, 'clap', T0).events), { type: 'act', verb: 'clap', targets: ['girl', 'boy'] });
  });
  test('doğum günü: mum yanık kalır, iki çocuk da üfler; kimse yokken "blow" yankılanır', () => {
    const { state, events } = sayWords(createState(), P, 'candle burn girl boy blow', T0);
    eq(viewOf(state, P, T0).holds, { candle: 'burn' });
    eq(act(events.filter((e) => e.verb === 'blow')), { type: 'act', verb: 'blow', targets: ['girl', 'boy'] });
    eq(sayWords(createState(), P, 'blow', T0).events, [{ type: 'echo', text: 'blow' }]);
  });
  test('doğum günü: kampta öğrenilen "burn" mumu odaya ilk girişte yakar', () => {
    const s = sayAll(createState(), 'camp', ['fire', 'burn']);
    eq(viewOf(s, P, T0).holds, { candle: 'burn' });
  });
  test('doğum günü: masaya ve pastaya dokununca dünya kendini anlatır', () => {
    let s = sayAll(createState(), P, ['table bear cake present candle']);
    eq(speech(tapObject(s, P, 'table', T0).events), ['The bear and the cake are on the table.']);
    eq(speech(tapObject(s, P, 'cake', T0).events), ['The candle is on the cake.']);
    s = sayWords(s, P, 'the bear is on the table', T0).state;
    eq(speech(tapObject(s, P, 'table', T0).events), ['The present is under the table.']);
  });
  test('doğum günü: sandalyede şapka, arkasında balon; kutuda kedi', () => {
    let s = sayAll(createState(), P, ['chair hat balloon box cat']);
    eq(speech(tapObject(s, P, 'chair', T0).events), ['The hat is on the chair.']);
    s = sayWords(s, P, 'hat on the chair', T0).state;
    eq(speech(tapObject(s, P, 'chair', T0).events), ['The balloon is behind the chair.']);
    eq(speech(tapObject(s, P, 'box', T0).events), ['The cat is in the box.']);
  });
  test('doğum günü: kedi pastanın üstüne, mumun yanına çıkar; köpek masanın altına, hediyenin yanına', () => {
    const s = sayAll(createState(), P, ['cat dog cake table present candle']);
    const { state, events } = sayWords(s, P, 'the cat is on the cake and the dog is under the table', T0);
    eq(speech(events), ['The cat is on the cake.', 'The dog is under the table.']);
    eq(viewOf(state, P, T0).positions, {
      cat: { prep: 'on', target: 'cake', slot: 1 },
      dog: { prep: 'under', target: 'table', slot: 1 },
    });
  });
  test('doğum günü: ayı masadan kalkınca yerine gelen 0. sıraya oturur (pasta 1. sırada kalır)', () => {
    const s = sayAll(createState(), P, ['bear chair table balloon', 'bear on the chair', 'balloon on the table']);
    eq(viewOf(s, P, T0).positions, {
      balloon: { prep: 'on', target: 'table', slot: 0 },
      bear: { prep: 'on', target: 'chair', slot: 1 },
    });
  });
  test('doğum günü: olmayan yer geri sektirir, çocuklar taşınmaz', () => {
    const s = sayAll(createState(), P, ['cat cake girl chair present box']);
    eq(sayWords(s, P, 'the cat is in the cake', T0).events, [{ type: 'bump', target: 'cat', toward: 'cake' }]);
    eq(sayWords(s, P, 'present behind the box', T0).events, [{ type: 'bump', target: 'present', toward: 'box' }]);
    eq(sayWords(s, P, 'the girl is on the chair', T0).events, [{ type: 'wiggle', target: 'girl' }]);
  });
  test('doğum günü: hediye açılır, balon uçar', () => {
    const s = sayAll(createState(), P, ['present balloon']);
    eq(act(sayWords(s, P, 'open the present', T0).events), { type: 'act', verb: 'open', targets: ['present'] });
    eq(act(sayWords(s, P, 'the balloon flies', T0).events), { type: 'act', verb: 'fly', targets: ['balloon'] });
  });
  test('eşleştirme: doğum günü kelimelerinin biçimleri', () => {
    eq(matchWords('cakes, candles, balloons and gifts; they danced, clapping, she blew'), [
      'cake', 'candle', 'balloon', 'present', 'dance', 'clap', 'blow',
    ]);
    eq(matchWords('presents dances claps blows blowing blown dancing clapped'), ['present', 'dance', 'clap', 'blow']);
  });
  test('doğum günü: her taşınanın çizildiği ayak noktası evinin yeri (hepsi 0. sırada)', () => {
    const layout = SCENE_LAYOUT[P];
    for (const [m, home] of Object.entries(SCENES[P].home)) {
      if (!SCENES[P].movers.includes(m)) continue;
      eq(layout.movers[m].foot, layout.spots[`${home.target}:${home.prep}`].at, m);
    }
    eq(layout.spots['table:on'].at[0] - layout.spots['table:on'].spread, 475, 'pasta ayının bir adım solunda');
  });
}
