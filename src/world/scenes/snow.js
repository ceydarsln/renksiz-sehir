// @ts-check
// Karlı tepe sahnesi. Güneşli bir kış günü: bembeyaz tepeler, bacası tüten bir kulübe,
// karlı bir çam ve kollarını havaya kaldırmış koca bir kardan adam. Parktan tanıdık kelimeler
// (sun, cloud, bird, cat, dog, ball, tree) burada kışın hâliyle karşına çıkar: bulut kar yağdırır,
// top bir kar topudur, köpek karı eşeler, kedi kulübenin penceresinde uyur.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** Buluttan düşen bir kar tanesi: yuvarlak ya da altı kollu yıldız. Görünmez başlar. */
function flake(x, y, d, star) {
  const shape = star
    ? (stroke, w) =>
        `<path d="M${x} ${y - 7} v14 M${x - 6} ${y - 3.5} l12 7 M${x - 6} ${y + 3.5} l12 -7" stroke="${stroke}" stroke-width="${w}"/>`
    : (stroke, w) => `<circle cx="${x}" cy="${y}" r="4.6" fill="#FFFFFF" stroke="${stroke}" stroke-width="${w}"/>`;
  return `<g style="--d:${d}s">${star ? shape('#8EC5EA', 5.6) + shape('#FFFFFF', 2.8) : shape('#8EC5EA', 2)}</g>`;
}

const FLAKES = [
  [402, 150, 0, 1], [424, 158, 0.22, 0], [446, 148, 0.08, 0], [468, 160, 0.3, 1], [490, 150, 0.14, 0],
  [512, 158, 0.26, 1], [534, 148, 0.04, 0], [414, 168, 0.18, 0], [458, 170, 0.1, 1], [502, 168, 0.34, 0],
  [546, 164, 0.2, 1],
]
  .map(([x, y, d, s]) => flake(x, y, d, s))
  .join('');

/** Nesne çizimleri. Sıra = çizim sırası (alttan üste). Kedi evden önce: pencereden görünür.
 * Güneş kardan adamdan önce: parlayınca kardan adam kardeş seçiciyle terler (styles/snow.css). */
const ART = {
  // Parktaki güneş, aynı köşede.
  sun: PARK.sun,

  // Karlı çam: üç kat dal, her katın kenarında kar. Evden önce çizilir: evin arkasına giden nesne dallarının önünde kalır, köşeden görünür.
  tree: `<g transform="translate(20 0)">
    <rect x="399" y="384" width="22" height="80" rx="4" fill="#8B5A2B"/>
    <path d="M410 280 L 496 396 Q 410 412 324 396 Z" fill="#2E8B57"/>
    <path d="M324 396 Q 336 384 350 393 Q 364 382 380 394 Q 396 383 410 395 Q 424 383 440 394 Q 456 382 470 393 Q 484 384 496 396 Q 410 414 324 396 Z" fill="#FFFFFF"/>
    <path d="M410 224 L 480 336 Q 410 350 340 336 Z" fill="#33995F"/>
    <path d="M340 336 Q 352 325 365 333 Q 378 323 392 334 Q 401 324 410 335 Q 419 324 428 334 Q 442 323 455 333 Q 468 325 480 336 Q 410 352 340 336 Z" fill="#FFFFFF"/>
    <path d="M410 168 L 462 274 Q 410 286 358 274 Z" fill="#3AA866"/>
    <path d="M358 274 Q 370 264 382 272 Q 396 262 410 273 Q 424 262 438 272 Q 450 264 462 274 Q 410 288 358 274 Z" fill="#FFFFFF"/>
    <path d="M410 166 L 428 204 Q 420 198 412 206 Q 404 197 392 204 Z" fill="#FFFFFF"/>
    <g fill="#FFFFFF"><circle cx="372" cy="350" r="5"/><circle cx="452" cy="296" r="4"/><circle cx="444" cy="364" r="4.5"/></g></g>`,

  // Parktaki bulut (yağmur damlaları olmadan), ağacın üstünde. Ağaçtan sonra çizilir: kar taneleri çamın önünden düşer; kardan adamın üstüne konanlar bulutun önünde kalır.
  cloud: `
    <g class="flakes" pointer-events="none" stroke-linecap="round">${FLAKES}</g>
    <g transform="translate(-100 -8)">
      <ellipse cx="570" cy="108" rx="68" ry="38" fill="#FFFFFF"/>
      <ellipse cx="515" cy="122" rx="44" ry="28" fill="#FFFFFF"/>
      <ellipse cx="625" cy="124" rx="46" ry="27" fill="#FFFFFF"/>
      <ellipse cx="570" cy="134" rx="82" ry="18" fill="#E3EEF8"/>
    </g>`,

  // Parktaki kedi, biraz küçülmüş, kulübenin penceresinde. Ev ondan sonra çizilir; pencere bir boşluk.
  cat: `
    <circle class="hit" cx="174" cy="398" r="30"/>
    <g transform="translate(170 418) scale(.8) translate(-490 -415)">${PARK.cat}</g>`,

  // Kulübe: duvarın penceresi gerçek bir boşluk (evenodd), arkasında içerinin sıcak ışığı (arka planda).
  // Pencere solda, kapı sağda: evin arkasına (sağ köşeye) giden nesne pencereden görünmez.
  house: `
    <rect x="240" y="196" width="30" height="62" fill="#A1543A"/>
    <path d="M240 208 h30 M255 196 v12 M247 208 v14 M262 208 v14" stroke="#7E3B26" stroke-width="2"/>
    <rect x="234" y="188" width="42" height="13" rx="6.5" fill="#FFFFFF"/>
    <path d="M50 300 L185 210 L320 300 V442 H50 Z M110 326 V418 H230 V326 Z" fill="#E59A5C" fill-rule="evenodd"/>
    <g stroke="#CF8448" stroke-width="2.5" stroke-linecap="round">
      <path d="M90 312 H280 M54 322 H104 M236 322 H316 M54 346 H104 M236 346 H316"/>
      <path d="M54 370 H104 M54 394 H104 M54 418 H104 M236 370 H248 M236 394 H248 M236 418 H248 M310 370 H316 M310 394 H316 M310 418 H316"/>
    </g>
    <circle cx="185" cy="268" r="15" fill="#FFE3A3" stroke="#FFF8E1" stroke-width="5"/>
    <path d="M185 253 V283 M170 268 H200" stroke="#FFF8E1" stroke-width="3"/>
    <path d="M252 442 V386 Q 252 360 279 360 Q 306 360 306 386 V442 Z" fill="#8D5524"/>
    <path d="M260 442 V390 Q 260 368 279 368 Q 298 368 298 390 V442" fill="none" stroke="#6D3F18" stroke-width="2.5"/>
    <circle cx="298" cy="408" r="3.8" fill="#FFD54F"/>
    <circle cx="279" cy="386" r="11" fill="none" stroke="#2E7D32" stroke-width="6"/>
    <path d="M273 397 l6 -4 l6 4 l-6 3z" fill="#E53935"/>
    <rect x="110" y="326" width="120" height="92" fill="none" stroke="#FFF8E1" stroke-width="8"/>
    <path d="M114 330 h30 q -4 26 -30 42 z M226 330 h-30 q 4 26 30 42 z" fill="#EF5350"/>
    <path d="M114 330 h30 M196 330 h30" stroke="#C62828" stroke-width="4"/>
    <g pointer-events="none">
      <rect x="114" y="330" width="112" height="84" fill="#E1F5FE" opacity=".22"/>
      <path d="M152 352 l20 -14 M158 366 l30 -22" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    </g>
    <rect x="100" y="416" width="140" height="11" rx="3" fill="#FFF3E0"/>
    <path d="M102 417 q 10 -6 20 0 q 12 -5 22 0 M198 417 q 10 -6 20 0 q 10 -5 20 0" fill="#FFFFFF"/>
    <path d="M30 314 L185 202 L340 314" fill="none" stroke="#C0392B" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M24 304 L185 188 L346 304" fill="none" stroke="#FFFFFF" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>
    <g fill="#FFFFFF">
      <circle cx="62" cy="290" r="9"/><circle cx="112" cy="254" r="8"/><circle cx="258" cy="254" r="8"/><circle cx="308" cy="290" r="9"/>
    </g>
    <g fill="#B3E5FC">
      <path d="M34 322 l4 16 l4 -16z M48 322 l3 11 l3 -11z M320 322 l3 12 l3 -12z M332 322 l4 16 l4 -16z"/>
    </g>
    <path d="M50 442 Q 80 430 110 440 Q 140 432 170 440 Q 220 430 250 440 Q 290 432 322 442 Z" fill="#FFFFFF"/>`,

  // Parktaki kuş, kulübenin çatısının tepesinde.
  bird: `<g transform="translate(33 69)">${PARK.bird}</g>`,

  // Kardan adam. Dal kolları havada; dirsekleri ve elleri başının tepesi hizasında,
  // üstüne konan ikinci, üçüncü nesne oraya oturur. Gülünce ağzı kocaman olur; güneş parlayınca terler.
  snowman: `
    <ellipse cx="608" cy="470" rx="92" ry="11" fill="#D3E4F1"/>
    <ellipse class="puddle" cx="600" cy="471" rx="106" ry="13" fill="#A5D6F5" pointer-events="none"/>
    <g stroke="#7A4A28" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M553 300 C 546 262 538 222 531 193 L 466 193" stroke-width="7"/>
      <path d="M647 300 C 654 262 662 222 669 193 L 734 193" stroke-width="7"/>
      <path d="M543 254 l -16 -10 M657 254 l 16 -10" stroke-width="5"/>
      <g class="fingers-l" stroke-width="5"><path d="M470 193 l -16 -15 M470 193 l -20 4"/></g>
      <g class="fingers-r" stroke-width="5"><path d="M730 193 l 16 -15 M730 193 l 20 4"/></g>
    </g>
    <ellipse cx="600" cy="405" rx="74" ry="66" fill="#D6E6F3" stroke="#BCD5E8" stroke-width="2.5"/>
    <ellipse cx="594" cy="399" rx="66" ry="58" fill="#FFFFFF"/>
    <circle cx="600" cy="300" r="52" fill="#D6E6F3" stroke="#BCD5E8" stroke-width="2.5"/>
    <circle cx="595" cy="295" r="45" fill="#FFFFFF"/>
    <g fill="#37474F"><circle cx="600" cy="286" r="5.5"/><circle cx="600" cy="308" r="5.5"/><circle cx="600" cy="330" r="5.5"/></g>
    <circle cx="600" cy="216" r="42" fill="#D6E6F3" stroke="#BCD5E8" stroke-width="2.5"/>
    <circle cx="595" cy="211" r="36" fill="#FFFFFF"/>
    <path d="M620 258 L 640 260 L 646 314 L 627 316 Z" fill="#43A047"/>
    <path d="M624 276 l18 1.5 M626 294 l18 1.5" stroke="#E53935" stroke-width="4"/>
    <path d="M628 316 v8 M635 315.5 v8 M642 315 v8" stroke="#43A047" stroke-width="3" stroke-linecap="round"/>
    <path d="M558 246 Q 600 266 642 246 L 645 260 Q 600 282 555 260 Z" fill="#43A047"/>
    <path d="M572 254 l3 14 M588 258 l2 14 M612 258 l-2 14 M628 254 l-3 14" stroke="#E53935" stroke-width="4"/>
    <g class="eyes" fill="#263238">
      <circle cx="587" cy="205" r="5"/><circle cx="614" cy="205" r="5"/>
      <circle cx="589" cy="203" r="1.6" fill="#FFFFFF"/><circle cx="616" cy="203" r="1.6" fill="#FFFFFF"/>
    </g>
    <g class="eyes-happy" pointer-events="none" fill="none" stroke="#263238" stroke-width="4" stroke-linecap="round">
      <path d="M580 207 q7 -9 14 0 M607 207 q7 -9 14 0"/>
    </g>
    <g class="blush" pointer-events="none" fill="#F48FB1"><circle cx="577" cy="228" r="8"/><circle cx="634" cy="240" r="7"/></g>
    <g class="mouth-calm" fill="#37474F">
      <circle cx="584" cy="240" r="3.2"/><circle cx="592" cy="245" r="3.2"/><circle cx="601" cy="247" r="3.2"/>
      <circle cx="610" cy="245" r="3.2"/><circle cx="618" cy="240" r="3.2"/>
    </g>
    <g class="mouth-big" pointer-events="none">
      <path d="M579 237 Q 601 263 623 237 Q 601 247 579 237 Z" fill="#37474F"/>
      <path d="M592 247 Q 601 243 610 247 Q 601 253 592 247 Z" fill="#EF5350"/>
    </g>
    <g class="sweat" pointer-events="none" fill="#81D4FA" stroke="#4FC3F7" stroke-width="1.5">
      <path d="M636 186 q7 9 7 14 a7 7 0 0 1 -14 0 q0 -5 7 -14z"/>
      <path d="M566 192 q6 8 6 12 a6 6 0 0 1 -12 0 q0 -4 6 -12z"/>
    </g>`,

  // Silindir şapka, kardan adamın başında (ayak = kardan adamın "üstü" noktası).
  hat: `
    <circle class="hit" cx="600" cy="165" r="36"/>
    <rect x="576" y="144" width="48" height="42" rx="5" fill="#37474F"/>
    <ellipse cx="600" cy="144" rx="24" ry="5" fill="#546E7A"/>
    <rect x="583" y="150" width="6" height="17" rx="3" fill="#607D8B"/>
    <rect x="576" y="170" width="48" height="9" fill="#E53935"/>
    <ellipse cx="600" cy="183" rx="42" ry="6" fill="#263238"/>
    <g fill="#2E7D32"><ellipse cx="610" cy="171" rx="7" ry="3.5" transform="rotate(-25 610 171)"/><ellipse cx="620" cy="172" rx="7" ry="3.5" transform="rotate(20 620 172)"/></g>
    <g fill="#C62828"><circle cx="614" cy="175" r="2.6"/><circle cx="618" cy="177" r="2.6"/></g>`,

  // Havuç: evindeyken kardan adamın burnu. Evinden ayrılınca yeşil yaprakları görünür.
  carrot: `
    <circle class="hit" cx="629" cy="226" r="27"/>
    <g class="leaves" pointer-events="none" stroke="#43A047" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M603 223 q-9 -9 -6 -21 M604 222 q3 -13 13 -17 M602 226 q-15 -2 -21 -12"/>
    </g>
    <path d="M604 218 C 618 219 640 223 657 227 C 640 231 618 234 604 235 C 599 231 599 222 604 218 Z" fill="#FB8C00"/>
    <path d="M622 222 l2 5 M634 224 l2 4.5 M645 225.5 l1.5 3.5" stroke="#E65100" stroke-width="2" stroke-linecap="round"/>`,

  // Kar topu (parktaki topun kışlık hâli).
  ball: `
    <circle class="hit" cx="708" cy="512" r="30"/>
    <circle cx="708" cy="512" r="20" fill="#D3E4F2"/>
    <circle cx="704" cy="508" r="16" fill="#FFFFFF"/>
    <circle cx="708" cy="512" r="20" fill="none" stroke="#B5CFE3" stroke-width="2.5"/>
    <g fill="#C7DDEE"><circle cx="713" cy="519" r="2.2"/><circle cx="700" cy="516" r="1.6"/><circle cx="716" cy="506" r="1.4"/></g>`,

  // Kışlık montlu çocuk: bereli, atkılı, eldivenli. Koşarken bacakları ve kolları sırayla gider.
  boy: `<g transform="translate(795 522)"><g class="stride">
    <g class="leg leg-l"><rect x="-18" y="-46" width="14" height="36" rx="5" fill="#3949AB"/><rect x="-23" y="-14" width="20" height="14" rx="6" fill="#5D4037"/></g>
    <g class="leg leg-r"><rect x="4" y="-46" width="14" height="36" rx="5" fill="#3949AB"/><rect x="3" y="-14" width="20" height="14" rx="6" fill="#5D4037"/></g>
    <g class="arm arm-l" style="transform-origin:-22px -90px">
      <path d="M-22 -90 Q -36 -78 -38 -60" stroke="#E53935" stroke-width="13" stroke-linecap="round" fill="none"/>
      <circle cx="-38" cy="-54" r="8.5" fill="#FBC02D"/><circle cx="-31" cy="-58" r="3.6" fill="#FBC02D"/>
    </g>
    <g class="arm arm-r" style="transform-origin:22px -90px">
      <path d="M22 -90 Q 36 -78 38 -60" stroke="#E53935" stroke-width="13" stroke-linecap="round" fill="none"/>
      <circle cx="38" cy="-54" r="8.5" fill="#FBC02D"/><circle cx="31" cy="-58" r="3.6" fill="#FBC02D"/>
    </g>
    <path d="M-24 -98 Q 0 -104 24 -98 Q 30 -72 32 -45 Q 0 -39 -32 -45 Q -30 -72 -24 -98 Z" fill="#E53935"/>
    <path d="M-32 -47 Q 0 -41 32 -47 L 33 -39 Q 0 -33 -33 -39 Z" fill="#FFFFFF"/>
    <path d="M0 -96 V -42" stroke="#C62828" stroke-width="2.5"/>
    <g fill="#FFD54F"><rect x="-4" y="-88" width="8" height="5" rx="2"/><rect x="-4" y="-75" width="8" height="5" rx="2"/><rect x="-4" y="-62" width="8" height="5" rx="2"/></g>
    <rect x="5" y="-96" width="10" height="28" rx="3" fill="#FFB300" transform="rotate(-8 10 -96)"/>
    <path d="M-18 -102 Q 0 -95 18 -102 L 19 -93 Q 0 -85 -19 -93 Z" fill="#FFC107"/>
    <circle cx="-20" cy="-118" r="5" fill="#EBB48A"/><circle cx="20" cy="-118" r="5" fill="#EBB48A"/>
    <circle cx="0" cy="-119" r="21" fill="#F6C9A0"/>
    <g fill="#F48FB1" opacity=".7"><circle cx="-12" cy="-112" r="4.5"/><circle cx="12" cy="-112" r="4.5"/></g>
    <g fill="#1A1A1A"><circle cx="-7" cy="-120" r="2.7"/><circle cx="7" cy="-120" r="2.7"/></g>
    <path d="M-6 -111 q6 6 12 0" stroke="#8D4E2A" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M-22 -123 Q -22 -146 0 -147 Q 22 -146 22 -123 Z" fill="#1E88E5"/>
    <rect x="-23.5" y="-128" width="47" height="10" rx="5" fill="#64B5F6"/>
    <circle cx="0" cy="-149" r="7.5" fill="#FFFFFF" stroke="#90CAF9" stroke-width="1.5"/>
  </g></g>`,

  // Parktaki köpek, karın üstünde. Eşelerken arkasından kar sıçrar.
  dog: `<g class="gallop"><g transform="translate(282 68)">${PARK.dog.replace('<g fill="#A86B32">', '<g class="legs" fill="#A86B32">')}
    <g class="sand" pointer-events="none" fill="#F4FAFF" stroke="#7FB3D9" stroke-width="2">
      <circle cx="606" cy="494" r="4.5" style="--d:0s"/><circle cx="618" cy="492" r="4" style="--d:.12s"/>
      <circle cx="630" cy="495" r="4.5" style="--d:.24s"/><circle cx="612" cy="488" r="3.5" style="--d:.06s"/>
      <circle cx="624" cy="490" r="3.5" style="--d:.18s"/>
    </g></g></g>`,
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#CBE8F8"/>
  <path d="M0 356 C 120 322 240 326 360 346 C 480 366 560 334 680 320 C 800 308 900 332 1000 320 V600 H0Z" fill="#E2EFF8"/>
  <g fill="#7FB59A">
    <path d="M690 336 l12 -30 l12 30z M716 330 l10 -24 l10 24z M930 330 l12 -30 l12 30z M954 336 l10 -24 l10 24z"/>
  </g>
  <g fill="#FFFFFF">
    <path d="M697 318 l5 -12 l5 12 q-5 3 -10 0z M722 316 l4 -10 l4 10 q-4 3 -8 0z M937 312 l5 -12 l5 12 q-5 3 -10 0z M960 322 l4 -10 l4 10 q-4 3 -8 0z"/>
  </g>
  <path d="M0 412 C 140 398 280 404 380 418 C 480 432 560 440 660 432 C 780 422 890 402 1000 408 V600 H0Z" fill="#F2F8FC"/>
  <path d="M380 418 C 480 432 560 440 660 432 C 780 422 890 402 1000 408" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
  <path d="M0 512 C 160 494 300 504 430 522 C 540 538 640 550 760 550 C 860 550 940 538 1000 530 V600 H0Z" fill="#FFFFFF"/>
  <path d="M430 522 C 540 538 640 550 760 550 C 860 550 940 538 1000 530" fill="none" stroke="#DCEAF5" stroke-width="4" stroke-linecap="round"/>
  <path d="M60 560 q 60 -10 120 -2 M520 584 q 70 -10 150 -2" fill="none" stroke="#E3EEF7" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="186" cy="444" rx="146" ry="9" fill="#D5E6F2"/>
  <ellipse cx="434" cy="465" rx="74" ry="9" fill="#D5E6F2"/>
  <rect x="110" y="326" width="120" height="92" fill="#FFE3A3"/>
  <circle cx="204" cy="350" r="30" fill="#FFF0C4"/>
  <rect x="128" y="338" width="26" height="20" rx="2" fill="#E8B96A"/>
  <rect x="132" y="342" width="18" height="12" fill="#A5D6A7"/>
  <rect x="110" y="400" width="120" height="18" fill="#F2C97E"/>
  <g fill="#ECF2F6">
    <circle cx="258" cy="172" r="9"/><circle cx="269" cy="154" r="12"/><circle cx="287" cy="134" r="15"/>
  </g>
  <g fill="#D6E6F2">
    <ellipse cx="770" cy="534" rx="7" ry="4"/><ellipse cx="752" cy="524" rx="7" ry="4"/><ellipse cx="736" cy="530" rx="7" ry="4"/>
    <ellipse cx="760" cy="546" rx="7" ry="4"/><ellipse cx="718" cy="548" rx="7" ry="4"/><ellipse cx="700" cy="554" rx="7" ry="4"/>
  </g>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Kardan adamın üstünde evinde iki nesne var: şapka 0. sırada (başın tepesi), havuç 1. sırada
 * (kendisi burun olarak çizilir; sırası yalnızca sonradan gelenleri bir adım kaydırır).
 * Kardan adamın üstüne konanlar sabit 0,6 ölçekle küçülür: adım her nesne için aynı (70 birim),
 * böylece 1. ve 2. sıra dal kolların dirseklerine, 3. ve 4. sıra ellerine oturur.
 * Arkadakiler (kardan adam, ev) sağ köşeden yarı yarıya görünür; 1. sıra öbür köşeye geçer.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    hat: { foot: [600, 189], h: 50 },
    carrot: { foot: [629, 235], h: 17 },
    ball: { foot: [708, 533], h: 43 },
    dog: { foot: [895, 560], h: 82 },
    cat: { foot: [170, 418], h: 43 },
    boy: { foot: [795, 522], h: 157 },
  },
  spots: {
    'snowman:on': { at: [600, 189], z: 'front', scale: 0.6, spread: 116 },
    'snowman:behind': { at: [680, 452], z: 'back', scale: 0.75, spread: 213 },
    'house:in': { at: [170, 418], z: 'back', maxH: 58, spread: 40 },
    'house:behind': { at: [316, 428], z: 'back', scale: 0.75, spread: 357 },
    'tree:under': { at: [472, 466], z: 'front', maxH: 58, spread: 80 },
  },
};

export const SNOW_SVG = buildSceneSvg({ id: 'snow', label: 'Karlı tepe', background: BACKGROUND, art: ART });
