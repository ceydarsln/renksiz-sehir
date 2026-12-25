// @ts-check
// Yuva çizimi: Deniz altı (underwater). Kuralları src/core/slots/underwater.js'te.
//
// Güneşli bir deniz dibi. Tepede gökyüzü ve su yüzü: sahilin teknesi orada yüzer, güneş sağda.
// Suyun içinde solda gülümseyen bir köpek balığı, ortada şarkı söyleyen büyük balina, sağda
// kaplumbağa. Dipte solda büyük kaya: üstünde deniz yıldızı, altındaki oyukta yengeç (sahilin
// yengeci), arkasında başı görünen ahtapot. Ortada parktaki balık, sağda hazine sandığı ve istiridye.
//
// "in" (sandığın / teknenin içinde): taşınan öne çizilir ama kenarın altında kalan kısmı kesilir
// (oda sahnesindeki yöntem). Kesme çizgileri IN_CLIPS'te, kullanımı styles/underwater.css'te.
// Sandığın içinde biri varsa sandık açık görünür (kapağı kimsenin üstüne kapanmaz).
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** "in" yerlerinde ayak, kenar çizgisinin bu kadar altında durur; boy en fazla IN_MAXH. */
const IN_DEPTH = 12;
const IN_MAXH = 50;
/** Sandığın ön duvarının üst kenarı ve teknenin küpeştesi. */
const CHEST_EDGE = 478;
const BOAT_EDGE = 96;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: deniz yıldızı kayanın üstünde (rock:on 0), yengeç kayanın altındaki oyukta (rock:under 0),
 * ahtapot kayanın arkasında (rock:behind 0; başı kayanın üstünden görünür).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    fish: { foot: [455, 348], h: 35 },
    octopus: { foot: [275, 382], h: 106 },
    crab: { foot: [207, 545], h: 50 },
    star: { foot: [190, 366], h: 57 },
    turtle: { foot: [835, 408], h: 106 },
    shell: { foot: [875, 578], h: 60 },
  },
  spots: {
    'rock:on': { at: [190, 366], z: 'front', maxH: 64, spread: 66 },
    'rock:under': { at: [207, 545], z: 'front', maxH: 50, spread: 46 },
    'rock:behind': { at: [275, 382], z: 'back', maxH: 80, spread: 62 },
    'treasure:in': { at: [665, CHEST_EDGE + IN_DEPTH], z: 'front', maxH: IN_MAXH, spread: 40 },
    'boat:in': { at: [330, BOAT_EDGE + IN_DEPTH], z: 'front', maxH: IN_MAXH, spread: 44 },
  },
  // Balina suyun yüzüne fırlayıp geri düşer: genel zıplamadan uzun.
  durations: { 'act-hide': 2600, 'act-jump': 2000 },
};

/** Her taşınan için kendi çizim koordinatlarında "kenarın üstü" bölgesi (treasure:in ve boat:in aynı ölçekte). */
const IN_CLIPS = Object.entries(LAYOUT.movers)
  .map(([id, m]) => {
    const s = Math.min(1, IN_MAXH / m.h);
    const cut = m.foot[1] - IN_DEPTH / s;
    return `<clipPath id="underwater-in-${id}"><rect x="-1000" y="-1000" width="3000" height="${(cut + 1000).toFixed(1)}"/></clipPath>`;
  })
  .join('');

/** Beş kollu yıldızın köşeleri (bir kolu yukarıda). */
function starPoints(cx, cy, R, r) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const d = k % 2 ? r : R;
    pts.push(`${(cx + d * Math.cos(a)).toFixed(1)},${(cy + d * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Müzik notası (balinanın şarkısı); dış grup yerleştirir, içteki .note (dx, dy) yönünde süzülür. */
function note(x, y, d, dx, dy, flip = false) {
  const tail = flip ? 'M6 -2 V -22 h 12 V -4' : 'M6 -2 V -24 q 9 3 11 12';
  return `<g transform="translate(${x} ${y}) scale(1.3)"><g class="note" style="--d:${d}s;--dx:${dx}px;--dy:${dy}px">
      <ellipse cx="0" cy="0" rx="7" ry="5.2" transform="rotate(-20)" fill="#FFFFFF"/>${flip ? '<ellipse cx="12" cy="-2" rx="7" ry="5.2" transform="rotate(-20 12 -2)" fill="#FFFFFF"/>' : ''}
      <path d="${tail}" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
}

/** Dört köşeli parıltı (sandık açılınca). */
function glint(x, y, d, k = 1) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><path class="glint" style="--d:${d}s" d="M0 -11 L 2.6 -2.6 L 11 0 L 2.6 2.6 L 0 11 L -2.6 2.6 L -11 0 L -2.6 -2.6 Z" fill="#FFFDE7"/></g>`;
}

/** Deniz yosunu: dipten yukarı kıvrılan şerit. */
function weed(x, y, h, color, lean = 1) {
  const q = 12 * lean;
  let d = `M${x} ${y}`;
  for (let i = 0; i < Math.round(h / 40); i++) d += ` q ${q} -20 0 -40`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
}

const BACKGROUND = `
  <defs>
    <linearGradient id="underwater-sea" x2="0" y2="1">
      <stop offset="0" stop-color="#5CC8F0"/><stop offset="1" stop-color="#2479B5"/>
    </linearGradient>
    ${IN_CLIPS}
  </defs>
  <rect width="1000" height="600" fill="url(#underwater-sea)"/>
  <path d="M0 0 H1000 V116${' q-25 -8 -50 0'.repeat(20)} Z" fill="#C4EBFF"/>
  <g fill="#FFFFFF" opacity=".8">
    <ellipse cx="110" cy="44" rx="40" ry="13"/><ellipse cx="140" cy="36" rx="26" ry="12"/>
    <ellipse cx="610" cy="54" rx="46" ry="12"/><ellipse cx="640" cy="46" rx="24" ry="11"/>
  </g>
  <path d="M0 116 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#E8F8FF" stroke-width="4"/>
  <g fill="#FFFFFF" opacity=".08">
    <polygon points="700,118 740,118 520,600 430,600"/><polygon points="940,118 970,118 860,600 800,600"/>
    <polygon points="160,118 190,118 90,600 30,600"/>
  </g>
  <g class="sunbeams" fill="#FFF9C4" pointer-events="none">
    <polygon points="840,118 878,118 660,600 560,600" opacity=".42"/>
    <polygon points="890,118 916,118 800,600 735,600" opacity=".36"/>
    <polygon points="780,118 806,118 470,600 405,600" opacity=".3"/>
  </g>
  <g fill="none" stroke="#E1F5FE" stroke-width="2.5" opacity=".7">
    <circle cx="380" cy="200" r="6"/><circle cx="390" cy="176" r="4"/><circle cx="382" cy="158" r="3"/>
    <circle cx="960" cy="300" r="5"/><circle cx="952" cy="278" r="3.5"/>
    <circle cx="560" cy="420" r="5"/><circle cx="566" cy="398" r="3"/>
  </g>
  <path d="M0 505 C 120 490 230 498 330 508 C 430 520 520 488 640 492 C 760 496 860 518 1000 500 V600 H0Z" fill="#F3D9A4"/>
  <path d="M0 556 C 200 538 400 566 600 552 S 900 544 1000 560 V600 H0Z" fill="#EBCB8B"/>
  <g fill="#DDB874">
    <circle cx="420" cy="540" r="4"/><circle cx="436" cy="548" r="3"/><circle cx="560" cy="580" r="4"/>
    <circle cx="770" cy="560" r="3"/><circle cx="960" cy="584" r="4"/><circle cx="40" cy="578" r="3"/>
  </g>
  ${weed(22, 560, 200, '#2E9E5B', 1)}${weed(40, 566, 120, '#45B36B', -1)}
  ${weed(400, 530, 120, '#2E9E5B', -1)}${weed(418, 536, 80, '#45B36B', 1)}
  ${weed(560, 512, 120, '#45B36B', 1)}
  ${weed(950, 540, 200, '#2E9E5B', -1)}${weed(972, 548, 120, '#45B36B', 1)}
  <g fill="none" stroke="#FF8A80" stroke-width="10" stroke-linecap="round">
    <path d="M480 520 V 470 M480 492 q -18 -6 -20 -30 M480 484 q 16 -4 18 -26 M498 458 v -10 M460 462 v -8"/>
  </g>
  <g fill="none" stroke="#FFB74D" stroke-width="9" stroke-linecap="round">
    <path d="M800 530 V 486 M800 506 q -16 -6 -18 -28 M800 498 q 14 -6 16 -28 M816 470 v -8"/>
  </g>
  <g fill="#C7A16A">
    <ellipse cx="750" cy="534" rx="14" ry="7"/><ellipse cx="380" cy="560" rx="10" ry="5"/>
  </g>`;

/** Nesne çizimleri; sıra = çizim sırası (alttan üste). */
const ART = {
  // Parktaki güneş, küçülüp gökyüzünün sağ köşesine çekilmiş.
  sun: `<g transform="translate(900 58) scale(.6) translate(-880 -105)">${PARK.sun}</g>`,

  // Sahildeki teknenin ta kendisi; teknenin altı suyun içinde kalır.
  boat: `<g transform="translate(-295 -198)"><g class="bob">
    <line x1="625" y1="298" x2="625" y2="204" stroke="#5D4037" stroke-width="5"/>
    <path d="M625 204 l17 5 l-17 5z" fill="#E53935"/>
    <polygon points="630,212 630,290 688,290" fill="#FFFFFF"/>
    <polygon points="630,250 658.3,250 667.2,262 630,262" fill="#FFB300"/>
    <polygon points="620,222 620,290 582,290" fill="#E3F2FD"/>
    <path d="M558 298 L 692 298 L 672 330 L 578 330 Z" fill="#D84315"/>
    <polygon points="568,314 682,314 672,330 578,330" fill="#5CC8F0" opacity=".45"/>
    <rect x="556" y="294" width="138" height="8" rx="3" fill="#6D4C41"/>
    <path d="M546 314 q 79 7 158 0" fill="none" stroke="#E8F8FF" stroke-width="4" stroke-linecap="round"/></g></g>`,

  whale: `
    <g class="splash" pointer-events="none">
      <path d="M550 120 q 10 -36 26 -6 q 10 -50 28 -6 q 12 -60 32 -2 q 12 -54 30 0 q 12 -60 32 2 q 10 -48 28 6 q 8 -36 24 8 Z" fill="#E8F8FF"/>
      <g fill="#E8F8FF"><circle cx="544" cy="86" r="6"/><circle cx="574" cy="58" r="5"/><circle cx="640" cy="40" r="6"/><circle cx="716" cy="38" r="5"/><circle cx="772" cy="60" r="6"/><circle cx="800" cy="92" r="5"/></g>
    </g>
    <g class="w-body">
      <path d="M842 214 C 858 190 872 170 900 160 C 894 182 886 198 874 210 C 894 210 914 220 924 236 C 898 238 870 232 846 222 Z" fill="#3F7FBF"/>
      <path d="M492 222 C 490 176 540 150 612 150 C 700 150 770 180 852 214 C 820 236 780 258 730 270 C 670 286 590 292 545 278 C 510 266 494 248 492 222 Z" fill="#4A90D9"/>
      <path d="M498 238 C 520 268 580 284 640 282 C 700 280 745 266 775 252 C 720 262 640 266 580 258 C 540 252 512 246 498 238 Z" fill="#B3DDF5"/>
      <path d="M545 262 q 50 10 110 8 M565 272 q 40 6 80 4" stroke="#8CC4E8" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g fill="#6AA8E6"><circle cx="660" cy="178" r="7"/><circle cx="690" cy="190" r="5"/><circle cx="640" cy="196" r="4"/><circle cx="720" cy="200" r="4"/></g>
      <path d="M600 262 C 610 290 630 304 652 306 C 640 290 632 274 630 260 Z" fill="#3F7FBF"/>
      <path d="M596 156 q 8 -4 16 0" stroke="#2F6FAF" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="540" cy="210" r="7" fill="#1A1A1A"/><circle cx="542.5" cy="207.5" r="2.4" fill="#FFFFFF"/>
      <path d="M500 232 q 24 12 52 6" stroke="#1F4E79" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse class="w-mouth" cx="514" cy="238" rx="10" ry="8" fill="#1F4E79" pointer-events="none"/>
      <ellipse cx="560" cy="232" rx="9" ry="5" fill="#F48FB1" opacity=".6"/>
    </g>
    <g class="notes" pointer-events="none">
      ${note(486, 222, 0, -30, -70)}${note(470, 240, 0.25, -70, -30, true)}${note(480, 206, 0.5, 0, -80)}${note(466, 232, 0.75, -60, -66, true)}
    </g>
`,

  shark: `
    <path class="s-tail" d="M72 200 L 30 164 Q 42 200 30 238 Z" fill="#78909C"/>
    <path d="M136 166 C 140 150 152 134 172 126 C 168 142 170 158 180 170 Z" fill="#78909C"/>
    <path d="M64 202 C 90 174 150 162 200 168 C 236 172 258 190 264 206 C 258 224 232 238 196 242 C 140 246 90 232 64 202 Z" fill="#90A4AE"/>
    <path d="M84 212 C 120 234 180 240 222 230 C 240 226 254 218 262 210 C 236 220 200 224 160 222 C 124 220 100 216 84 212 Z" fill="#ECEFF1"/>
    <path d="M150 228 C 150 244 140 258 124 266 C 150 264 168 250 176 234 Z" fill="#78909C"/>
    <path d="M192 194 q -4 10 0 20 M200 192 q -4 10 0 20 M208 192 q -4 10 0 20" stroke="#607D8B" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="232" cy="191" r="6" fill="#1A1A1A"/><circle cx="234.5" cy="188.5" r="2" fill="#FFFFFF"/>
    <path d="M224 183 q 8 -6 16 -2" stroke="#546E7A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M224 214 q 18 12 38 -4" stroke="#37474F" stroke-width="3" fill="#FFFFFF" stroke-linecap="round"/>
    <path d="M230 218 l 3 5 l 3 -4 l 3 5 l 3 -4 l 3 4 l 3 -5 l 3 4" stroke="#B0BEC5" stroke-width="1.5" fill="none" stroke-linejoin="round"/>`,

  // Kaplumbağa sola yüzer. Saklanırken baş ve yüzgeçler kabuğun altına çekilir: önce onlar çizilir.
  turtle: `
    <path class="t-f1" d="M818 336 C 806 318 790 306 772 302 C 780 318 794 332 812 344 Z" fill="#689F38"/>
    <path class="t-f3" d="M896 368 C 912 376 922 388 924 400 C 908 398 894 388 886 376 Z" fill="#7CB342"/>
    <g class="t-head">
      <path d="M810 356 C 798 348 786 340 772 340 C 756 340 746 350 748 361 C 750 372 762 376 776 372 C 788 370 798 366 812 366 Z" fill="#9CCC65"/>
      <circle cx="764" cy="352" r="3.6" fill="#1A1A1A"/><circle cx="765.4" cy="350.6" r="1.2" fill="#FFFFFF"/>
      <path d="M752 364 q 6 5 14 2" stroke="#33691E" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M800 368 C 800 326 828 306 860 306 C 894 306 918 330 918 368 Z" fill="#8D6E63"/>
    <g fill="#A1887F">
      <path d="M842 322 L 860 315 L 878 322 L 878 344 L 860 352 L 842 344 Z"/>
      <path d="M812 360 L 818 340 L 836 330 L 838 348 L 830 362 Z"/>
      <path d="M884 330 L 902 340 L 910 360 L 890 362 L 882 348 Z"/>
    </g>
    <path d="M794 368 H 924" stroke="#6D4C41" stroke-width="8" stroke-linecap="round"/>
    <path d="M804 372 C 830 384 892 384 916 372 Z" fill="#DCE775"/>
    <path class="t-f2" d="M826 372 C 816 392 798 404 778 408 C 790 394 802 382 812 370 Z" fill="#7CB342"/>`,

  // Parktaki balık, burada daha iri. .f-flop: teknenin içine düşerse çırpınır.
  fish: `<g class="f-flop"><g transform="translate(455 330) scale(1.6) translate(-872 -519)">${PARK.fish}</g></g>`,

  // Kayanın arkasında: başı görünür, kolları kayanın ardında kalır. Saklanırken mürekkep püskürtür.
  octopus: `<g transform="translate(0 -12)">
    <g class="ink" pointer-events="none" fill="#3B2A5A">
      <circle cx="275" cy="320" r="30"/><circle cx="244" cy="300" r="20"/><circle cx="306" cy="298" r="22"/>
      <circle cx="270" cy="282" r="18"/><circle cx="296" cy="334" r="16"/><circle cx="250" cy="336" r="15"/>
    </g>
    <g class="o-body">
      <g fill="none" stroke="#AB47BC" stroke-width="10" stroke-linecap="round">
        <path d="M252 360 q -16 10 -14 22 q 2 9 -9 10"/><path d="M262 364 q -6 14 -2 26"/>
        <path d="M271 366 q 0 14 -4 26"/><path d="M280 366 q 2 14 6 26"/>
        <path d="M289 364 q 8 12 4 26"/><path d="M298 360 q 16 10 14 22 q -2 9 9 10"/>
      </g>
      <path d="M241 330 C 241 300 257 288 275 288 C 293 288 309 300 309 330 C 309 350 301 362 291 368 L 259 368 C 249 362 241 350 241 330 Z" fill="#BA68C8"/>
      <g fill="#CE93D8"><circle cx="262" cy="302" r="5"/><circle cx="290" cy="300" r="4"/><circle cx="276" cy="296" r="3"/></g>
      <circle cx="263" cy="326" r="9" fill="#FFFFFF"/><circle cx="287" cy="326" r="9" fill="#FFFFFF"/>
      <circle cx="265" cy="328" r="4.5" fill="#1A1A1A"/><circle cx="289" cy="328" r="4.5" fill="#1A1A1A"/>
      <ellipse cx="253" cy="342" rx="6" ry="4" fill="#F48FB1" opacity=".7"/><ellipse cx="297" cy="342" rx="6" ry="4" fill="#F48FB1" opacity=".7"/>
      <path d="M267 344 q 8 7 16 0" stroke="#6A1B9A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g></g>`,

  rock: `
    <path d="M50 548 C 38 470 58 400 120 376 C 160 362 250 360 300 370 C 350 382 372 440 364 548 Z" fill="#7E8C99"/>
    <path d="M118 392 C 150 376 190 370 226 370 C 200 378 160 390 134 410 Z" fill="#A3B1BD"/>
    <path d="M54 500 C 120 520 300 522 366 500 L 364 548 H 50 Z" fill="#6B7884"/>
    <path d="M150 548 C 150 508 172 486 207 486 C 242 486 264 508 264 548 Z" fill="#37424D"/>
    <path d="M300 420 q 20 6 30 24 M90 440 q -10 16 -8 34" stroke="#6B7884" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#5DAE6B"><ellipse cx="128" cy="380" rx="16" ry="6"/><ellipse cx="318" cy="378" rx="14" ry="5"/><ellipse cx="342" cy="452" rx="8" ry="12"/></g>
    <g fill="#D7DEE4"><circle cx="100" cy="470" r="5"/><circle cx="112" cy="480" r="4"/><circle cx="312" cy="470" r="5"/><circle cx="300" cy="482" r="3.5"/></g>`,

  // Deniz yıldızı kayanın üstünde. Parlarken çevresinde sarı bir hale belirir.
  star: `
    <circle class="halo" cx="190" cy="338" r="44" fill="#FFF59D" pointer-events="none"/>
    <circle class="hit" cx="190" cy="338" r="34"/>
    <polygon points="${starPoints(190, 340, 28, 14)}" fill="#FF8A65" stroke="#FF8A65" stroke-width="6" stroke-linejoin="round"/>
    <g fill="#FFCCBC"><circle cx="190" cy="318" r="2.4"/><circle cx="208" cy="333" r="2.4"/><circle cx="172" cy="333" r="2.4"/><circle cx="200" cy="356" r="2.4"/><circle cx="180" cy="356" r="2.4"/></g>
    <circle cx="184" cy="337" r="2.6" fill="#1A1A1A"/><circle cx="196" cy="337" r="2.6" fill="#1A1A1A"/>
    <path d="M185 344 q 5 4 10 0" stroke="#BF360C" stroke-width="2" fill="none" stroke-linecap="round"/>`,

  // Sahildeki yengeç, kayanın altındaki oyukta. Kazarken kum uçurur.
  crab: `<g transform="translate(207 545) scale(.8) translate(-380 -568)">
    <g class="sand" fill="#E6C27E" pointer-events="none">
      <circle cx="352" cy="564" r="5" style="--d:0s"/><circle cx="366" cy="568" r="4" style="--d:.12s"/>
      <circle cx="396" cy="566" r="5" style="--d:.24s"/><circle cx="408" cy="568" r="4" style="--d:.06s"/>
      <circle cx="380" cy="570" r="4" style="--d:.18s"/>
    </g>
    <g stroke="#C62828" stroke-width="4" stroke-linecap="round" fill="none" class="legs">
      <path d="M358 548 l-18 10 M360 556 l-15 14 M402 548 l18 10 M400 556 l15 14"/>
    </g>
    <path d="M362 536 L 346 524 M398 536 L 414 524" stroke="#E53935" stroke-width="6" stroke-linecap="round"/>
    <circle cx="342" cy="518" r="11" fill="#E53935"/><circle cx="418" cy="518" r="11" fill="#E53935"/>
    <path d="M334 512 l9 5 M426 512 l-9 5" stroke="#8E1B1B" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="380" cy="544" rx="27" ry="16" fill="#E53935"/>
    <path d="M372 532 v-12 M388 532 v-12" stroke="#C62828" stroke-width="3"/>
    <circle cx="372" cy="518" r="4.5" fill="#FFFFFF"/><circle cx="388" cy="518" r="4.5" fill="#FFFFFF"/>
    <circle cx="372" cy="518" r="2.2" fill="#1A1A1A"/><circle cx="388" cy="518" r="2.2" fill="#1A1A1A"/>
    <path d="M374 550 q6 4 12 0" stroke="#7F0000" stroke-width="2" fill="none"/></g>`,

  // Hazine sandığı. Açılınca kapak kalkar, altınlar görünür, ışık ve parıltı saçılır.
  treasure: `
    <g class="opened" pointer-events="none">
      <path class="gleam" d="M665 470 L 588 360 L 622 352 Z M665 470 L 650 340 L 680 340 Z M665 470 L 708 352 L 742 360 Z" fill="#FFF59D" opacity=".7"/>
      <path class="lid" d="M604 478 L 610 418 C 636 410 694 410 720 418 L 726 478 Z" fill="#6D3514" stroke="#F9A825" stroke-width="5" stroke-linejoin="round"/>
      <path d="M600 478 L 608 466 H 722 L 730 478 Z" fill="#3E2010"/>
      <path d="M606 478 C 618 458 640 452 665 454 C 690 452 712 458 724 478 Z" fill="#FFC83D"/>
      <g fill="#FFE082" stroke="#E0A800" stroke-width="2">
        <circle cx="628" cy="468" r="7"/><circle cx="668" cy="460" r="7"/><circle cx="700" cy="468" r="7"/><circle cx="648" cy="472" r="6"/>
      </g>
      <path d="M684 452 l 8 8 l -8 8 l -8 -8 Z" fill="#E53935"/><path d="M640 455 l 6 6 l -6 6 l -6 -6 Z" fill="#29B6F6"/>
      <g class="glints">${glint(612, 430, 0)}${glint(718, 424, 0.15)}${glint(642, 398, 0.3, 0.8)}${glint(694, 392, 0.2, 0.9)}</g>
    </g>
    <g class="closed">
      <path d="M598 478 V 464 C 598 442 622 434 665 434 C 708 434 732 442 732 464 V 478 Z" fill="#A0522D"/>
      <path d="M600 462 C 620 452 710 452 730 462" stroke="#7B3F1E" stroke-width="3" fill="none"/>
      <rect x="616" y="437" width="10" height="41" fill="#F9A825"/><rect x="704" y="437" width="10" height="41" fill="#F9A825"/>
    </g>
    <rect x="600" y="478" width="130" height="67" rx="6" fill="#B5652B"/>
    <path d="M604 500 H 726 M604 522 H 726" stroke="#8D4A1C" stroke-width="3"/>
    <rect x="616" y="478" width="10" height="67" fill="#F9A825"/><rect x="704" y="478" width="10" height="67" fill="#F9A825"/>
    <rect x="596" y="474" width="138" height="9" rx="3" fill="#F9A825"/>
    <rect x="652" y="484" width="26" height="24" rx="5" fill="#FFD54F" stroke="#E0A800" stroke-width="2"/>
    <path d="M665 491 v 8" stroke="#5D4037" stroke-width="4" stroke-linecap="round"/>`,

  // İstiridye kumda. Açılınca üst kabuğu kalkar, içinde inci parlar.
  shell: `
    <path d="M843 558 C 846 572 860 578 875 578 C 890 578 904 572 907 558 Z" fill="#EC407A"/>
    <g class="opened" pointer-events="none">
      <path d="M845 558 C 860 549 890 549 905 558 C 890 567 860 567 845 558 Z" fill="#FCE4EC"/>
      <g class="pearl"><circle cx="875" cy="552" r="9" fill="#FFFFFF" stroke="#F8BBD0" stroke-width="2"/><circle cx="872" cy="549" r="3" fill="#E3F2FD"/></g>
      <g class="valve-up">
        <path d="M845 540 C 840 514 858 500 875 500 C 892 500 910 514 905 540 C 890 532 860 532 845 540 Z" fill="#F48FB1"/>
        <path d="M845 540 C 860 532 890 532 905 540 C 890 548 860 548 845 540 Z" fill="#F8BBD0"/>
        <path d="M875 536 V 503 M864 536 L 858 507 M886 536 L 892 507" stroke="#EC407A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    <g class="closed">
      <path d="M843 558 C 838 532 856 518 875 518 C 894 518 912 532 907 558 C 890 552 860 552 843 558 Z" fill="#F48FB1"/>
      <path d="M875 554 V 521 M864 555 L 858 524 M886 555 L 892 524 M853 556 L 846 536 M897 556 L 904 536" stroke="#EC407A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </g>`,
};

export const SVG = buildSceneSvg({ id: 'underwater', label: 'Deniz altı', background: BACKGROUND, art: ART });
