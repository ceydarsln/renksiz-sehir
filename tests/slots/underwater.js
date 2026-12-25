// Yuva testleri: Deniz altı (underwater). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- underwater
import { eq, ok, test } from '../harness.js';
import { createState, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';

const U = 'underwater';
const T0 = Date.UTC(2026, 11, 3, 9);
/** Bir dizi söylemeyi art arda uygular. */
const sayAll = (s, scene, texts, t = T0) => texts.reduce((acc, x) => sayWords(acc, scene, x, t).state, s);
const speakOf = (events) => events.find((e) => e.type === 'speak')?.text;

test('deniz altı: yeni kelimelerin biçimleri eşleşir', () => {
  eq(matchWords('octopuses turtles sharks whales treasures rocks'), ['octopus', 'turtle', 'shark', 'whale', 'treasure', 'rock']);
  eq(matchWords('it hid, they are hiding, it is hidden, she hides'), ['hide']);
  eq(matchWords('octopi'), ['octopus']);
});

test('deniz altı: "swim" köpek balığını, kaplumbağayı, balığı ve ahtapotu birlikte yüzdürür', () => {
  const s = sayAll(createState(), U, ['shark turtle fish octopus']);
  eq(sayWords(s, U, 'swim', T0).events[0], { type: 'act', verb: 'swim', targets: ['shark', 'turtle', 'fish', 'octopus'] });
});

test('deniz altı: "hide" ile kaplumbağa, balık ve ahtapot saklanır; köpek balığı saklanmaz', () => {
  const s = sayAll(createState(), U, ['shark turtle fish octopus']);
  eq(sayWords(s, U, 'they hide', T0).events[0], { type: 'act', verb: 'hide', targets: ['turtle', 'fish', 'octopus'] });
  eq(sayWords(s, U, 'the shark hides', T0).events.find((e) => e.type === 'act').targets, ['turtle', 'fish', 'octopus']);
});

test('deniz altı: balina şarkı söyler ve suyun yüzüne zıplar', () => {
  const s = sayAll(createState(), U, ['whale']);
  eq(tapObject(s, U, 'whale', T0).events[0], { type: 'act', verb: 'sing', targets: ['whale'] });
  eq(sayWords(s, U, 'the whale jumps', T0).events.find((e) => e.type === 'act'), { type: 'act', verb: 'jump', targets: ['whale'] });
});

test('deniz altı: kayaya dokununca üstündeki yıldızı, altındaki yengeci, arkasındaki ahtapotu sırayla anlatır', () => {
  let s = sayAll(createState(), U, ['rock star crab octopus']);
  const first = tapObject(s, U, 'rock', T0);
  eq(first.events, [
    { type: 'bounce', target: 'star' },
    { type: 'speak', text: 'The star is on the rock.' },
    { type: 'label', target: 'rock', text: 'The star is on the rock.', around: ['star'] },
  ]);
  eq(first.state.positions, {}, 'evdekiler yerinden oynamaz');
  s = sayWords(first.state, U, 'the star is on the rock', T0).state;
  s = tapObject(s, U, 'rock', T0).state;
  eq(speakOf(tapObject(s, U, 'rock', T0).events), 'The crab is under the rock.');
  s = sayWords(s, U, 'crab under the rock', T0).state;
  eq(speakOf(tapObject(s, U, 'rock', T0).events), 'The octopus is behind the rock.');
});

test('deniz altı: balık sandığa, ahtapot tekneye taşınır; olmayan yer geri sektirir, köpek balığı taşınmaz', () => {
  const s = sayAll(createState(), U, ['fish octopus shark treasure boat']);
  const { state, events } = sayWords(s, U, 'the fish is in the treasure and the octopus is in the boat', T0);
  eq(events.filter((e) => e.type === 'speak').map((e) => e.text), ['The fish is in the treasure.', 'The octopus is in the boat.']);
  eq(viewOf(state, U, T0).positions, {
    fish: { prep: 'in', target: 'treasure', slot: 0 },
    octopus: { prep: 'in', target: 'boat', slot: 0 },
  });
  eq(sayWords(s, U, 'fish under the treasure', T0).events, [{ type: 'bump', target: 'fish', toward: 'treasure' }]);
  eq(sayWords(s, U, 'the shark is in the boat', T0).events, [{ type: 'wiggle', target: 'shark' }]);
});

test('deniz altı: ahtapot evdeyken kayanın arkasına gelen yanına dizilir; ahtapot gidince ilk sıra boşalır', () => {
  let s = sayAll(createState(), U, ['turtle octopus rock treasure']);
  s = sayWords(s, U, 'the turtle is behind the rock', T0).state;
  eq(viewOf(s, U, T0).positions, { turtle: { prep: 'behind', target: 'rock', slot: 1 } });
  eq(speakOf(tapObject(s, U, 'rock', T0).events), 'The octopus and the turtle are behind the rock.');
  s = sayWords(s, U, 'octopus in the treasure', T0).state;
  eq(viewOf(s, U, T0).positions.turtle, { prep: 'behind', target: 'rock', slot: 0 });
  s = sayWords(s, U, 'the octopus is behind the rock', T0).state;
  eq(s.positions[U].octopus, undefined, 'evine dönen ahtapotun kaydı silinir');
});

test('deniz altı: "open" öğrenilince sandık ve istiridye açık kalır', () => {
  let s = sayAll(createState(), U, ['treasure shell']);
  eq(viewOf(s, U, T0).holds, {});
  const open = sayWords(s, U, 'open the treasure', T0);
  eq(open.events.find((e) => e.type === 'act'), { type: 'act', verb: 'open', targets: ['treasure', 'shell'] });
  s = open.state;
  eq(viewOf(s, U, T0).holds, { treasure: 'open', shell: 'open' });
});

test('deniz altı: parkta öğrenilen balık renkli gelir; "swim" burada ilk kez söylenince transfer olur', () => {
  const s = sayAll(createState(), 'park', ['fish', 'swim']);
  ok(viewOf(s, U, T0).sats.fish > 0.9, 'balık renkli');
  eq(viewOf(s, U, T0).sats.shark, 0, 'köpek balığı gri');
  const { state, events } = sayWords(s, U, 'swim', T0 + 1000);
  eq(events, [
    { type: 'act', verb: 'swim', targets: ['fish'] },
    { type: 'speak', text: 'swim' },
    { type: 'transfer', target: 'fish' },
  ]);
  eq(state.words.swim.card, s.words.swim.card, 'canlı kelime: hafıza değişmez');
});
