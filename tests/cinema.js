import { eq, ok, test } from './harness.js';
import { parseSubtitles, cueAt, captionParts } from '../src/core/lexicon/subtitles.js';

test('sinema: SRT ve WebVTT zamanları okunur, satırlar sıralanır', () => {
  const cues = parseSubtitles("WEBVTT\r\n\r\n00:03.100 --> 00:05.500 align:center\r\nIt's raining\r\ncats and dogs!\r\n\r\n1\r\n00:00:00,500 --> 00:00:02,000\r\n<i>Hold your horses!</i>");
  eq(cues.map(c=>[c.start,c.end,c.text,c.plays[0].id]), [[.5,2,'Hold your horses!','horses'],[3.1,5.5,"It's raining cats and dogs!",'rain']]);
  eq([0,.5,2,2.5,3.1,5.5].map(t=>cueAt(cues,t)),[-1,0,-1,-1,1,-1]);
});
test('sinema: açıklamalar, bozuk zamanlar ve boş satırlar gösterilmez', () => {
  eq(parseSubtitles('NOTE demo\n00:01.000 --> 00:02.000\nsecret\n\n00:03.000 --> 00:01.000\nOops\n\n0 --> 4\nTest'), []);
  eq(parseSubtitles('00:01.000 --> 00:02.000\n<b>When pigs fly!</b>')[0].text, 'When pigs fly!');
});
test('sinema: altyazıdaki öğrenilmiş çoğullar renklenir, noktalama korunur', () => {
  const parts = captionParts('Cats and dogs!', {cat: {status:'learned'}, dog: {status:'heard'}});
  eq(parts.map(x=>x.text).join(''), 'Cats and dogs!');
  eq(parts.filter(x=>x.learned).map(x=>x.text), ['Cats']);
  ok(parseSubtitles('01:04:02.200 --> 01:04:05.000\nA piece of cake.')[0].start > 3600);
});
