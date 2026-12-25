// @ts-check
// Uygulamanın giriş noktası: durum, sahne ve girdileri birbirine bağlar.
import {
  coachFor,
  createState,
  goTo,
  migrate,
  now as gameNow,
  placesOf,
  sayWords,
  tapObject,
  trayOf,
  useHint,
  viewOf,
} from './core/learner/state.js';
import { createCinema } from './world/cinema/controller.js';
import { createTheatre } from './world/theatre/controller.js';
import { PLAYS, idiomKey } from './core/lexicon/idioms.js';
import { WORDS } from './core/lexicon/words.js';
import { bestAlternative } from './core/lexicon/matcher.js';
import { DAY, retrievability } from './core/memory/fsrs.js';
import { SCENE_ORDER, SCENES, nounsIn } from './core/scenes.js';
import { canListen, listen, speak } from './input/voice.js';
import { load, save } from './storage/db.js';
import { createScene, scrollTarget } from './world/engine/scene.js';
import { SCENE_LAYOUT, SCENE_SVG } from './world/scenes/index.js';

const SAVE_KEY = 'progress';
const OLD_SAVE_KEY = 'park'; // v1 (tek sahne) kaydı
const dev = new URLSearchParams(location.search).has('dev');
const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @type {import('./core/learner/state.js').State} */
let state = migrate(await load(SAVE_KEY)) ?? migrate(await load(OLD_SAVE_KEY)) ?? createState();

// ---- Dikey ekran: kenar düğmeleri (sahne kurulurken çağrıldığı için en başta) ----
const panButtons = /** @type {HTMLButtonElement[]} */ ([$('pan-left'), $('pan-right')]);
/** @param {import('./world/engine/scene.js').Edges|null} e */
function showEdges(e) {
  const sides = [
    [e?.left, e?.leftCount ?? 0, 'Sola bak'],
    [e?.right, e?.rightCount ?? 0, 'Sağa bak'],
  ];
  panButtons.forEach((btn, i) => {
    const [on, count, name] = sides[i];
    btn.hidden = !on;
    const dot = /** @type {HTMLElement} */ (btn.querySelector('.pan-dot'));
    dot.hidden = !count;
    dot.textContent = String(count);
    btn.setAttribute('aria-label', count ? `${name}, ${count} solan şey` : String(name));
  });
}
for (const btn of panButtons) btn.addEventListener('click', () => scene.panBy(Number(btn.dataset.dir)));

const sceneRoot = $('scene');
/** @type {ReturnType<typeof createScene>} */
let scene = mount(state.scene);

/** Sahneyi kurar; öğrencinin dokunuşlarını o sahnenin mantığına bağlar. */
function mount(sceneId) {
  return createScene(
    sceneRoot,
    { svg: SCENE_SVG[sceneId], nouns: nounsIn(sceneId), layout: SCENE_LAYOUT[sceneId] },
    {
      onTap: (id) => step(tapObject(state, state.scene, id, gameNow(state))),
      onHint: (wordId, target) => step(useHint(state, wordId, target, gameNow(state))),
      onEdges: showEdges,
    },
  );
}

/**
 * Olayların asıl geçtiği yer: dikey ekranda kamera oraya kayar.
 * @param {import('./core/learner/state.js').GameEvent[]} events
 * @returns {string[]}
 */
function focusOf(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'place':
        return [ev.target, ...ev.movers];
      case 'bump':
        return [ev.target, ev.toward];
      case 'act':
        return ev.targets;
      case 'label':
        return [ev.target, ...(ev.around ?? [])];
      case 'hint':
      case 'revive':
      case 'bounce':
      case 'wiggle':
      case 'almost':
      case 'transfer':
        return [ev.target];
    }
  }
  return [];
}

/**
 * Mantığın ürettiği olayları sahnede oynatır, durumu kaydeder.
 * Sahne önce yeni duruma çizilir: taşınan nesne yola çıkar, balon da varacağı yerde açılır.
 */
function step(/** @type {import('./core/learner/state.js').Step} */ { state: next, events }) {
  state = next;
  const s = scene;
  s.clearOverlay();
  render();
  s.reveal(focusOf(events));
  const speech = [];
  for (const ev of events) {
    switch (ev.type) {
      case 'speak':
        speech.push(ev.text);
        break;
      case 'label':
        s.label(ev.target, ev.text, ev.around);
        break;
      case 'hint':
        s.hint(ev.target, ev.wordId);
        break;
      case 'revive':
        s.sparkle(ev.target);
        break;
      case 'transfer':
        s.transfer(ev.target);
        break;
      case 'invite':
        setTimeout(() => scene === s && s.play(ev.target, 'invite'), 1400);
        break;
      case 'act':
        for (const t of ev.targets) s.play(t, `act-${ev.verb}`);
        break;
      case 'bounce':
        s.play(ev.target, 'bounce');
        break;
      case 'wiggle':
        s.play(ev.target, 'wiggle');
        break;
      case 'almost':
        s.label(ev.target, ev.text);
        s.play(ev.target, 'wiggle');
        break;
      case 'echo':
        s.echo(ev.text);
        break;
      case 'place':
        for (const m of ev.movers) s.play(m, 'hop');
        break;
      case 'bump':
        s.bump(ev.target, ev.toward);
        break;
    }
  }
  // Cümle zaten noktayla biter; tek kelimelere nokta eklenir ki seslendirme arada dursun.
  if (speech.length) speak(speech.map((x) => (/[.!?]$/.test(x) ? x : `${x}.`)).join(' '));
  save(SAVE_KEY, state);
}

function render() {
  const t = gameNow(state);
  const view = viewOf(state, state.scene, t);
  theatre.refresh();
  scene.render(view);
  renderPlaces(t);
  showCoach(coachFor(state, state.scene, t));
  renderTray(t);
  if (dev) renderDev(t);
}

// ---- Kart tezgâhı: bildiği kelimelere dokunarak cümle kurma ----
const tray = $('tray');
let traySig = '';
function renderTray(t) {
  const cards = trayOf(state, state.scene, t);
  const sig = cards.map((c) => c.id).join(' ');
  if (sig === traySig) return;
  traySig = sig;
  tray.hidden = cards.length < 2;
  tray.innerHTML = cards
    .map((c) => `<button type="button" class="card card-${c.pos}" data-word="${c.text}" lang="en">${c.text}</button>`)
    .join('');
  trayEdge();
}
/** Kartlar sığmıyorsa sağ kenar solar: kaydırılacak daha çok kart olduğu belli olsun. */
function trayEdge() {
  tray.classList.toggle('more', tray.scrollLeft + tray.clientWidth < tray.scrollWidth - 2);
}
tray.addEventListener('scroll', trayEdge, { passive: true });
addEventListener('resize', trayEdge);
tray.addEventListener('click', (e) => {
  const card = /** @type {HTMLElement|null} */ (/** @type {HTMLElement} */ (e.target).closest('[data-word]'));
  if (!card) return;
  input.value = `${input.value.trim()} ${card.dataset.word}`.trim();
});

function showCoach(text) {
  const coach = $('coach');
  coach.textContent = text;
  coach.classList.toggle('quiet', !text);
}

// ---- Yerler: sahneler arası geçiş ----
const placesNav = $('places');
placesNav.innerHTML = SCENE_ORDER.map(
  (id) => `<button type="button" class="place" data-scene="${id}">
    <span class="place-name">${SCENES[id].name}</span>
    <span class="place-meter"><span class="place-fill"></span></span>
    <span class="place-dot" hidden></span>
  </button>`,
).join('');

placesNav.addEventListener('click', (e) => {
  const btn = /** @type {HTMLElement|null} */ (/** @type {HTMLElement} */ (e.target).closest('[data-scene]'));
  if (btn) travel(String(btn.dataset.scene));
});

// Yer çok: sığmayınca yana kayar. Kenarlar solarak devamı olduğunu söyler; fare tekerleği de kaydırır.
function placeEdges() {
  const { scrollLeft, clientWidth, scrollWidth } = placesNav;
  placesNav.classList.toggle('fade-l', scrollLeft > 4);
  placesNav.classList.toggle('fade-r', scrollLeft + clientWidth < scrollWidth - 4);
}
placesNav.addEventListener('scroll', placeEdges, { passive: true });
addEventListener('resize', () => {
  if (!placesNav.hidden && placesNav.clientWidth) revealPlace(false);
});
placesNav.addEventListener(
  'wheel',
  (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || placesNav.scrollWidth <= placesNav.clientWidth) return;
    placesNav.scrollLeft += e.deltaY;
    e.preventDefault();
  },
  { passive: false },
);

/** Bulunulan yerin düğmesi görünsün (yalnızca yatayda kaydırır, sayfayı oynatmaz). */
function revealPlace(smooth = true) {
  const btn = /** @type {HTMLElement|null} */ (placesNav.querySelector(`[data-scene="${state.scene}"]`));
  if (!btn) return;
  const left = btn.offsetLeft;
  const target = scrollTarget(placesNav.scrollLeft, placesNav.clientWidth, left, left + btn.offsetWidth, 32);
  if (target !== null) placesNav.scrollTo({ left: target, behavior: smooth ? 'smooth' : 'auto' });
  placeEdges();
}

function renderPlaces(t) {
  for (const p of placesOf(state, t)) {
    const btn = /** @type {HTMLElement} */ (placesNav.querySelector(`[data-scene="${p.id}"]`));
    if (p.current) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
    /** @type {HTMLElement} */ (btn.querySelector('.place-fill')).style.width = `${Math.round(p.color * 100)}%`;
    const dot = /** @type {HTMLElement} */ (btn.querySelector('.place-dot'));
    dot.hidden = p.fading === 0;
    dot.textContent = String(p.fading);
    btn.setAttribute('aria-label', `${p.name}${p.fading ? `, ${p.fading} solan şey` : ''}`);
  }
}

let travelling = false;
function travel(sceneId) {
  if (travelling || sceneId === state.scene) return;
  travelling = true;
  state = goTo(state, sceneId);
  save(SAVE_KEY, state);
  revealPlace();
  sceneRoot.classList.add('leaving');
  setTimeout(() => {
    scene.destroy();
    scene = mount(sceneId);
    render();
    sceneRoot.classList.remove('leaving');
    travelling = false;
  }, 250);
}

// ---- Yazarak söyleme ----
const input = /** @type {HTMLInputElement} */ ($('text'));
$('say').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  input.value = '';
  step(sayWords(state, state.scene, text, gameNow(state)));
});

// ---- Sesle söyleme ----
let stopWordMic = null;
if (canListen) {
  const mic = $('mic');
  mic.hidden = false;

  mic.addEventListener('click', () => {
    if (stopWordMic) return stopWordMic();
    mic.classList.add('on');
    stopWordMic = listen({
      onResult: (alternatives) => {
        if (!theatreRoot.hidden || !cinemaRoot.hidden) return;
        const text = bestAlternative(alternatives);
        input.value = text; // öğrenci ne duyulduğunu görsün
        setTimeout(() => input.value === text && (input.value = ''), 1500);
        step(sayWords(state, state.scene, text, gameNow(state)));
      },
      onError: (code) => {
        if (code === 'not-allowed' || code === 'service-not-allowed') showCoach('Mikrofon izni yok. Yazarak da olur.');
        else if (code === 'no-speech') showCoach('Seni duyamadım, bir daha dene.');
        // Tarayıcıların çoğu konuşmayı sunucuda tanır; internet yokken yazmak her zaman çalışır.
        else if (code === 'network') showCoach('İnternet yokken ses tanınmıyor. Yazarak da olur.');
      },
      onEnd: () => {
        mic.classList.remove('on');
        stopWordMic = null;
      },
    });
  });
}

// ---- Uygulama olarak yükleme (PWA) ----
// Service worker uygulamayı internetsiz de açar (sw.js). Yükleme düğmesi yalnızca tarayıcı
// bunu sunduğunda görünür (Android ve masaüstü Chrome/Edge); iPhone'da Paylaş → Ana Ekrana Ekle.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch((err) => console.warn('service worker kurulamadı', err));
}
const installBtn = $('install');
/** @type {any} */
let installPrompt = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  installBtn.hidden = false;
});
installBtn.addEventListener('click', async () => {
  if (!installPrompt) return;
  installBtn.hidden = true;
  installPrompt.prompt();
  installPrompt = null;
});
addEventListener('appinstalled', () => {
  installBtn.hidden = true;
  keepProgress();
});
if (matchMedia('(display-mode: standalone)').matches) keepProgress();
/** Yüklenmiş uygulamada ilerleme kaydı tarayıcı yer açarken silinmesin. */
function keepProgress() {
  navigator.storage?.persist?.().catch(() => {});
}

// ---- Solma: zaman geçtikçe sahneyi yeniden boya ----
setInterval(render, 30_000);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && render());

// ---- Geliştirici zaman makinesi (?dev) ----
if (dev) {
  $('dev').hidden = false;
  $('dev').addEventListener('click', (e) => {
    const btn = /** @type {HTMLElement} */ (e.target).closest('button');
    if (!btn) return;
    if (btn.dataset.days) state = { ...state, clockOffset: state.clockOffset + Number(btn.dataset.days) * DAY };
    if (btn.dataset.reset !== undefined) state = { ...createState(), scene: state.scene };
    scene.clearOverlay();
    if (!theatreRoot.hidden && btn.dataset.reset !== undefined) theatre.open();
    render();
    save(SAVE_KEY, state);
  });
}

function renderDev(t) {
  $('dev-day').textContent = `Sanal zaman: +${Math.round(state.clockOffset / DAY)} gün`;
  $('dev-list').textContent = [...WORDS, ...PLAYS.map((p) => ({ id: idiomKey(p.id), lemma: p.phrase }))].filter((w) => state.words[w.id].status === 'learned')
    .map((w) => `${w.lemma} ${Math.round(retrievability(state.words[w.id].card, t) * 100)}%`)
    .join(' · ');
}

// Semt değişince mahalledeki son konumu ve yazılmakta olan cümleyi koru.
const theatreRoot = $('theatre');
const cinemaRoot = $('cinema');
const cinema = createCinema(cinemaRoot, () => state);
const theatre = createTheatre(theatreRoot, {
  read: () => state,
  time: () => gameNow(state),
  commit(next) {
    state = next;
    save(SAVE_KEY, state);
    if (dev) renderDev(gameNow(state));
  },
});
function changeDistrict() {
  const [route, playId] = location.hash.slice(1).split('/');
  const district = route === 'tiyatro' ? 'theatre' : route === 'sinema' ? 'cinema' : 'words';
  theatre.cancel();
  cinema.pause();
  stopWordMic?.();
  document.body.classList.toggle('in-theatre', district === 'theatre');
  document.body.classList.toggle('in-cinema', district === 'cinema');
  theatreRoot.hidden = district !== 'theatre';
  cinemaRoot.hidden = district !== 'cinema';
  for (const id of ['words', 'theatre', 'cinema']) {
    if (id === district) $('to-' + id).setAttribute('aria-current', 'page');
    else $('to-' + id).removeAttribute('aria-current');
  }
  if (district === 'theatre') theatre.open(PLAYS.find((play) => play.id === playId));
  if (district === 'cinema') cinema.open();
  if (district === 'words') revealPlace(false);
  window.scrollTo(0, 0);
  render();
}
addEventListener('hashchange', changeDistrict);
changeDistrict();
