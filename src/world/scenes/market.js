// @ts-check
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const BACKGROUND = `
  <rect width="1000" height="600" fill="#FFE4C4"/>
  <path d="M0 355h1000v29H0Z" fill="#F1B99B"/>
  <path d="M0 384h1000v216H0Z" fill="#E3AB90"/>
  <path d="M0 490h1000M48 384l-35 216m269-216-55 216m258-216-4 216m173-216 74 216m101-216 144 216" fill="none" stroke="#CB927D" stroke-width="3"/>
  <path d="M822 355v-75l77-70 76 69v76Z" fill="#DC9C91"/>
  <path d="m806 285 92-86 95 86" fill="none" stroke="#CA817D" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M868 311q32-21 66 0v32h-66Z" fill="#A77686"/>
  <ellipse cx="259" cy="488" rx="201" ry="24" fill="#CE957F"/>
  <ellipse cx="712" cy="528" rx="209" ry="22" fill="#CE957F"/>
  <path d="M172 492h110l11 28H157Z" fill="#C78680"/>
  <path d="M172 497h107" stroke="#E5ACA0" stroke-width="4" stroke-dasharray="6 5"/>`;

const ART = {
  shop: `
    <path d="M98 160h408v262H98Z" fill="#F5CB9E" stroke="#AD756C" stroke-width="5"/>
    <path d="M101 270h402v151H101Z" fill="#F9D9AC"/>
    <rect x="120" y="219" width="201" height="137" rx="10" fill="#9BB9AD" stroke="#7C8B85" stroke-width="5"/>
    <path d="M220 223v131m-97-58h195m-175-20 31-34m13 24 17-19" stroke="#DEF0D9" stroke-width="4" stroke-linecap="round"/>
    <rect x="338" y="218" width="132" height="204" fill="#7A6578"/>
    <g class="closed" pointer-events="none">
      <rect x="343" y="227" width="121" height="194" fill="#B88686"/>
      <path d="M352 239h103v110H352Z" fill="#A0BDB4"/>
      <circle cx="442" cy="370" r="5" fill="#FFE0A5"/>
    </g>
    <g class="opened" pointer-events="none">
      <path d="m460 227-48 25v148l48 21Z" fill="#BA8587" stroke="#936E79" stroke-width="4"/>
      <path d="M347 336h49v11h-49m5 8h41v37h-41Z" fill="#DD987E"/>
      <circle cx="421" cy="366" r="4.5" fill="#FFE0A5"/>
    </g>
    <path d="M93 157h417l33 63H62Z" fill="#CC6E6B"/>
    <path d="M144 157h53l-9 63h-63zm121 0h51l5 63h-61zm118 0h51l19 63h-62Z" fill="#FFE3BC"/>
    <path d="M62 220h481v17q-15 19-44 0-17 19-48 0-19 19-49 0-18 19-48 0-18 19-50 0-19 19-48 0-20 19-49 0-19 19-49 0-18 19-49 0-20 19-47 0Z" fill="#D47D75"/>
    <path d="M94 421h415" stroke="#A77F75" stroke-width="6" stroke-linecap="round"/>`,
  girl: `
    <g class="legs" stroke-linecap="round">
      <path d="M333 434v28m23-28v28" stroke="#556782" stroke-width="10"/>
      <path d="M325 465h12m16 0h12" stroke="#7A516B" stroke-width="9"/>
    </g>
    <path d="M323 388h39l11 52q-27 9-58 0Z" fill="#DB7E72"/>
    <path d="M318 401l-12 25m58-26 18 16" stroke="#BD866B" stroke-width="9" stroke-linecap="round"/>
    <path d="M327 394q15 13 32 0" fill="none" stroke="#F4C49C" stroke-width="5" stroke-linecap="round"/>
    <path d="M313 370q-2-36 30-36 32 0 31 39l-49 12Z" fill="#684D5D"/>
    <circle cx="345" cy="369" r="23" fill="#D9A482"/>
    <path d="M321 365q5-33 31-23l16 12q-32-4-47 11Z" fill="#684D5D"/>
    <circle cx="335" cy="370" r="2.5" fill="#604356"/><circle cx="352" cy="370" r="2.5" fill="#604356"/>
    <path d="M339 380q5 4 10-1" fill="none" stroke="#8E5561" stroke-width="2.5" stroke-linecap="round"/>
    <g class="carry-bag" pointer-events="none">
      <path d="M368 432v-13q0-7 9-7t9 7v13" fill="none" stroke="#8D635F" stroke-width="3.5"/>
      <path d="M360 429h34l-4 37h-26Z" fill="#DEAD83" stroke="#B47D6C" stroke-width="3"/>
      <path d="M371 434v15m12-15v15" stroke="#F4CB98" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="payment" pointer-events="none">
      <path d="m365 404 28-12" stroke="#D9A482" stroke-width="8" stroke-linecap="round"/>
      <circle class="coin" cx="395" cy="389" r="8" fill="#FED888" stroke="#C59264" stroke-width="2.5"/>
    </g>`,
  cat: `
    <g class="kitty" transform="translate(246 514) scale(-.9 .9) translate(-490 -415)">${PARK.cat}</g>
    <g class="cat-bowl" pointer-events="none">
      <path d="M267 508h36l-5 10h-26Z" fill="#A97C9B"/>
      <ellipse class="milk-level" cx="285" cy="508" rx="17" ry="4" fill="#FFF0DD"/>
      <ellipse class="food-level" cx="285" cy="508" rx="17" ry="4" fill="#AC765E"/>
    </g>`,
  table: `
    <path d="M561 377 542 528m343-151 22 151" fill="none" stroke="#92696E" stroke-width="13" stroke-linecap="round"/>
    <path d="m542 357 329-1 29 29H515Z" fill="#FFDBAB" stroke="#B48272" stroke-width="4"/>
    <path d="M517 382h381v29H517Z" fill="#BA818D"/>
    <path d="M524 411h365" stroke="#8E657C" stroke-width="6" stroke-linecap="round"/>
    <path d="M543 398h332" fill="none" stroke="#F6C5BA" stroke-width="3" stroke-dasharray="22 10"/>`,
  basket: `
    <path d="M580 449q4-37 44-37t44 37" fill="none" stroke="#B67B62" stroke-width="7"/>
    <path d="M568 450q0-14 56-14t56 14" fill="none" stroke="#D29D70" stroke-width="7"/>
    <path d="m568 451 9 44q42 18 94 0l9-44q-56 12-112 0Z" fill="#D39C70" stroke="#A76960" stroke-width="3.5"/>
    <path d="M576 468q48 14 96 0m-93 14q45 14 89 0m-62-21 3 33m31-33-3 34" fill="none" stroke="#EDBB86" stroke-width="3"/>`,
  box: `
    <path d="M841 456h96l-7 73h-82Z" fill="none" stroke="#A87767" stroke-width="5"/>
    <path d="M842 484h93l-5 46h-82Z" fill="#CB956F"/>
    <path d="M846 497h84m-82 18h81" stroke="#E4B282" stroke-width="3"/>
    <path d="M833 455h110" stroke="#E4AC7C" stroke-width="7" stroke-linecap="round"/>`,
  bag: `
    <path d="M456 498v-15q1-10 14-10t14 10v15" fill="none" stroke="#A27671" stroke-width="4"/>
    <path class="closed" d="M443 493h54l-4 14h-48Z" fill="#C69A76" pointer-events="none"/>
    <path class="opened" d="m443 492 9-8h34l11 8-17 6h-20Z" fill="#F4CCA0" pointer-events="none"/>
    <path d="m442 499 56 0-6 60h-45Z" fill="#E4B98F" stroke="#B48372" stroke-width="3.5"/>
    <path d="M456 519h29" stroke="#F7D4AA" stroke-width="4" stroke-linecap="round"/>`,
  bread: `
    <path d="M664 291q19-21 39-5l37 36q14 19-2 31-15 11-29-1l-44-33q-12-12-1-28Z" fill="#DC9A61" stroke="#AC735C" stroke-width="3.5"/>
    <path d="M672 308q12-3 17-13m-3 25q13-3 17-13m-3 24q12-3 17-13m-3 25q12-4 16-13" fill="none" stroke="#FFE2AC" stroke-width="4.5" stroke-linecap="round"/>`,
  milk: `
    <path d="m768 295 17-15 27 1 9 18v72h-53Z" fill="#FFF0D4" stroke="#8D909C" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M770 302h49m-26 2v66" stroke="#B3B1B6" stroke-width="3"/>
    <path d="M770 331q25-16 49 0v23h-49Z" fill="#86A7B5"/>
    <path d="M797 329q-12 11-7 17 5 7 12 1 5-6-5-18Z" fill="#FFF5DF"/>`,
  cheese: `
    <path d="m795 463 31-10 26 34-60 8Z" fill="#F2BA6F" stroke="#B8855B" stroke-width="3" stroke-linejoin="round"/>
    <path d="m792 495 60-8v15l-60 9Z" fill="#DCA064"/>
    <g fill="#D2935E"><ellipse cx="812" cy="480" rx="5" ry="3.5"/><ellipse cx="825" cy="468" rx="4" ry="3"/><ellipse cx="835" cy="484" rx="5" ry="3"/></g>`,
  orange: `
    <ellipse cx="877" cy="433" rx="21" ry="20" fill="#F3A658" stroke="#CE8055" stroke-width="3"/>
    <path d="M877 414q3-14 19-14-4 13-19 14Z" fill="#86A57B"/>
    <path d="M868 422q-8 3-8 10" fill="none" stroke="#FFCD83" stroke-width="3" stroke-linecap="round"/>
    <circle class="hit" cx="877" cy="433" r="29"/>`,
  apple: `<g transform="translate(624 463) scale(.72) translate(-205 -315)">${PARK.apple}</g>`,
  banana: `
    <path d="M596 348q30 8 53-25l6 2q-6 37-33 44-20 4-28-11Z" fill="#F6C76A" stroke="#BF9055" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M600 356q28 7 48-18" fill="none" stroke="#FFE2A1" stroke-width="3.5" stroke-linecap="round"/>
    <path d="m650 324 3-7 5 3-3 7" fill="#849670"/>`,
};

/** @type {import('../engine/scene.js').Layout} */
export const LAYOUT = {
  movers: {
    bread: { foot: [709, 358], h: 78 },
    milk: { foot: [794, 372], h: 94 },
    cheese: { foot: [821, 511], h: 59 },
    orange: { foot: [877, 454], h: 55 },
    apple: { foot: [624, 463], h: 29 },
    banana: { foot: [625, 371], h: 55 },
  },
  spots: {
    'table:on': { at: [625, 371], z: 'front', maxH: 85, spread: 70 },
    'table:under': { at: [733, 512], z: 'back', maxH: 73, spread: 68 },
    'basket:in': { at: [624, 468], z: 'back', maxH: 57, spread: 36 },
    'box:in': { at: [885, 500], z: 'back', maxH: 64, spread: 40 },
    'box:behind': { at: [927, 516], z: 'back', maxH: 77, spread: 52 },
    'bag:in': { at: [471, 523], z: 'back', maxH: 58, spread: 29 },
  },
};

export const MARKET_SVG = buildSceneSvg({ id: 'market', label: 'Mahalle marketi', background: BACKGROUND, art: ART });
