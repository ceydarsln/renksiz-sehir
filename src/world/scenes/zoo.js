// @ts-check
// Hayvanat bahçesi sahnesi. Parktan tanıdık kelimeler (sun, tree, bird, apple, ball) burada
// yeni hayvanlarla buluşur: maymun ağaçta muz yer, zürafa yaprak yer, fil havuzdan su içip
// hortumuyla fışkırtır, aslan uyur, zebra koşar, yılan ağacın dibinde kıvrılmış durur.
// Yer işaretleri: ağaç (içinde, altında, arkasında), havuz (içinde), fil (üstünde).
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const ART = {
  sun: `<g transform="translate(10 -12)">${PARK.sun}</g>`,

  // Arka sırada, çitin önünde duran zebra; koşarken sağa dörtnala gidip döner, geri gelir.
  zebra: `<g class="gallop">
    <path d="M516 350 q -12 8 -10 30" stroke="#37474F" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="506" cy="383" rx="4" ry="7" fill="#263238"/>
    <g class="leg-b">
      <rect x="522" y="368" width="9" height="44" rx="3" fill="#E4E4E4"/>
      <rect x="536" y="370" width="10" height="42" rx="3" fill="#FAFAFA"/>
      <path d="M522 384 h9 M522 395 h9 M536 386 h10 M536 397 h10" stroke="#263238" stroke-width="3"/>
      <rect x="522" y="405" width="9" height="7" rx="2" fill="#263238"/><rect x="536" y="405" width="10" height="7" rx="2" fill="#263238"/>
    </g>
    <g class="leg-f">
      <rect x="576" y="368" width="9" height="44" rx="3" fill="#E4E4E4"/>
      <rect x="590" y="370" width="10" height="42" rx="3" fill="#FAFAFA"/>
      <path d="M576 384 h9 M576 395 h9 M590 386 h10 M590 397 h10" stroke="#263238" stroke-width="3"/>
      <rect x="576" y="405" width="9" height="7" rx="2" fill="#263238"/><rect x="590" y="405" width="10" height="7" rx="2" fill="#263238"/>
    </g>
    <ellipse cx="560" cy="358" rx="46" ry="21" fill="#FAFAFA"/>
    <g stroke="#263238" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M530 347 q 5 11 0 22"/><path d="M545 342 q 6 16 0 32"/><path d="M560 340 q 6 18 0 36"/>
      <path d="M575 341 q 6 17 0 34"/><path d="M590 347 q 4 10 -1 22"/>
    </g>
    <path d="M580 356 L 604 316 L 624 322 L 602 366 Z" fill="#FAFAFA"/>
    <path d="M590 346 l 16 6 M596 334 l 16 6 M602 323 l 14 5" stroke="#263238" stroke-width="4" stroke-linecap="round"/>
    <path d="M583 349 L 605 311" stroke="#263238" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 3"/>
    <ellipse cx="614" cy="306" rx="4.5" ry="10" transform="rotate(-15 614 306)" fill="#FAFAFA"/>
    <ellipse cx="612" cy="298" rx="3" ry="4" transform="rotate(-15 612 298)" fill="#263238"/>
    <ellipse cx="626" cy="326" rx="19" ry="11" transform="rotate(38 626 326)" fill="#FAFAFA"/>
    <path d="M622 314 l -5 7 M629 319 l -5 7" stroke="#263238" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="637" cy="338" rx="8.5" ry="7" transform="rotate(38 637 338)" fill="#37474F"/>
    <circle cx="619" cy="320" r="2.6" fill="#1A1A1A"/>
  </g>`,

  // Parktaki ağaç, biraz daha büyük. Ortasında maymunla muzun oturduğu çatallı bir dal var.
  tree: `
    <g transform="translate(165 472) scale(1.1) translate(-167 -455)">${PARK.tree}</g>
    <path d="M152.2 360 L 158 312 L 177 312 L 177.8 360 Z" fill="#8B5A2B"/>
    <path d="M86 300 Q 165 334 254 296" stroke="#8B5A2B" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="80" cy="290" r="17" fill="#4DB85A"/><circle cx="262" cy="286" r="17" fill="#4DB85A"/>
    <circle cx="70" cy="300" r="10" fill="#5CC46A"/><circle cx="272" cy="296" r="10" fill="#5CC46A"/>`,

  // Ağacın yaprağını yiyen zürafa: boynu uzanır, başı yaprakları kemirir, ağzında bir dal belirir.
  giraffe: `
    <rect x="333" y="376" width="11" height="94" rx="4" fill="#E2AE3E"/>
    <rect x="392" y="376" width="11" height="94" rx="4" fill="#E2AE3E"/>
    <path d="M410 360 q 9 16 6 38" stroke="#E2AE3E" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="416" cy="401" rx="4" ry="7" fill="#8D5524"/>
    <ellipse cx="365" cy="365" rx="50" ry="26" fill="#F6C453"/>
    <rect x="320" y="378" width="12" height="92" rx="4" fill="#F6C453"/>
    <rect x="378" y="378" width="12" height="92" rx="4" fill="#F6C453"/>
    <g fill="#6D4C41"><rect x="333" y="462" width="11" height="8" rx="2"/><rect x="392" y="462" width="11" height="8" rx="2"/>
      <rect x="320" y="462" width="12" height="8" rx="2"/><rect x="378" y="462" width="12" height="8" rx="2"/></g>
    <g fill="#C9852C">
      <ellipse cx="343" cy="357" rx="9" ry="7"/><ellipse cx="370" cy="350" rx="8" ry="6"/><ellipse cx="396" cy="362" rx="8" ry="7"/>
      <ellipse cx="360" cy="377" rx="7" ry="5"/><ellipse cx="386" cy="380" rx="6" ry="4"/>
    </g>
    <g class="neck">
      <path d="M318 362 L 280 214 L 300 206 L 350 352 Z" fill="#F6C453"/>
      <path d="M302 212 L 349 345" stroke="#C9852C" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 4"/>
      <g fill="#C9852C">
        <ellipse cx="317" cy="320" rx="6" ry="5"/><ellipse cx="327" cy="345" rx="5" ry="4"/><ellipse cx="305" cy="285" rx="5" ry="4.5"/>
        <ellipse cx="296" cy="252" rx="4.5" ry="4"/><ellipse cx="289" cy="228" rx="3.5" ry="3.5"/>
      </g>
      <g class="ghead">
        <path d="M292 194 L 289 178 M302 196 L 304 180" stroke="#E2AE3E" stroke-width="4" stroke-linecap="round"/>
        <circle cx="289" cy="176" r="4" fill="#8D5524"/><circle cx="304" cy="178" r="4" fill="#8D5524"/>
        <ellipse cx="310" cy="198" rx="9" ry="4" transform="rotate(25 310 198)" fill="#E2AE3E"/>
        <ellipse cx="288" cy="203" rx="23" ry="12" transform="rotate(-14 288 203)" fill="#F6C453"/>
        <ellipse cx="270" cy="209" rx="10" ry="8" fill="#EBB86A"/>
        <circle cx="266" cy="206" r="1.6" fill="#6D4C41"/>
        <circle cx="292" cy="197" r="3" fill="#1A1A1A"/>
        <path d="M266 214 q 5 3 10 0" stroke="#6D4C41" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <g class="leaf" pointer-events="none">
          <path d="M268 212 L 252 216" stroke="#5D8C3A" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="252" cy="211" rx="8" ry="4.5" transform="rotate(-25 252 211)" fill="#43A047"/>
          <ellipse cx="250" cy="220" rx="8" ry="4.5" transform="rotate(20 250 220)" fill="#4DB85A"/>
        </g>
      </g>
    </g>`,

  // Parktaki kuş, çitin bir direğine konmuş.
  bird: `<g transform="translate(300 224)">${PARK.bird}</g>`,

  pool: `
    <ellipse cx="585" cy="516" rx="154" ry="50" fill="#D3C7B8"/>
    <g fill="#BCAE9C">
      <ellipse cx="452" cy="530" rx="10" ry="6"/><ellipse cx="500" cy="555" rx="12" ry="6"/><ellipse cx="585" cy="562" rx="12" ry="5"/>
      <ellipse cx="668" cy="556" rx="12" ry="6"/><ellipse cx="718" cy="532" rx="10" ry="6"/><ellipse cx="470" cy="488" rx="9" ry="5"/>
      <ellipse cx="700" cy="488" rx="9" ry="5"/>
    </g>
    <ellipse cx="585" cy="509" rx="138" ry="37" fill="#2B9FD9"/>
    <ellipse cx="585" cy="513" rx="138" ry="33" fill="#4FC3F7"/>
    <ellipse cx="598" cy="522" rx="100" ry="17" fill="#7FD3F8"/>
    <ellipse cx="585" cy="508" rx="34" ry="6" fill="none" stroke="#B3E5FC" stroke-width="3"/>
    <g stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85">
      <path d="M492 520 q 14 -6 28 0"/><path d="M648 528 q 14 -6 28 0"/><path d="M640 496 q 10 -5 20 0"/>
    </g>`,

  // Parktaki top, havuzda yüzüyor (yarısı suyun altında; stil dosyasına bak).
  ball: `<g transform="translate(85 -43)">${PARK.ball}</g>`,

  // Havuzun yanındaki fil. İçerken yalnız hortum oynar; sırtı kıpırdamaz ki üstündekiler uçuşmasın.
  elephant: `
    <rect x="842" y="466" width="28" height="76" rx="10" fill="#78909C"/>
    <rect x="928" y="466" width="28" height="76" rx="10" fill="#78909C"/>
    <path d="M969 424 q 16 18 12 44" stroke="#78909C" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M977 464 l 2 14 l 9 -11z" fill="#546E7A"/>
    <ellipse cx="885" cy="438" rx="88" ry="66" fill="#90A4AE"/>
    <rect x="818" y="472" width="32" height="74" rx="11" fill="#90A4AE"/>
    <rect x="903" y="472" width="32" height="74" rx="11" fill="#90A4AE"/>
    <g fill="#ECEFF1">
      <circle cx="826" cy="543" r="3.5"/><circle cx="834" cy="544" r="3.5"/><circle cx="842" cy="543" r="3.5"/>
      <circle cx="911" cy="543" r="3.5"/><circle cx="919" cy="544" r="3.5"/><circle cx="927" cy="543" r="3.5"/>
    </g>
    <circle cx="800" cy="410" r="50" fill="#90A4AE"/>
    <ellipse cx="850" cy="414" rx="36" ry="48" fill="#A9B8C0"/>
    <ellipse cx="854" cy="416" rx="24" ry="35" fill="#F4B6C2"/>
    <circle cx="790" cy="394" r="5" fill="#1A1A1A"/><circle cx="792" cy="392" r="1.7" fill="#FFFFFF"/>
    <path d="M766 444 q -4 12 -18 13 q 9 -7 10 -16z" fill="#FFFDE7"/>
    <g class="trunk">
      <path d="M784 420 C 766 440 744 462 744 494" stroke="#90A4AE" stroke-width="22" stroke-linecap="round" fill="none"/>
      <path d="M744 496 q 0 10 -11 10" stroke="#90A4AE" stroke-width="13" stroke-linecap="round" fill="none"/>
      <path d="M747 468 h 17 M745 481 h 15" stroke="#78909C" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <g class="spray" pointer-events="none" fill="#4FC3F7">
      <path d="M740 334 Q 800 226 872 350" stroke="#4FC3F7" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M752 330 Q 806 246 860 352" stroke="#B3E5FC" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="866" cy="360" r="4"/><circle cx="880" cy="356" r="3.5"/><circle cx="852" cy="362" r="3"/>
      <circle cx="892" cy="366" r="3"/><circle cx="874" cy="370" r="2.5"/>
    </g>`,

  // Uyuyan aslan: gözleri kapanır, nefes alır, "z"ler yükselir.
  lion: `<g transform="translate(-16 0)">
    <path d="M452 566 C 478 562 474 538 454 538" stroke="#E8A33D" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="449" cy="538" rx="9" ry="7" fill="#A0522D"/>
    <ellipse cx="430" cy="572" rx="24" ry="16" fill="#E8A33D"/>
    <ellipse cx="395" cy="563" rx="60" ry="25" fill="#F2B54A"/>
    <ellipse cx="438" cy="578" rx="19" ry="11" fill="#F2B54A"/>
    <ellipse cx="448" cy="586" rx="13" ry="5" fill="#F6C866"/>
    <g fill="#C8742A">
      <circle cx="330" cy="520" r="13"/><circle cx="347" cy="525" r="13"/><circle cx="359" cy="538" r="13"/>
      <circle cx="362" cy="555" r="13"/><circle cx="357" cy="572" r="13"/><circle cx="344" cy="583" r="13"/>
      <circle cx="316" cy="583" r="13"/><circle cx="303" cy="572" r="13"/><circle cx="298" cy="555" r="13"/>
      <circle cx="301" cy="538" r="13"/><circle cx="313" cy="525" r="13"/><circle cx="330" cy="586" r="13"/>
    </g>
    <circle cx="330" cy="553" r="31" fill="#D9822B"/>
    <circle cx="313" cy="534" r="7.5" fill="#F6C25B"/><circle cx="347" cy="534" r="7.5" fill="#F6C25B"/>
    <circle cx="313" cy="534" r="3.8" fill="#D9822B"/><circle cx="347" cy="534" r="3.8" fill="#D9822B"/>
    <circle cx="330" cy="556" r="21" fill="#F6C25B"/>
    <ellipse cx="318" cy="587" rx="16" ry="7" fill="#F6C866"/><ellipse cx="344" cy="589" rx="16" ry="7" fill="#F6C866"/>
    <g class="eyes-open" fill="#1A1A1A"><circle cx="322" cy="551" r="3"/><circle cx="338" cy="551" r="3"/></g>
    <g class="eyes-closed" stroke="#1A1A1A" stroke-width="2.2" fill="none" stroke-linecap="round"><path d="M317 552 q5 4 10 0"/><path d="M333 552 q5 4 10 0"/></g>
    <ellipse cx="330" cy="565" rx="11" ry="8" fill="#FFE3A8"/>
    <path d="M325 559 h10 l-5 6 z" fill="#6D4C41"/>
    <path d="M330 565 v3 M325 569 q5 3 10 0" stroke="#6D4C41" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <g class="zzz" aria-hidden="true" pointer-events="none" fill="#5C6BC0" font-weight="700"><text x="362" y="526" font-size="16">z</text><text x="377" y="510" font-size="21">z</text><text x="394" y="492" font-size="27">Z</text></g></g>`,

  // Parktaki elma, zürafanın ayağının dibinde çimende.
  apple: `<g transform="translate(442 482) scale(1.2) translate(-205 -315)">${PARK.apple}</g>`,

  // Ağacın dibinde kıvrılmış yılan. Tırmanırken kıvrımı açılır, S çizerek yukarı süzülür.
  snake: `<g transform="translate(-10 0)">
    <g class="coil">
      <path d="M210 484 q -12 6 -20 0" stroke="#7E57C2" stroke-width="8" fill="none" stroke-linecap="round"/>
      <ellipse cx="238" cy="482" rx="29" ry="9" fill="none" stroke="#7E57C2" stroke-width="13"/>
      <ellipse cx="240" cy="469" rx="20" ry="7" fill="none" stroke="#9575CD" stroke-width="12"/>
      <g fill="#FFEE58"><circle cx="222" cy="490" r="2.6"/><circle cx="238" cy="492" r="2.6"/><circle cx="254" cy="490" r="2.6"/>
        <circle cx="230" cy="475" r="2.3"/><circle cx="246" cy="476" r="2.3"/></g>
      <path d="M256 468 C 268 462 268 452 262 446" stroke="#9575CD" stroke-width="11" fill="none" stroke-linecap="round"/>
      <ellipse cx="266" cy="442" rx="12" ry="8" fill="#9575CD"/>
      <circle cx="269" cy="439" r="3" fill="#FFFFFF"/><circle cx="270" cy="439" r="1.7" fill="#1A1A1A"/>
      <path d="M277 445 h8 l3 -3 M285 445 l3 3" stroke="#E53935" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <g class="sbody" pointer-events="none">
      <path d="M216 494 C 232 498 262 494 258 482 C 254 470 222 476 220 464 C 218 452 250 456 248 446" stroke="#9575CD" stroke-width="11" fill="none" stroke-linecap="round"/>
      <g fill="#FFEE58"><circle cx="236" cy="495" r="2.4"/><circle cx="252" cy="476" r="2.4"/><circle cx="226" cy="468" r="2.4"/><circle cx="238" cy="455" r="2.2"/></g>
      <ellipse cx="248" cy="440" rx="12" ry="8" fill="#9575CD"/>
      <circle cx="251" cy="437" r="3" fill="#FFFFFF"/><circle cx="252" cy="437" r="1.7" fill="#1A1A1A"/>
      <path d="M259 443 h8 l3 -3 M267 443 l3 3" stroke="#E53935" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g></g>`,

  // Dalda duran bir salkım muz (maymunun bir adım solunda).
  banana: `
    <circle class="hit" cx="133" cy="285" r="28"/>
    <path d="M131 305 C 112 301 105 283 110 268 C 116 282 122 294 135 299 Z" fill="#FDD835"/>
    <path d="M128 304 C 124 288 127 273 135 264 C 137 277 137 292 139 304 Z" fill="#FFE04D"/>
    <path d="M135 305 C 153 301 160 285 156 270 C 151 284 145 294 131 299 Z" fill="#FBC02D"/>
    <g fill="#6D4C41"><circle cx="110" cy="268" r="2.4"/><circle cx="135" cy="264" r="2.4"/><circle cx="156" cy="270" r="2.4"/></g>
    <path d="M117 284 q 3 9 10 14 M134 274 q -1 12 1 24" stroke="#FFF59D" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="128" y="300" width="10" height="9" rx="3" fill="#8D6E63"/>`,

  // Ağaçtaki maymun. Tırmanırken kolları sırayla uzanır; yerken elinde soyulmuş bir muz belirir.
  monkey: `
    <circle class="hit" cx="205" cy="274" r="36"/>
    <path d="M220 300 C 242 296 248 270 238 258 C 232 250 223 256 229 262" stroke="#7B4A22" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="190" cy="299" rx="10" ry="8" fill="#8D5524"/><ellipse cx="216" cy="299" rx="10" ry="8" fill="#8D5524"/>
    <ellipse cx="186" cy="305" rx="8" ry="4" fill="#E8C39E"/><ellipse cx="220" cy="305" rx="8" ry="4" fill="#E8C39E"/>
    <ellipse cx="203" cy="285" rx="19" ry="21" fill="#8D5524"/>
    <ellipse cx="203" cy="290" rx="12" ry="14" fill="#E8C39E"/>
    <g class="arm-l">
      <path d="M189 274 C 180 282 179 295 183 302" stroke="#8D5524" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="183" cy="304" r="5" fill="#E8C39E"/>
    </g>
    <g class="arm-r">
      <path d="M217 274 C 226 282 227 295 223 302" stroke="#8D5524" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="223" cy="304" r="5" fill="#E8C39E"/>
    </g>
    <g class="head">
      <circle cx="184" cy="254" r="8" fill="#8D5524"/><circle cx="222" cy="254" r="8" fill="#8D5524"/>
      <circle cx="184" cy="254" r="4.5" fill="#E8C39E"/><circle cx="222" cy="254" r="4.5" fill="#E8C39E"/>
      <circle cx="203" cy="254" r="19" fill="#8D5524"/>
      <circle cx="197" cy="252" r="7" fill="#E8C39E"/><circle cx="209" cy="252" r="7" fill="#E8C39E"/>
      <ellipse cx="203" cy="262" rx="11" ry="8" fill="#E8C39E"/>
      <circle cx="197" cy="251" r="2.6" fill="#1A1A1A"/><circle cx="209" cy="251" r="2.6" fill="#1A1A1A"/>
      <circle cx="201" cy="259" r="1.1" fill="#5D4037"/><circle cx="205" cy="259" r="1.1" fill="#5D4037"/>
      <path d="M197 264 q 6 4 12 0" stroke="#5D4037" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
    <g class="arm-eat" pointer-events="none">
      <path d="M217 274 L 235 290 L 231 278" stroke="#8D5524" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="fruit" d="M230 276 L 213 264" stroke="#FFF3C4" stroke-width="8" stroke-linecap="round"/>
      <path d="M227 278 Q 219 282 220 292 Q 225 286 231 281 Z M230 279 Q 231 288 236 295 Q 238 286 234 279 Z M233 277 Q 242 279 244 289 Q 238 285 232 281 Z" fill="#FDD835"/>
      <circle cx="231" cy="277" r="5.5" fill="#E8C39E"/>
    </g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#BFE6FF"/>
  <path d="M0 334 C 150 304 330 322 500 314 C 660 306 820 292 1000 320 V600 H0Z" fill="#A6DA8E"/>
  <g fill="#94CF7E">
    <ellipse cx="520" cy="318" rx="50" ry="20"/><ellipse cx="690" cy="306" rx="40" ry="17"/><ellipse cx="960" cy="318" rx="46" ry="18"/>
  </g>
  <g fill="#C9A577">
    <rect x="0" y="350" width="1000" height="7" rx="3"/><rect x="0" y="371" width="1000" height="7" rx="3"/>
  </g>
  <g fill="#D9B98F">
    <rect x="-4" y="337" width="12" height="58" rx="3"/><rect x="86" y="337" width="12" height="58" rx="3"/>
    <rect x="176" y="337" width="12" height="58" rx="3"/><rect x="266" y="337" width="12" height="58" rx="3"/>
    <rect x="356" y="337" width="12" height="58" rx="3"/><rect x="446" y="337" width="12" height="58" rx="3"/>
    <rect x="536" y="337" width="12" height="58" rx="3"/><rect x="626" y="337" width="12" height="58" rx="3"/>
    <rect x="716" y="337" width="12" height="58" rx="3"/><rect x="806" y="337" width="12" height="58" rx="3"/>
    <rect x="896" y="337" width="12" height="58" rx="3"/><rect x="986" y="337" width="12" height="58" rx="3"/>
  </g>
  <path d="M0 394 C 200 382 420 398 620 390 C 780 384 900 392 1000 388 V600 H0Z" fill="#7CC36A"/>
  <path d="M-20 586 C 160 562 300 602 500 600 S 820 570 1020 588" fill="none" stroke="#EAD7A8" stroke-width="34"/>
  <g stroke="#4E9F3D" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M40 520 l6 -16 l4 14 l6 -18 l4 18"/><path d="M110 440 l6 -14 l4 12 l6 -16 l4 16"/>
    <path d="M270 430 l6 -14 l4 12 l6 -16 l4 16"/><path d="M480 430 l6 -14 l4 12 l6 -16 l4 16"/>
    <path d="M760 570 l6 -14 l4 12 l6 -16 l4 16"/><path d="M980 520 l6 -14 l4 12 l6 -16 l4 16"/>
    <path d="M660 420 l6 -14 l4 12 l6 -16 l4 16"/>
  </g>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: maymun ağaçta 0. sırada (ayağı tam yer noktasında), muz ağaçta 1. sırada (bir adım = 70 solda),
 * yılan ağacın altında 0. sırada, top havuzda 0. sırada. Elmanın evi yok; zürafanın yanında çimende durur.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    monkey: { foot: [203, 309], h: 74 },
    banana: { foot: [133, 309], h: 46 },
    apple: { foot: [442, 482], h: 46 },
    ball: { foot: [585, 526], h: 48 },
    snake: { foot: [228, 497], h: 63 },
  },
  spots: {
    'tree:in': { at: [203, 309], z: 'front', maxH: 75, spread: 70 },
    'tree:under': { at: [228, 497], z: 'front', maxH: 70, spread: 66 },
    'tree:behind': { at: [184, 462], z: 'back', scale: 0.8, spread: 60 },
    'pool:in': { at: [585, 526], z: 'front', maxH: 60, spread: 68 },
    'elephant:on': { at: [885, 377], z: 'front', maxH: 65, spread: 50 },
  },
};

export const ZOO_SVG = buildSceneSvg({ id: 'zoo', label: 'Hayvanat bahçesi', background: BACKGROUND, art: ART });
