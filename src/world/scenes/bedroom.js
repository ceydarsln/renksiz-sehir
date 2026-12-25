// @ts-check
// Oda sahnesi: gece, bir çocuk odası. Pencereden ay ve yıldız bakar; yatakta bebek yatar,
// yorganın üstünde oyuncak ayı oturur, top yatağın altında, kitap oyuncak kutusunun üstünde.
// Parktan tanıdık kedi ve top burada da var.
//
// "in" (yatağın / kutunun içinde): taşınan nesne yer işaretinin önüne çizilir, ama yorganın
// (kutunun) üst kenarının altında kalan kısmı kesilir: yalnızca başı görünür, zıplayınca
// tamamı ortaya çıkar. Kesme çizgileri aşağıdaki IN_CLIPS'te, kullanımı styles/bedroom.css'te.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** "in" yerlerinde ayak, kenar çizgisinin bu kadar altında durur; boy en fazla IN_MAXH. */
const IN_DEPTH = 20;
const IN_MAXH = 50;
/** Yorganın üst kenarı (çarşaf kıvrımı) ve oyuncak kutusunun ön kenarı. */
const BED_EDGE = 352;
const BOX_EDGE = 452;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: ayı yatağın üstünde (bed:on 0. sıra), top yatağın altında (bed:under 0), kitap kutunun
 * üstünde (box:on 0), bebek yatağın içinde (bed:in 0, taşınmaz; başı tam bed:in noktasının üstünde).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    cat: { foot: [800, 566], h: 53 },
    ball: { foot: [550, 548], h: 41 },
    book: { foot: [150, 452], h: 56 },
    bear: { foot: [610, 438], h: 77 },
  },
  spots: {
    'bed:in': { at: [550, BED_EDGE + IN_DEPTH], z: 'front', maxH: IN_MAXH, spread: 100 },
    'bed:on': { at: [610, 438], z: 'front', maxH: 80, spread: 80 },
    'bed:under': { at: [550, 548], z: 'back', maxH: 42, spread: 100 },
    'box:in': { at: [98, BOX_EDGE + IN_DEPTH], z: 'front', maxH: IN_MAXH, spread: 32 },
    'box:on': { at: [150, 452], z: 'front', maxH: 60, spread: 48 },
    'door:behind': { at: [810, 434], z: 'back', scale: 0.85, spread: 26 },
  },
};

/** Her taşınan için kendi çizim koordinatlarında "kenarın üstü" bölgesi (bed:in ve box:in aynı ölçekte). */
const IN_CLIPS = Object.entries(LAYOUT.movers)
  .map(([id, m]) => {
    const s = Math.min(1, IN_MAXH / m.h);
    const cut = m.foot[1] - IN_DEPTH / s;
    return `<clipPath id="bedroom-in-${id}"><rect x="-1000" y="-1000" width="3000" height="${(cut + 1000).toFixed(1)}"/></clipPath>`;
  })
  .join('');

const COLORS = ['#F06292', '#FFD54F', '#4FC3F7', '#81C784'];

/** Bayrak dizisi: (x0,y0)–(x1,y0) arası, ortası `sag` kadar sarkan ip ve üçgen bayraklar. */
function bunting(x0, x1, y0, sag) {
  const flags = [];
  for (let i = 1; i < 10; i++) {
    const t = i / 10;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + 2 * sag * t * (1 - t);
    flags.push(`<polygon points="${x - 11},${y} ${x + 11},${y} ${x},${y + 25}" fill="${COLORS[i % 4]}"/>`);
  }
  return `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${y0 + 2 * sag} ${x1} ${y0}" fill="none" stroke="#C5CAE9" stroke-width="2"/>${flags.join('')}`;
}

/** Yorganın ön sarkan kısmı: altı fistolu. */
const DRAPE = (() => {
  let d = 'M370 440 H730 V466';
  for (let i = 0; i < 18; i++) d += ' q-10 9 -20 0';
  return `${d} Z`;
})();
const PATCHES = Array.from(
  { length: 18 },
  (_, i) => `<rect x="${372 + i * 20}" y="445" width="16" height="16" rx="3" fill="${['#FFD54F', '#F48FB1', '#A5D6A7', '#FFFFFF'][i % 4]}"/>`,
).join('');

/** Nesne çizimleri. Sıra = çizim sırası (alttan üste). */
const ART = {
  // Hilal ay, uykulu yüzlü. Parlarken etrafında hale ve ışınlar belirir.
  moon: `
    <g class="halo" pointer-events="none">
      <circle cx="500" cy="108" r="60" fill="url(#bedroom-moonglow)"/>
    </g>
    <g class="rays" pointer-events="none" stroke="#FFF59D" stroke-width="5" stroke-linecap="round" style="transform-origin:500px 108px">
      <line x1="546" y1="108" x2="556" y2="108"/><line x1="532.5" y1="140.5" x2="539.6" y2="147.6"/>
      <line x1="500" y1="154" x2="500" y2="164"/><line x1="467.5" y1="140.5" x2="460.4" y2="147.6"/>
      <line x1="454" y1="108" x2="444" y2="108"/><line x1="467.5" y1="75.5" x2="460.4" y2="68.4"/>
      <line x1="500" y1="62" x2="500" y2="52"/><line x1="532.5" y1="75.5" x2="539.6" y2="68.4"/>
    </g>
    <circle class="hit" cx="500" cy="108" r="42"/>
    <path d="M520 68 A40 40 0 1 0 520 148 A22 40 0 1 1 520 68 Z" fill="#FFF1A8"/>
    <circle cx="489" cy="132" r="3" fill="#F2DC85"/><circle cx="497" cy="80" r="2.4" fill="#F2DC85"/>
    <path d="M485 101 q4 3.5 8 0" stroke="#C9A73A" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M486 116 q4 3 8 -1" stroke="#C9A73A" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="489" cy="109" r="2.6" fill="#FFB74D" opacity=".7"/>`,

  // Yıldız: parlarken göz kırpar; düşerken kuyruklu yıldız olup pencerenin dibine kayar, sonra yerine döner.
  star: `
    <g class="trail" pointer-events="none">
      <polygon points="617.8,89.9 606.2,82.1 643,39.4" fill="#FFF59D" opacity=".75"/>
      <polygon points="614.5,87.7 609.5,84.3 640,44" fill="#FFFFFF" opacity=".8"/>
    </g>
    <g class="sparkle" pointer-events="none" stroke="#FFF9C4" stroke-width="3" stroke-linecap="round">
      <path d="M612 60 V50 M612 112 V122 M586 86 H576 M638 86 H648"/>
      <path d="M594 68 l-5 -5 M630 68 l5 -5 M594 104 l-5 5 M630 104 l5 5" stroke-width="2.5"/>
    </g>
    <circle class="hit" cx="612" cy="86" r="30"/>
    <g class="star-body">
      <polygon points="612,69 616.4,79.9 628.2,80.8 619.1,88.3 622,99.8 612,93.5 602,99.8 604.9,88.3 595.8,80.8 607.6,79.9" fill="#FFD54F" stroke="#FFD54F" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="608" cy="82" r="3" fill="#FFF8D6"/>
    </g>`,

  // Perde ve kanatlar mutfaktaki pencere fikrinden: açılınca kanatlar içeri döner, perdeler esintiyle salınır.
  window: `
    <rect x="388" y="28" width="324" height="6" rx="3" fill="#8D6E63"/>
    <circle cx="388" cy="31" r="6" fill="#6D4C41"/><circle cx="712" cy="31" r="6" fill="#6D4C41"/>
    <g class="closed" pointer-events="none">
      <rect x="442" y="52" width="216" height="151" fill="#DDEBFF" opacity=".16"/>
      <path d="M458 86 l24 -16 M572 86 l24 -16" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".45"/>
      <rect x="544" y="52" width="12" height="151" fill="#EFE6D8"/>
    </g>
    <rect x="436" y="46" width="228" height="163" fill="none" stroke="#EFE6D8" stroke-width="12" stroke-linejoin="round"/>
    <rect x="420" y="212" width="260" height="13" rx="4" fill="#E2D5C2"/>
    <g class="curtain curtain-l">
      <path d="M398 34 H440 Q434 130 446 236 Q424 244 402 238 Q412 132 398 34 Z" fill="#F48FB1"/>
      <path d="M412 50 Q418 140 414 230 M426 50 Q428 140 430 234" stroke="#E57BA2" stroke-width="3" fill="none"/>
    </g>
    <g class="curtain curtain-r">
      <path d="M702 34 H660 Q666 130 654 236 Q676 244 698 238 Q688 132 702 34 Z" fill="#F48FB1"/>
      <path d="M688 50 Q682 140 686 230 M674 50 Q672 140 670 234" stroke="#E57BA2" stroke-width="3" fill="none"/>
    </g>
    <g class="opened" pointer-events="none">
      <polygon points="436,46 404,36 404,220 436,209" fill="#DDEBFF" fill-opacity=".35" stroke="#EFE6D8" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="664,46 696,36 696,220 664,209" fill="#DDEBFF" fill-opacity=".35" stroke="#EFE6D8" stroke-width="6" stroke-linejoin="round"/>
      <path d="M412 80 l14 -8 M674 80 l14 -8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    </g>
    <rect class="hit" x="442" y="158" width="216" height="48"/>
    <rect class="hit" x="548" y="120" width="110" height="40"/>`,

  // Çalar saat rafta: çalarken sallanır, tokmak zillere vurur, iki yanda ses halkaları çıkar.
  clock: `
    <circle class="hit" cx="764" cy="196" r="46"/>
    <g class="ringlines" pointer-events="none" stroke="#FFD54F" stroke-width="4" fill="none" stroke-linecap="round">
      <path d="M726 180 q-7 16 0 32"/><path d="M716 172 q-11 24 0 48"/>
      <path d="M802 180 q7 16 0 32"/><path d="M812 172 q11 24 0 48"/>
    </g>
    <path d="M747 224 l-7 13 M781 224 l7 13" stroke="#B71C1C" stroke-width="6" stroke-linecap="round"/>
    <g class="hammer"><path d="M764 168 V154" stroke="#6D4C41" stroke-width="3" stroke-linecap="round"/><circle cx="764" cy="151" r="4.5" fill="#FFC107"/></g>
    <g fill="#FFC107">
      <path d="M728 170 a14 14 0 0 1 28 0 z" transform="rotate(-32 742 170)"/>
      <path d="M772 170 a14 14 0 0 1 28 0 z" transform="rotate(32 786 170)"/>
    </g>
    <circle cx="764" cy="198" r="31" fill="#E53935"/>
    <circle cx="764" cy="198" r="24" fill="#FFFDF5"/>
    <g fill="#6D4C41"><circle cx="764" cy="180" r="2.2"/><circle cx="782" cy="198" r="2.2"/><circle cx="764" cy="216" r="2.2"/><circle cx="746" cy="198" r="2.2"/></g>
    <path d="M764 198 H751 M764 198 V183" stroke="#3E2723" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="764" cy="198" r="3" fill="#E53935"/>
    <path d="M740 180 a30 30 0 0 1 12 -10" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round" opacity=".5"/>`,

  // Kapı: menteşe sağda. Açılınca kanat menteşeye doğru döner, koridorun ışığı yere vurur.
  // Kapının arkasındaki nesne kanadın sol kenarından görünür; kapı açılınca tamamı ortaya çıkar.
  door: `
    <polygon class="spill" pointer-events="none" points="838,434 960,434 1000,520 788,520" fill="#FFE6A6" opacity=".45"/>
    <rect x="826" y="104" width="12" height="330" fill="#C98B4E"/>
    <rect x="960" y="104" width="12" height="330" fill="#C98B4E"/>
    <rect x="820" y="98" width="158" height="14" rx="4" fill="#B9773E"/>
    <g class="panel">
      <rect x="838" y="112" width="122" height="322" fill="#E8A15B"/>
      <rect x="862" y="132" width="84" height="124" rx="7" fill="#D98E4A"/>
      <rect x="862" y="274" width="84" height="140" rx="7" fill="#D98E4A"/>
      <rect x="954" y="140" width="6" height="18" fill="#8D6E63"/><rect x="954" y="388" width="6" height="18" fill="#8D6E63"/>
      <circle cx="850" cy="288" r="6.5" fill="#FFD54F"/><circle cx="848" cy="286" r="2" fill="#FFF8D6"/>
    </g>`,

  // Komodinin üstündeki gece lambası. Parlayınca yanar; "shine" hatırlandıkça yanık kalır.
  lamp: `
    <g class="light" pointer-events="none">
      <circle cx="275" cy="335" r="135" fill="url(#bedroom-glow)"/>
      <path d="M238 352 H312 L352 404 H198 Z" fill="#FFF3B0" opacity=".4"/>
    </g>
    <rect class="hit" x="228" y="294" width="94" height="114" rx="10"/>
    <path d="M253 405 Q253 391 275 389 Q297 391 297 405 Z" fill="#8D6E63"/>
    <rect x="271" y="346" width="8" height="48" rx="3" fill="#BCAAA4"/>
    <circle class="bulb" pointer-events="none" cx="275" cy="353" r="8" fill="#FFF59D"/>
    <path d="M296 350 V370" stroke="#8D6E63" stroke-width="2"/><circle cx="296" cy="372" r="3" fill="#FFCA28"/>
    <path d="M252 300 H298 L318 350 Q275 358 232 350 Z" fill="#FFB74D"/>
    <path d="M251 307 H299" stroke="#FB8C00" stroke-width="4" stroke-linecap="round"/>
    <path d="M233 349 Q275 357 317 349" stroke="#FB8C00" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path class="shade-on" pointer-events="none" d="M252 300 H298 L318 350 Q275 358 232 350 Z" fill="#FFF1B8"/>`,

  // Parktaki top, biraz küçük: yatağın altına sığsın.
  ball: `
    <circle class="hit" cx="550" cy="528" r="28"/>
    <g transform="translate(550 548) scale(.85) translate(-500 -569)">${PARK.ball}</g>`,

  // Önden görünen yatak: arkada başlık ve yastık, üstte yorgan, önde fistolu yorgan ucu, altında boşluk.
  bed: `
    <rect x="380" y="250" width="22" height="130" rx="6" fill="#C27C42"/><rect x="698" y="250" width="22" height="130" rx="6" fill="#C27C42"/>
    <circle cx="391" cy="246" r="12" fill="#D99055"/><circle cx="709" cy="246" r="12" fill="#D99055"/>
    <path d="M402 340 V270 Q550 214 698 270 V340 Z" fill="#E7A867"/>
    <path d="M418 340 V280 Q550 234 682 280 V340 Z" fill="#F2BE83"/>
    <path d="M462 300 c-9 -6 -14 -15 -7 -19 c3 -2 6 0 7 3 c1 -3 4 -5 7 -3 c7 4 2 13 -7 19z M638 300 c-9 -6 -14 -15 -7 -19 c3 -2 6 0 7 3 c1 -3 4 -5 7 -3 c7 4 2 13 -7 19z" fill="#E7A867"/>
    <path d="M420 342 Q414 322 432 318 Q550 306 668 318 Q686 322 680 342 Q684 362 668 366 Q550 374 432 366 Q416 362 420 342 Z" fill="#FFFFFF"/>
    <path d="M440 330 Q550 320 660 330" stroke="#DCE6F2" stroke-width="4" fill="none" stroke-linecap="round"/>
    <polygon points="400,365 700,365 728,442 372,442" fill="#5DADE2"/>
    <ellipse cx="550" cy="394" rx="36" ry="24" fill="#6FBAEA"/>
    <g fill="#9FD3F3"><circle cx="425" cy="382" r="4"/><circle cx="452" cy="412" r="4"/><circle cx="488" cy="433" r="4"/><circle cx="660" cy="384" r="4"/><circle cx="684" cy="420" r="4"/><circle cx="415" cy="430" r="4"/><circle cx="478" cy="388" r="4"/><circle cx="650" cy="430" r="4"/></g>
    <rect x="398" y="${BED_EDGE}" width="304" height="15" rx="5" fill="#FFFFFF"/>
    <rect x="400" y="${BED_EDGE + 11}" width="300" height="4" rx="2" fill="#DCE6F2"/>
    <path d="${DRAPE}" fill="#4A9AD4"/>
    ${PATCHES}
    <rect x="370" y="492" width="26" height="60" rx="5" fill="#B06C35"/><rect x="704" y="492" width="26" height="60" rx="5" fill="#B06C35"/>
    <rect x="366" y="546" width="34" height="8" rx="4" fill="#8F5527"/><rect x="700" y="546" width="34" height="8" rx="4" fill="#8F5527"/>
    <rect x="364" y="471" width="372" height="24" rx="7" fill="#C27C42"/>
    <rect x="370" y="474" width="360" height="5" rx="2.5" fill="#DB9A5E"/>`,

  // Bebek: başı yastıkta, yorgan çenesine kadar çekili, iki eli yorganın kenarında.
  baby: `
    <circle class="hit" cx="550" cy="328" r="32"/>
    <g class="zzz" aria-hidden="true" pointer-events="none" fill="#C5CAE9" font-weight="700">
      <text x="582" y="306" font-size="15">z</text><text x="595" y="291" font-size="19">z</text><text x="610" y="273" font-size="24">Z</text>
    </g>
    <circle cx="526" cy="330" r="5.5" fill="#F7C9A3"/><circle cx="574" cy="330" r="5.5" fill="#F7C9A3"/>
    <circle cx="550" cy="326" r="25" fill="#FFDCC0"/>
    <path d="M523 320 Q522 292 550 290 Q578 292 577 320 Z" fill="#F48FB1"/>
    <path d="M537 297 v15 M550 292 v20 M563 297 v15" stroke="#F8BBD0" stroke-width="3" stroke-linecap="round"/>
    <rect x="521" y="312" width="58" height="10" rx="5" fill="#EC407A"/>
    <circle cx="550" cy="287" r="7" fill="#FCE4EC"/>
    <ellipse cx="535" cy="338" rx="5" ry="3.5" fill="#FFAB91" opacity=".85"/><ellipse cx="565" cy="338" rx="5" ry="3.5" fill="#FFAB91" opacity=".85"/>
    <g class="eyes-open" fill="#3E2723"><circle cx="541" cy="330" r="3"/><circle cx="559" cy="330" r="3"/></g>
    <g class="eyes-closed" pointer-events="none" stroke="#3E2723" stroke-width="2" fill="none" stroke-linecap="round"><path d="M536 330 q5 4 10 0"/><path d="M554 330 q5 4 10 0"/></g>
    <path class="smile" d="M545 341 q5 4 10 0" stroke="#C2185B" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g class="cry-face" pointer-events="none">
      <path d="M536 327 l7 3 l-7 3 M564 327 l-7 3 l7 3" stroke="#3E2723" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="550" cy="343" rx="5" ry="5.5" fill="#C62828"/>
    </g>
    <g class="tears" pointer-events="none" fill="#4FC3F7">
      <path d="M537 335 q3.5 5 0 8 q-3.5 -3 0 -8z" style="--d:0s"/><path d="M563 335 q3.5 5 0 8 q-3.5 -3 0 -8z" style="--d:.25s"/>
      <path d="M533 337 q3.5 5 0 8 q-3.5 -3 0 -8z" style="--d:.4s"/><path d="M567 337 q3.5 5 0 8 q-3.5 -3 0 -8z" style="--d:.12s"/>
    </g>
    <circle cx="528" cy="357" r="7" fill="#FFDCC0"/><circle cx="572" cy="357" r="7" fill="#FFDCC0"/>
    <path d="M525 353 v4 M529 352 v4 M569 352 v4 M573 353 v4" stroke="#E8B696" stroke-width="1.5" stroke-linecap="round"/>`,

  // Oyuncak ayı yorganın üstünde oturur; düşerken yana devrilir, sekip doğrulur.
  bear: `
    <ellipse cx="610" cy="414" rx="21" ry="20" fill="#C58447"/>
    <ellipse cx="610" cy="418" rx="12" ry="12" fill="#EBC48F"/>
    <ellipse cx="589" cy="410" rx="7.5" ry="12.5" fill="#B5763C" transform="rotate(28 589 410)"/>
    <ellipse cx="631" cy="410" rx="7.5" ry="12.5" fill="#B5763C" transform="rotate(-28 631 410)"/>
    <ellipse cx="594" cy="431" rx="10.5" ry="7" fill="#C58447"/><ellipse cx="626" cy="431" rx="10.5" ry="7" fill="#C58447"/>
    <ellipse cx="594" cy="432" rx="6" ry="4" fill="#EBC48F"/><ellipse cx="626" cy="432" rx="6" ry="4" fill="#EBC48F"/>
    <circle cx="596" cy="368" r="6.5" fill="#C58447"/><circle cx="624" cy="368" r="6.5" fill="#C58447"/>
    <circle cx="596" cy="368" r="3.3" fill="#EBC48F"/><circle cx="624" cy="368" r="3.3" fill="#EBC48F"/>
    <circle cx="610" cy="382" r="17" fill="#C58447"/>
    <ellipse cx="610" cy="388" rx="7.5" ry="5.5" fill="#EBC48F"/>
    <ellipse cx="610" cy="385.5" rx="3" ry="2.2" fill="#4E342E"/>
    <path d="M607 390 q3 2.5 6 0" stroke="#4E342E" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <circle cx="603.5" cy="379" r="2.2" fill="#2B1B12"/><circle cx="616.5" cy="379" r="2.2" fill="#2B1B12"/>
    <path d="M610 399 l-9 -5 v10 z M610 399 l9 -5 v10 z" fill="#E53935"/><circle cx="610" cy="399" r="2.6" fill="#C62828"/>`,

  // Oyuncak kutusu: kapağı arkaya açık, içi görünür. İçindeki nesnenin ön kenarın altı kesilir.
  box: `
    <polygon points="66,428 206,428 214,384 74,384" fill="#43A047"/>
    <polygon points="73,424 199,424 206,390 80,390" fill="#81C784"/>
    <polygon points="44,452 66,428 206,428 184,452" fill="#FFCA28"/>
    <polygon points="55.7,448 70.3,432 194.3,432 179.7,448" fill="#2E5E33"/>
    <polygon points="70.3,432 194.3,432 190,437 66,437" fill="#3D7A43"/>
    <polygon points="184,452 206,428 206,508 184,532" fill="#4E9A52"/>
    <polygon points="184,452 206,428 206,437 184,461" fill="#F0B400"/>
    <rect x="44" y="452" width="140" height="80" rx="3" fill="#66BB6A"/>
    <rect x="44" y="452" width="140" height="9" fill="#FFCA28"/>
    <rect x="44" y="524" width="140" height="8" fill="#4E9A52"/>
    <circle cx="78" cy="494" r="11" fill="#F06292"/>
    <rect x="103" y="482" width="22" height="22" rx="3" fill="#4FC3F7"/>
    <polygon points="140,505 153,482 166,505" fill="#FFD54F" stroke="#FFD54F" stroke-width="3" stroke-linejoin="round"/>`,

  // Ayakta duran resimli kitap. Açılınca kapak sırtın etrafında sola döner, sayfalar görünür.
  book: `
    <g class="pages">
      <rect x="128" y="397" width="44" height="54" rx="2" fill="#FFFDF5" stroke="#D7CCC8" stroke-width="1.5"/>
      <path d="M135 409 h30 M135 417 h26 M135 425 h30" stroke="#B0A89A" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="142" cy="439" r="6" fill="#81C784"/><path d="M151 445 l7 -11 l7 11 z" fill="#FFB74D"/>
    </g>
    <g class="inside" pointer-events="none">
      <rect x="81" y="396" width="46" height="56" rx="4" fill="#7E57C2"/>
      <rect x="85" y="400" width="40" height="48" rx="2" fill="#FFFDF5"/>
      <path d="M91 410 h28 M91 418 h24 M91 426 h28 M91 434 h20" stroke="#B0A89A" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <g class="cover">
      <rect x="127" y="396" width="46" height="56" rx="4" fill="#7E57C2"/>
      <rect x="127" y="396" width="9" height="56" rx="3" fill="#5E35B1"/>
      <rect x="143" y="407" width="24" height="15" rx="3" fill="#FFF3E0"/>
      <path d="M147 412 h16 M147 417 h11" stroke="#9575CD" stroke-width="2" stroke-linecap="round"/>
      <path d="M155 444 c-8 -5 -10 -12 -4 -13 c2 0 3.5 1.5 4 3 c.5 -1.5 2 -3 4 -3 c6 1 4 8 -4 13z" fill="#F48FB1"/>
    </g>`,

  // Parktaki kedi, halının üstünde.
  cat: `<g transform="translate(310 151)">${PARK.cat}</g>`,
};

const BACKGROUND = `
  <defs>
    <pattern id="bedroom-dots" width="44" height="44" patternUnits="userSpaceOnUse">
      <circle cx="11" cy="11" r="2.6" fill="#5D64AC"/><circle cx="33" cy="33" r="2.6" fill="#5D64AC"/>
    </pattern>
    <radialGradient id="bedroom-moonglow">
      <stop offset=".35" stop-color="#FFFBE0" stop-opacity=".75"/><stop offset=".7" stop-color="#FFF6C4" stop-opacity=".3"/>
      <stop offset="1" stop-color="#FFF6C4" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bedroom-glow">
      <stop offset="0" stop-color="#FFF4C2" stop-opacity=".9"/><stop offset=".45" stop-color="#FFE38A" stop-opacity=".45"/>
      <stop offset="1" stop-color="#FFE38A" stop-opacity="0"/>
    </radialGradient>
    ${IN_CLIPS}
  </defs>
  <rect width="1000" height="600" fill="#4E5499"/>
  <rect width="1000" height="430" fill="url(#bedroom-dots)"/>
  ${bunting(0, 384, 62, 15)}
  ${bunting(724, 1000, 58, 15)}
  <rect x="72" y="168" width="98" height="84" rx="4" fill="#FFF8E7" stroke="#C9965A" stroke-width="6"/>
  <g fill="none" stroke-width="7"><path d="M90 236 a31 31 0 0 1 62 0" stroke="#EF5350"/><path d="M98 236 a23 23 0 0 1 46 0" stroke="#FFCA28"/><path d="M106 236 a15 15 0 0 1 30 0" stroke="#42A5F5"/></g>
  <rect x="436" y="46" width="228" height="163" fill="#22306B"/>
  <path d="M436 186 Q492 160 552 178 Q612 196 664 170 V209 H436 Z" fill="#1A2455"/>
  <g fill="#C5CAE9"><circle cx="470" cy="166" r="1.6"/><circle cx="642" cy="138" r="1.6"/><circle cx="458" cy="62" r="1.4"/></g>
  <rect x="712" y="238" width="104" height="10" rx="3" fill="#D7A86E"/>
  <path d="M726 248 h12 l-12 14z M802 248 h-12 l12 14z" fill="#A47A4A"/>
  <rect y="436" width="1000" height="164" fill="#A47A5C"/>
  <g stroke="#8F6649" stroke-width="2.5">
    <path d="M0 470 H1000 M0 508 H1000 M0 550 H1000"/>
    <path d="M180 436 V470 M620 436 V470 M80 470 V508 M420 470 V508 M900 470 V508 M260 508 V550 M760 508 V550 M140 550 V600 M560 550 V600 M960 550 V600"/>
  </g>
  <rect y="424" width="1000" height="13" fill="#3E437F"/>
  <rect x="838" y="112" width="122" height="322" fill="#FFE3A0"/>
  <rect x="838" y="388" width="122" height="46" fill="#F3C978"/>
  <ellipse cx="700" cy="568" rx="215" ry="28" fill="#9C7FD0"/>
  <ellipse cx="700" cy="568" rx="188" ry="20" fill="none" stroke="#C5B3EA" stroke-width="4"/>
  <rect x="396" y="494" width="308" height="58" fill="#2B2140" opacity=".5"/>
  <ellipse cx="275" cy="510" rx="66" ry="7" fill="#3E2B22" opacity=".3"/>
  <rect x="222" y="490" width="10" height="20" rx="2" fill="#8D6E63"/><rect x="318" y="490" width="10" height="20" rx="2" fill="#8D6E63"/>
  <rect x="216" y="412" width="118" height="82" rx="4" fill="#B98B55"/>
  <rect x="210" y="403" width="130" height="11" rx="4" fill="#D7A86E"/>
  <rect x="228" y="424" width="94" height="28" rx="4" fill="#CDA06A"/><circle cx="275" cy="438" r="4" fill="#8D6E63"/>
  <rect x="228" y="458" width="94" height="28" rx="4" fill="#CDA06A"/><circle cx="275" cy="472" r="4" fill="#8D6E63"/>
  <rect x="232" y="528" width="26" height="26" rx="3" fill="#EF9A9A"/><rect x="262" y="532" width="22" height="22" rx="3" fill="#90CAF9"/>
  <rect x="244" y="503" width="24" height="24" rx="3" fill="#FFE082" transform="rotate(8 256 515)"/>`;

export const BEDROOM_SVG = buildSceneSvg({ id: 'bedroom', label: 'Oda', background: BACKGROUND, art: ART });
