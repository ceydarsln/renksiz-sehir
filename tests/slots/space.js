// Yuva testleri: Uzay (space). tests/specs.js bunu içe aktarır.
// Hazır değilken denemek için: jsc -m tests/cli.js -- space
import { eq, test } from '../harness.js';
import { createState, migrate, sayWords, tapObject, viewOf } from '../../src/core/learner/state.js';
import { matchWords } from '../../src/core/lexicon/matcher.js';

const T0 = Date.UTC(2026, 11, 3, 9);
const S = 'space';
/** Bir dizi söylemeyi art arda uygular. */
const sayAll = (s, texts) => texts.reduce((acc, x) => sayWords(acc, S, x, T0).state, s);
const spoken = (step) => step.events.find((e) => e.type === 'speak')?.text;
const act = (step) => step.events.find((e) => e.type === 'act');

test('uzay: bir fiil yapabilen herkesi birlikte oynatır ("shine" dördü, "float" dördü, "smile" üçü)', () => {
  const s = sayAll(createState(), ['sun star moon planet astronaut robot alien cat dog ball']);
  eq(act(sayWords(s, S, 'shine', T0)), { type: 'act', verb: 'shine', targets: ['sun', 'star', 'moon', 'planet'] });
  eq(act(sayWords(s, S, 'float', T0)), { type: 'act', verb: 'float', targets: ['astronaut', 'cat', 'dog', 'ball'] });
  eq(act(sayWords(s, S, 'smile', T0)), { type: 'act', verb: 'smile', targets: ['moon', 'robot', 'alien'] });
  eq(act(sayWords(s, S, 'walk', T0)), { type: 'act', verb: 'walk', targets: ['astronaut', 'robot'] });
  eq(act(sayWords(s, S, 'jump', T0)), { type: 'act', verb: 'jump', targets: ['alien', 'dog'] });
});

test('uzay: roket uçar ve iner; başka kimse uçamaz', () => {
  const s = sayAll(createState(), ['rocket cat']);
  eq(act(sayWords(s, S, 'the rocket flies', T0)), { type: 'act', verb: 'fly', targets: ['rocket'] });
  eq(act(sayWords(s, S, 'it landed', T0)), { type: 'act', verb: 'land', targets: ['rocket'] });
});

test('uzay: yer işaretleri kendini anlatır (uzaylı roketin altında, top gezegende, köpek ayda, robot kutunun arkasında)', () => {
  const s = sayAll(createState(), ['rocket alien fly land', 'planet ball shine', 'moon dog smile', 'box robot']);
  eq(spoken(tapObject(s, S, 'rocket', T0)), 'The alien is under the rocket.');
  eq(spoken(tapObject(s, S, 'planet', T0)), 'The ball is on the planet.');
  eq(spoken(tapObject(s, S, 'moon', T0)), 'The dog is on the moon.');
  eq(spoken(tapObject(s, S, 'box', T0)), 'The robot is behind the box.');
});

test('uzay: kedi rokete biner, top kutuya girer; olmayan yer ("cat on the rocket") kediyi geri sektirir', () => {
  const s = sayAll(createState(), ['cat rocket ball box']);
  const st = sayAll(s, ['the cat is in the rocket', 'the ball is in the box']);
  eq(viewOf(st, S, T0).positions, { cat: { prep: 'in', target: 'rocket', slot: 0 }, ball: { prep: 'in', target: 'box', slot: 0 } });
  eq(sayWords(s, S, 'cat on the rocket', T0).events, [{ type: 'bump', target: 'cat', toward: 'rocket' }]);
  eq(sayWords(s, S, 'the ball is under the box', T0).events, [{ type: 'bump', target: 'ball', toward: 'box' }]);
});

test('uzay: gezegende topun yanına gelen kedi ikinci sırayı alır; uzaylı roketin altından aya, köpeğin yanına gider', () => {
  const s = sayAll(createState(), ['cat ball planet alien moon dog rocket', 'shine']);
  const st = sayWords(s, S, 'the cat is on the planet, the alien is on the moon', T0).state;
  const pos = viewOf(st, S, T0).positions;
  eq(pos.cat, { prep: 'on', target: 'planet', slot: 1 });
  eq(pos.alien, { prep: 'on', target: 'moon', slot: 1 });
  const first = tapObject(st, S, 'planet', T0);
  eq(spoken(tapObject(first.state, S, 'planet', T0)), 'The cat and the ball are on the planet.');
});

test('uzay: "shine" hatırlandıkça gezegenin halka ışıkları yanık kalır; parkta öğrenilen "shine" de yakar', () => {
  eq(viewOf(createState(), S, T0).holds, {});
  eq(viewOf(sayAll(createState(), ['planet shine']), S, T0).holds, { planet: 'shine' });
  eq(viewOf(sayWords(sayWords(createState(), 'park', 'sun', T0).state, 'park', 'shine', T0).state, S, T0).holds, { planet: 'shine' });
});

test('uzayda astronot rokete biner, inişten sonra yeri kayıtta korunur', () => {
  const { state, events } = sayWords(createState(), S, 'astronaut in rocket land', 1);
  eq(events.find((e) => e.verb === 'land').targets, ['rocket']);
  eq(viewOf(migrate(state), S, 1).positions.astronaut.target, 'rocket');
});

test('uzay: yeni kelimelerin biçimleri', () => {
  eq(matchWords('rockets, planets, astronauts, robots, aliens'), ['rocket', 'planet', 'astronaut', 'robot', 'alien']);
  eq(matchWords('it floats, floating, floated; it lands, landing, landed'), ['float', 'land']);
});
