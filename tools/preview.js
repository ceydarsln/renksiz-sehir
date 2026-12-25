// @ts-check
// Sahne önizleme aracı: bir sahnenin SVG'sini tarayıcı açmadan, tam renkli ve tek başına bir dosya
// olarak basar. tools/preview.sh bunu çalıştırıp macOS QuickLook ile PNG'ye çevirir.
//
//   tools/preview.sh kitchen                         sahne, tam renk
//   tools/preview.sh kitchen --marks                 ayak noktaları (kırmızı) ve yerler (mavi) işaretli
//   tools/preview.sh kitchen --place egg:pot:in      yumurta tencerenin içinde (sıra: egg:pot:in:1)
//   tools/preview.sh kitchen --act cat:drink@0.9     kedi süt içerken, 0.9. saniyede dondurulmuş
//   tools/preview.sh kitchen --hold window:open      pencere açık kalmış hâliyle
//   tools/preview.sh kitchen --crop 180,140,220,132  yalnızca bu bölge, büyütülmüş
//   (styles/<sahne>.css varsa preview.sh onu da ekler: --css yol)
//
// Seçenekler tekrarlanabilir. Çizim sırası ve duruş, sahne motorundaki (engine/scene.js) kurala uyar.
import { SCENE_LAYOUT, SCENE_SVG } from '../src/world/scenes/index.js';

/* global arguments, read, print */
const [root, sceneId, ...rest] = /** @type {string[]} */ ([...arguments]);
const source = SCENE_SVG[sceneId];
if (!source) throw new Error(`Böyle bir sahne yok: ${sceneId}. Var olanlar: ${Object.keys(SCENE_SVG).join(', ')}`);
const layout = SCENE_LAYOUT[sceneId];

/** @type {{marks: boolean, place: string[], act: string[], hold: string[], crop: string|null, css: string[]}} */
const opts = { marks: false, place: [], act: [], hold: [], crop: null, css: [] };
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a === '--marks') opts.marks = true;
  else if (a === '--place') opts.place.push(rest[++i]);
  else if (a === '--act') opts.act.push(rest[++i]);
  else if (a === '--hold') opts.hold.push(rest[++i]);
  else if (a === '--crop') opts.crop = rest[++i];
  else if (a === '--css') opts.css.push(rest[++i]);
  else throw new Error(`Bilinmeyen seçenek: ${a}`);
}

// ---- Nesneleri ayır ----
const first = source.indexOf('<g id="obj-');
const overlayAt = source.indexOf('<g id="overlay">');
let head = source.slice(0, first);
const tail = source.slice(overlayAt);
/** @type {Record<string, string>} */
const chunks = {};
const baseOrder = [];
for (const piece of source.slice(first, overlayAt).split(/(?=<g id="obj-)/)) {
  const id = /** @type {RegExpMatchArray} */ (piece.match(/^<g id="obj-([\w-]+)"/))[1];
  chunks[id] = piece;
  baseOrder.push(id);
}

// ---- Yer değiştirme (cümle tezgâhı) ----
/** @type {Record<string, {target: string, prep: string, slot: number}>} */
const positions = {};
for (const p of opts.place) {
  const [m, target, prep, slot = '0'] = p.split(':');
  if (!layout.movers[m]) throw new Error(`${m} bu sahnede taşınamıyor`);
  if (!layout.spots[`${target}:${prep}`]) throw new Error(`${target}:${prep} diye bir yer yok`);
  positions[m] = { target, prep, slot: Number(slot) };
  const spot = layout.spots[`${target}:${prep}`];
  const mv = layout.movers[m];
  const s = spot.scale ?? Math.min(1, (spot.maxH ?? Infinity) / mv.h);
  const step = (spot.spread ?? 90) * Math.max(s, 0.6);
  const n = Number(slot);
  const dx = n === 0 ? 0 : (n % 2 ? -1 : 1) * Math.ceil(n / 2) * step;
  const css = `transform: translate(${spot.at[0] + dx}px, ${spot.at[1]}px) scale(${s}) translate(${-mv.foot[0]}px, ${-mv.foot[1]}px)`;
  chunks[m] = chunks[m]
    .replace('<g class="pose">', `<g class="pose" style="${css}">`)
    .replace(/^<g id="obj-[\w-]+"/, (x) => `${x} data-at="${target}:${prep}"`);
}
const placed = Object.keys(positions).sort((a, b) => positions[a].slot - positions[b].slot);
const order = baseOrder.filter((id) => !placed.includes(id));
/** @type {Record<string, number>} */
const inFront = {};
for (const m of placed) {
  const { target, prep } = positions[m];
  const i = order.indexOf(target);
  if (layout.spots[`${target}:${prep}`].z === 'back') order.splice(i, 0, m);
  else {
    inFront[target] = (inFront[target] ?? 0) + 1;
    order.splice(i + inFront[target], 0, m);
  }
}

// ---- Fiil hareketi ve kalıcı durum ----
let freeze = '';
for (const a of opts.act) {
  const [obj, rest2] = a.split(':');
  const [verb, at = '0.8'] = rest2.split('@');
  chunks[obj] = chunks[obj].replace('class="obj"', `class="obj act-${verb}"`);
  freeze += `#obj-${obj}, #obj-${obj} * { animation-delay: -${at}s !important; animation-play-state: paused !important; transition: none !important; }\n`;
}
for (const h of opts.hold) {
  const [obj, verb] = h.split(':');
  chunks[obj] = chunks[obj].replace(/^<g id="obj-[\w-]+"/, (x) => `${x} data-hold="${verb}"`);
}

// ---- İşaretler ----
let marks = '';
if (opts.marks) {
  const cross = (x, y, color) =>
    `<path d="M${x - 7} ${y} h14 M${x} ${y - 7} v14" stroke="${color}" stroke-width="2.5"/>`;
  const text = (x, y, color, t) =>
    `<text x="${x + 6}" y="${y - 6}" font-size="12" font-family="Helvetica" font-weight="700" fill="${color}" stroke="#fff" stroke-width="3" paint-order="stroke">${t}</text>`;
  for (const [m, mv] of Object.entries(layout.movers)) {
    marks += cross(mv.foot[0], mv.foot[1], '#D50000') + text(mv.foot[0], mv.foot[1], '#D50000', `${m} h${mv.h}`);
    marks += `<line x1="${mv.foot[0] - 10}" y1="${mv.foot[1] - mv.h}" x2="${mv.foot[0] + 10}" y2="${mv.foot[1] - mv.h}" stroke="#D50000" stroke-width="2"/>`;
  }
  for (const [k, sp] of Object.entries(layout.spots)) {
    marks += `<circle cx="${sp.at[0]}" cy="${sp.at[1]}" r="5" fill="none" stroke="#2962FF" stroke-width="2.5"/>`;
    marks += text(sp.at[0], sp.at[1] + 22, '#2962FF', `${k} ${sp.z}`);
  }
  marks = `<g id="marks">${marks}</g>`;
}

// ---- Tek başına SVG ----
const css = [`${root}/styles.css`, ...opts.css].map((f) => read(f)).join('\n') + freeze;
const [vx, vy, vw, vh] = opts.crop ? opts.crop.split(',').map(Number) : [0, 0, 1000, 600];
// QuickLook kare bir resim üretir: çizim karenin ortasına sığdırılır, preview.sh ortadan kırpar.
head = head
  .replace(/<svg /, `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" `)
  .replace(/viewBox="[^"]*"/, `viewBox="${vx} ${vy} ${vw} ${vh}"`)
  .replace('<defs>', `<style><![CDATA[${css}]]></style><defs>`);
const body = order.map((id) => chunks[id]).join('');
const out = (head + body + marks + tail).replace(/ filter="url\(#sat-[^)]+\)"/g, '');
print(out);
