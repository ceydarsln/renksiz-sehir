// @ts-check
// Mutfak sahnesi. Parktan tanıdık kelimeler (sun, cat, apple, ball, fish) burada başka
// bir yerde ve başka işlerle karşına çıkar: güneş pencereden bakar, kedi süt içer,
// balık kavanozunda yem yer. Yeni yer işaretleri: masa, sandalye, kutu, kavanoz, tencere.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const ART = {
  // Pencereden görünen küçük güneş. Pencere camının arkasında kalır, cam saydamdır.
  sun: `<g transform="translate(150 128) scale(.55) translate(-880 -105)">${PARK.sun}</g>`,

  window: `
    <g class="closed" pointer-events="none">
      <rect x="96" y="76" width="208" height="158" fill="#E1F5FE" opacity=".35"/>
      <path d="M118 104 l28 -16 M224 104 l28 -16" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".85"/>
      <rect x="194" y="76" width="12" height="158" fill="#B07A4F"/>
    </g>
    <g class="opened" pointer-events="none">
      <polygon points="90,70 56,88 56,222 90,240" fill="#E1F5FE" stroke="#B07A4F" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="310,70 344,88 344,222 310,240" fill="#E1F5FE" stroke="#B07A4F" stroke-width="6" stroke-linejoin="round"/>
      <path d="M64 110 l14 -8 M322 110 l14 -8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
    </g>
    <rect x="90" y="70" width="220" height="170" fill="none" stroke="#B07A4F" stroke-width="12" stroke-linejoin="round"/>
    <rect x="70" y="238" width="260" height="14" rx="4" fill="#C48A5A"/>
    <rect class="hit" x="90" y="180" width="220" height="58"/>
    <rect class="hit" x="205" y="70" width="105" height="110"/>`,

  bowl: `
    <circle cx="250" cy="196" r="42" fill="#E1F5FE" opacity=".55"/>
    <path d="M215.5 172 A42 42 0 1 0 284.5 172 Z" fill="#4FC3F7" opacity=".55"/>
    <g fill="#FFB74D"><circle cx="232" cy="232" r="4"/><circle cx="246" cy="235" r="3.5"/><circle cx="262" cy="233" r="4"/></g>
    <g fill="#81C784"><circle cx="239" cy="234" r="3"/><circle cx="255" cy="236" r="3"/><circle cx="268" cy="231" r="3"/></g>
    <path d="M236 230 q-4 -14 2 -24 M242 231 q4 -12 -1 -20" stroke="#43A047" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="250" cy="196" r="42" fill="none" stroke="#90CAF9" stroke-width="3"/>
    <ellipse cx="250" cy="157" rx="22" ry="5" fill="#E1F5FE" stroke="#90CAF9" stroke-width="3"/>
    <path d="M222 184 q4 -14 14 -20" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,

  // Parktaki balık, kavanozun içinde. Yerken yukarıdan yem düşer.
  fish: `
    <g class="food" pointer-events="none" fill="#FF8A65">
      <rect x="241" y="164" width="5" height="4" rx="1" style="--d:0s"/>
      <rect x="253" y="162" width="4" height="4" rx="1" style="--d:.3s"/>
      <rect x="262" y="165" width="5" height="4" rx="1" style="--d:.6s"/>
    </g>
    <g class="body"><g transform="translate(-628 -310)">${PARK.fish}</g></g>`,

  // Ocaktaki tencere: pişerken alev yanar, buhar çıkar.
  pot: `
    <g class="steam" pointer-events="none" fill="none" stroke="#B0BEC5" stroke-width="5" stroke-linecap="round">
      <path d="M886 242 q-8 -11 0 -22 q8 -11 0 -22" style="--d:0s"/>
      <path d="M910 236 q-8 -11 0 -22 q8 -11 0 -22" style="--d:.4s"/>
      <path d="M934 242 q-8 -11 0 -22 q8 -11 0 -22" style="--d:.8s"/>
    </g>
    <g class="flame" pointer-events="none">
      <path d="M870 312 C 871 306 876 302 878 296 C 880 302 885 306 886 312 Z" fill="#42A5F5"/>
      <path d="M901 312 C 902 305 907 300 910 293 C 913 300 918 305 919 312 Z" fill="#1E88E5"/>
      <path d="M934 312 C 935 306 940 302 942 296 C 944 302 949 306 950 312 Z" fill="#42A5F5"/>
    </g>
    <path d="M860 266 h-18 q-5 0 -5 5 v4 q0 5 5 5 h18" stroke="#C62828" stroke-width="5" fill="none"/>
    <path d="M960 266 h18 q5 0 5 5 v4 q0 5 -5 5 h-18" stroke="#C62828" stroke-width="5" fill="none"/>
    <path d="M858 256 H 962 V 290 Q 962 302 950 302 H 870 Q 858 302 858 290 Z" fill="#E57373"/>
    <rect x="852" y="250" width="116" height="10" rx="4" fill="#C62828"/>
    <path d="M872 274 h76" stroke="#FFCDD2" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,

  // Masanın altındaki top.
  ball: `<g transform="translate(20 -37)">${PARK.ball}</g>`,

  table: `
    <rect x="384" y="366" width="18" height="174" rx="4" fill="#A0663A"/>
    <rect x="638" y="366" width="18" height="174" rx="4" fill="#A0663A"/>
    <rect x="374" y="364" width="292" height="16" fill="#B97A47"/>
    <rect x="360" y="350" width="320" height="18" rx="5" fill="#D99A62"/>
    <rect x="360" y="350" width="320" height="5" rx="2.5" fill="#E8B07E"/>`,

  cup: `
    <circle class="hit" cx="445" cy="330" r="28"/>
    <path d="M461 322 q14 0 14 10 q0 10 -14 10" stroke="#0288D1" stroke-width="5" fill="none"/>
    <path d="M427 314 h36 l-3 32 q-1 4 -5 4 h-20 q-4 0 -5 -4 z" fill="#4FC3F7"/>
    <ellipse cx="445" cy="314" rx="18" ry="4" fill="#0288D1"/>
    <ellipse cx="445" cy="314.5" rx="14" ry="2.5" fill="#FFFDE7"/>
    <circle cx="438" cy="332" r="4" fill="#FFFFFF" opacity=".75"/><circle cx="450" cy="338" r="3" fill="#FFFFFF" opacity=".75"/>`,

  // Parktaki elma, biraz daha büyük, masanın üstünde.
  apple: `<g transform="translate(520 350) scale(1.4) translate(-205 -315)">${PARK.apple}</g>`,

  chair: `
    <path d="M244 540 V 304 q0 -10 9 -12 l4 -1 q8 0 8 9 V 540" fill="#8D6E63"/>
    <rect x="262" y="478" width="72" height="9" rx="3" fill="#795548"/>
    <rect x="330" y="426" width="15" height="114" rx="4" fill="#8D6E63"/>
    <rect x="244" y="418" width="104" height="14" rx="4" fill="#A1887F"/>
    <rect x="262" y="408" width="84" height="12" rx="6" fill="#EF9A9A"/>`,

  // Parktaki kedi, aynalanmış: yüzü masaya dönük. İçerken önüne bir süt tabağı gelir.
  cat: `
    <g class="milk" pointer-events="none">
      <ellipse cx="338" cy="416" rx="14" ry="4" fill="#FFFFFF" stroke="#B0BEC5" stroke-width="2"/>
      <ellipse class="level" cx="338" cy="414.5" rx="9" ry="2" fill="#FFF8E1"/>
    </g>
    <g class="kitty"><g transform="translate(296 418) scale(-1 1) translate(-490 -415)">${PARK.cat}</g></g>`,

  egg: `
    <path d="M735 442 C 750 442 756 468 754 477 C 752 487 744 490 735 490 C 726 490 718 487 716 477 C 714 468 720 442 735 442 Z" fill="#FFF8E1" stroke="#E0C9A6" stroke-width="2"/>
    <ellipse cx="728" cy="456" rx="4.5" ry="7" fill="#FFFFFF" opacity=".9"/>`,

  box: `
    <polygon points="680,468 650,452 668,442 700,468" fill="#C9965A"/>
    <polygon points="790,468 820,452 802,442 770,468" fill="#C9965A"/>
    <rect x="680" y="468" width="110" height="80" rx="3" fill="#D7A86E"/>
    <rect x="680" y="468" width="110" height="7" fill="#B98B55"/>
    <rect x="726" y="475" width="18" height="28" fill="#F0D9B5" opacity=".9"/>
    <path d="M694 524 h22 M694 533 h14" stroke="#A47645" stroke-width="3" stroke-linecap="round"/>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#FFF1D6"/>
  <g fill="#F6DFB4">
    <circle cx="40" cy="40" r="5"/><circle cx="40" cy="160" r="5"/><circle cx="40" cy="280" r="5"/><circle cx="40" cy="400" r="5"/>
    <circle cx="400" cy="40" r="5"/><circle cx="400" cy="160" r="5"/><circle cx="400" cy="280" r="5"/>
    <circle cx="520" cy="100" r="5"/><circle cx="520" cy="220" r="5"/><circle cx="640" cy="40" r="5"/><circle cx="640" cy="160" r="5"/>
    <circle cx="640" cy="280" r="5"/><circle cx="760" cy="100" r="5"/><circle cx="760" cy="220" r="5"/><circle cx="460" cy="160" r="5"/>
    <circle cx="580" cy="280" r="5"/><circle cx="700" cy="340" r="5"/><circle cx="340" cy="320" r="5"/><circle cx="100" cy="330" r="5"/>
  </g>
  <rect x="90" y="70" width="220" height="170" fill="#BFE6FF"/>
  <path d="M90 204 C 150 180 220 196 310 176 V240 H90Z" fill="#A6DA8E"/>
  <rect x="796" y="176" width="204" height="142" fill="#E3F2FD"/>
  <g stroke="#BBDEFB" stroke-width="2">
    <path d="M796 211 H1000 M796 246 H1000 M796 281 H1000"/>
    <path d="M836 176 V318 M876 176 V318 M916 176 V318 M956 176 V318"/>
  </g>
  <rect x="0" y="436" width="1000" height="164" fill="#D9B48A"/>
  <g stroke="#C9A174" stroke-width="2.5">
    <path d="M0 470 H1000 M0 510 H1000 M0 556 H1000"/>
    <path d="M140 436 V470 M520 436 V470 M300 470 V510 M760 470 V510 M90 510 V556 M600 510 V556 M940 510 V556 M410 556 V600 M820 556 V600"/>
  </g>
  <rect x="0" y="430" width="1000" height="8" fill="#C49A6C"/>
  <ellipse cx="520" cy="546" rx="210" ry="24" fill="#E8A87C"/>
  <ellipse cx="520" cy="546" rx="180" ry="17" fill="none" stroke="#F6D5B8" stroke-width="4"/>
  <rect x="800" y="330" width="200" height="120" fill="#8FBF9F"/>
  <rect x="812" y="342" width="82" height="96" rx="4" fill="none" stroke="#7AAE8B" stroke-width="4"/>
  <rect x="906" y="342" width="82" height="96" rx="4" fill="none" stroke="#7AAE8B" stroke-width="4"/>
  <circle cx="884" cy="390" r="5" fill="#5D8C6E"/><circle cx="916" cy="390" r="5" fill="#5D8C6E"/>
  <rect x="792" y="318" width="208" height="14" rx="3" fill="#5D8C6E"/>
  <rect x="846" y="312" width="128" height="7" rx="2" fill="#37474F"/>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Masanın üstünde evinde iki nesne var: elma 0. sırada (yerin tam ortası), fincan 1. sırada (bir adım solda).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    cat: { foot: [296, 418], h: 53 },
    apple: { foot: [520, 350], h: 53 },
    ball: { foot: [520, 532], h: 48 },
    cup: { foot: [445, 350], h: 40 },
    egg: { foot: [735, 490], h: 48 },
  },
  spots: {
    'table:on': { at: [520, 350], z: 'front', spread: 75 },
    'table:under': { at: [520, 532], z: 'back', maxH: 60, spread: 80 },
    'chair:on': { at: [296, 418], z: 'front', spread: 70 },
    'chair:under': { at: [296, 536], z: 'back', maxH: 40, spread: 45 },
    'chair:behind': { at: [232, 472], z: 'back', scale: 0.75, spread: 46 },
    'box:in': { at: [735, 490], z: 'back', maxH: 46, spread: 34 },
    'box:on': { at: [735, 468], z: 'front', maxH: 64, spread: 45 },
    'bowl:in': { at: [250, 234], z: 'front', maxH: 34, spread: 30 },
    'pot:in': { at: [910, 270], z: 'back', maxH: 34, spread: 30 },
  },
};

export const KITCHEN_SVG = buildSceneSvg({ id: 'kitchen', label: 'Mutfak', background: BACKGROUND, art: ART });
