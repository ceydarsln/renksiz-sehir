// @ts-check
// Doğum günü sahnesi: bayraklı, rozetli bir parti odası. Masada pasta ve pastanın üstünde tek bir mum,
// masanın sağında hediye bir oyuncak ayı, masanın altında hediye paketi. Sandalyede parti şapkası durur,
// sandalyenin arkasına bir balon bağlı (arkalığın çıtaları arasından arkadaki görünür). Doğum günü kızı solda, oğlan sağda; kedi karton kutunun
// içinde, köpek önde. Parktan tanıdık kedi ve köpek, odadan tanıdık oyuncak ayı burada dans eder.
//
// Fiil sırasında görünen parçalar (alkış kolları, üfleme, düdük, notalar, alev, oyuncak...) varsayılan
// olarak display:none: opacity 0 olsaydı nesnenin kutusunu (balonun, etiketin yerini) şişirirlerdi.
// Kızın üflemesi mumu söndürür: styles/party.css'te #obj-girl.act-blow mumun alevini etkiler (:has).
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** Masanın üst yüzü: üstündekilerin ayak çizgisi. */
const TABLE_TOP = 380;
/** Pastanın üst yüzü (mum ve pastanın üstüne konanlar burada durur). */
const CAKE_TOP = 304;
const BUNTING = ['#FFC83D', '#4FC3F7', '#81C784', '#F06292', '#BA68C8', '#FF8A65'];

/** İki ucu (x0, x1) y yüksekliğinde asılı, ortası sag kadar sarkan bayrak dizisi. */
function bunting(x0, x1, y, sag, n, shift = 0) {
  const xm = (x0 + x1) / 2;
  let flags = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * xm + t ** 2 * x1;
    const by = (1 - t) ** 2 * y + 2 * (1 - t) * t * (y + 2 * sag) + t ** 2 * y;
    const r = (v) => Math.round(v * 10) / 10;
    flags += `<polygon points="${r(x - 15)},${r(by - 1)} ${r(x + 15)},${r(by - 1)} ${r(x)},${r(by + 30)}" fill="${BUNTING[(i + shift) % BUNTING.length]}"/>`;
  }
  return `<path d="M${x0} ${y} Q${xm} ${y + 2 * sag} ${x1} ${y}" fill="none" stroke="#C48B9F" stroke-width="3"/>${flags}`;
}

/** Kâğıt rozet: dilimli daire ve ortası. */
function rosette(cx, cy, r, a, b, mid) {
  const n = 18;
  let wedges = '';
  for (let i = 0; i < n; i++) {
    const p = (k) => {
      const ang = (2 * Math.PI * k) / n;
      return `${Math.round((cx + r * Math.cos(ang)) * 10) / 10},${Math.round((cy + r * Math.sin(ang)) * 10) / 10}`;
    };
    wedges += `<polygon points="${cx},${cy} ${p(i)} ${p(i + 1)}" fill="${i % 2 ? a : b}"/>`;
  }
  return `${wedges}<circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.36)}" fill="${mid}"/>
    <path d="M${cx - 9} ${cy + r - 4} l-8 ${Math.round(r * 0.9)} l12 -6 l5 12 z M${cx + 9} ${cy + r - 4} l8 ${Math.round(r * 0.9)} l-12 -6 l-5 12 z" fill="${a}"/>`;
}

/** Masa örtüsünün fistolu alt kenarı: sağdan sola yarım daireler. */
function scallops(x1, x0, y, w) {
  let d = `M${x0} ${y - 34} H${x1} V${y}`;
  for (let x = x1; x > x0; x -= w) d += ` a${w / 2} ${w / 2} 0 0 1 ${-w} 0`;
  return `${d} Z`;
}

/** Bir nota (dört notadan biri). x, y: notanın başı. */
const note = (x, y, c) => `
  <g class="note"><ellipse cx="${x}" cy="${y}" rx="6.5" ry="5" transform="rotate(-20 ${x} ${y})" fill="${c}"/>
    <path d="M${x + 5.5} ${y - 1} V${y - 27} q6 2 10 9" stroke="${c}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>`;

// ---- Çocuklar: yerel koordinatta çizilir, (0, 0) iki ayağın ortası. ----

const GIRL_SKIN = '#F6C9A0';
const GIRL_HAIR = '#5D4037';
const DRESS = '#EC407A';
const DRESS_DARK = '#C2185B';

/** Bir kol: omuzdan dirseğe eğri, elde yuvarlak. */
const arm = (d, hx, hy, skin) =>
  `<path d="${d}" stroke="${skin}" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="${hx}" cy="${hy}" r="7.5" fill="${skin}"/>`;

/** Alkış kolları: eller göğsün önünde buluşur; patlama çizgileri ellerin üstünde. */
const clapArms = (sx, sy, skin) => `
  <g class="arms-clap" pointer-events="none">
    <g class="clap-l">${arm(`M${-sx} ${sy} Q${-sx - 15} ${sy + 24} -9 ${sy + 30}`, -7.5, sy + 29, skin)}</g>
    <g class="clap-r">${arm(`M${sx} ${sy} Q${sx + 15} ${sy + 24} 9 ${sy + 30}`, 7.5, sy + 29, skin)}</g>
    <g class="claps" stroke="#FFB300" stroke-width="3.5" stroke-linecap="round">
      <path d="M0 ${sy + 13} v-11 M-13 ${sy + 17} l-8 -7 M13 ${sy + 17} l8 -7"/>
    </g>
  </g>`;

/** Dans kolları: havada, el sallar. Dönme noktası omuz (yerel koordinat). */
const upArms = (sx, sy, skin) => `
  <g class="arms-up" pointer-events="none">
    <g class="wave-l" style="transform-origin:${-sx}px ${sy}px">${arm(`M${-sx} ${sy} Q${-sx - 20} ${sy - 18} ${-sx - 22} ${sy - 48}`, -sx - 22, sy - 52, skin)}</g>
    <g class="wave-r" style="transform-origin:${sx}px ${sy}px">${arm(`M${sx} ${sy} Q${sx + 20} ${sy - 18} ${sx + 22} ${sy - 48}`, sx + 22, sy - 52, skin)}</g>
  </g>`;

/** Ağız: gülümseme; şarkı ve üflemede yuvarlak. */
const mouth = (y) => `
  <path class="mouth-smile" d="M-7 ${y} Q0 ${y + 7} 7 ${y}" stroke="#8D3B2B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth-o" pointer-events="none" cx="0" cy="${y + 2}" rx="5" ry="6" fill="#8D3B2B"/>`;

// Kız: pembe puantiyeli elbise, iki yan topuz, başında sarı fiyonk. Üflerken mumun alevine doğru
// rüzgâr çizgileri uçar (yerelde mum alevi yaklaşık (207, -318)); şarkıda solunda notalar yükselir.
const GIRL = `
  <rect class="hit" x="-46" y="-226" width="92" height="226"/>
  <g class="notes" pointer-events="none">${note(-50, -206, '#7E57C2')}${note(-66, -236, '#F06292')}${note(-44, -262, '#26A69A')}</g>
  <g class="puff" pointer-events="none" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round">
    <path class="gust g1" pathLength="100" d="M16 -166 C 70 -230 130 -290 196 -304"/>
    <path class="gust g2" pathLength="100" d="M14 -174 C 50 -246 112 -316 186 -326"/>
    <path class="gust g3" pathLength="100" d="M20 -160 C 90 -214 150 -268 206 -286"/>
    <g class="puff-cloud" fill="#FFFFFF" stroke="none"><circle cx="20" cy="-172" r="6"/><circle cx="29" cy="-178" r="7"/><circle cx="29" cy="-166" r="5"/></g>
  </g>
  <g class="legs">
    <rect x="-18" y="-66" width="11" height="60" rx="5" fill="${GIRL_SKIN}"/>
    <rect x="7" y="-66" width="11" height="60" rx="5" fill="${GIRL_SKIN}"/>
    <rect x="-18" y="-22" width="11" height="12" fill="#FFFFFF"/><rect x="7" y="-22" width="11" height="12" fill="#FFFFFF"/>
    <ellipse cx="-14" cy="-6" rx="12.5" ry="6.5" fill="#7E57C2"/><ellipse cx="14" cy="-6" rx="12.5" ry="6.5" fill="#7E57C2"/>
  </g>
  <g class="arms-rest">${arm('M-21 -142 Q-34 -120 -35 -96', -35, -92, GIRL_SKIN)}${arm('M21 -142 Q34 -120 35 -96', 35, -92, GIRL_SKIN)}</g>
  ${upArms(21, -142, GIRL_SKIN)}
  <path d="M-20 -152 H20 Q25 -152 27 -146 L47 -68 Q0 -56 -47 -68 L-27 -146 Q-25 -152 -20 -152 Z" fill="${DRESS}"/>
  <path d="M-47 -68 Q0 -56 47 -68 L49 -60 Q0 -47 -49 -60 Z" fill="${DRESS_DARK}"/>
  <g fill="#FFFFFF" opacity=".85"><circle cx="-12" cy="-122" r="3"/><circle cx="11" cy="-128" r="3"/><circle cx="-22" cy="-96" r="3"/>
    <circle cx="1" cy="-104" r="3"/><circle cx="24" cy="-92" r="3"/><circle cx="-6" cy="-80" r="3"/><circle cx="-33" cy="-74" r="3"/><circle cx="16" cy="-72" r="3"/></g>
  ${clapArms(21, -142, GIRL_SKIN)}
  <circle cx="-24" cy="-143" r="10.5" fill="${DRESS}"/><circle cx="24" cy="-143" r="10.5" fill="${DRESS}"/>
  <path d="M-9 -152 Q0 -142 9 -152 Z" fill="#FFFFFF"/>
  <rect x="-5" y="-162" width="10" height="12" fill="${GIRL_SKIN}"/>
  <circle cx="-34" cy="-182" r="12.5" fill="${GIRL_HAIR}"/><circle cx="34" cy="-182" r="12.5" fill="${GIRL_HAIR}"/>
  <circle cx="-26" cy="-193" r="4.5" fill="#FFCA28"/><circle cx="26" cy="-193" r="4.5" fill="#FFCA28"/>
  <circle cx="0" cy="-186" r="30" fill="${GIRL_SKIN}"/>
  <path d="M-30.5 -182 C -32 -208 -16 -219 0 -219 C 16 -219 32 -208 30.5 -182 C 24 -197 12 -202 0 -197 C -12 -202 -24 -197 -30.5 -182 Z" fill="${GIRL_HAIR}"/>
  <path d="M12 -213 l15 -11 l3 17 z M12 -213 l-4 -15 l-11 9 z" fill="#FFCA28"/><circle cx="12" cy="-213" r="4" fill="#FFA000"/>
  <g fill="#1A1A1A"><circle cx="-10" cy="-186" r="3"/><circle cx="10" cy="-186" r="3"/></g>
  <g fill="#F48FB1" opacity=".75"><circle cx="-18" cy="-175" r="5"/><circle cx="18" cy="-175" r="5"/></g>
  ${mouth(-173)}`;

const BOY_SKIN = '#C98E66';
const BOY_HAIR = '#3E2723';
const SHIRT = '#29B6F6';

// Oğlan: çizgili tişört, şort, dik saç. Üflerken ağzında bir parti düdüğü açılıp kapanır (sola,
// masaya doğru); şarkıda sağında notalar yükselir.
const BOY = `
  <rect class="hit" x="-46" y="-224" width="92" height="224"/>
  <g class="notes" pointer-events="none">${note(46, -206, '#7E57C2')}${note(64, -236, '#F06292')}${note(44, -262, '#26A69A')}</g>
  <g class="legs">
    <rect x="-18" y="-64" width="11" height="58" rx="5" fill="${BOY_SKIN}"/>
    <rect x="7" y="-64" width="11" height="58" rx="5" fill="${BOY_SKIN}"/>
    <rect x="-18" y="-20" width="11" height="10" fill="#FFFFFF"/><rect x="7" y="-20" width="11" height="10" fill="#FFFFFF"/>
    <ellipse cx="-14" cy="-6" rx="13" ry="6.5" fill="#5D4037"/><ellipse cx="14" cy="-6" rx="13" ry="6.5" fill="#5D4037"/>
  </g>
  <g class="arms-rest">${arm('M-24 -144 Q-37 -122 -38 -98', -38, -94, BOY_SKIN)}${arm('M24 -144 Q37 -122 38 -98', 38, -94, BOY_SKIN)}</g>
  ${upArms(24, -144, BOY_SKIN)}
  <path d="M-28 -100 H28 L30 -60 H4 L0 -68 L-4 -60 H-30 Z" fill="#3949AB"/>
  <path d="M-22 -154 H22 Q28 -154 30 -148 L32 -96 Q0 -90 -32 -96 L-30 -148 Q-28 -154 -22 -154 Z" fill="${SHIRT}"/>
  <g fill="#FFFFFF"><rect x="-30.5" y="-138" width="61" height="7"/><rect x="-31" y="-122" width="62" height="7"/><rect x="-31.5" y="-106" width="63" height="7"/></g>
  ${clapArms(24, -144, BOY_SKIN)}
  <path d="M-34 -132 L-38 -146 Q-34 -156 -22 -154 L-24 -134 Z M34 -132 L38 -146 Q34 -156 22 -154 L24 -134 Z" fill="${SHIRT}"/>
  <rect x="-5" y="-162" width="10" height="12" fill="${BOY_SKIN}"/>
  <circle cx="-29" cy="-183" r="6.5" fill="${BOY_SKIN}"/><circle cx="29" cy="-183" r="6.5" fill="${BOY_SKIN}"/>
  <circle cx="0" cy="-184" r="29" fill="${BOY_SKIN}"/>
  <path d="M-29.5 -186 C -31 -206 -18 -215 -4 -215 L2 -225 L7 -215 L15 -222 L17 -211 C 27 -205 31 -196 29.5 -186
    C 23 -198 12 -201 2 -197 C -8 -203 -22 -199 -29.5 -186 Z" fill="${BOY_HAIR}"/>
  <g fill="#1A1A1A"><circle cx="-10" cy="-185" r="3"/><circle cx="10" cy="-185" r="3"/></g>
  <g fill="#E57373" opacity=".55"><circle cx="-17" cy="-174" r="5"/><circle cx="17" cy="-174" r="5"/></g>
  ${mouth(-172)}
  <g class="horn" pointer-events="none">
    <g class="horn-tube">
      <path d="M-6 -170 H-76" stroke="#FFCA28" stroke-width="9" stroke-linecap="round"/>
      <path d="M-20 -170 h-9 M-42 -170 h-9 M-64 -170 h-9" stroke="#E53935" stroke-width="9"/>
      <path d="M-80 -178 l-11 -5 M-82 -170 h-13 M-80 -162 l-11 5" stroke="#AB47BC" stroke-width="3.5" stroke-linecap="round"/>
    </g>
    <circle cx="-3" cy="-170" r="5" fill="#E53935"/>
  </g>`;

// ---- Sahnenin nesneleri ----

const ART = {
  // Sandalyenin arkasına bağlı balon: ipin ucu arkalığın alt çıtasının ardında (sandalyenin arkasında).
  balloon: `
    <circle class="hit" cx="166" cy="222" r="50"/>
    <path d="M166 276 C 154 300 178 322 164 346 C 152 366 162 382 156 398" fill="none" stroke="#78909C" stroke-width="2.2"/>
    <path d="M159 277 L173 277 L166 266 Z" fill="#D32F2F"/>
    <ellipse cx="166" cy="222" rx="38" ry="46" fill="#EF5350"/>
    <ellipse cx="152" cy="203" rx="8" ry="14" fill="#FFCDD2" opacity=".8" transform="rotate(-24 152 203)"/>`,

  // Önden görünen çocuk sandalyesi: tepe, orta ve alt çıtalı arkalık; arasından arkası görünür.
  chair: `
    <g fill="#3FA79A"><rect x="74" y="430" width="11" height="98" rx="4"/><rect x="175" y="430" width="11" height="98" rx="4"/></g>
    <rect x="66" y="292" width="14" height="140" rx="6" fill="#4DB6AC"/>
    <rect x="180" y="292" width="14" height="140" rx="6" fill="#4DB6AC"/>
    <rect x="62" y="290" width="136" height="26" rx="12" fill="#5EC4B6"/>
    <rect x="72" y="336" width="116" height="12" rx="5" fill="#5EC4B6"/>
    <rect x="72" y="384" width="116" height="20" rx="5" fill="#5EC4B6"/>
    <path d="M110 300 q10 -8 20 0 q10 -8 20 0" fill="none" stroke="#B2EBF2" stroke-width="4" stroke-linecap="round"/>
    <polygon points="58,404 202,404 212,422 48,422" fill="#8EDBD0"/>
    <rect x="46" y="420" width="168" height="13" rx="5" fill="#4DB6AC"/>
    <rect x="54" y="430" width="14" height="118" rx="5" fill="#5EC4B6"/>
    <rect x="192" y="430" width="14" height="118" rx="5" fill="#5EC4B6"/>`,

  // Odadaki oyuncak ayı, masada pastanın yanında oturur. Dans ederken patileri sallanır.
  bear: `<g transform="translate(-20 -58)">
    <ellipse cx="610" cy="414" rx="21" ry="20" fill="#C58447"/>
    <ellipse cx="610" cy="418" rx="12" ry="12" fill="#EBC48F"/>
    <g class="paw-l" style="transform-origin:597px 398px"><ellipse cx="589" cy="410" rx="7.5" ry="12.5" fill="#B5763C" transform="rotate(28 589 410)"/></g>
    <g class="paw-r" style="transform-origin:623px 398px"><ellipse cx="631" cy="410" rx="7.5" ry="12.5" fill="#B5763C" transform="rotate(-28 631 410)"/></g>
    <ellipse cx="594" cy="431" rx="10.5" ry="7" fill="#C58447"/><ellipse cx="626" cy="431" rx="10.5" ry="7" fill="#C58447"/>
    <ellipse cx="594" cy="432" rx="6" ry="4" fill="#EBC48F"/><ellipse cx="626" cy="432" rx="6" ry="4" fill="#EBC48F"/>
    <circle cx="596" cy="368" r="6.5" fill="#C58447"/><circle cx="624" cy="368" r="6.5" fill="#C58447"/>
    <circle cx="596" cy="368" r="3.3" fill="#EBC48F"/><circle cx="624" cy="368" r="3.3" fill="#EBC48F"/>
    <circle cx="610" cy="382" r="17" fill="#C58447"/>
    <ellipse cx="610" cy="388" rx="7.5" ry="5.5" fill="#EBC48F"/>
    <ellipse cx="610" cy="385.5" rx="3" ry="2.2" fill="#4E342E"/>
    <path d="M607 390 q3 2.5 6 0" stroke="#4E342E" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="603.5" cy="379" r="2.2" fill="#2B1B12"/><circle cx="616.5" cy="379" r="2.2" fill="#2B1B12"/>
    <path d="M610 399 l-9 -5 v10 z M610 399 l9 -5 v10 z" fill="#E53935"/><circle cx="610" cy="399" r="2.6" fill="#C62828"/>
  </g>`,

  girl: `<g transform="translate(268 548)">${GIRL}</g>`,

  // Hediye paketi, masanın altında. Açılınca kapak fırlar, yaylı bir yıldız oyuncak çıkar, konfeti saçılır.
  present: `
    <g class="toy" pointer-events="none">
      <path d="M465 492 l-8 -5 l16 -6 l-16 -6 l16 -6 l-16 -6 l8 -5" fill="none" stroke="#90A4AE" stroke-width="3.2" stroke-linejoin="round"/>
      <polygon points="465,431 469.7,443.5 483.1,444.1 472.6,452.5 476.2,465.4 465,458 453.8,465.4 457.4,452.5 446.9,444.1 460.3,443.5" fill="#FFD54F" stroke="#FFA000" stroke-width="2" stroke-linejoin="round"/>
      <g fill="#5D4037"><circle cx="461" cy="449" r="1.8"/><circle cx="469" cy="449" r="1.8"/></g>
      <path d="M461 454 q4 3.5 8 0" stroke="#5D4037" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </g>
    <rect x="429" y="492" width="72" height="54" rx="4" fill="#42A5F5"/>
    <g fill="#90CAF9"><circle cx="440" cy="506" r="3.5"/><circle cx="488" cy="504" r="3.5"/><circle cx="442" cy="532" r="3.5"/><circle cx="490" cy="530" r="3.5"/></g>
    <rect x="459" y="492" width="12" height="54" fill="#FFCA28"/>
    <g class="lid">
      <rect x="424" y="480" width="82" height="14" rx="3" fill="#1E88E5"/>
      <rect x="459" y="480" width="12" height="14" fill="#FFB300"/>
      <path d="M465 480 C 448 460 434 470 443 480 Z M465 480 C 482 460 496 470 487 480 Z" fill="#FFCA28"/>
      <circle cx="465" cy="479" r="5" fill="#FFA000"/>
    </g>
    <g class="confetti" pointer-events="none">
      <rect x="440" y="470" width="6" height="4" fill="#F06292" style="--dx:-34px;--dy:-30px"/>
      <rect x="484" y="468" width="6" height="4" fill="#81C784" style="--dx:36px;--dy:-26px"/>
      <circle cx="452" cy="464" r="3" fill="#FFC83D" style="--dx:-16px;--dy:-38px"/>
      <circle cx="478" cy="464" r="3" fill="#4FC3F7" style="--dx:18px;--dy:-40px"/>
      <rect x="463" y="462" width="5" height="5" fill="#BA68C8" style="--dx:4px;--dy:-44px"/>
    </g>`,

  // Masa: örtüsü kısa, fistolu; altı boş, ayakları arasından görünür.
  table: `
    <rect x="352" y="410" width="14" height="138" rx="4" fill="#B57A4A"/>
    <rect x="694" y="410" width="14" height="138" rx="4" fill="#B57A4A"/>
    <rect x="330" y="368" width="400" height="16" rx="6" fill="#BBDEFB"/>
    <path d="${scallops(734, 326, 416, 24)}" fill="#90CAF9"/>
    <path d="M326 382 H734" stroke="#E3F2FD" stroke-width="3"/>
    <g fill="#FFFFFF" opacity=".8"><circle cx="350" cy="398" r="4"/><circle cx="398" cy="404" r="4"/><circle cx="446" cy="396" r="4"/>
      <circle cx="494" cy="404" r="4"/><circle cx="542" cy="396" r="4"/><circle cx="590" cy="404" r="4"/><circle cx="638" cy="396" r="4"/>
      <circle cx="686" cy="404" r="4"/><circle cx="716" cy="396" r="4"/></g>`,

  // Pembe kremalı, kat kat pasta; üstünde renkli şekerler.
  cake: `
    <ellipse cx="475" cy="${TABLE_TOP}" rx="100" ry="8" fill="#FAFAFA" stroke="#CFD8DC" stroke-width="2"/>
    <path d="M397 ${CAKE_TOP - 2} V366 Q397 377 409 377 H541 Q553 377 553 366 V${CAKE_TOP - 2} Z" fill="#F06292"/>
    <rect x="397" y="336" width="156" height="9" fill="#FFE0B2"/>
    <g fill="#FFFFFF"><circle cx="416" cy="358" r="3.5"/><circle cx="450" cy="362" r="3.5"/><circle cx="484" cy="358" r="3.5"/>
      <circle cx="518" cy="362" r="3.5"/><circle cx="540" cy="356" r="3.5"/></g>
    <path d="M397 ${CAKE_TOP - 4} H553 V312 q0 10 -7 10 q-7 0 -7 -8 q0 14 -9 14 q-8 0 -8 -10 q0 8 -9 8 q-8 0 -8 -12
      q0 18 -10 18 q-9 0 -9 -14 q0 6 -8 6 q-8 0 -8 -9 q0 13 -10 13 q-9 0 -9 -11 q0 7 -8 7 q-8 0 -8 -10 q0 12 -9 12
      q-8 0 -8 -9 q0 5 -7 5 q-7 0 -7 -8 Z" fill="#FFF8E1"/>
    <ellipse cx="475" cy="${CAKE_TOP - 2}" rx="78" ry="13" fill="#FFF8E1"/>
    <g stroke-width="3.5" stroke-linecap="round">
      <path d="M420 300 l6 -2" stroke="#4FC3F7"/><path d="M440 307 l5 3" stroke="#FFC83D"/><path d="M455 296 l6 1" stroke="#81C784"/>
      <path d="M500 306 l6 -3" stroke="#BA68C8"/><path d="M515 297 l5 3" stroke="#4FC3F7"/><path d="M532 305 l6 -1" stroke="#F06292"/>
      <path d="M452 309 l4 -4" stroke="#FF8A65"/><path d="M528 293 l3 -4" stroke="#FFC83D"/>
    </g>`,

  // Tek, büyük, çizgili mum. Alev "burn" ile yanar (hatırlandıkça yanık kalır); kız üfleyince söner,
  // duman tüter, sonra şakacı mum kendiliğinden yeniden yanar.
  candle: `
    <circle class="hit" cx="475" cy="266" r="30"/>
    <rect x="467" y="252" width="16" height="${CAKE_TOP - 252}" rx="3" fill="#FFFFFF" stroke="#E1BEE7" stroke-width="1.5"/>
    <path d="M467 263 L483 256 M467 278 L483 271 M467 293 L483 286" stroke="#AB47BC" stroke-width="4.5"/>
    <path d="M475 252 V243" stroke="#4E342E" stroke-width="2.5" stroke-linecap="round"/>
    <g class="flame" pointer-events="none">
      <circle cx="475" cy="229" r="24" fill="#FFE082" opacity=".45"/>
      <path d="M475 210 C 465 224 463 235 468 242 C 471 246 479 246 482 242 C 487 235 485 224 475 210 Z" fill="#FFA726"/>
      <path d="M475 224 C 470 231 470 238 472.5 241 C 474 243 476 243 477.5 241 C 480 238 480 231 475 224 Z" fill="#FFF59D"/>
    </g>
    <g class="smoke" pointer-events="none" fill="none" stroke="#B0BEC5" stroke-width="3.5" stroke-linecap="round">
      <path d="M475 240 q-7 -9 0 -18 q7 -9 0 -18"/><path d="M481 236 q6 -8 0 -16 q-6 -8 0 -16"/>
    </g>
    <g class="relight" pointer-events="none" stroke="#FFC83D" stroke-width="3.5" stroke-linecap="round">
      <path d="M475 204 v-10 M458 214 l-8 -6 M492 214 l8 -6 M456 232 h-10 M494 232 h10"/>
    </g>`,

  // Parti şapkası, sandalyede dikili. Dar olduğu için arkalığın ardındakini kapatmaz.
  // (Masa koordinatında çizilip sandalyeye taşındı: ayak (590, 380) → (116, 416).)
  hat: `<g transform="translate(-474 36)">
    <circle class="hit" cx="590" cy="346" r="32"/>
    <path d="M566 ${TABLE_TOP - 3} Q590 ${TABLE_TOP + 4} 614 ${TABLE_TOP - 3} L594 320 Q590 313 586 320 Z" fill="#AB47BC"/>
    <g fill="#FFCA28"><circle cx="584" cy="340" r="3.5"/><circle cx="597" cy="352" r="3.5"/><circle cx="580" cy="362" r="3.5"/><circle cx="602" cy="368" r="3"/></g>
    <path d="M566 ${TABLE_TOP - 3} Q590 ${TABLE_TOP + 4} 614 ${TABLE_TOP - 3} L612 ${TABLE_TOP - 9} Q590 ${TABLE_TOP - 2} 568 ${TABLE_TOP - 9} Z" fill="#4FC3F7"/>
    <circle cx="590" cy="315" r="8.5" fill="#FF7043"/>
    <circle cx="587" cy="312" r="3" fill="#FFAB91"/></g>`,

  boy: `<g transform="translate(790 548)">${BOY}</g>`,

  // Parktaki kedi, karton kutunun içinde: başı ve kuyruğu kutunun ön kenarının üstünden görünür.
  cat: `<g transform="translate(425 69)">${PARK.cat}</g>`,

  // Açık karton kutu: arka duvarı yok, yalnızca ön yüz ve yan kapaklar; içindeki ön yüzün ardında kalır.
  box: `
    <polygon points="860,468 832,450 850,440 884,468" fill="#C9965A"/>
    <polygon points="970,468 998,450 980,440 946,468" fill="#C9965A"/>
    <rect x="860" y="468" width="110" height="92" rx="3" fill="#D7A86E"/>
    <rect x="860" y="468" width="110" height="7" fill="#B98B55"/>
    <rect x="905" y="475" width="20" height="30" fill="#F0D9B5" opacity=".9"/>
    <path d="M884 540 l0 -14 l-5 5 M884 526 l5 5 M946 540 l0 -14 l-5 5 M946 526 l5 5" stroke="#A47645" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Parktaki köpek, önde. Şarkıda başını kaldırıp ulur, notalar yükselir.
  dog: `
    <g class="notes" pointer-events="none">${note(670, 500, '#7E57C2')}${note(690, 474, '#F06292')}${note(664, 452, '#26A69A')}</g>
    <g transform="translate(-3 98)">${PARK.dog}</g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#FFF0F3"/>
  <g fill="#FFE1E9">${Array.from({ length: 17 }, (_, i) => `<rect x="${i * 60 + 15}" y="0" width="30" height="456"/>`).join('')}</g>
  ${rosette(690, 196, 46, '#FFD54F', '#FFB74D', '#F06292')}
  ${rosette(905, 250, 38, '#81D4FA', '#4FC3F7', '#FFCA28')}
  ${rosette(330, 196, 34, '#CE93D8', '#BA68C8', '#FFF59D')}
  ${bunting(-20, 500, 26, 38, 8)}
  ${bunting(500, 1020, 26, 38, 8, 3)}
  <rect x="0" y="450" width="1000" height="12" fill="#F3C5D0"/>
  <rect x="0" y="462" width="1000" height="138" fill="#E9C39B"/>
  <g stroke="#D9AE84" stroke-width="2.5">
    <path d="M0 496 H1000 M0 534 H1000 M0 572 H1000"/>
    <path d="M120 462 V496 M480 462 V496 M820 462 V496 M260 496 V534 M640 496 V534 M60 534 V572 M420 534 V572 M900 534 V572 M300 572 V600 M720 572 V600"/>
  </g>
  <ellipse cx="530" cy="566" rx="300" ry="28" fill="#B39DDB"/>
  <ellipse cx="530" cy="566" rx="268" ry="20" fill="none" stroke="#D1C4E9" stroke-width="4"/>
  <ellipse cx="530" cy="550" rx="190" ry="9" fill="#9575CD" opacity=".55"/>
  <ellipse cx="130" cy="550" rx="80" ry="7" fill="#D9AE84"/>
  <ellipse cx="915" cy="562" rx="66" ry="6" fill="#D9AE84"/>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: ayı masanın üstünde 0. sırada, pasta (taşınmaz) 1. sırada, yani bir adım solda (590 - 115);
 * hediye masanın altında, şapka sandalyenin üstünde, balon sandalyenin arkasında (ipin ucu alt çıtanın
 * ardında), kedi kutunun içinde, mum pastanın üstünde (taşınmaz, 0. sıra). Köpeğin evi yok: önde, yerde.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    cat: { foot: [915, 484], h: 53 },
    dog: { foot: [610, 590], h: 82 },
    balloon: { foot: [156, 398], h: 222 },
    present: { foot: [465, 546], h: 81 },
    hat: { foot: [116, 416], h: 73 },
    bear: { foot: [590, TABLE_TOP], h: 77 },
  },
  spots: {
    'table:on': { at: [590, TABLE_TOP], z: 'front', maxH: 110, spread: 115 },
    'table:under': { at: [465, 546], z: 'back', maxH: 84, spread: 85 },
    'chair:on': { at: [116, 416], z: 'front', maxH: 90, spread: 50 },
    'chair:under': { at: [130, 546], z: 'back', maxH: 58, spread: 48 },
    'chair:behind': { at: [156, 398], z: 'back', maxH: 70, spread: 50 },
    'box:in': { at: [915, 484], z: 'back', maxH: 62, spread: 40 },
    'cake:on': { at: [475, CAKE_TOP], z: 'front', maxH: 50, spread: 64 },
  },
  durations: { 'act-dance': 2400, 'act-clap': 1800, 'act-blow': 2400, 'act-open': 2200 },
};

export const SVG = buildSceneSvg({ id: 'party', label: 'Doğum günü', background: BACKGROUND, art: ART });
