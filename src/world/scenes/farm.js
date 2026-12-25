// @ts-check
// Çiftlik sahnesi. Parktan tanıdık güneş, bulut, ağaç ve köpek burada bir çiftlikte:
// kırmızı ahırın açık kapısından at bakar, tavuk çitin üstünde, koyun çitin arkasında,
// domuz çamurda, inek otluyor, havuç bahçede, yumurta çimenin içinde.
// Yer işaretleri: ahır (içinde, arkasında), çit (üstünde, arkasında), ağaç (altında).
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

const ART = {
  // Parktaki güneş, bu kez sol üstte.
  sun: `<g transform="translate(-785 -17)">${PARK.sun}</g>`,

  // Parktaki bulut, çitin üstünde; yağmuru çayıra yağar.
  cloud: `<g transform="translate(70 -20)">${PARK.cloud}</g>`,

  // At ahırın içinde (ahırdan önce çizilir, ahırın ön duvarı onu örter; kapı boşluğundan görünür).
  // Sola, kapının dışına bakar. Koşarken kapıdan dışarı dörtnala çıkar, döner, geri girer.
  horse: `<g class="gallop">
    <g class="dust" pointer-events="none" fill="#E3CFA6">
      <circle cx="330" cy="462" r="9"/><circle cx="346" cy="456" r="7"/><circle cx="342" cy="468" r="6"/>
    </g>
    <path d="M314 392 C 340 388 348 418 338 448 C 331 434 322 418 310 406 Z" fill="#5D3A1A"/>
    <g class="leg b"><rect x="290" y="420" width="12" height="44" rx="4" fill="#9A5A2C"/><rect x="289" y="460" width="14" height="10" rx="3" fill="#4E342E"/></g>
    <g class="leg a"><rect x="222" y="420" width="12" height="44" rx="4" fill="#9A5A2C"/><rect x="221" y="460" width="14" height="10" rx="3" fill="#4E342E"/></g>
    <ellipse cx="264" cy="402" rx="56" ry="29" fill="#B8713A"/>
    <g class="leg a"><rect x="304" y="420" width="12" height="44" rx="4" fill="#B8713A"/><rect x="303" y="460" width="14" height="10" rx="3" fill="#4E342E"/></g>
    <g class="leg b"><rect x="236" y="420" width="12" height="44" rx="4" fill="#B8713A"/><rect x="235" y="460" width="14" height="10" rx="3" fill="#4E342E"/></g>
    <path d="M212 412 C 204 390 198 370 194 352 L 222 342 C 230 362 240 384 252 402 Z" fill="#B8713A"/>
    <path d="M206 338 C 222 342 240 366 256 396 L 246 402 C 234 380 222 360 208 350 Z" fill="#5D3A1A"/>
    <path d="M200 344 l1 -17 l11 13z" fill="#9A5A2C"/><path d="M210 344 l6 -16 l7 15z" fill="#B8713A"/>
    <ellipse cx="190" cy="358" rx="27" ry="15" fill="#B8713A" transform="rotate(-38 190 358)"/>
    <ellipse cx="173" cy="372" rx="12" ry="10" fill="#8C5A35" transform="rotate(-38 173 372)"/>
    <ellipse cx="186" cy="361" rx="14" ry="3.6" fill="#FFF3E0" transform="rotate(-38 186 361)"/>
    <circle cx="168" cy="373" r="2.2" fill="#3E2723"/>
    <circle cx="197" cy="350" r="3" fill="#1A1A1A"/>
    <path d="M200 338 q8 2 10 10 q-8 -2 -14 -2z" fill="#5D3A1A"/>
  </g>`,

  // Ahır: ön yüzün kapı boşluğu gerçekten boş (evenodd). Karanlık iç, arka planda.
  // Sağda alçak bir sundurma; "ahırın arkasında" olan, sundurmanın sağından başını uzatır.
  barn: `
    <path d="M372 470 V 322 L 440 344 V 470 Z" fill="#B93A2E"/>
    <path d="M364 314 L 448 341" stroke="#6D4C41" stroke-width="13" stroke-linecap="round"/>
    <rect x="388" y="378" width="36" height="34" rx="3" fill="#5E3020"/>
    <path d="M406 378 V 412 M388 395 H 424" stroke="#FFF3E0" stroke-width="4"/>
    <rect x="388" y="378" width="36" height="34" rx="3" fill="none" stroke="#FFF3E0" stroke-width="5"/>
    <path fill-rule="evenodd" fill="#D9483B" d="M128 470 V 262 L 160 202 L 250 158 L 340 202 L 372 262 V 470 Z M148 470 V 318 H 352 V 470 Z"/>
    <path d="M114 272 L 152 196 L 250 148 L 348 196 L 386 272" fill="none" stroke="#6D4C41" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M138 470 V 312 H 362 V 470" fill="none" stroke="#FFF3E0" stroke-width="8"/>
    <path d="M148 268 H 352 M158 268 L 250 304 L 342 268" fill="none" stroke="#FFF3E0" stroke-width="6" stroke-linejoin="round"/>
    <rect x="228" y="198" width="44" height="44" rx="3" fill="#5E3020"/>
    <path d="M230 242 q6 -12 10 -2 q5 -12 10 -1 q5 -12 10 -1 q5 -10 10 2 Z" fill="#F2C94C"/>
    <rect x="228" y="198" width="44" height="44" rx="3" fill="none" stroke="#FFF3E0" stroke-width="6"/>`,

  // Koyun çitin arkasında evinde (çitten önce çizilir); başı üst tahtanın üstünden görünür.
  sheep: `
    <g fill="#455A64"><rect x="692" y="422" width="8" height="30" rx="3"/><rect x="704" y="424" width="8" height="28" rx="3"/>
      <rect x="728" y="424" width="8" height="28" rx="3"/><rect x="740" y="422" width="8" height="30" rx="3"/></g>
    <g fill="#E4E4E4"><circle cx="696" cy="424" r="12"/><circle cx="734" cy="424" r="12"/><circle cx="716" cy="420" r="17"/></g>
    <g fill="#FAFAFA"><circle cx="690" cy="408" r="16"/><circle cx="706" cy="397" r="18"/><circle cx="726" cy="399" r="17"/>
      <circle cx="742" cy="410" r="15"/><circle cx="716" cy="414" r="17"/></g>
    <ellipse cx="749" cy="372" rx="9" ry="4.5" fill="#3E3A37" transform="rotate(-25 749 372)"/>
    <ellipse cx="762" cy="379" rx="12.5" ry="15.5" fill="#4E4A47" transform="rotate(18 762 379)"/>
    <g fill="#FAFAFA"><circle cx="755" cy="366" r="7"/><circle cx="764" cy="363" r="6.5"/></g>
    <g class="eyes-open"><circle cx="767" cy="376" r="3.6" fill="#FFFFFF"/><circle cx="768" cy="376" r="2" fill="#1A1A1A"/></g>
    <g class="eyes-closed" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round"><path d="M763 376 q4 3 8 0"/></g>
    <path d="M768 388 q3 2 6 0" stroke="#2B2826" stroke-width="1.6" fill="none"/>
    <g class="zzz" aria-hidden="true" pointer-events="none" fill="#5C6BC0" font-weight="700"><text x="752" y="348" font-size="16">z</text><text x="760" y="330" font-size="21">z</text><text x="768" y="308" font-size="27">Z</text></g>`,

  fence: `
    <g fill="#B98250">
      <path d="M505 476 V 404 L 512 396 L 519 404 V 476 Z"/><path d="M573 476 V 404 L 580 396 L 587 404 V 476 Z"/>
      <path d="M641 476 V 404 L 648 396 L 655 404 V 476 Z"/><path d="M709 476 V 404 L 716 396 L 723 404 V 476 Z"/>
      <path d="M777 476 V 404 L 784 396 L 791 404 V 476 Z"/>
    </g>
    <rect x="498" y="418" width="300" height="15" rx="4" fill="#D39B62"/>
    <rect x="498" y="448" width="300" height="15" rx="4" fill="#D39B62"/>
    <path d="M500 421 H 796 M500 451 H 796" stroke="#E6B987" stroke-width="3" stroke-linecap="round"/>`,

  // Tavuk çitin üst tahtasında evinde. Yerken öne eğilip gagalar, önündeki yemler azalır.
  chicken: `
    <circle class="hit" cx="614" cy="390" r="32"/>
    <g class="grain" pointer-events="none" fill="#F4B400">
      <circle cx="652" cy="415.5" r="2.6" style="--d:.35s"/><circle cx="660" cy="416" r="2.4" style="--d:.9s"/><circle cx="668" cy="415.5" r="2.6" style="--d:1.45s"/>
    </g>
    <g stroke="#FF8F00" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M607 408 V 418 M603 418 h8 M617 408 V 418 M613 418 h8"/>
    </g>
    <g class="hen">
      <path d="M594 400 C 580 398 574 382 580 370 C 586 380 592 384 598 386 C 590 374 592 364 598 360 C 600 372 604 380 610 386 Z" fill="#F1E6D6"/>
      <ellipse cx="612" cy="396" rx="22" ry="16" fill="#FFFFFF"/>
      <ellipse cx="606" cy="396" rx="12" ry="7" fill="#EDE3D3" transform="rotate(-12 606 396)"/>
      <circle cx="629" cy="377" r="11" fill="#FFFFFF"/>
      <g fill="#E53935"><circle cx="624" cy="366" r="4"/><circle cx="629.5" cy="364" r="4.5"/><circle cx="635" cy="367" r="3.6"/></g>
      <path d="M639 375 l10 3 l-10 4z" fill="#FF9800"/>
      <ellipse cx="637" cy="385" rx="3" ry="4.2" fill="#E53935"/>
      <circle cx="632" cy="374" r="2.2" fill="#1A1A1A"/>
    </g>`,

  // Parktaki ağaç, biraz küçük, sağda. Çitin ucunu örter (çitten biraz önde durur).
  tree: `<g transform="translate(880 482) scale(.78) translate(-167 -455)">${PARK.tree}</g>`,

  // Mutfaktaki yumurta, çimenin içinde, tavuğun yakınında.
  egg: `
    <circle class="hit" cx="560" cy="488" r="30"/>
    <path d="M560 464 C 575 464 581 490 579 499 C 577 509 569 512 560 512 C 551 512 543 509 541 499 C 539 490 545 464 560 464 Z" fill="#FFF8E1" stroke="#E0C9A6" stroke-width="2"/>
    <ellipse cx="553" cy="478" rx="4.5" ry="7" fill="#FFFFFF" opacity=".9"/>`,

  // Bahçedeki havuç: turuncu başı topraktan görünür. Büyürken yaprakları uzar, havuç topraktan yükselir.
  carrot: `
    <rect class="hit" x="206" y="474" width="86" height="108"/>
    <g class="sprout">
      <g class="leaves">
        <path d="M248 530 C 232 516 224 498 228 482 C 240 494 248 510 252 528 Z" fill="#43A047"/>
        <path d="M250 530 C 268 516 276 498 272 482 C 260 494 252 510 248 528 Z" fill="#43A047"/>
        <path d="M248 530 C 244 510 244 490 250 474 C 256 490 256 510 252 530 Z" fill="#66BB6A"/>
      </g>
      <path d="M232 532 Q 250 522 268 532 L 254 580 Q 250 586 246 580 Z" fill="#FF8A2B"/>
      <path d="M240 540 h8 M254 546 h7 M244 556 h6" stroke="#E0670F" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <path d="M206 556 Q 250 544 294 556 Q 298 572 286 582 Q 250 590 214 582 Q 202 572 206 556 Z" fill="#8D5A3B"/>
    <path d="M214 560 Q 250 550 286 560" stroke="#A9714C" stroke-width="4" fill="none" stroke-linecap="round"/>`,

  // Domuz çamur birikintisinde. Kazarken burnunu çamura sokar, çamur sıçrar.
  pig: `
    <g class="sand" fill="#7B5234" pointer-events="none">
      <circle cx="458" cy="558" r="4.5" style="--d:0s;--dx:16px"/><circle cx="464" cy="560" r="3.5" style="--d:.15s;--dx:26px"/>
      <circle cx="452" cy="560" r="4" style="--d:.3s;--dx:6px"/><circle cx="470" cy="558" r="3" style="--d:.08s;--dx:34px"/>
      <circle cx="446" cy="558" r="3.5" style="--d:.22s;--dx:-8px"/>
    </g>
    <path d="M357 530 q-11 -3 -10 -12 q1 -8 9 -5 q6 3 0 9" stroke="#E57A94" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <g fill="#EC8AA4"><rect x="366" y="546" width="11" height="18" rx="4"/><rect x="410" y="546" width="11" height="18" rx="4"/></g>
    <ellipse cx="396" cy="533" rx="43" ry="26" fill="#F8A9BE"/>
    <g fill="#F8A9BE"><rect x="381" y="548" width="11" height="17" rx="4"/><rect x="424" y="548" width="11" height="17" rx="4"/></g>
    <g fill="#8B6A4A" opacity=".85"><ellipse cx="380" cy="524" rx="8" ry="5"/><ellipse cx="404" cy="546" rx="6" ry="3.5"/></g>
    <path d="M426 510 l-5 -15 l15 8z" fill="#EC8AA4"/>
    <circle cx="438" cy="524" r="21" fill="#F8A9BE"/>
    <path d="M441 506 l5 -15 l8 15z" fill="#EC8AA4"/>
    <ellipse cx="457" cy="530" rx="9" ry="8" fill="#F48FB1"/>
    <circle cx="454" cy="530" r="1.8" fill="#8E3B57"/><circle cx="460" cy="530" r="1.8" fill="#8E3B57"/>
    <circle cx="443" cy="518" r="2.6" fill="#1A1A1A"/>
    <path d="M440 538 q4 3 8 0" stroke="#8E3B57" stroke-width="1.6" fill="none"/>`,

  // İnek sol önde, sola dönük. Yerken başını çimene eğer, ağzında otla geri kalkıp çiğner.
  cow: `
    <path d="M176 498 C 194 504 194 530 188 546" stroke="#90A4AE" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="188" cy="550" rx="6" ry="8" fill="#37474F"/>
    <g fill="#E0E0E0"><rect x="84" y="536" width="13" height="38" rx="4"/><rect x="150" y="536" width="13" height="38" rx="4"/></g>
    <g fill="#5D4037"><rect x="83" y="570" width="15" height="10" rx="3"/><rect x="149" y="570" width="15" height="10" rx="3"/></g>
    <rect x="62" y="484" width="118" height="64" rx="30" fill="#FFFFFF"/>
    <path d="M118 486 C 132 484 146 492 142 506 C 138 518 120 518 112 508 C 106 498 108 488 118 486 Z" fill="#37474F"/>
    <path d="M160 520 C 168 516 178 520 179 532 C 176 544 160 546 156 536 C 152 528 154 522 160 520 Z" fill="#37474F"/>
    <path d="M82 528 C 90 522 102 528 98 538 C 94 546 82 546 78 540 Z" fill="#37474F"/>
    <ellipse cx="142" cy="550" rx="13" ry="7" fill="#F8BBD0"/>
    <g fill="#FFFFFF"><rect x="68" y="538" width="13" height="38" rx="4"/><rect x="134" y="538" width="13" height="38" rx="4"/></g>
    <g fill="#5D4037"><rect x="67" y="572" width="15" height="10" rx="3"/><rect x="133" y="572" width="15" height="10" rx="3"/></g>
    <g class="head">
      <g class="bite" pointer-events="none" stroke="#4CAF50" stroke-width="3.5" stroke-linecap="round" fill="none">
        <path d="M30 532 l-6 14 M36 534 l-2 15 M42 533 l4 14"/>
      </g>
      <path d="M44 480 q-6 -10 -2 -16 q2 8 8 12z M66 480 q6 -10 2 -16 q-2 8 -8 12z" fill="#FFF3E0"/>
      <ellipse cx="28" cy="488" rx="12" ry="6" fill="#ECEFF1" transform="rotate(-20 28 488)"/>
      <ellipse cx="82" cy="488" rx="12" ry="6" fill="#ECEFF1" transform="rotate(20 82 488)"/>
      <ellipse cx="55" cy="500" rx="24" ry="27" fill="#FFFFFF"/>
      <path d="M38 486 C 44 478 56 480 58 490 C 60 500 48 504 40 498 Z" fill="#37474F"/>
      <ellipse cx="55" cy="520" rx="20" ry="13" fill="#F8BBD0"/>
      <circle cx="48" cy="520" r="2.6" fill="#AD5A78"/><circle cx="62" cy="520" r="2.6" fill="#AD5A78"/>
      <circle cx="47" cy="494" r="3" fill="#FFFFFF"/><circle cx="47" cy="494" r="2.2" fill="#1A1A1A"/>
      <circle cx="64" cy="494" r="2.6" fill="#1A1A1A"/>
    </g>`,

  // Parktaki köpeğin ta kendisi, önde. Koşarken sağa dörtnala gider, döner, geri gelir.
  dog: `<g transform="translate(77 86)">${PARK.dog}</g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#BFE6FF"/>
  <path d="M0 350 C 140 318 300 328 440 344 C 600 362 780 312 1000 330 V600 H0Z" fill="#A6DA8E"/>
  <g fill="#8FCB7C"><circle cx="476" cy="346" r="16"/><circle cx="494" cy="342" r="12"/><circle cx="940" cy="330" r="14"/><circle cx="956" cy="334" r="10"/></g>
  <path d="M0 412 C 200 398 420 404 600 414 C 780 424 900 406 1000 410 V600 H0Z" fill="#93D27E"/>
  <path d="M0 474 C 250 466 500 472 700 478 C 850 484 950 474 1000 476 V600 H0Z" fill="#7CC36A"/>
  <ellipse cx="250" cy="478" rx="150" ry="15" fill="#D8B98A"/>
  <rect x="148" y="318" width="204" height="152" fill="#6E3B26"/>
  <path d="M182 318 V470 M216 318 V470 M250 318 V470 M284 318 V470 M318 318 V470" stroke="#5E3020" stroke-width="3"/>
  <rect x="300" y="424" width="44" height="34" rx="4" fill="#E2B857"/>
  <path d="M304 436 H340 M304 446 H340" stroke="#C99A3C" stroke-width="2.5"/>
  <path d="M148 470 V 456 Q 250 446 352 456 V 470 Z" fill="#E2B857"/>
  <ellipse cx="398" cy="566" rx="74" ry="15" fill="#8B6A4A"/>
  <ellipse cx="392" cy="563" rx="52" ry="8" fill="#9E7C59"/>
  <ellipse cx="250" cy="572" rx="86" ry="20" fill="#8D5A3B"/>
  <path d="M174 566 Q 250 556 326 566" stroke="#7A4A2E" stroke-width="3" fill="none"/>
  <g fill="#43A047"><path d="M190 568 q-6 -16 -2 -26 q6 10 6 26z M194 568 q4 -16 12 -22 q-2 12 -8 22z"/>
    <path d="M306 570 q-6 -16 -2 -26 q6 10 6 26z M310 570 q4 -16 12 -22 q-2 12 -8 22z"/></g>
  <g stroke="#4E9F3D" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M14 590 l4 -16 l4 12 l5 -18 l4 18"/><path d="M28 574 l3 -14 l4 10 l4 -14 l3 14"/>
    <path d="M536 514 l4 -14 l3 10 l4 -14 l3 14"/><path d="M574 516 l4 -12 l3 9 l4 -12 l3 12"/>
    <path d="M480 590 l6 -14 l4 12 l6 -16 l4 16"/><path d="M820 588 l6 -14 l4 12 l6 -16 l4 16"/>
    <path d="M950 560 l6 -14 l4 12 l6 -16 l4 16"/><path d="M600 440 l3 -10 l3 8 l3 -10 l3 10"/>
  </g>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evinde duranlar: tavuk çitin üstünde (0. sıra), koyun çitin arkasında (0. sıra),
 * at ahırın içinde (0. sıra, taşınmaz; ayağı barn:in noktasında). Ahıra gelen ilk taşınan atın solunda durur.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    dog: { foot: [690, 578], h: 82 },
    pig: { foot: [398, 565], h: 74 },
    sheep: { foot: [716, 452], h: 96 },
    chicken: { foot: [614, 418], h: 59 },
    egg: { foot: [560, 512], h: 48 },
  },
  spots: {
    'barn:in': { at: [250, 470], z: 'back', maxH: 64, spread: 52 },
    'barn:behind': { at: [452, 452], z: 'back', scale: 0.75, spread: 34 },
    'fence:on': { at: [614, 418], z: 'front', maxH: 66, spread: 96 },
    'fence:behind': { at: [716, 452], z: 'back', maxH: 96, spread: 78 },
    'tree:under': { at: [836, 500], z: 'front', maxH: 64, spread: 76 },
  },
};

export const FARM_SVG = buildSceneSvg({ id: 'farm', label: 'Çiftlik', background: BACKGROUND, art: ART });
