// Yuva testleri: Oyun parkı (playground). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- playground
import { eq, ok, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';
import { SCENES } from '../../src/core/scenes.js';
import { SCENE_LAYOUT, SCENE_SVG } from '../../src/world/scenes/index.js';

const T0 = Date.UTC(2026, 11, 3, 9);
const G = 'playground';
const sayAll = (s, scene, texts, t = T0) => texts.reduce((acc, x) => sayWords(acc, scene, x, t).state, s);
const speech = (events) => events.filter((e) => e.type === 'speak').map((e) => e.text);
const act = (events) => events.find((e) => e.type === 'act');

if (SCENES[G]) {
  test('oyun parkı: "play" kediyi, çocuğu ve kızı birlikte oynatır; köpek oynamaz, kazar', () => {
    const s = sayAll(createState(), G, ['girl boy cat dog']);
    eq(act(sayWords(s, G, 'they are playing', T0).events), { type: 'act', verb: 'play', targets: ['cat', 'boy', 'girl'] });
    eq(act(sayWords(s, G, 'the dog digs', T0).events), { type: 'act', verb: 'dig', targets: ['dog'] });
    eq(act(sayWords(s, G, 'jump', T0).events), { type: 'act', verb: 'jump', targets: ['boy'] }, 'burada köpek zıplamaz');
  });
  test('oyun parkı: çocuk iter, kız fırlatır, köpek yakalar; kimse yokken "push" yankılanır', () => {
    const { events } = sayWords(createState(), G, 'boy pushed, girl threw, dog caught', T0);
    eq(events.filter((e) => e.type === 'act').map((e) => [e.verb, ...e.targets]), [['push', 'boy'], ['throw', 'girl'], ['catch', 'dog']]);
    eq(sayWords(createState(), G, 'push', T0).events, [{ type: 'echo', text: 'push' }]);
  });
  test('oyun parkı: salıncağa dokununca önce kız üstünde, sonra çocuk arkasında anlatılır', () => {
    let s = sayAll(createState(), G, ['girl boy swing']);
    const first = tapObject(s, G, 'swing', T0);
    eq(speech(first.events), ['The girl is on the swing.']);
    s = sayWords(first.state, G, 'the girl is on the swing', T0).state;
    eq(speech(tapObject(s, G, 'swing', T0).events), ['The boy is behind the swing.']);
    eq(viewOf(s, G, T0).positions, {}, 'ikisi de evinde');
  });
  test('oyun parkı: boş tahterevalliye dokununca canlı biri üstüne çıkar', () => {
    const s = sayAll(createState(), G, ['cat seesaw']);
    const { state, events } = tapObject(s, G, 'seesaw', T0);
    eq(events[0], { type: 'place', movers: ['cat'], prep: 'on', target: 'seesaw' });
    eq(speech(events), ['The cat is on the seesaw.']);
    eq(viewOf(state, G, T0).positions, { cat: { prep: 'on', target: 'seesaw', slot: 0 } });
  });
  test('oyun parkı: top kum havuzuna köpeğin yanına, kedi kaydırağın altına; evine dönen kaydı siler', () => {
    const s = sayAll(createState(), G, ['ball dog sandbox cat slide puddle']);
    const { state, events } = sayWords(s, G, 'the ball is in the sandbox and the cat is under the slide', T0);
    eq(speech(events), ['The ball is in the sandbox.', 'The cat is under the slide.']);
    eq(viewOf(state, G, T0).positions, {
      cat: { prep: 'under', target: 'slide', slot: 0 },
      ball: { prep: 'in', target: 'sandbox', slot: 1 },
    });
    eq(speech(tapObject(state, G, 'sandbox', T0).events), ['The dog and the ball are in the sandbox.']);
    const back = sayWords(state, G, 'ball in the puddle, cat on the slide', T0).state;
    eq(viewOf(back, G, T0).positions, {});
  });
  test('oyun parkı: olmayan yer geri sektirir, salıncak taşınmaz', () => {
    const s = sayAll(createState(), G, ['cat seesaw ball slide swing puddle']);
    eq(sayWords(s, G, 'the cat is in the seesaw', T0).events, [{ type: 'bump', target: 'cat', toward: 'seesaw' }]);
    eq(sayWords(s, G, 'ball behind the slide', T0).events, [{ type: 'bump', target: 'ball', toward: 'slide' }]);
    eq(sayWords(s, G, 'the swing is in the puddle', T0).events, [{ type: 'wiggle', target: 'swing' }]);
  });
  test('oyun parkı: parkta öğrenilen "fly" ve "shine" burada uçurtmayı ve güneşi oynatır', () => {
    const s = sayAll(createState(), 'park', ['kite sun', 'fly', 'shine']);
    const fly = sayWords(s, G, 'fly', T0);
    eq(act(fly.events), { type: 'act', verb: 'fly', targets: ['kite'] });
    ok(fly.events.some((e) => e.type === 'transfer' && e.target === 'kite'), 'transfer');
    eq(act(sayWords(s, G, 'shine', T0).events), { type: 'act', verb: 'shine', targets: ['sun'] });
  });
  test('eşleştirme: oyun parkı kelimelerinin biçimleri', () => {
    eq(matchWords('slides, swings, seesaws, a sandpit and puddles; playing, pushed, threw, caught'), [
      'slide', 'swing', 'seesaw', 'sandbox', 'puddle', 'play', 'push', 'throw', 'catch',
    ]);
    eq(matchWords('sandboxes plays played pushes pushing throws throwing thrown catches catching'), ['sandbox', 'play', 'push', 'throw', 'catch']);
  });
  test('oyun parkı: her taşınanın çizildiği ayak noktası evinin yeri; çizimde 12 nesne', () => {
    const layout = SCENE_LAYOUT[G];
    for (const [m, home] of Object.entries(SCENES[G].home)) eq(layout.movers[m].foot, layout.spots[`${home.target}:${home.prep}`].at, m);
    eq([...SCENE_SVG[G].matchAll(/id="obj-([\w-]+)"/g)].length, 12);
  });
}
