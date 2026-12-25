// Perde değişimleri geçicidir. Öğrenme kaydı, diğer semtlerle aynı depoda kalır.
import { PLAYS, idiomKey } from '../../core/lexicon/idioms.js';
import { bestLine } from '../../core/lexicon/matcher.js';
import { deliverLine, openingPlay, posters, seeLine, situation } from '../../core/learner/theatre.js';
import { canListen, listen, speak } from '../../input/voice.js';
import { stage, thumbnail } from './stage.js';

const paths = {
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  replay: '<path d="M4 10a8.2 8.2 0 1 1 1 7M4 4v6h6"/>',
  hint: '<path d="M9 17h6c0-4 4-4 4-9a7 7 0 0 0-14 0c0 5 4 5 4 9ZM10 21h4"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  done: '<path d="m4 12 5 5L20 6"/>',
  star: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="currentColor"/>',
  arrow: '<path d="m9 6 6 6-6 6"/>',
};
const icon = (name) => `<svg class="theatre-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
const button = (action, label, cls = '') => `<button type="button" class="${cls}" data-action="${action}">${label}</button>`;
const sound = (action, label) => window.speechSynthesis ?
  `<button type="button" class="read-line" aria-label="${label}" title="${label}" data-action="${action}">${icon('sound')}</button>` : '';
const steps = ['Kelime kelime', 'Günlük kullanım', 'Sıra sende'];

export function createTheatre(root, { read, commit, time }) {
  root.innerHTML = `<div class="play-heading">
    <h1>Deyim Tiyatrosu<span class="rays" aria-hidden="true">✦</span></h1>
    <ol class="play-steps">${steps.map((title,i)=>`<li><span>${i+1}</span>${title}</li>`).join('')}</ol>
  </div>
  <div class="play-layout">
    <section class="performance" aria-label="Sahne">
      <div class="scenery"></div>
      <div class="script" aria-live="polite"></div>
    </section>
    <aside class="bill">
      <div class="bill-heading"><h2>Oyun afişleri</h2><span class="tally"></span></div>
      <div class="posters"></div>
    </aside>
  </div>`;
  const get = (selector) => root.querySelector(selector);
  const script = get('.script');
  const scenery = get('.scenery');
  const list = get('.posters');
  let play, phase, line, recording, posterKey = '', listened = false;

  function refresh() {
    const entries = posters(read(), time());
    document.getElementById('due-dot').hidden = !entries.some((p) => p.fading);
    if (root.hidden) return;
    const count = entries.filter((p) => p.learned).length;
    get('.tally').textContent = `${count}/${entries.length} öğrenildi`;
    const key = entries.map((p) => [p.learned, p.fading, p.familiar, Math.round(p.color * 100), p.play === play].join()).join('|');
    if (key === posterKey) return;
    posterKey = key;
    const focused = document.activeElement?.dataset.play;
    list.innerHTML = entries.map(({ play: p, learned, fading, familiar, color }, i) => {
      const status = fading ? 'Tekrar zamanı' : learned ? 'Öğrenildi' : familiar ? 'Kelimeleri biliyorsun' : '';
      const badge = fading ? 'replay' : learned ? 'done' : familiar ? 'star' : 'arrow';
      return `<button type="button" data-play="${p.id}" class="poster ${badge}" ${p === play ? 'aria-current="true"' : ''}>
        <span class="poster-art" style="background:${p.color};filter:saturate(${learned ? color : familiar ? 1.35 : .83})">${thumbnail(p.id)}</span>
        <span class="poster-title"><small>${fading || familiar && !learned ? status : 'Oyun ' + String(i+1).padStart(2,'0')}</small>${p.title}</span>
        <span class="poster-mark" aria-label="${status}">${icon(badge)}</span>
      </button>`;
    }).join('');
    if (focused) get(`[data-play="${focused}"]`)?.focus({ preventScroll: true });
    if (matchMedia('(max-width: 850px)').matches) {
      const active = get('[aria-current="true"]');
      if (active) list.scrollLeft = active.offsetLeft - 6;
    }
  }

  function expose() {
    const prev = read();
    const next = seeLine(prev, play, time());
    if (next !== prev) commit(next);
  }
  function cancel() {
    const session = recording;
    recording = null;
    session?.stop?.();
    window.speechSynthesis?.cancel();
  }
  function open(p = openingPlay(read(), time())) {
    play = p;
    line = situation(read(), play);
    show(read().words[idiomKey(p.id)].status === 'learned' ? 'practice' : 'literal');
  }
  function show(next) {
    cancel();
    phase = next;
    listened = false;
    if (phase === 'literal' || phase === 'meaning') expose();
    const step = phase === 'literal' ? 0 : phase === 'meaning' ? 1 : 2;
    root.querySelectorAll('.play-steps li').forEach((li, i) => {
      if (i === step) li.setAttribute('aria-current','step');
      else li.removeAttribute('aria-current');
      li.classList.toggle('passed', i < step || phase === 'solved');
    });
    scenery.innerHTML = stage(play, phase);
    const nextBtn = (action, label) => button(action, label + icon('next'), 'forward');
    const again = button('replay', icon('replay') + ' Baştan izle', 'subtle');
    const phrase = `<div class="headline"><h2 lang="en">${play.phrase}</h2>${sound('listen','Deyimi dinle')}</div>`;
    const quote = (text) => `<div class="quote"><span lang="en">${text}</span>${sound('example','Cümleyi dinle')}</div>`;
    if (phase === 'practice') {
      script.innerHTML = `<div class="practice-heading"><strong>Sıra sende</strong>${again}</div>
        <p class="situation">${line[0]}</p>
        <form class="deliver" autocomplete="off">
          ${canListen ? `<button type="button" aria-label="Sesle söyle" class="voice-line" data-action="mic">${icon('mic')}</button>` : ''}
          <input type="text" maxlength="160" aria-label="İngilizce deyim" placeholder="İngilizce deyimi yaz" lang="en" autocapitalize="off" spellcheck="false" autocorrect="off" enterkeyhint="send" required>
          <button type="submit" class="forward" aria-label="Repliği söyle">Söyle ${icon('next')}</button>
        </form>
        <div class="cue">${button('hint',icon('hint')+' İpucu','subtle')}<span role="status"></span></div>`;
    } else if (phase === 'solved') {
      const complete = posters(read(), time()).every((p) => p.learned);
      script.innerHTML = `<div class="script-row"><div><strong class="applause">${icon('done')} ${complete ? 'Bütün oyunları tamamladın!' : 'Repliği tutturdun!'}</strong>
        ${quote(line[1])}<p>${play.meaning}</p></div>${nextBtn('next',complete ? 'Tekrar oyna' : 'Sıradaki oyun')}</div>`;
    } else {
      const first = phase === 'literal';
      script.innerHTML = `<div class="script-row"><div>${phrase}<p>${first ? play.literal : play.meaning}</p>
        ${first ? '' : quote(play.example)}</div>${first ? nextBtn('meaning','Anlamını gör') : nextBtn('practice','Şimdi sen söyle')}</div>
        ${first ? '' : again}`;
    }
    refresh();
    if (document.activeElement === document.body && !root.hidden) {
      script.setAttribute('tabindex', '-1');
      script.focus({ preventScroll: true });
    }
  }
  function feedback(text) { get('.cue span').textContent = text; }
  function answer(text) {
    if (!text.trim()) return get('input').focus();
    cancel();
    const outcome = deliverLine(read(), play, text, time());
    if (outcome.result === 'right') {
      commit(outcome.state);
      show('solved');
      speak(line[1]);
      return;
    }
    if (outcome.other) {
      scenery.innerHTML = stage(outcome.other, 'literal');
      feedback(outcome.other.meaning + ' ' + play.aside);
    } else {
      scenery.innerHTML = stage(play, phase);
      feedback(outcome.result === 'close' ? 'Çok yaklaştın! Harfleri bir daha kontrol et.' : play.aside + ' Bir daha dene.');
    }
    get('input').select();
  }
  function record() {
    if (recording) { cancel(); feedback(''); return; }
    const session = {};
    const mic = get('.voice-line');
    recording = session;
    mic.classList.add('listening');
    feedback('Dinliyorum…');
    window.speechSynthesis?.cancel();
    const stop = () => {
      mic.classList.remove('listening');
      if (recording === session) recording = null;
    };
    try {
      const abort = listen({
        onResult(alts) {
          if (session !== recording) return;
          stop();
          get('input').value = bestLine(play, alts);
          answer(get('input').value);
        },
        onError(code) {
          if (session !== recording) return;
          stop();
          feedback(code === 'not-allowed' ? 'Mikrofon izni yok. Deyimi yazabilirsin.' : 'Sesini alamadım. Tekrar dene ya da yaz.');
        },
        onEnd() {
          if (session !== recording) return;
          stop();
          feedback('Bir daha söyle ya da yaz.');
        },
      });
      session.stop = () => { stop(); abort(); };
    } catch { stop(); feedback('Mikrofon açılamadı. Deyimi yazabilirsin.'); }
  }

  script.addEventListener('submit', (e) => {
    e.preventDefault();
    answer(get('input').value);
  });
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.play) {
      open(PLAYS.find((p) => p.id === btn.dataset.play));
      if (matchMedia('(max-width: 850px)').matches) root.scrollIntoView({ block: 'start' });
      return;
    }
    switch (btn.dataset.action) {
      case 'meaning': case 'practice': show(btn.dataset.action); break;
      case 'replay': show('literal'); break;
      case 'next': {
        const index = PLAYS.indexOf(play);
        const ordered = [...PLAYS.slice(index + 1), ...PLAYS.slice(0, index + 1)];
        open(ordered.find((p) => read().words[idiomKey(p.id)].status !== 'learned') ?? ordered[0]);
        break;
      }
      case 'listen': speak(play.phrase); break;
      case 'example': speak(phase === 'solved' ? line[1] : play.example); break;
      case 'mic': record(); break;
      case 'hint':
        cancel();
        expose();
        scenery.innerHTML = stage(play, phase);
        feedback(listened ? play.phrase : play.phrase.split(' ').map((w) => w[0] + '·'.repeat(w.length-1)).join(' '));
        if (!listened) btn.innerHTML = icon('hint') + ' Cevabı gör';
        else if (window.speechSynthesis) btn.innerHTML = icon('sound') + ' Tekrar dinle';
        else btn.hidden = true;
        if (listened) speak(play.phrase);
        listened = true;
        break;
    }
  });
  return { open, refresh, cancel };
}
