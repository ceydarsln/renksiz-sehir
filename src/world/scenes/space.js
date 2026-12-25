// @ts-check
// Uzay sahnesi: küçük bir ayın yüzeyi, gece mavisi gök. Sol üstte güneş gözlüklü güneş;
// ortada ayaklarının üstünde duran roket, altında saklanan uzaylı; sağda halkalı gezegen
// (tepesinde top) ve hilal ay (kucağında kasklı köpek). Robot erzak kutusunun arkasından
// bakar, astronot ayın yüzeyinde durur, parktan tanıdık kedi kaskıyla havada süzülür.
//
// "rocket:in": roketin lombozu gerçek bir delik (evenodd). İçerideki nesne roketin arkasına
// çizilir ve delikten görünür; arkasında arka plandaki kabin (.space-cabin) durur. Roket
// uçarken (fly) ya da inerken (land) kabin ve yolcular da roketle birlikte gider:
// styles/space.css, :has(#obj-rocket.act-fly). Bu yüzden yerin ölçeği sabit (IN_ROCKET_SCALE).
//
// "box:in": kutunun ön kenarının altı kesilir (bedroom.js'teki gibi); kesme çizgileri IN_CLIPS'te.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** Kutunun ön üst kenarı; "box:in" ayağı bunun IN_DEPTH altında, boyu en fazla IN_MAXH. */
const BOX_EDGE = 455;
const IN_DEPTH = 22;
const IN_MAXH = 54;
/** Lombozun merkezi ve deliğin yarıçapı. Yolcunun ölçeği sabit: uçuş hareketi ona göre (×2). */
const PORT = { x: 330, y: 232, r: 34 };
const IN_ROCKET_SCALE = 0.5;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: köpek ayın üstünde (moon:on 0. sıra), top gezegenin üstünde (planet:on 0), robot kutunun
 * arkasında (box:behind 0), uzaylı roketin altında (rocket:under 0). Kedinin evi yok: havada süzülür.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    cat: { foot: [485, 255], h: 55 },
    dog: { foot: [885, 212], h: 64 },
    ball: { foot: [680, 241], h: 48 },
    robot: { foot: [120, 455], h: 110 },
    alien: { foot: [330, 490], h: 87 },
    astronaut: { foot: [850, 505], h: 130 },
  },
  spots: {
    'rocket:in': { at: [PORT.x, PORT.y + 30], z: 'back', scale: IN_ROCKET_SCALE, spread: 35 },
    'rocket:under': { at: [330, 490], z: 'back', maxH: 88, spread: 75 },
    'planet:on': { at: [680, 241], z: 'front', maxH: 70, spread: 50 },
    'moon:on': { at: [885, 212], z: 'front', maxH: 66, spread: 40 },
    'box:in': { at: [120, BOX_EDGE + IN_DEPTH], z: 'front', maxH: IN_MAXH, spread: 40 },
    'box:behind': { at: [120, 455], z: 'back', spread: 45 },
  },
  durations: { 'act-float': 3000, 'act-land': 2600 },
};

/** Her taşınan için kendi çizim koordinatlarında "kutu kenarının üstü" bölgesi. */
const IN_CLIPS = Object.entries(LAYOUT.movers)
  .map(([id, m]) => {
    const s = Math.min(1, IN_MAXH / m.h);
    const cut = m.foot[1] - IN_DEPTH / s;
    return `<clipPath id="space-in-${id}"><rect x="-1000" y="-1000" width="3000" height="${(cut + 1000).toFixed(1)}"/></clipPath>`;
  })
  .join('');

/** Beş köşeli yıldızın köşe noktaları. */
function starPoints(cx, cy, R, inner = 0.46) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? R * inner : R;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Gökteki minik yıldız tozu: sabit tohumlu, her açılışta aynı. */
const DUST = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const colors = ['#FFFFFF', '#FFF59D', '#B3E5FC', '#F8BBD0'];
  let out = '';
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 1000;
    const y = rnd() * 440;
    out += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1 + rnd() * 1.6).toFixed(1)}" fill="${colors[i % 4]}" opacity="${(0.45 + rnd() * 0.45).toFixed(2)}"/>`;
  }
  return out;
})();

/** Roketin altındaki duman bulutları: her biri kendi yönüne (--dx) yayılır. */
const PUFFS = [
  [262, 478, 17, -46], [296, 488, 13, -24], [330, 492, 12, 0], [364, 488, 13, 24], [398, 478, 17, 46],
  [232, 490, 11, -60], [428, 490, 11, 60],
]
  .map(([x, y, r, dx]) => `<circle cx="${x}" cy="${y}" r="${r}" style="--dx:${dx}px"/>`)
  .join('');

/** Halkanın ön yarısındaki ışıklar (halka, gezegenle birlikte -14° döndürülmüş grupta). */
const RING_LIGHTS = [15, 40, 65, 90, 115, 140, 165]
  .map((deg, i) => {
    const a = (deg * Math.PI) / 180;
    return `<circle cx="${(680 + 112 * Math.cos(a)).toFixed(1)}" cy="${(300 + 26 * Math.sin(a)).toFixed(1)}" r="4" style="--d:${(i * 0.13).toFixed(2)}s"/>`;
  })
  .join('');

/** Nesne çizimleri. Sıra = çizim sırası (alttan üste). */
const ART = {
  // Güneş gözlüklü güneş: parlarken ışınları döner.
  sun: `
    <g class="rays" stroke="#FFB300" stroke-width="7" stroke-linecap="round" style="transform-origin:92px 92px">
      <line x1="144" y1="92" x2="158" y2="92"/><line x1="128.8" y1="128.8" x2="138.7" y2="138.7"/>
      <line x1="92" y1="144" x2="92" y2="158"/><line x1="55.2" y1="128.8" x2="45.3" y2="138.7"/>
      <line x1="40" y1="92" x2="26" y2="92"/><line x1="55.2" y1="55.2" x2="45.3" y2="45.3"/>
      <line x1="92" y1="40" x2="92" y2="26"/><line x1="128.8" y1="55.2" x2="138.7" y2="45.3"/>
    </g>
    <circle cx="92" cy="92" r="42" fill="#FFC83D"/>
    <circle cx="74" cy="70" r="10" fill="#FFE08A"/>
    <path d="M64 86 H90 V91 Q90 103 77 103 Q64 103 64 91 Z M94 86 H120 V91 Q120 103 107 103 Q94 103 94 91 Z" fill="#37474F"/>
    <path d="M88 88 H96" stroke="#37474F" stroke-width="3"/>
    <path d="M69 91 l6 -3 M99 91 l6 -3" stroke="#90A4AE" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M80 113 q12 8 24 0" stroke="#E67E22" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,

  // Üç yıldız; büyüğünün yüzü var. Parlarken göz kırparlar; büyüğü kayan yıldız olup düşer.
  star: `
    <g class="sparkle" pointer-events="none" stroke="#FFF9C4" stroke-width="3" stroke-linecap="round">
      <path d="M565 38 V28 M565 122 V132 M523 80 H513 M607 80 H617"/>
      <path d="M448 128 V121 M448 172 V179 M426 150 H419 M470 150 H477 M792 36 V29 M792 80 V87 M770 58 H763 M814 58 H821"/>
    </g>
    <circle class="hit" cx="565" cy="80" r="34"/>
    <circle class="hit" cx="448" cy="150" r="25"/>
    <circle class="hit" cx="792" cy="58" r="25"/>
    <g class="star-b"><polygon points="${starPoints(448, 151, 15)}" fill="#FFE57F" stroke="#FFE57F" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="star-c"><polygon points="${starPoints(792, 59, 16)}" fill="#FFE57F" stroke="#FFE57F" stroke-width="3" stroke-linejoin="round"/></g>
    <g class="shooter">
      <g class="trail" pointer-events="none">
        <polygon points="569.1,86.9 560.9,73.1 633.6,38.9" fill="#FFF59D" opacity=".75"/>
        <polygon points="567.1,83.4 562.9,76.6 625,44" fill="#FFFFFF" opacity=".85"/>
      </g>
      <g class="star-a">
        <polygon points="${starPoints(565, 82, 30)}" fill="#FFD54F" stroke="#FFD54F" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="558" cy="80" r="2.6" fill="#6D4C41"/><circle cx="572" cy="80" r="2.6" fill="#6D4C41"/>
        <path d="M560 88 q5 4 10 0" stroke="#6D4C41" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="555" cy="70" r="3.5" fill="#FFF8D6"/>
      </g>
    </g>`,

  // Hilal ay, kucağı yukarı bakan bir salıncak gibi. Yüzü kalın alt kenarında; parlarken hale,
  // gülerken gözleri kısılır, ağzı açılır. Kendisi kıpırdamaz: üstündeki köpek düşmesin.
  moon: `
    <g class="halo" pointer-events="none"><circle cx="885" cy="185" r="112" fill="url(#space-moonglow)"/></g>
    <g class="sparkle" pointer-events="none" stroke="#FFF9C4" stroke-width="3" stroke-linecap="round">
      <path d="M800 112 l-8 -8 M970 112 l8 -8 M885 262 v10 M800 236 l-9 6 M970 236 l9 6"/>
    </g>
    <path d="M813.8 128.6 A80 80 0 1 0 956.2 128.6 A72 72 0 1 1 813.8 128.6 Z" fill="#FFF1A8"/>
    <circle cx="832" cy="190" r="4.5" fill="#F2DC85"/><circle cx="940" cy="196" r="3.5" fill="#F2DC85"/><circle cx="826" cy="166" r="2.6" fill="#F2DC85"/>
    <g class="face">
      <ellipse class="blush" pointer-events="none" cx="855" cy="231" rx="6" ry="3.5" fill="#FF8A80"/>
      <ellipse class="blush" pointer-events="none" cx="915" cy="231" rx="6" ry="3.5" fill="#FF8A80"/>
      <g class="eyes-open" fill="#8D6E3A"><circle cx="866" cy="222" r="3.2"/><circle cx="904" cy="222" r="3.2"/></g>
      <g class="happy-eyes" pointer-events="none" stroke="#8D6E3A" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M861 224 q5 -6 10 0"/><path d="M899 224 q5 -6 10 0"/></g>
      <path class="mouth" d="M879 230 q6 4.5 12 0" stroke="#A88438" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path class="grin" pointer-events="none" d="M875 228 h20 q-2 11 -10 11 q-8 0 -10 -11 z" fill="#C2185B"/>
    </g>`,

  // Halkalı gezegen. Halkanın arka yarısı gezegenin arkasında, ön yarısı önünde.
  // Parlarken hale ve halka ışıkları yanar; "shine" hatırlandıkça ışıklar yanık kalır.
  planet: `
    <g class="halo" pointer-events="none"><circle cx="680" cy="300" r="118" fill="url(#space-planetglow)"/></g>
    <g transform="rotate(-14 680 300)">
      <path d="M568 300 A112 26 0 0 1 792 300" fill="none" stroke="#FFCC80" stroke-width="13"/>
      <path d="M568 300 A112 26 0 0 1 792 300" fill="none" stroke="#FFA726" stroke-width="3"/>
    </g>
    <circle cx="680" cy="300" r="60" fill="#F48FB1"/>
    <g clip-path="url(#space-planet-clip)">
      <path d="M610 266 Q680 282 750 266 V282 Q680 298 610 282 Z" fill="#F06292"/>
      <path d="M610 316 Q680 332 750 316 V330 Q680 346 610 330 Z" fill="#BA68C8"/>
      <circle cx="704" cy="348" r="7" fill="#E25B8E"/><circle cx="650" cy="302" r="5" fill="#E25B8E"/>
    </g>
    <circle cx="657" cy="275" r="13" fill="#FCE4EC" opacity=".55"/>
    <g transform="rotate(-14 680 300)">
      <path d="M568 300 A112 26 0 0 0 792 300" fill="none" stroke="#FFCC80" stroke-width="13"/>
      <path d="M568 300 A112 26 0 0 0 792 300" fill="none" stroke="#FFA726" stroke-width="3"/>
      <g class="ring-lights" pointer-events="none" fill="#FFFDE7" stroke="#FFF59D" stroke-width="2">${RING_LIGHTS}</g>
      <ellipse class="hit" cx="680" cy="300" rx="118" ry="30"/>
    </g>
    <circle class="hit" cx="680" cy="300" r="62"/>`,

  // Parktaki köpek, küçültülmüş ve kasklı: ayın kucağında oturur.
  dog: `<g transform="translate(885 212) scale(.7) translate(-613 -492)">
      ${PARK.dog}
      <circle cx="664" cy="434" r="33" fill="#B3E5FC" fill-opacity=".22" stroke="#FFFFFF" stroke-width="4" stroke-opacity=".85"/>
      <path d="M641 417 Q647 407 658 404" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>
    </g>`,

  // Parktaki top, gezegenin tepesinde.
  ball: `<g transform="translate(180 -328)">${PARK.ball}</g>`,

  // Robot: anteninde ışık, ekran yüz, göğsünde üç ışık. Yürürken ve gülerken bip bip eder.
  robot: `
    <g class="beeps" pointer-events="none" stroke="#4DD0E1" stroke-width="3" fill="none" stroke-linecap="round">
      <path d="M131 344 q6 6 0 12"/><path d="M138 339 q10 11 0 22"/>
      <path d="M109 344 q-6 6 0 12"/><path d="M102 339 q-10 11 0 22"/>
    </g>
    <path d="M120 365 V354" stroke="#78909C" stroke-width="3"/>
    <circle class="beacon" cx="120" cy="350" r="5" fill="#FF5252"/>
    <g class="legs" fill="#90A4AE"><rect x="104" y="434" width="8" height="15" rx="2"/><rect x="128" y="434" width="8" height="15" rx="2"/></g>
    <rect x="97" y="447" width="20" height="8" rx="4" fill="#546E7A"/><rect x="123" y="447" width="20" height="8" rx="4" fill="#546E7A"/>
    <path d="M96 406 Q84 414 86 427 M144 406 Q156 414 154 427" stroke="#90A4AE" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="86" cy="430" r="5" fill="#FFB74D"/><circle cx="154" cy="430" r="5" fill="#FFB74D"/>
    <rect x="94" y="400" width="52" height="36" rx="9" fill="#4FC3F7"/>
    <rect x="104" y="408" width="32" height="18" rx="4" fill="#E1F5FE"/>
    <g class="lights"><circle cx="112" cy="417" r="3.5" fill="#FF5252" style="--d:0s"/><circle cx="120" cy="417" r="3.5" fill="#FFEB3B" style="--d:.13s"/><circle cx="128" cy="417" r="3.5" fill="#69F0AE" style="--d:.26s"/></g>
    <rect x="114" y="395" width="12" height="7" fill="#78909C"/>
    <rect x="89" y="373" width="6" height="14" rx="2" fill="#78909C"/><rect x="145" y="373" width="6" height="14" rx="2" fill="#78909C"/>
    <rect x="94" y="364" width="52" height="33" rx="9" fill="#CFD8DC"/>
    <rect x="100" y="369" width="40" height="23" rx="6" fill="#263238"/>
    <g class="eyes-open" fill="#4DD0E1"><circle cx="111" cy="378" r="4"/><circle cx="129" cy="378" r="4"/></g>
    <g class="happy-eyes" pointer-events="none" stroke="#4DD0E1" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M107 380 q4 -6 8 0"/><path d="M125 380 q4 -6 8 0"/></g>
    <path class="mouth" d="M114 386 H126" stroke="#4DD0E1" stroke-width="2.4" stroke-linecap="round"/>
    <path class="grin" pointer-events="none" d="M112 384 q8 7 16 0" stroke="#4DD0E1" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <g class="blush" pointer-events="none" fill="#FF80AB"><rect x="102" y="384" width="6" height="3" rx="1.5"/><rect x="132" y="384" width="6" height="3" rx="1.5"/></g>`,

  // Erzak kutusu: üstü açık, içi görünür. İçindeki nesnenin ön kenarın altı kesilir.
  box: `
    <polygon points="50,455 68,438 208,438 190,455" fill="#5D4037"/>
    <polygon points="190,455 208,438 208,518 190,535" fill="#C0702F"/>
    <polygon points="50,455 68,438 44,423 26,440" fill="#F0A75A"/>
    <polygon points="190,455 208,438 232,446 214,464" fill="#F0A75A"/>
    <rect x="50" y="455" width="140" height="80" rx="3" fill="#E8953F"/>
    <rect x="50" y="455" width="140" height="6" fill="#F4B76E"/>
    <rect x="112" y="461" width="16" height="74" fill="#D9822F"/>
    <polygon points="${starPoints(84, 499, 15)}" fill="#FFEB3B" stroke="#FFF59D" stroke-width="2" stroke-linejoin="round"/>
    <path d="M160 516 v-26 m-8 8 l8 -8 l8 8" stroke="#8D4F1C" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,

  // Uzaylı: yeşil, iki antenli, kocaman gözlü. Roketin altında durur; zıplarsa kafasını vurur.
  alien: `
    <g class="dizzy" pointer-events="none" fill="#FFEB3B">
      <polygon points="${starPoints(294, 428, 6)}"/><polygon points="${starPoints(366, 424, 6)}"/><polygon points="${starPoints(372, 446, 4.5)}"/>
    </g>
    <g class="antennae">
      <path d="M320 424 Q310 414 300 409 M340 424 Q350 414 360 409" stroke="#7CB342" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="299" cy="408" r="4.5" fill="#F06292"/><circle cx="361" cy="408" r="4.5" fill="#F06292"/>
    </g>
    <ellipse cx="318" cy="486" rx="10" ry="4.5" fill="#558B2F"/><ellipse cx="342" cy="486" rx="10" ry="4.5" fill="#558B2F"/>
    <ellipse cx="309" cy="464" rx="5" ry="10" fill="#8BC34A" transform="rotate(35 309 464)"/>
    <ellipse cx="351" cy="464" rx="5" ry="10" fill="#8BC34A" transform="rotate(-35 351 464)"/>
    <circle cx="330" cy="467" r="19" fill="#8BC34A"/>
    <circle cx="330" cy="471" r="10" fill="#C5E1A5"/>
    <ellipse cx="330" cy="440" rx="25" ry="21" fill="#9CCC65"/>
    <circle cx="315" cy="428" r="3" fill="#7CB342"/><circle cx="346" cy="425" r="2.5" fill="#7CB342"/><circle cx="351" cy="438" r="2" fill="#7CB342"/>
    <g class="eyes-open">
      <ellipse cx="321" cy="439" rx="6.5" ry="7.5" fill="#FFFFFF"/><ellipse cx="339" cy="439" rx="6.5" ry="7.5" fill="#FFFFFF"/>
      <circle cx="322" cy="441" r="3.4" fill="#1A1A1A"/><circle cx="340" cy="441" r="3.4" fill="#1A1A1A"/>
      <circle cx="323.2" cy="439.6" r="1.1" fill="#FFFFFF"/><circle cx="341.2" cy="439.6" r="1.1" fill="#FFFFFF"/>
    </g>
    <g class="happy-eyes" pointer-events="none" stroke="#33691E" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M315 441 q6 -7 12 0"/><path d="M333 441 q6 -7 12 0"/></g>
    <g class="blush" pointer-events="none" fill="#F48FB1"><ellipse cx="312" cy="450" rx="4.5" ry="2.6"/><ellipse cx="348" cy="450" rx="4.5" ry="2.6"/></g>
    <path class="mouth" d="M325 451 q5 4 10 0" stroke="#33691E" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path class="grin" pointer-events="none" d="M320 449 h20 q-2 11 -10 11 q-8 0 -10 -11 z" fill="#33691E"/>`,

  // Roket: ayaklarının üstünde durur. Uçan parçalar .ship'te; duman (.puffs) yerde kalır.
  // Lomboz gerçek bir delik: içerideki nesne arkadan, kabin arka plandan görünür.
  rocket: `
    <g class="ship">
      <g class="flame" pointer-events="none">
        <path d="M304 399 Q330 482 356 399 Z" fill="#FF7043"/>
        <path d="M314 399 Q330 455 346 399 Z" fill="#FFD54F"/>
      </g>
      <g class="struts">
        <path d="M246 378 L230 483 M414 378 L430 483" stroke="#90A4AE" stroke-width="7" stroke-linecap="round"/>
        <ellipse cx="230" cy="487" rx="15" ry="4.5" fill="#78909C"/><ellipse cx="430" cy="487" rx="15" ry="4.5" fill="#78909C"/>
      </g>
      <polygon points="312,376 348,376 358,399 302,399" fill="#607D8B"/>
      <rect x="300" y="396" width="60" height="6" rx="3" fill="#455A64"/>
      <path d="M273 294 Q234 326 226 394 L273 372 Z M387 294 Q426 326 434 394 L387 372 Z" fill="#E53935"/>
      <path fill-rule="evenodd" fill="#ECEFF1" d="M270 160 H390 V358 Q390 378 370 378 H290 Q270 378 270 358 Z
        M${PORT.x - PORT.r} ${PORT.y} a${PORT.r} ${PORT.r} 0 1 0 ${2 * PORT.r} 0 a${PORT.r} ${PORT.r} 0 1 0 ${-2 * PORT.r} 0 Z"/>
      <path d="M372 160 H390 V358 Q390 378 370 378 H372 Z" fill="#CFD8DC"/>
      <rect x="270" y="304" width="120" height="16" fill="#EF5350"/>
      <circle cx="292" cy="350" r="4" fill="#B0BEC5"/><circle cx="368" cy="350" r="4" fill="#B0BEC5"/>
      <path d="M270 166 Q270 114 330 82 Q390 114 390 166 Z" fill="#EF5350"/>
      <path d="M298 132 Q310 106 330 94" stroke="#FF8A80" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="${PORT.x}" cy="${PORT.y}" r="${PORT.r + 4}" fill="none" stroke="#78909C" stroke-width="8"/>
      <g fill="#CFD8DC"><circle cx="330" cy="194" r="2"/><circle cx="368" cy="232" r="2"/><circle cx="330" cy="270" r="2"/><circle cx="292" cy="232" r="2"/></g>
      <circle cx="${PORT.x}" cy="${PORT.y}" r="${PORT.r}" fill="#B3E5FC" opacity=".14" pointer-events="none"/>
      <path d="M309 215 Q317 204 330 202" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75" pointer-events="none"/>
    </g>
    <g class="puffs" pointer-events="none" fill="#EDE7F6">${PUFFS}</g>`,

  // Astronot: beyaz giysi, yüzü camın arkasından gülümser. Süzülürken el sallar.
  astronaut: `
    <rect x="824" y="416" width="52" height="54" rx="10" fill="#B0BEC5"/>
    <g class="legs"><rect x="834" y="466" width="15" height="32" rx="5" fill="#ECEFF1"/><rect x="851" y="466" width="15" height="32" rx="5" fill="#ECEFF1"/></g>
    <rect x="829" y="495" width="21" height="10" rx="4" fill="#78909C"/><rect x="850" y="495" width="21" height="10" rx="4" fill="#78909C"/>
    <path d="M834 430 Q820 444 819 460" stroke="#ECEFF1" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="819" cy="463" r="7" fill="#FF8A65"/>
    <rect x="828" y="418" width="44" height="54" rx="14" fill="#FAFAFA"/>
    <rect x="828" y="458" width="44" height="7" fill="#CFD8DC"/>
    <rect x="839" y="429" width="22" height="16" rx="3" fill="#90A4AE"/>
    <circle cx="845" cy="437" r="2.6" fill="#FF5252"/><circle cx="851" cy="437" r="2.6" fill="#FFEB3B"/><circle cx="857" cy="437" r="2.6" fill="#40C4FF"/>
    <g class="arm">
      <path d="M866 430 Q880 442 884 456" stroke="#ECEFF1" stroke-width="13" fill="none" stroke-linecap="round"/>
      <circle cx="885" cy="459" r="7" fill="#FF8A65"/>
    </g>
    <rect x="871" y="384" width="5" height="12" rx="2" fill="#B0BEC5"/>
    <circle cx="850" cy="401" r="26" fill="#FAFAFA"/>
    <circle cx="850" cy="404" r="16" fill="#FFCC80"/>
    <path d="M836 398 Q840 386 850 386 Q861 386 864 398 Q856 392 850 393 Q842 392 836 398 Z" fill="#6D4C41"/>
    <circle cx="845" cy="403" r="2.2" fill="#3E2723"/><circle cx="855" cy="403" r="2.2" fill="#3E2723"/>
    <path d="M845 410 q5 4 10 0" stroke="#3E2723" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="850" cy="403" rx="20" ry="17" fill="#4FC3F7" opacity=".3"/>
    <ellipse cx="850" cy="403" rx="20" ry="17" fill="none" stroke="#90A4AE" stroke-width="3"/>
    <path d="M836 396 Q839 389 846 387" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,

  // Parktaki kedi, kask takmış, havada süzülüyor.
  cat: `<g transform="translate(-5 -160)">
      ${PARK.cat}
      <circle cx="466" cy="387" r="27" fill="#B3E5FC" fill-opacity=".22" stroke="#FFFFFF" stroke-width="3" stroke-opacity=".85"/>
      <path d="M448 375 Q453 366 462 364" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>
    </g>`,
};

const BACKGROUND = `
  <defs>
    <linearGradient id="space-sky" x2="0" y2="1">
      <stop stop-color="#12143A"/><stop offset=".7" stop-color="#2B2460"/><stop offset="1" stop-color="#3D2F72"/>
    </linearGradient>
    <radialGradient id="space-nebula">
      <stop offset="0" stop-color="#8E5DB8" stop-opacity=".45"/><stop offset=".6" stop-color="#5C4A9E" stop-opacity=".18"/>
      <stop offset="1" stop-color="#5C4A9E" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="space-moonglow">
      <stop offset=".3" stop-color="#FFFBE0" stop-opacity=".8"/><stop offset=".7" stop-color="#FFF6C4" stop-opacity=".3"/>
      <stop offset="1" stop-color="#FFF6C4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="space-planetglow">
      <stop offset=".4" stop-color="#FFD6E8" stop-opacity=".85"/><stop offset=".75" stop-color="#F8BBD0" stop-opacity=".3"/>
      <stop offset="1" stop-color="#F8BBD0" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="space-planet-clip"><circle cx="680" cy="300" r="60"/></clipPath>
    ${IN_CLIPS}
  </defs>
  <rect width="1000" height="600" fill="url(#space-sky)"/>
  <ellipse cx="560" cy="170" rx="320" ry="120" fill="url(#space-nebula)"/>
  <ellipse cx="150" cy="300" rx="200" ry="80" fill="url(#space-nebula)"/>
  ${DUST}
  <g class="space-cabin">
    <circle cx="${PORT.x}" cy="${PORT.y}" r="${PORT.r + 2}" fill="#2B3A78"/>
    <circle cx="${PORT.x - 8}" cy="${PORT.y - 8}" r="${PORT.r - 12}" fill="#33468C"/>
    <rect x="${PORT.x - 26}" y="${PORT.y + 18}" width="52" height="16" rx="4" fill="#3F51A8"/>
    <circle cx="${PORT.x - 14}" cy="${PORT.y + 25}" r="2.5" fill="#FF5252"/><circle cx="${PORT.x}" cy="${PORT.y + 25}" r="2.5" fill="#FFEB3B"/><circle cx="${PORT.x + 14}" cy="${PORT.y + 25}" r="2.5" fill="#69F0AE"/>
  </g>
  <path d="M0 474 C 150 458 300 466 450 474 C 620 482 790 462 1000 470 V600 H0 Z" fill="#A49CCB"/>
  <path d="M0 474 C 150 458 300 466 450 474 C 620 482 790 462 1000 470" fill="none" stroke="#C2BBE4" stroke-width="4"/>
  <path d="M0 528 C 230 512 520 536 1000 516 V600 H0 Z" fill="#B3ABD8"/>
  <g fill="#8C84B8">
    <ellipse cx="560" cy="505" rx="48" ry="11"/><ellipse cx="720" cy="566" rx="34" ry="8"/><ellipse cx="300" cy="566" rx="40" ry="9"/>
    <ellipse cx="955" cy="498" rx="26" ry="6"/><ellipse cx="470" cy="582" rx="22" ry="5"/><ellipse cx="40" cy="500" rx="20" ry="5"/>
  </g>
  <g fill="none" stroke="#CEC8EC" stroke-width="3" stroke-linecap="round">
    <path d="M514 509 Q560 520 606 509"/><path d="M688 570 Q720 578 752 570"/><path d="M262 570 Q300 579 338 570"/><path d="M931 502 Q955 508 979 502"/>
  </g>
  <g fill="#958DC2"><circle cx="640" cy="536" r="5"/><circle cx="420" cy="520" r="4"/><circle cx="890" cy="560" r="6"/><circle cx="215" cy="560" r="4"/></g>`;

export const SVG = buildSceneSvg({ id: 'space', label: 'Uzay', background: BACKGROUND, art: ART });
