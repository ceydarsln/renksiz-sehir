// Yuva testleri: Banyo (bathroom). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- bathroom
import { eq, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';

const T = Date.UTC(2026, 11, 3, 9);
const B = 'bathroom';
/** Bir dizi söylemeyi art arda uygular. */
const sayAll = (s, scene, texts) => texts.reduce((acc, x) => sayWords(acc, scene, x, T).state, s);
const spoken = (events) => events.find((e) => e.type === 'speak')?.text;

test('banyo: "wash" bebeği ve kediyi birlikte yıkar, "fall" havluyu ve sabunu düşürür', () => {
  const s = sayAll(createState(), B, ['baby cat towel soap bubble duck']);
  eq(sayWords(s, B, 'wash', T).events[0], { type: 'act', verb: 'wash', targets: ['baby', 'cat'] });
  eq(sayWords(s, B, 'fall', T).events[0], { type: 'act', verb: 'fall', targets: ['towel', 'soap'] });
  eq(sayWords(s, B, 'the bubbles fly', T).events.find((e) => e.type === 'act'), { type: 'act', verb: 'fly', targets: ['bubble'] });
  eq(sayWords(s, B, 'the duck swims', T).events.find((e) => e.type === 'act'), { type: 'act', verb: 'swim', targets: ['duck'] });
});

test('banyo: canlı diş fırçasına dokunmak "brush" hareketini gösterir; fırçalayacak kimse yoksa "brush" yankılanır', () => {
  const s = sayAll(createState(), B, ['toothbrush']);
  eq(tapObject(s, B, 'toothbrush', T).events[0], { type: 'act', verb: 'brush', targets: ['toothbrush'] });
  eq(sayWords(createState(), B, 'brush', T).events, [{ type: 'echo', text: 'brush' }]);
});

test('banyo: küvete dokununca dünya anlatır: içinde ördek ve bebek, kenarında sabun, altında top', () => {
  let s = sayAll(createState(), B, ['bath duck baby soap ball']);
  eq(spoken(tapObject(s, B, 'bath', T).events), 'The duck and the baby are in the bath.');
  s = sayWords(s, B, 'the duck is in the bath', T).state;
  eq(spoken(tapObject(s, B, 'bath', T).events), 'The soap is on the bath.');
  s = sayWords(s, B, 'soap on bath', T).state;
  eq(spoken(tapObject(s, B, 'bath', T).events), 'The ball is under the bath.');
  eq(viewOf(s, B, T).positions, {}, 'herkes evinde: kayıt yok');
});

test('banyo: diş fırçası bardakta; kedi bardağa girer ve fırçanın yanında sıra alır', () => {
  const s = sayAll(createState(), B, ['toothbrush cup cat']);
  eq(spoken(tapObject(s, B, 'cup', T).events), 'The toothbrush is in the cup.');
  const { state } = sayWords(s, B, 'the cat is in the cup', T);
  eq(viewOf(state, B, T).positions, { cat: { prep: 'in', target: 'cup', slot: 1 } });
  eq(spoken(tapObject(state, B, 'cup', T).events), 'The toothbrush and the cat are in the cup.');
});

test('banyo: kedi küvette bebekle ördeğin yanına oturur; ördek kapının arkasına gidince yerine kayar', () => {
  const s = sayAll(createState(), B, ['cat duck bath door']);
  const inBath = sayWords(s, B, 'the cat is in the bath', T).state;
  eq(viewOf(inBath, B, T).positions, { cat: { prep: 'in', target: 'bath', slot: 2 } });
  const away = sayWords(inBath, B, 'the duck is behind the door', T).state;
  eq(viewOf(away, B, T).positions, {
    duck: { prep: 'behind', target: 'door', slot: 0 },
    cat: { prep: 'in', target: 'bath', slot: 0 },
  });
  const back = sayWords(away, B, 'duck in the bath', T).state;
  eq(back.positions.bathroom, { cat: { prep: 'in', target: 'bath' } }, 'ördek evine döndü, kaydı silindi');
  eq(viewOf(back, B, T).positions.cat.slot, 2);
});

test('banyo: olmayan yer ("soap behind the bath") sabunu atıp geri sektirir; bebek taşınmaz, yerinde kıpırdar', () => {
  const s = sayAll(createState(), B, ['soap bath baby cup']);
  const thrown = sayWords(s, B, 'the soap is behind the bath', T);
  eq(thrown.events, [{ type: 'bump', target: 'soap', toward: 'bath' }]);
  eq(thrown.state.words.behind.status, 'unknown');
  eq(sayWords(s, B, 'the baby is in the cup', T).events, [{ type: 'wiggle', target: 'baby' }]);
});

test('banyo: "open" pencereyi açık bırakır; parkta öğrenilen "shine" aynayı ilk girişte buğusuz parlatır', () => {
  let s = sayAll(createState(), 'park', ['sun', 'shine']);
  eq(viewOf(s, B, T).holds, { mirror: 'shine' });
  s = sayAll(s, B, ['window', 'open']);
  eq(viewOf(s, B, T).holds, { window: 'open', mirror: 'shine' });
});

test('eşleştirme: banyonun yeni kelimeleri ve biçimleri', () => {
  eq(matchWords('the bathtub, soaps, towels, toothbrushes, mirrors and bubbles'), ['bath', 'soap', 'towel', 'toothbrush', 'mirror', 'bubble']);
  eq(matchWords('she washed, he is brushing, it brushes, washing'), ['wash', 'brush']);
  eq(matchWords('baths bathtubs washes brushed'), ['bath', 'wash', 'brush']);
});
