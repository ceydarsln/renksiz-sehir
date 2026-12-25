// @ts-check
// Sahne motoru: mantığın ürettiği olayları SVG'de oynatır. Oyun kuralı içermez.
import { WORDS_BY_ID } from '../../core/lexicon/words.js';

const NS = 'http://www.w3.org/2000/svg';
const W = 1000;

/** Animasyon sınıfları ve süreleri (ms). Her sınıf için sahnelerdeki en uzun süre; styles.css ile uyumlu olmalı. */
const DURATIONS = {
  'act-jump': 1500,
  'act-sleep': 2700,
  'act-fly': 3300,
  'act-swim': 3000,
  'act-rain': 2600,
  'act-shine': 2000,
  'act-grow': 1600,
  'act-dig': 1700,
  'act-walk': 2400,
  'act-open': 1300,
  'act-drink': 2000,
  'act-eat': 2200,
  'act-cook': 2600,
  'act-run': 2400,
  'act-climb': 2800,
  'act-go': 3000,
  'act-stop': 1400,
  'act-write': 2600,
  'act-read': 2400,
  'act-draw': 2600,
  'act-ring': 1800,
  'act-sing': 2400,
  'act-cry': 2200,
  'act-fall': 2000,
  'act-snow': 2600,
  'act-smile': 1600,
  'act-burn': 2000,
  'act-carry': 2400,
  'act-pay': 1800,
  bounce: 500,
  wiggle: 650,
  invite: 900,
  hop: 900,
};

/**
 * Cümle tezgâhı yerleşimi: sahne çiziminin yanında tanımlanır (world/scenes/park.js).
 * @typedef {{foot: [number, number], h: number}} MoverLayout
 * @typedef {{at: [number, number], z: 'front'|'back', maxH?: number, scale?: number, spread?: number}} SpotLayout
 * @typedef {{movers: Record<string, MoverLayout>, spots: Record<string, SpotLayout>,
 *   durations?: Record<string, number>}} Layout  durations: sahneye özel fiil süreleri ('act-<fiil>' → ms)
 * @typedef {{ax: number, ay: number, s: number, fx: number, fy: number}} Pose  ayak (fx,fy) → (ax,ay), s kadar ölçek
 * @typedef {{x: number, y: number, width: number, height: number}} Box
 */

const SPARK_COLORS = ['#FFC83D', '#F06292', '#4DB85A', '#2F80ED', '#FF8A3D', '#BA68C8'];

/** Sahnenin en-boy oranı (görünüm kutusu 1000×600). */
const ASPECT = 1000 / 600;

/**
 * Dikey ekran: sahne kutuya "sığdırılırsa" küçücük kalır (telefonda top 19 piksel).
 * Kutu yeterince geniş değilse sahne yüksekliği doldurur ve yana kaydırılır.
 * Çok uzun, dar ekranda en az %40'ı görünsün diye yükseklik genişliğin 1,5 katıyla sınırlanır.
 * @param {number} w  Sahne kutusunun genişliği (px)
 * @param {number} h  Yüksekliği (px)
 * @returns {{width: number, height: number}|null}  null: kaydırma gerekmez, sahne kutuya sığar
 */
export function panSize(w, h) {
  if (!w || !h || w / h >= 1.25) return null;
  const height = Math.min(h, w * 1.5);
  return { width: Math.round(height * ASPECT), height: Math.round(height) };
}

/**
 * Bir şeyi göstermek için kaydırma yeri (px). Zaten görünüyorsa null; kısmen görünüyorsa
 * en az kaydırma; tamamen dışarıdaysa ya da ekrana sığmıyorsa ortalar.
 * @param {number} viewL  Görünen alanın sol kenarı
 * @param {number} viewW  Görünen alanın genişliği
 * @param {number} l  Gösterilecek şeyin sol kenarı
 * @param {number} r  Sağ kenarı
 * @param {number} [m]  Kenar payı
 * @returns {number|null}
 */
export function scrollTarget(viewL, viewW, l, r, m = 24) {
  const viewR = viewL + viewW;
  if (r - l > viewW - 2 * m || r <= viewL || l >= viewR) return (l + r) / 2 - viewW / 2;
  if (l < viewL + m) return l - m;
  if (r > viewR - m) return r - viewW + m;
  return null;
}

/**
 * Bir sahneyi kökün içine kurar. Sahne değişince yeniden çağrılır; eskisi `destroy` ile kapanır.
 * @param {HTMLElement} root
 * @param {{svg: string, nouns: string[], layout: Layout}} scene
 * @param {{onTap:(id:string)=>void, onHint:(wordId:string, target:string)=>void,
 *   onEdges?:(e: Edges|null)=>void}} handlers  onEdges: dikey ekranda kenar düğmeleri için
 *
 * @typedef {{left: boolean, right: boolean, leftCount: number, rightCount: number}} Edges
 *   Kaydırılabilecek yön var mı; o yönde ekran dışında kaç solan şey var
 */
export function createScene(root, scene, { onTap, onHint, onEdges }) {
  root.innerHTML = scene.svg;
  const svg = /** @type {SVGSVGElement} */ (root.querySelector('svg'));
  const overlay = /** @type {SVGGElement} */ (svg.querySelector('#overlay'));
  const layout = scene.layout;
  /** @type {Record<string, SVGGElement>} */
  const objs = {};
  for (const id of scene.nouns) objs[id] = /** @type {SVGGElement} */ (svg.querySelector(`#obj-${id}`));
  const sel = (id, cls) => /** @type {SVGGElement} */ (objs[id].querySelector(`.${cls}`));
  /** Çizim sırası (alttan üste); yer değiştirmeler buna göre hesaplanır. */
  const baseOrder = [...svg.querySelectorAll(':scope > .obj')].map((g) => String(/** @type {SVGElement} */ (g).dataset.word));
  /** @type {Record<string, Pose>} */
  const poses = {};
  let firstRender = true;
  let echoes = 0;

  // Filtre düğümlerini bir kez bul: [feColorMatrix, [feFuncR, feFuncG, feFuncB]]
  /** @type {Record<string, {matrix: Element, funcs: Element[]}>} */
  const filters = {};
  for (const id of ['bg', ...Object.keys(objs)]) {
    const f = /** @type {Element} */ (svg.querySelector(`#sat-${id}`));
    filters[id] = { matrix: f.children[0], funcs: [...f.children[1].children] };
  }

  /** @type {Record<string, number>} */
  const current = {};
  /** @type {Record<string, number>} */
  const target = {};
  let raf = 0;
  const timers = new Map();

  svg.addEventListener('click', (e) => {
    const el = /** @type {Element} */ (e.target);
    const hint = /** @type {SVGElement|null} */ (el.closest('[data-hint]'));
    if (hint) {
      onHint(String(hint.dataset.hint), String(hint.dataset.target));
      return;
    }
    const obj = /** @type {SVGElement|null} */ (el.closest('.obj'));
    if (obj) onTap(String(obj.dataset.word));
  });
  svg.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = /** @type {Element} */ (e.target).closest('[data-hint], .obj');
    if (!el) return;
    e.preventDefault();
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });

  function applySaturation(id, s) {
    const f = filters[id];
    f.matrix.setAttribute('values', s.toFixed(3));
    const slope = (0.7 + 0.3 * s).toFixed(3);
    const intercept = (0.1 * (1 - s)).toFixed(3);
    for (const fn of f.funcs) {
      fn.setAttribute('slope', slope);
      fn.setAttribute('intercept', intercept);
    }
  }

  // Renk bir anda değil, dökülür gibi gelsin.
  function tick() {
    raf = 0;
    let moving = false;
    for (const id of Object.keys(target)) {
      const cur = current[id] ?? 0;
      const diff = target[id] - cur;
      const next = Math.abs(diff) < 0.004 ? target[id] : cur + diff * 0.07;
      if (next !== current[id]) {
        current[id] = next;
        applySaturation(id, next);
      }
      if (next !== target[id]) moving = true;
    }
    if (moving) raf = requestAnimationFrame(tick);
  }

  /**
   * @param {{sats:Record<string,number>, color:number, fading:string[], learned:string[], holds:Record<string,string>,
   *   positions: Record<string, {prep:string, target:string, slot:number}>}} view
   */
  function render(view) {
    const first = firstRender;
    arrange(view.positions);
    fading = view.fading;
    // Sahne açılırken bekleyen solan bir şey varsa kamera oradan başlasın.
    if (first && fading.length) reveal([fading[0]], true);
    edges();
    for (const [id, g] of Object.entries(objs)) {
      target[id] = view.sats[id];
      g.classList.toggle('fading', view.fading.includes(id));
      g.setAttribute('aria-label', view.learned.includes(id) ? WORDS_BY_ID[id].lemma : 'gri bir şey');
      // Öğrenilmiş ve solmamış bir "kalıcı" fiil dünyayı değiştirir: şemsiye açık kalır.
      if (view.holds[id]) g.dataset.hold = view.holds[id];
      else delete g.dataset.hold;
    }
    target.bg = 0.12 + 0.88 * view.color;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  // ---- Cümle tezgâhı: nesnelerin yeri ----

  /** Evinde duran nesnenin duruşu: kendi ayağı kendi yerinde. */
  function homePose(id) {
    const m = layout.movers[id];
    return { ax: m.foot[0], ay: m.foot[1], s: 1, fx: m.foot[0], fy: m.foot[1] };
  }

  /** Bir yerdeki duruş. Aynı yerdeki ikinci, üçüncü nesne sırayla sola ve sağa kayar. */
  function poseAt(id, { prep, target, slot }) {
    const m = layout.movers[id];
    const spot = layout.spots[`${target}:${prep}`];
    if (!m || !spot) return homePose(id);
    const s = spot.scale ?? Math.min(1, (spot.maxH ?? Infinity) / m.h);
    const step = (spot.spread ?? 90) * Math.max(s, 0.6);
    const dx = slot === 0 ? 0 : (slot % 2 ? -1 : 1) * Math.ceil(slot / 2) * step;
    return { ax: spot.at[0] + dx, ay: spot.at[1], s, fx: m.foot[0], fy: m.foot[1] };
  }

  /** @param {Pose} p */
  function css(p) {
    const r = (n) => Math.round(n * 100) / 100;
    return `translate(${r(p.ax)}px, ${r(p.ay)}px) scale(${r(p.s)}) translate(${r(-p.fx)}px, ${r(-p.fy)}px)`;
  }

  /**
   * Taşınan nesneleri yerlerine götürür. Önce çizim sırası düzelir (bankın arkasındaki
   * köpek bankın altında kalsın), sonra yer değişir; geçişi CSS yapar.
   */
  function arrange(positions) {
    const movers = Object.keys(layout.movers).filter((m) => objs[m]);
    reorder(drawOrder(positions));
    void svg.getBoundingClientRect(); // yeni sıra yerleşsin ki geçiş eski yerden başlasın
    for (const m of movers) {
      const at = positions[m] ? `${positions[m].target}:${positions[m].prep}` : '';
      const p = at ? poseAt(m, positions[m]) : homePose(m);
      poses[m] = p;
      sel(m, 'pose').style.transform = css(p);
      // data-at, sahneye özel görünüş içindir (denizdeki köpek yarı batık). Vardığında açılır,
      // ayrılırken hemen kapanır.
      const g = objs[m];
      const key = `${m}:at`;
      if ((g.dataset.at ?? '') === at) continue;
      clearTimeout(timers.get(key));
      if (!at) delete g.dataset.at;
      else if (firstRender) g.dataset.at = at;
      else {
        delete g.dataset.at;
        timers.set(key, setTimeout(() => (g.dataset.at = at), 850));
      }
    }
    if (firstRender) {
      // Sahne açılırken nesneler yürüyerek gelmesin; olması gereken yerde dursun.
      firstRender = false;
      svg.classList.add('instant');
      void svg.getBoundingClientRect();
      requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.remove('instant')));
    }
  }

  /** Yerleşime göre olması gereken çizim sırası (nesne id'leri, alttan üste). */
  function drawOrder(positions) {
    const placed = Object.keys(positions)
      .filter((m) => objs[m] && layout.spots[`${positions[m].target}:${positions[m].prep}`])
      .sort((a, b) => positions[a].slot - positions[b].slot);
    const order = baseOrder.filter((id) => !placed.includes(id));
    /** @type {Record<string, number>} */
    const inFront = {};
    for (const m of placed) {
      const { target, prep } = positions[m];
      const i = order.indexOf(target);
      if (i < 0) continue;
      if (layout.spots[`${target}:${prep}`].z === 'back') order.splice(i, 0, m);
      else {
        inFront[target] = (inFront[target] ?? 0) + 1;
        order.splice(i + inFront[target], 0, m);
      }
    }
    return order;
  }

  /** DOM sırasını en az taşımayla istenen sıraya getirir (yerinde kalanlar en uzun artan dizi). */
  function reorder(order) {
    const current = [...svg.querySelectorAll(':scope > .obj')];
    const want = order.map((id) => objs[id]);
    if (want.every((g, i) => g === current[i])) return;
    const keep = longestIncreasing(want.map((g) => current.indexOf(g)));
    let next = /** @type {Element} */ (overlay);
    for (let i = want.length - 1; i >= 0; i--) {
      if (!keep.has(i)) svg.insertBefore(want[i], next);
      next = want[i];
    }
  }

  /**
   * Nesnenin sahnedeki kutusu, taşındıysa varacağı yerdeki hâli.
   * Geçiş sürerken de doğru yeri verir; balon ve kıvılcım hedefte belirir.
   * @returns {Box}
   */
  function box(id) {
    const b = sel(id, 'mood').getBBox();
    const p = poses[id];
    if (!p) return { x: b.x, y: b.y, width: b.width, height: b.height };
    return { x: p.ax + p.s * (b.x - p.fx), y: p.ay + p.s * (b.y - p.fy), width: b.width * p.s, height: b.height * p.s };
  }

  /** @param {Box[]} boxes */
  function union(boxes) {
    const x = Math.min(...boxes.map((b) => b.x));
    const y = Math.min(...boxes.map((b) => b.y));
    const r = Math.max(...boxes.map((b) => b.x + b.width));
    const btm = Math.max(...boxes.map((b) => b.y + b.height));
    return { x, y, width: r - x, height: btm - y };
  }

  // ---- Dikey ekran: sahne yüksekliği doldurur, yana kaydırılır ----

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let panMode = false;
  let sized = '';
  /** @type {string[]} */
  let fading = [];
  let edgeRaf = 0;
  /** Son gösterilen yer: kaydırma sürerken boyut değişirse (kart tezgâhı belirdi) yeniden gidilir. */
  let lastReveal = { box: /** @type {Box|null} */ (null), at: 0 };

  /** Kutunun boyutuna göre sahneyi sığdırır ya da kaydırmalı yapar; görünen yerin ortası korunur. */
  function fit() {
    const size = panSize(root.clientWidth, root.clientHeight);
    const key = size ? `${size.width}x${size.height}` : 'fit';
    if (key === sized) return edges(); // sahne boyutu aynı: süren kaydırmaya dokunma
    sized = key;
    const middle = panMode ? (root.scrollLeft + root.clientWidth / 2) / root.scrollWidth : 0.5;
    panMode = size !== null;
    root.classList.toggle('pan', panMode);
    if (size) {
      svg.style.width = `${size.width}px`;
      svg.style.height = `${size.height}px`;
      svg.style.maxHeight = 'none';
      root.scrollLeft = middle * root.scrollWidth - root.clientWidth / 2;
      if (lastReveal.box && performance.now() - lastReveal.at < 1000) revealBox(lastReveal.box);
    } else {
      for (const k of ['width', 'height', 'max-height']) svg.style.removeProperty(k);
    }
    edges();
  }

  /** Bir görünüm kutusu birimi kaç piksel. */
  function unit() {
    return svg.getBoundingClientRect().width / W;
  }

  /** @param {Box} b  Görünüm kutusu biriminde */
  function revealBox(b, instant = false) {
    if (!panMode) return;
    lastReveal = { box: b, at: performance.now() };
    const k = unit();
    const left = scrollTarget(root.scrollLeft, root.clientWidth, b.x * k, (b.x + b.width) * k);
    if (left === null) return;
    root.scrollTo({ left, behavior: instant || reduced ? 'auto' : 'smooth' });
  }

  /** Olayın geçtiği nesneleri ekrana getirir (dikey ekranda). */
  function reveal(ids, instant = false) {
    const boxes = ids.filter((id) => objs[id]).map(box);
    if (boxes.length) revealBox(union(boxes), instant);
  }

  /** Kenar düğmeleri: hangi yöne kaydırılabilir, o yönde kaç solan şey bekliyor. */
  function edges() {
    if (!onEdges) return;
    if (!panMode) return onEdges(null);
    const k = unit();
    const viewL = root.scrollLeft;
    const viewR = viewL + root.clientWidth;
    let leftCount = 0;
    let rightCount = 0;
    for (const id of fading) {
      if (!objs[id]) continue;
      const b = box(id);
      const cx = (b.x + b.width / 2) * k;
      if (cx < viewL) leftCount++;
      else if (cx > viewR) rightCount++;
    }
    onEdges({ left: viewL > 4, right: viewR < root.scrollWidth - 4, leftCount, rightCount });
  }

  /** Kenar düğmesi: bir ekranın beşte dördü kadar kaydırır. */
  function panBy(dir) {
    root.scrollBy({ left: dir * root.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
  }

  /** Görünen alanın ortası (görünüm kutusu birimi). Yankı ekranda belirsin. */
  function viewCenter() {
    if (!panMode) return W / 2;
    return (root.scrollLeft + root.clientWidth / 2) / unit();
  }

  const onScroll = () => {
    if (!edgeRaf) edgeRaf = requestAnimationFrame(() => ((edgeRaf = 0), edges()));
  };
  root.addEventListener('scroll', onScroll, { passive: true });
  const resizer = new ResizeObserver(() => fit());
  resizer.observe(root);
  fit();

  /** "cat in bench": nesne yer işaretine doğru atılır, sığamaz ve yerine geri seker. */
  function bump(id, toward) {
    const p = poses[id];
    if (!p || !objs[toward]) return play(id, 'wiggle');
    const a = box(id);
    const b = box(toward);
    let dx = b.x + b.width / 2 - (a.x + a.width / 2);
    let dy = b.y + b.height / 2 - (a.y + a.height / 2);
    const d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(d * 0.6, 140);
    dx = (dx / d) * reach;
    dy = (dy / d) * reach;
    const near = { ...p, ax: p.ax + dx, ay: p.ay + dy };
    const back = { ...p, ax: p.ax + dx * 0.55, ay: p.ay + dy * 0.55 };
    sel(id, 'pose').animate(
      [
        { transform: css(p) },
        { transform: css(near), offset: 0.4, easing: 'ease-out' },
        { transform: css(back), offset: 0.55, easing: 'ease-in-out' },
        { transform: css(p) },
      ],
      { duration: 900, easing: 'ease-in' },
    );
    setTimeout(() => play(id, 'wiggle'), 800);
  }

  /** Bir nesnede animasyon sınıfını (yeniden) başlatır. */
  function play(id, cls) {
    const g = objs[id];
    if (!g) return;
    g.classList.remove(cls);
    void g.getBoundingClientRect(); // animasyonu sıfırlamak için yeniden yerleşim
    g.classList.add(cls);
    const key = `${id}:${cls}`;
    clearTimeout(timers.get(key));
    timers.set(key, setTimeout(() => g.classList.remove(cls), layout.durations?.[cls] ?? DURATIONS[cls] ?? 1000));
  }

  function clearOverlay() {
    overlay.replaceChildren();
  }

  /** Nesnenin (ve yanındakilerin) üstünde, sığmazsa altında bir konum. */
  function place(id, w, h, around = []) {
    const b = union([id, ...around].filter((x) => objs[x]).map(box));
    const x = Math.min(Math.max(b.x + b.width / 2, w / 2 + 8), W - w / 2 - 8);
    let y = b.y - h / 2 - 18;
    const above = y - h / 2 >= 8;
    if (!above) y = b.y + b.height + h / 2 + 18;
    return { x, y, above };
  }

  /** Kelime balonu: öğrenciye modeli gösterir (yazılışı). Cümlede, anlatılan nesneler de balonun altında kalır. */
  function label(id, text, around = []) {
    clearOverlay();
    const g = el('g', { class: 'label' });
    const t = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' });
    g.append(t);
    overlay.append(g);
    // Dikey ekranda balon görünen genişliğe sığmalı: uzun cümle iki satıra bölünür,
    // yine sığmazsa yazı küçülür.
    const maxW = (panMode ? root.clientWidth / unit() : W) - 32;
    t.textContent = text;
    const lines = t.getComputedTextLength() + 40 > maxW ? splitInTwo(text) : [text];
    t.textContent = '';
    const spans = lines.map((line) => {
      const span = el('tspan', {});
      span.textContent = line;
      t.append(span);
      return span;
    });
    let textW = Math.max(...spans.map((sp) => sp.getComputedTextLength()));
    if (textW + 40 > maxW) {
      const k = (maxW - 40) / textW;
      t.style.fontSize = `${Math.floor(34 * k)}px`;
      textW *= k;
    }
    const lineH = lines.length > 1 ? 40 : 0;
    const w = textW + 40;
    const h = 54 + lineH * (lines.length - 1);
    const { x, y, above } = place(id, w, h, around);
    spans.forEach((sp, i) => {
      sp.setAttribute('x', String(x));
      sp.setAttribute('y', String(y + (i - (lines.length - 1) / 2) * lineH));
    });
    const rect = el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 18 });
    const tipY = above ? y + h / 2 : y - h / 2;
    const dir = above ? 1 : -1;
    const tip = el('path', { d: `M${x - 10} ${tipY - dir} L${x} ${tipY + dir * 12} L${x + 10} ${tipY - dir}Z` });
    g.prepend(rect, tip);
    revealBox(union([{ x: x - w / 2, y: y - h / 2, width: w, height: h }, ...[id, ...around].filter((n) => objs[n]).map(box)]));
  }

  /** "Dinle" düğmesi: solan kelimeyi hatırlayamayan öğrenci için. */
  function hint(id, wordId) {
    clearOverlay();
    const { x, y } = place(id, 60, 60);
    const g = el('g', {
      class: 'hint',
      'data-hint': wordId,
      'data-target': id,
      transform: `translate(${x} ${y})`,
      tabindex: 0,
      role: 'button',
      'aria-label': 'Dinle',
    });
    g.append(
      el('circle', { class: 'hint-pulse', r: 30 }),
      el('circle', { class: 'hint-bg', r: 28 }),
      el('path', { class: 'hint-icon', d: 'M-14 -7 h7 l9 -8 v30 l-9 -8 h-7z' }),
      el('path', { class: 'hint-wave', d: 'M7 -7 q7 7 0 14 M12 -13 q13 13 0 26' }),
    );
    overlay.append(g);
    revealBox(union([{ x: x - 32, y: y - 32, width: 64, height: 64 }, box(id)]));
  }

  /** Karşılığı olmayan söz: yankılanıp söner. */
  function echo(text) {
    // Görünen alanın ortasında; art arda gelen yankılar üst üste binmesin.
    const spread = panMode ? Math.min(200, root.clientWidth / unit() / 3.2) : 200;
    const x = viewCenter() + ((echoes++ % 3) - 1) * spread;
    const t = el('text', { class: 'echo', x, y: 585, 'text-anchor': 'middle' });
    t.textContent = text;
    overlay.append(t);
    setTimeout(() => t.remove(), 1800);
  }

  /** Canlanma anı: renk kıvılcımları. */
  function sparkle(id) {
    const b = box(id);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const d = 60 + (i % 3) * 25;
      const c = el('circle', {
        class: 'spark',
        cx,
        cy,
        r: 5 + (i % 3) * 2,
        fill: SPARK_COLORS[i % SPARK_COLORS.length],
        style: `--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px`,
      });
      overlay.append(c);
      setTimeout(() => c.remove(), 950);
    }
  }

  /** Bilinen kelime yeni bir sahnede ilk kez kullanıldı: altın halkalar. */
  function transfer(id) {
    const b = box(id);
    const cx = b.x + b.width / 2;
    const cy = b.y + b.height / 2;
    const r = Math.max(30, Math.min(110, Math.max(b.width, b.height) / 2));
    for (let i = 0; i < 3; i++) {
      const ring = el('circle', { class: 'ring', cx, cy, r, style: `animation-delay:${i * 0.18}s` });
      overlay.append(ring);
      setTimeout(() => ring.remove(), 1400);
    }
  }

  function destroy() {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(edgeRaf);
    for (const id of timers.values()) clearTimeout(id);
    root.removeEventListener('scroll', onScroll);
    resizer.disconnect();
  }

  return { render, play, bump, label, hint, echo, sparkle, transfer, reveal, panBy, clearOverlay, destroy };
}

/**
 * Cümleyi kelime sınırından, iki yarısı olabildiğince eşit olacak şekilde ikiye böler.
 * @param {string} text
 * @returns {string[]}
 */
export function splitInTwo(text) {
  const words = text.split(' ');
  if (words.length < 2) return [text];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
    if (diff < bestDiff) {
      best = i;
      bestDiff = diff;
    }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')];
}

/**
 * En uzun artan alt dizinin konumları. DOM'da yerinde kalacak nesneleri seçer.
 * @param {number[]} a
 * @returns {Set<number>}
 */
function longestIncreasing(a) {
  const len = a.map(() => 1);
  const prev = a.map(() => -1);
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++)
      if (a[j] < a[i] && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        prev[i] = j;
      }
  let i = len.indexOf(Math.max(...len));
  const keep = new Set();
  while (i >= 0) {
    keep.add(i);
    i = prev[i];
  }
  return keep;
}

/** @param {string} tag @param {Record<string, string|number>} attrs */
function el(tag, attrs) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}
