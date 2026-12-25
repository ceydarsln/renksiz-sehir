// Yuva testleri: Tren istasyonu (station). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- station
import { eq, ok, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';
import { SCENES } from '../../src/core/scenes.js';
import { SCENE_LAYOUT } from '../../src/world/scenes/index.js';

const T0 = Date.UTC(2026, 11, 3, 9);
const S = 'station';
const sayAll = (s, scene, texts, t = T0) => texts.reduce((acc, x) => sayWords(acc, scene, x, t).state, s);
const speech = (events) => events.filter((e) => e.type === 'speak').map((e) => e.text);
const act = (events) => events.find((e) => e.type === 'act');

if (SCENES[S]) {
  test('istasyon: "sit" kızı, adamı, köpeği ve kadını birlikte oturtur; "wave" ve "wait" ikişer kişi', () => {
    const s = sayAll(createState(), S, ['girl man dog woman suitcase']);
    eq(act(sayWords(s, S, 'sit', T0).events), { type: 'act', verb: 'sit', targets: ['girl', 'man', 'dog', 'woman'] });
    eq(act(sayWords(s, S, 'everybody is waving', T0).events), { type: 'act', verb: 'wave', targets: ['girl', 'woman'] });
    eq(act(sayWords(s, S, 'they are waiting', T0).events), { type: 'act', verb: 'wait', targets: ['man', 'dog'] });
    eq(act(sayWords(s, S, 'open the suitcase', T0).events), { type: 'act', verb: 'open', targets: ['suitcase'] });
  });
  test('istasyon: "fly" kuşla birlikte rüzgârdaki bileti uçurur; "go" ve "stop" treni götürür, durdurur', () => {
    const s = sayAll(createState(), S, ['bird ticket train clock']);
    eq(act(sayWords(s, S, 'fly', T0).events), { type: 'act', verb: 'fly', targets: ['bird', 'ticket'] });
    eq(act(sayWords(s, S, 'the train goes', T0).events), { type: 'act', verb: 'go', targets: ['train'] });
    eq(act(sayWords(s, S, 'stop', T0).events), { type: 'act', verb: 'stop', targets: ['train'] });
    eq(act(sayWords(s, S, 'the clock rang', T0).events), { type: 'act', verb: 'ring', targets: ['clock'] });
  });
  test('istasyon: sokakta otobüsü götüren "go" burada treni götürür ve altın halka (transfer) çıkar', () => {
    const s = sayAll(sayAll(createState(), 'street', ['bus', 'go']), S, ['train']);
    const { events } = sayWords(s, S, 'go', T0 + 60_000);
    eq(act(events), { type: 'act', verb: 'go', targets: ['train'] });
    ok(events.some((e) => e.type === 'transfer' && e.target === 'train'), 'transfer');
  });
  test('istasyon: banka dokununca kız ve bileti anlatılır; saatin altına dünya birini taşır', () => {
    const s = sayAll(createState(), S, ['girl ticket bench clock', 'ring']);
    eq(speech(tapObject(s, S, 'bench', T0).events), ['The girl and the ticket are on the bench.']);
    const { state, events } = tapObject(s, S, 'clock', T0);
    eq(events[0], { type: 'place', movers: ['girl'], prep: 'under', target: 'clock' });
    eq(speech(events), ['The girl is under the clock.']);
    eq(viewOf(state, S, T0).positions, { girl: { prep: 'under', target: 'clock', slot: 0 } });
  });
  test('istasyon: yolcular vagona ayrı ayrı biner ve el sallar', () => {
    const { state, events } = sayWords(createState(), S, 'girl and woman in train wave', T0);
    const { girl, woman } = viewOf(state, S, T0).positions;
    eq([girl.target, girl.slot, woman.target, woman.slot], ['train', 0, 'train', 1]);
    eq(act(events.filter((e) => e.verb === 'wave')).targets, ['girl', 'woman']);
  });
  test('istasyon: kız saatin arkasına saklanır, adam bankta onun yerine oturur; kız dönünce kaydı silinir', () => {
    let s = sayAll(createState(), S, ['girl ticket man bench clock', 'the girl is behind the clock']);
    eq(viewOf(s, S, T0).positions, { girl: { prep: 'behind', target: 'clock', slot: 0 } });
    s = sayWords(s, S, 'the man is on the bench', T0).state;
    eq(viewOf(s, S, T0).positions.man, { prep: 'on', target: 'bench', slot: 0 }, 'kızın boşalttığı sıra; bilet 1. sırada kalır');
    s = sayWords(s, S, 'the man is in the train and the girl is on the bench', T0).state;
    eq(s.positions.station, { man: { prep: 'in', target: 'train' } });
  });
  test('istasyon: olmayan yer geri sektirir; tren ve saat yerinden oynamaz', () => {
    const s = sayAll(createState(), S, ['dog man train clock bench']);
    eq(sayWords(s, S, 'the dog is on the train', T0).events, [{ type: 'bump', target: 'dog', toward: 'train' }]);
    eq(sayWords(s, S, 'the man is in the clock', T0).events, [{ type: 'bump', target: 'man', toward: 'clock' }]);
    eq(sayWords(s, S, 'the train is under the bench', T0).events, [{ type: 'wiggle', target: 'train' }]);
    eq(viewOf(s, S, T0).holds, {}, 'kalıcı durum yok');
  });
  test('eşleştirme: istasyon kelimelerinin biçimleri', () => {
    eq(matchWords('the men waited, women waving, she sat on the suitcases with tickets, trains'), [
      'man', 'wait', 'woman', 'wave', 'sit', 'on', 'suitcase', 'ticket', 'train',
    ]);
    eq(matchWords('waits waiting waves waved sits sitting'), ['wait', 'wave', 'sit']);
  });
  test('istasyon: evdekiler kendi sıralarında çizili; trendeki altı sıra da pencere bandında', () => {
    const layout = SCENE_LAYOUT[S];
    const bench = layout.spots['bench:on'];
    eq(layout.movers.girl.foot, bench.at, 'kız 0. sırada');
    eq(layout.movers.ticket.foot, [bench.at[0] - bench.spread, bench.at[1]], 'bilet 1. sırada');
    const train = layout.spots['train:in'];
    const step = train.spread * Math.max(train.scale, 0.6);
    for (let slot = 0; slot < 6; slot++) {
      const x = train.at[0] + (slot === 0 ? 0 : (slot % 2 ? -1 : 1) * Math.ceil(slot / 2) * step);
      ok(x >= 516 && x <= 754, `sıra ${slot}: ${x}`);
    }
  });
}
