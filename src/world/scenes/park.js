// @ts-check
// Park sahnesi: 1000×600 görünüm kutusunda düz SVG çizim.
import { buildSceneSvg } from './build.js';

/** Nesne çizimleri. Anahtar = sözlükteki isim id'si. Sıra = çizim sırası (alttan üste). */
export const ART = {
  sun: `
    <g class="rays" stroke="#FFB300" stroke-width="8" stroke-linecap="round" style="transform-origin:880px 105px">
      <line x1="950" y1="105" x2="972" y2="105"/><line x1="929.5" y1="154.5" x2="945" y2="170"/>
      <line x1="880" y1="175" x2="880" y2="197"/><line x1="830.5" y1="154.5" x2="815" y2="170"/>
      <line x1="810" y1="105" x2="788" y2="105"/><line x1="830.5" y1="55.5" x2="815" y2="40"/>
      <line x1="880" y1="35" x2="880" y2="13"/><line x1="929.5" y1="55.5" x2="945" y2="40"/>
    </g>
    <circle cx="880" cy="105" r="56" fill="#FFC83D"/>
    <circle cx="862" cy="88" r="14" fill="#FFE08A"/>`,

  cloud: `
    <g class="drops" stroke="#3D8BFD" stroke-width="5" stroke-linecap="round">
      <line x1="520" y1="150" x2="516" y2="168" style="--d:0s"/><line x1="540" y1="150" x2="536" y2="168" style="--d:.3s"/>
      <line x1="560" y1="150" x2="556" y2="168" style="--d:.1s"/><line x1="580" y1="150" x2="576" y2="168" style="--d:.4s"/>
      <line x1="600" y1="150" x2="596" y2="168" style="--d:.2s"/><line x1="620" y1="150" x2="616" y2="168" style="--d:.5s"/>
      <line x1="640" y1="150" x2="636" y2="168" style="--d:.15s"/>
    </g>
    <ellipse cx="570" cy="108" rx="68" ry="38" fill="#FFFFFF"/>
    <ellipse cx="515" cy="122" rx="44" ry="28" fill="#FFFFFF"/>
    <ellipse cx="625" cy="124" rx="46" ry="27" fill="#FFFFFF"/>
    <ellipse cx="570" cy="134" rx="82" ry="18" fill="#EAF2FA"/>`,

  kite: `
    <path d="M425 215 C 410 300 398 370 392 440" fill="none" stroke="#6B6B6B" stroke-width="2"/>
    <path d="M425 215 q -14 20 4 38 q 16 18 -2 38" fill="none" stroke="#E74C3C" stroke-width="3"/>
    <path d="M421 248 l-8 -6 l2 12z M435 268 l8 -6 l-2 12z" fill="#E74C3C"/>
    <polygon points="425,80 468,145 425,215 382,145" fill="#8E44AD"/>
    <polygon points="425,80 468,145 425,145" fill="#F39C12"/>
    <polygon points="382,145 425,145 425,215" fill="#F39C12"/>
    <line x1="425" y1="80" x2="425" y2="215" stroke="#5B2C6F" stroke-width="2"/>
    <line x1="382" y1="145" x2="468" y2="145" stroke="#5B2C6F" stroke-width="2"/>`,

  tree: `
    <path d="M150 455 L158 300 L140 262 L152 258 L165 288 L178 250 L190 254 L176 300 L184 455Z" fill="#8B5A2B"/>
    <circle cx="167" cy="240" r="92" fill="#3FA34D"/>
    <circle cx="98" cy="282" r="58" fill="#3FA34D"/>
    <circle cx="236" cy="282" r="58" fill="#3FA34D"/>
    <circle cx="167" cy="168" r="66" fill="#4DB85A"/>
    <circle cx="128" cy="206" r="26" fill="#5CC46A"/>
    <circle cx="214" cy="250" r="20" fill="#5CC46A"/>`,

  apple: `
    <circle class="hit" cx="205" cy="298" r="28"/>
    <circle cx="205" cy="300" r="15" fill="#E53935"/>
    <circle cx="199" cy="294" r="4" fill="#FF8A80"/>
    <path d="M205 286 q 2 -8 6 -10" stroke="#5D4037" stroke-width="3" fill="none"/>
    <ellipse cx="215" cy="281" rx="7" ry="4" fill="#43A047"/>`,

  bird: `
    <circle class="hit" cx="156" cy="94" r="38"/>
    <path d="M132 96 l-16 -8 l6 14z" fill="#1565C0"/>
    <ellipse cx="150" cy="98" rx="22" ry="15" fill="#1E88E5"/>
    <ellipse cx="152" cy="106" rx="11" ry="6" fill="#90CAF9"/>
    <circle cx="170" cy="86" r="12" fill="#1E88E5"/>
    <path d="M181 83 l12 4 l-12 4z" fill="#FF9800"/>
    <circle cx="173" cy="83" r="2.6" fill="#1A1A1A"/>
    <ellipse class="wing" cx="145" cy="95" rx="13" ry="8" fill="#1565C0"/>`,

  bench: `
    <rect x="404" y="378" width="152" height="10" rx="4" fill="#A0522D"/>
    <rect x="404" y="394" width="152" height="10" rx="4" fill="#A0522D"/>
    <rect x="412" y="378" width="8" height="72" fill="#6D3A1F"/>
    <rect x="540" y="378" width="8" height="72" fill="#6D3A1F"/>
    <rect x="398" y="414" width="164" height="12" rx="4" fill="#8B4513"/>`,

  cat: `
    <path d="M528 404 C 558 404 562 380 546 370" stroke="#E08A3C" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="500" cy="400" rx="32" ry="15" fill="#F2994A"/>
    <path d="M492 388 q4 6 0 12 M507 387 q4 6 0 12" stroke="#D9772B" stroke-width="3" fill="none"/>
    <path d="M452 384 l3 -18 l12 11z M470 377 l9 -15 l5 16z" fill="#F2994A"/>
    <circle cx="466" cy="392" r="16" fill="#F2994A"/>
    <g class="eyes-open" fill="#1A1A1A"><circle cx="460" cy="389" r="2.6"/><circle cx="472" cy="389" r="2.6"/></g>
    <g class="eyes-closed" stroke="#1A1A1A" stroke-width="2" fill="none" stroke-linecap="round"><path d="M456 390 q4 3 8 0"/><path d="M468 390 q4 3 8 0"/></g>
    <path d="M464 397 l2 2 l2 -2" stroke="#7A3E12" stroke-width="1.6" fill="none"/>
    <g class="zzz" aria-hidden="true" fill="#5C6BC0" font-weight="700"><text x="486" y="364" font-size="16">z</text><text x="500" y="348" font-size="21">z</text><text x="517" y="330" font-size="27">Z</text></g>`,

  flower: `
    <path d="M332 478 C 328 440 336 410 332 382" stroke="#3C9A3C" stroke-width="6" fill="none"/>
    <ellipse cx="320" cy="440" rx="13" ry="6" fill="#4CAF50" transform="rotate(-30 320 440)"/>
    <g fill="#F06292"><circle cx="332" cy="355" r="13"/><circle cx="346.3" cy="365.4" r="13"/><circle cx="340.8" cy="382.1" r="13"/><circle cx="323.2" cy="382.1" r="13"/><circle cx="317.7" cy="365.4" r="13"/></g>
    <circle cx="332" cy="370" r="9" fill="#FFD54F"/>
    <path d="M296 488 C 294 472 298 462 296 452" stroke="#3C9A3C" stroke-width="4" fill="none"/>
    <g fill="#BA68C8"><circle cx="296" cy="437" r="8"/><circle cx="304.6" cy="443.2" r="8"/><circle cx="301.3" cy="453.3" r="8"/><circle cx="290.7" cy="453.3" r="8"/><circle cx="287.4" cy="443.2" r="8"/></g>
    <circle cx="296" cy="446" r="5" fill="#FFEB3B"/>
    <path d="M366 492 C 368 478 364 468 366 460" stroke="#3C9A3C" stroke-width="4" fill="none"/>
    <g fill="#FF8A65"><circle cx="366" cy="443" r="8"/><circle cx="374.6" cy="449.2" r="8"/><circle cx="371.3" cy="459.3" r="8"/><circle cx="360.7" cy="459.3" r="8"/><circle cx="357.4" cy="449.2" r="8"/></g>
    <circle cx="366" cy="452" r="5" fill="#FFEB3B"/>`,

  dog: `
    <path d="M568 452 C 550 440 550 424 558 416" stroke="#C68642" stroke-width="8" fill="none" stroke-linecap="round"/>
    <g fill="#A86B32"><rect x="576" y="462" width="10" height="30" rx="3"/><rect x="594" y="464" width="10" height="28" rx="3"/><rect x="622" y="464" width="10" height="28" rx="3"/><rect x="640" y="462" width="10" height="30" rx="3"/></g>
    <ellipse cx="610" cy="460" rx="44" ry="22" fill="#C68642"/>
    <circle cx="656" cy="432" r="22" fill="#C68642"/>
    <ellipse cx="676" cy="442" rx="13" ry="9" fill="#E0B07A"/>
    <circle cx="686" cy="437" r="5" fill="#1A1A1A"/>
    <circle cx="661" cy="425" r="3" fill="#1A1A1A"/>
    <ellipse cx="642" cy="432" rx="9" ry="17" fill="#8D5524" transform="rotate(20 642 432)"/>
    <path d="M670 450 q6 4 12 0" stroke="#7A3E12" stroke-width="2" fill="none"/>
    <path d="M638 448 q14 9 28 2" stroke="#E53935" stroke-width="5" fill="none" stroke-linecap="round"/>`,

  ball: `
    <circle cx="500" cy="545" r="24" fill="#2F80ED"/>
    <path d="M476 541 Q 500 556 524 541 L 524 549 Q 500 564 476 549Z" fill="#FFD54F"/>
    <circle cx="491" cy="535" r="6" fill="#FFFFFF" opacity=".55"/>`,

  duck: `
    <path d="M762 488 l-14 -12 l4 18z" fill="#FFC107"/>
    <ellipse cx="790" cy="492" rx="30" ry="17" fill="#FFD54F"/>
    <ellipse cx="784" cy="488" rx="15" ry="8" fill="#FFCA28"/>
    <circle cx="814" cy="468" r="13" fill="#FFD54F"/>
    <path d="M825 467 l14 3 l-14 5z" fill="#FF8F00"/>
    <circle cx="817" cy="465" r="2.4" fill="#1A1A1A"/>
    <path d="M756 506 q34 8 68 0" stroke="#7FCBF0" stroke-width="6" fill="none" stroke-linecap="round"/>`,

  fish: `
    <circle class="hit" cx="874" cy="519" r="30"/>
    <path d="M861 520 l-13 -10 l0 20z" fill="#FF7043"/>
    <ellipse cx="878" cy="520" rx="18" ry="9" fill="#FF8A3D"/>
    <path d="M872 512 q5 -7 10 0" fill="#FF7043"/>
    <circle cx="888" cy="517" r="2.2" fill="#1A1A1A"/>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#BFE6FF"/>
  <path d="M0 372 C 150 318 300 330 430 362 C 560 394 720 318 1000 340 V600 H0Z" fill="#A6DA8E"/>
  <path d="M0 418 C 220 386 420 392 560 412 C 720 434 860 396 1000 404 V600 H0Z" fill="#7CC36A"/>
  <path d="M330 600 C 380 540 450 505 540 492 S 660 478 700 470" fill="none" stroke="#EAD7A8" stroke-width="40" stroke-linecap="round"/>
  <ellipse cx="830" cy="505" rx="150" ry="50" fill="#5DB7E8"/>
  <ellipse cx="820" cy="498" rx="112" ry="32" fill="#7FCBF0"/>
  <g stroke="#4E9F3D" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M60 525 l6 -16 l4 14 l6 -18 l4 18"/><path d="M250 565 l6 -14 l4 12 l6 -16 l4 16"/>
    <path d="M610 580 l6 -14 l4 12 l6 -16 l4 16"/><path d="M955 585 l6 -14 l4 12 l6 -16 l4 16"/>
  </g>`;

/**
 * Cümle tezgâhı yerleşimi (görünüm kutusu birimleri).
 * movers: taşınabilen nesnenin çizimdeki ayak noktası ve boyu.
 * spots: "yer işareti:edat" → ayağın konacağı nokta, öne mi arkaya mı çizileceği,
 * gerekirse küçültme (maxH: en fazla bu boy; scale: sabit oran; spread: yan yana aralık).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    cat: { foot: [490, 415], h: 53 },
    dog: { foot: [613, 492], h: 82 },
    ball: { foot: [500, 569], h: 48 },
    bird: { foot: [152, 113], h: 40 },
    duck: { foot: [790, 510], h: 55 },
  },
  spots: {
    'bench:on': { at: [490, 415], z: 'front', spread: 75 },
    'bench:under': { at: [480, 454], z: 'back', maxH: 42, spread: 60 },
    'bench:behind': { at: [480, 404], z: 'back', spread: 70 },
    'tree:under': { at: [228, 470], z: 'front', maxH: 70, spread: 80 },
    'tree:behind': { at: [168, 452], z: 'back', scale: 0.8, spread: 70 },
    'tree:in': { at: [200, 250], z: 'front', maxH: 50, spread: 70 },
  },
};

export const PARK_SVG = buildSceneSvg({ id: 'park', label: 'Park', background: BACKGROUND, art: ART });
