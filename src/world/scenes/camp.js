// @ts-check
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const BACKGROUND = `
  <defs>
    <linearGradient id="camp-sky" x2="0" y2="1">
      <stop stop-color="#263B5C"/><stop offset="1" stop-color="#729394"/>
    </linearGradient>
  </defs>
  <rect width="1000" height="600" fill="url(#camp-sky)"/>
  <path d="m0 316 115-128 87 78 112-103 154 119 101-82 153 84 129-87 149 103v300H0Z" fill="#365863"/>
  <path d="m0 347 112-65 93 52 102-70 137 41 154-42 115 40 160-45 127 65v277H0Z" fill="#416D6B"/>
  <path d="M0 376q162-65 333-29t313-3q175-37 354 14v242H0Z" fill="#55857A"/>
  <path d="M0 491q185-36 365-20t270-34l48 163H0Z" fill="#608D76"/>
  <ellipse cx="315" cy="506" rx="237" ry="53" fill="#A59A79"/>
  <path d="M0 559q122-31 219-20m324 14q51-24 112-22" fill="none" stroke="#7EA387" stroke-width="5" stroke-linecap="round"/>
  <g fill="#BBD4B8" opacity=".6">
    <circle cx="111" cy="64" r="2"/><circle cx="341" cy="89" r="2"/><circle cx="471" cy="46" r="2"/>
    <circle cx="552" cy="134" r="2"/><circle cx="726" cy="99" r="2"/><circle cx="934" cy="134" r="2"/>
  </g>`;

const ART = {
  moon: `<path d="M131 81a42 42 0 1 0 38 57 43 43 0 0 1-38-57Z" fill="#FFE8A3" stroke="#FFF2BF" stroke-width="4"/>`,
  star: `
    <path class="star-trail" fill="#FFE9A5" d="m259 129-75-18 65 32Z" pointer-events="none"/>
    <path d="m260 105 6 16 17 3-14 11 4 16-13-9-15 9 4-16-13-11 18-3Z" fill="#FADB8C"/>
    <circle class="hit" cx="260" cy="130" r="29"/>`,
  river: `
    <path d="M1000 321q-90 21-193 69-55 27 8 74t-97 88q-76 18-82 48h364Z" fill="#93C8C4"/>
    <path d="M1000 336q-77 15-178 65-48 22 12 62t-84 94q-62 19-77 43h327Z" fill="#4C9EA7"/>
    <path d="M937 379q-43 12-94 37m73 20q-35 10-11 34m87 47q-42 14-86 13m-37 26q-69 14-107 37" fill="none" stroke="#A5DDD1" stroke-width="5" stroke-linecap="round"/>`,
  fish: `<g transform="translate(926 492) scale(.96) translate(-874 -519)">${PARK.fish}</g>`,
  tree: `
    <path d="M696 187h25l10 251h-47Z" fill="#705A63"/>
    <path d="M703 154 625 294h36l-64 96q108 19 221 0l-68-96h36Z" fill="#36776A" stroke="#2D6B64" stroke-width="4" stroke-linejoin="round"/>
    <path d="M703 195 651 290q50 13 105 0m-128 83q72 15 152 0" fill="none" stroke="#59917B" stroke-width="7" stroke-linecap="round"/>`,
  bird: `<g transform="translate(665 334) scale(.84) translate(-152 -113)">${PARK.bird}</g>`,
  tent: `
    <path d="M167 421 261 265l137 8 108 155-212 15Z" fill="#CF785A" stroke="#A65F57" stroke-width="4" stroke-linejoin="round"/>
    <path d="m269 274 110 155-169 0Z" fill="#745668" stroke="#FFCA8A" stroke-width="5" stroke-linejoin="round"/>
    <path class="closed" d="m268 277 3 147-59 4Z" fill="#F7AD70" pointer-events="none"/>
    <path class="opened" d="M216 427q33-40 48-143l-55 145Z" fill="#F7AD70" pointer-events="none"/>
    <path d="m395 274 36 151m-170-160-130 172m266-166 128 156" stroke="#FFBC7F" stroke-width="3" stroke-linecap="round"/>
    <path d="M128 438h19m368-10h18" stroke="#715862" stroke-width="5" stroke-linecap="round"/>`,
  log: `
    <path d="M446 485 560 471q25 4 31 25 5 23-16 33l-116 15Z" fill="#93655B" stroke="#76525B" stroke-width="4"/>
    <ellipse cx="453" cy="516" rx="27" ry="29" fill="#E6AE78" stroke="#A57361" stroke-width="4"/>
    <path d="M468 518q-4 18-18 14-14-5-11-18 3-9 13-10 10 0 9 11m22-22 77-11m-76 27 93-13" fill="none" stroke="#B78062" stroke-width="3" stroke-linecap="round"/>`,
  fire: `
    <ellipse class="fire-glow" cx="374" cy="524" rx="76" ry="29" fill="#FFBF71" pointer-events="none"/>
    <ellipse cx="374" cy="524" rx="39" ry="13" fill="#746371"/>
    <path d="m349 518 47 13m-41 0 43-15" stroke="#805644" stroke-width="10" stroke-linecap="round"/>
    <g class="flames" pointer-events="none">
      <path d="M372 523q-29-5-21-25 4-10 4-18 7 8 10 18 13-14 13-40 22 24 15 40 9-5 12-14 7 27-12 36Z" fill="#F0754E"/>
      <path d="M370 522q-14-8-1-23 4 12 11-13 17 23 7 33Z" fill="#FFD17D"/>
    </g>
    <ellipse class="hit" cx="374" cy="508" rx="42" ry="31"/>`,
  fox: `
    <path d="M669 426q-37 2-39 23l22 9 29-15" fill="#C36357"/>
    <path d="M630 449q-12 8-23-2 1-18 30-18-10 9-7 20Z" fill="#F6DFB9"/>
    <ellipse cx="681" cy="441" rx="29" ry="15" fill="#D97B5E"/>
    <path d="m687 426-1-25 16 15 19-15 1 25-18 19Z" fill="#D6785D"/>
    <path d="m687 425 16 7 19-7-18 19Z" fill="#F6DFB9"/>
    <path class="eyes-open" d="M696 425h1m15 0h1" stroke="#573F54" stroke-width="4" stroke-linecap="round"/>
    <path class="eyes-closed" d="M693 425q3 4 6 0m10 0q3 4 6 0" fill="none" stroke="#573F54" stroke-width="2" stroke-linecap="round"/>
    <circle cx="704" cy="435" r="3" fill="#573F54"/>
    <g class="zzz" fill="#FAE6B6" pointer-events="none" font-family="sans-serif" font-weight="bold">
      <text x="718" y="409" font-size="16">z</text><text x="728" y="394" font-size="20">z</text><text x="743" y="382" font-size="22">z</text>
    </g>`,
  rabbit: `
    <circle cx="800" cy="521" r="10" fill="#FFF1DD"/>
    <ellipse cx="820" cy="521" rx="22" ry="17" fill="#DCD7C7"/>
    <path d="M825 498q-14-36-6-42 10-4 17 34m-5 5q3-42 12-41 10 1-1 45" fill="#E5DECD" stroke="#C2ABAD" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="839" cy="505" r="17" fill="#F1E7D4"/>
    <circle cx="844" cy="502" r="2.7" fill="#594760"/>
    <circle cx="855" cy="509" r="3" fill="#BB7782"/>
    <ellipse cx="830" cy="537" rx="12" ry="5" fill="#E8DFCD"/>`,
  cup: `
    <path d="M528 449h13q12 0 10 9-1 8-15 8" fill="none" stroke="#DA907E" stroke-width="5"/>
    <path d="M506 440h34l-4 31h-25Z" fill="#E2A08A"/>
    <ellipse cx="523" cy="440" rx="17" ry="5" fill="#FFF0D8" stroke="#C77E75" stroke-width="3"/>`,
  bag: `
    <path d="M177 479v-9q1-6 11-6t11 6v9" fill="none" stroke="#55466C" stroke-width="5"/>
    <rect x="163" y="476" width="51" height="60" rx="13" fill="#8774A2" stroke="#65557F" stroke-width="3"/>
    <rect x="171" y="505" width="35" height="22" rx="6" fill="#B097BD"/>
    <path d="M169 493h39" stroke="#DDD0DC" stroke-width="3" stroke-dasharray="4 3"/>`,
};

/** @type {import('../engine/scene.js').Layout} */
export const LAYOUT = {
  movers: {
    fox: { foot: [673, 457], h: 57 },
    rabbit: { foot: [827, 542], h: 87 },
    cup: { foot: [523, 471], h: 36 },
    bag: { foot: [188, 537], h: 76 },
  },
  spots: {
    'tent:in': { at: [300, 420], z: 'front', maxH: 61, spread: 54 },
    'tent:behind': { at: [474, 369], z: 'back', maxH: 53, spread: 116 },
    'tree:under': { at: [673, 457], z: 'front', maxH: 60, spread: 59 },
    'log:on': { at: [523, 471], z: 'front', maxH: 58, spread: 45 },
    'log:behind': { at: [540, 505], z: 'back', maxH: 64, spread: 54 },
  },
};

export const CAMP_SVG = buildSceneSvg({ id: 'camp', label: 'Orman kampı', background: BACKGROUND, art: ART });
