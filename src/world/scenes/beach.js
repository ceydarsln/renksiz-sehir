// @ts-check
// Sahil sahnesi. Parkla ortak kelimeler (sun, cloud, bird, fish, ball, dog) burada
// başka bir yerde, başka bir görünüşte ve başka bir işle karşına çıkar.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const ART = {
  // Güneş bu kez solda, bulut sağda.
  sun: `<g transform="translate(-750 -5)">${PARK.sun}</g>`,
  cloud: `<g transform="translate(150 -13)">${PARK.cloud}</g>`,

  sea: `
    <path d="M0 250 C 200 238 400 260 600 246 S 880 240 1000 250 V 404 C 860 392 560 410 380 402 S 120 390 0 402 Z" fill="#3FA9E0"/>
    <path d="M0 250 C 200 238 400 260 600 246 S 880 240 1000 250" fill="none" stroke="#2B8AC4" stroke-width="4"/>
    <g stroke="#8FD3F4" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M90 300 q20 -10 40 0"/><path d="M220 360 q20 -10 40 0"/><path d="M470 372 q20 -10 40 0"/>
      <path d="M760 340 q20 -10 40 0"/><path d="M880 290 q20 -10 40 0"/><path d="M420 290 q20 -10 40 0"/>
    </g>
    <path d="M1000 404 C 860 392 560 410 380 402 S 120 390 0 402" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>`,

  boat: `<g class="bob">
    <line x1="625" y1="298" x2="625" y2="204" stroke="#5D4037" stroke-width="5"/>
    <path d="M625 204 l17 5 l-17 5z" fill="#E53935"/>
    <polygon points="630,212 630,290 688,290" fill="#FFFFFF"/>
    <polygon points="630,250 658.3,250 667.2,262 630,262" fill="#FFB300"/>
    <polygon points="620,222 620,290 582,290" fill="#E3F2FD"/>
    <path d="M558 298 L 692 298 L 672 330 L 578 330 Z" fill="#D84315"/>
    <rect x="556" y="294" width="138" height="8" rx="3" fill="#6D4C41"/>
    <path d="M552 332 q 73 10 146 0" stroke="#8FD3F4" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,

  fish: `
    <circle class="hit" cx="300" cy="330" r="30"/>
    <path d="M283 330 l-14 -10 l0 20z" fill="#7E57C2"/>
    <ellipse cx="300" cy="330" rx="19" ry="10" fill="#9575CD"/>
    <path d="M294 321 q5 -8 11 0" fill="#7E57C2"/>
    <circle cx="311" cy="327" r="2.3" fill="#1A1A1A"/>`,

  bird: `
    <circle class="hit" cx="438" cy="150" r="42"/>
    <path class="wing" d="M434 154 Q 412 126 390 138 Q 414 140 428 158 Z" fill="#5C9DD6"/>
    <path class="wing" d="M442 154 Q 464 124 488 134 Q 464 140 448 160 Z" fill="#5C9DD6"/>
    <path d="M420 158 l-12 -5 l3 10z" fill="#5C9DD6"/>
    <ellipse cx="438" cy="158" rx="20" ry="9" fill="#FFFFFF"/>
    <circle cx="458" cy="152" r="8" fill="#FFFFFF"/>
    <path d="M465 151 l11 3 l-11 3z" fill="#FF9800"/>
    <circle cx="460" cy="150" r="1.9" fill="#1A1A1A"/>`,

  umbrella: `
    <line x1="780" y1="350" x2="780" y2="548" stroke="#8D6E63" stroke-width="6" stroke-linecap="round"/>
    <g class="closed">
      <path d="M780 344 L 766 432 Q 780 440 794 432 Z" fill="#26A69A"/>
      <path d="M780 344 L 776 434 L 784 434 Z" fill="#FFFFFF"/>
    </g>
    <g class="opened">
      <path d="M688 382 Q 780 296 872 382 Z" fill="#26A69A"/>
      <polygon points="780,340 734,382 757,382" fill="#FFFFFF"/>
      <polygon points="780,340 803,382 826,382" fill="#FFFFFF"/>
      <path d="M688 381 q 23 14 46 0 q 23 14 46 0 q 23 14 46 0 q 23 14 46 0" fill="#26A69A"/>
      <circle cx="780" cy="337" r="5" fill="#8D6E63"/>
    </g>`,

  hat: `
    <circle class="hit" cx="270" cy="472" r="44"/>
    <ellipse cx="270" cy="482" rx="44" ry="11" fill="#F4C542"/>
    <path d="M246 480 Q 248 450 270 448 Q 292 450 294 480 Z" fill="#F7D36B"/>
    <path d="M247 470 Q 270 476 293 470 L 294 479 Q 270 485 246 479 Z" fill="#E53935"/>`,

  shell: `
    <circle class="hit" cx="180" cy="558" r="32"/>
    <path d="M160 572 Q 156 538 180 536 Q 204 538 200 572 Z" fill="#F48FB1"/>
    <path d="M180 539 L 180 572 M169 542 L 165 572 M191 542 L 195 572" stroke="#EC407A" stroke-width="2.5" fill="none"/>
    <path d="M173 572 h14 l-3 7 h-8z" fill="#F06292"/>`,

  crab: `
    <g stroke="#C62828" stroke-width="4" stroke-linecap="round" fill="none" class="legs">
      <path d="M358 548 l-18 10 M360 556 l-15 14 M402 548 l18 10 M400 556 l15 14"/>
    </g>
    <path d="M362 536 L 346 524 M398 536 L 414 524" stroke="#E53935" stroke-width="6" stroke-linecap="round"/>
    <circle cx="342" cy="518" r="11" fill="#E53935"/><circle cx="418" cy="518" r="11" fill="#E53935"/>
    <path d="M334 512 l9 5 M426 512 l-9 5" stroke="#F3D9A4" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="380" cy="544" rx="27" ry="16" fill="#E53935"/>
    <path d="M372 532 v-12 M388 532 v-12" stroke="#C62828" stroke-width="3"/>
    <circle cx="372" cy="518" r="4.5" fill="#FFFFFF"/><circle cx="388" cy="518" r="4.5" fill="#FFFFFF"/>
    <circle cx="372" cy="518" r="2.2" fill="#1A1A1A"/><circle cx="388" cy="518" r="2.2" fill="#1A1A1A"/>
    <path d="M374 550 q6 4 12 0" stroke="#7F0000" stroke-width="2" fill="none"/>`,

  ball: `
    <circle cx="930" cy="548" r="26" fill="#FFFFFF"/>
    <path d="M930 548 L 930 522 A 26 26 0 0 1 952.5 535 Z" fill="#E53935"/>
    <path d="M930 548 L 952.5 561 A 26 26 0 0 1 930 574 Z" fill="#1E88E5"/>
    <path d="M930 548 L 907.5 561 A 26 26 0 0 1 907.5 535 Z" fill="#FDD835"/>
    <circle cx="930" cy="548" r="5" fill="#FFFFFF"/>
    <circle cx="930" cy="548" r="26" fill="none" stroke="#E0E0E0" stroke-width="2"/>`,

  // Parktaki köpeğin ta kendisi; kazarken arkasından kum uçar.
  dog: `<g transform="translate(-10 22)">${PARK.dog}
    <g class="sand" fill="#D9B46A">
      <circle cx="610" cy="494" r="4" style="--d:0s"/><circle cx="622" cy="492" r="3.5" style="--d:.12s"/>
      <circle cx="634" cy="495" r="4" style="--d:.24s"/><circle cx="616" cy="488" r="3" style="--d:.06s"/>
      <circle cx="628" cy="490" r="3" style="--d:.18s"/>
    </g></g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#AEE1F9"/>
  <path d="M0 392 C 300 380 600 400 1000 388 V600 H0Z" fill="#F3D9A4"/>
  <g transform="rotate(-5 770 565)">
    <rect x="705" y="540" width="140" height="50" rx="6" fill="#FF7043"/>
    <rect x="705" y="551" width="140" height="9" fill="#FFF3E0"/><rect x="705" y="570" width="140" height="9" fill="#FFF3E0"/>
  </g>
  <g fill="#E6C27E">
    <circle cx="80" cy="470" r="4"/><circle cx="96" cy="478" r="3"/><circle cx="470" cy="470" r="3"/>
    <circle cx="520" cy="585" r="4"/><circle cx="660" cy="450" r="3"/><circle cx="880" cy="470" r="4"/>
  </g>
  <g stroke="#8BC34A" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M20 590 q4 -30 -6 -50 M28 590 q2 -26 10 -44 M36 590 q8 -22 22 -30"/>
    <path d="M975 590 q-4 -30 6 -50 M967 590 q-2 -26 -10 -44"/>
  </g>`;

/** Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta. @type {import('../engine/scene.js').Layout} */
export const LAYOUT = {
  movers: {
    crab: { foot: [380, 568], h: 63 },
    dog: { foot: [603, 514], h: 82 },
    ball: { foot: [930, 574], h: 52 },
    shell: { foot: [180, 579], h: 43 },
  },
  spots: {
    'umbrella:under': { at: [740, 548], z: 'front', maxH: 70, spread: 80 },
    'boat:in': { at: [604, 303], z: 'front', maxH: 40, spread: 40 },
    'boat:behind': { at: [668, 300], z: 'back', scale: 0.6, spread: 50 },
    'sea:in': { at: [200, 375], z: 'front', maxH: 60, spread: 80 },
    'hat:under': { at: [270, 492], z: 'back', maxH: 48, spread: 50 },
    'hat:on': { at: [270, 452], z: 'front', maxH: 50, spread: 45 },
  },
};

export const BEACH_SVG = buildSceneSvg({ id: 'beach', label: 'Sahil', background: BACKGROUND, art: ART });
