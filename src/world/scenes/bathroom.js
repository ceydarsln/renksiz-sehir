// @ts-check
// Banyo sahnesi: fayanslı, aydınlık bir banyo. Sağda pembe, ayaklı bir küvet köpükle dolu: içinde
// bebek ve plastik ördek, kenarında sabun, altında top; köpükten baloncuklar yükselir. Ortada lavabo,
// üstünde buğulu ayna, lavabonun kenarındaki bardakta diş fırçası. Solda kapı ve askıda havlu;
// paspasın üstünde parktan tanıdık kedi.
//
// "in" (küvetin içi): taşınan nesne küvetten önce çizilir (z: back); köpük ve küvetin kenarı alt
// kısmını örter, yalnızca köpüğün üstü görünür. Bardağın içi ise küçük: taşınan nesne bardağın önüne
// çizilir ve bardağın ağzının altında kalan kısmı kesilir (CUP_CLIPS, kullanımı styles/bathroom.css'te).
// Lavabo ve paspas sözcük değil, arka plandadır.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

/** Küvetin kenarının üst çizgisi ve bardağın ağzı. */
const RIM = 366;
const CUP_RIM = 258;
/** Bardağın içindeki nesnenin ayağı ağzın bu kadar altında durur; boyu en fazla CUP_MAXH. */
const CUP_DEPTH = 14;
const CUP_MAXH = 44;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evler: ördek küvetin içinde (bath:in 0. sıra), bebek de içinde (bath:in 1. sıra, taşınmaz; başı
 * bir adım solda, x = 820 - 90), sabun küvetin kenarında (bath:on 0), top küvetin altında
 * (bath:under 0), diş fırçası bardağın içinde (cup:in 0).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    duck: { foot: [820, RIM + 6], h: 55 },
    soap: { foot: [565, RIM], h: 30 },
    ball: { foot: [735, 548], h: 48 },
    toothbrush: { foot: [452, CUP_RIM + CUP_DEPTH], h: 100 },
    cat: { foot: [330, 566], h: 53 },
  },
  spots: {
    'bath:in': { at: [820, RIM + 6], z: 'back', scale: 1, spread: 90 },
    'bath:on': { at: [565, RIM], z: 'front', maxH: 60, spread: 65 },
    'bath:under': { at: [735, 548], z: 'back', maxH: 46, spread: 90 },
    'cup:in': { at: [452, CUP_RIM + CUP_DEPTH], z: 'front', maxH: CUP_MAXH, spread: 16 },
    'door:behind': { at: [198, 440], z: 'back', scale: 0.85, spread: 26 },
  },
  durations: { 'act-wash': 2600, 'act-brush': 2400 },
};

/** Her taşınan için kendi çizim koordinatlarında "bardağın ağzının üstü" bölgesi. */
const CUP_CLIPS = Object.entries(LAYOUT.movers)
  .map(([id, m]) => {
    const s = Math.min(1, CUP_MAXH / m.h);
    const cut = m.foot[1] - CUP_DEPTH / s;
    return `<clipPath id="bathroom-cup-${id}"><rect x="-1000" y="-1000" width="3000" height="${(cut + 1000).toFixed(1)}"/></clipPath>`;
  })
  .join('');

/** Fayans şeridi: lavabo hizasında renkli küçük kareler. */
const BAND = Array.from(
  { length: 40 },
  (_, i) => `<rect x="${i * 25 + 6}" y="251" width="13" height="13" rx="2" fill="${['#F48FB1', '#FFD54F', '#4FC3F7', '#81C784'][i % 4]}"/>`,
).join('');

/** Küvetin köpüğü: kenarın üstünde kabarık bir sıra. Uçlarda ve bebeğin omuzlarında yüksek; içeri giren
 * nesnelerin sıralarında (x ≈ 550, 640, 820, 910) alçak kalır ki başları görünsün. [cx, cy, r] */
const FOAM = [
  [516, 358, 14], [540, 360, 12], [562, 362, 11], [586, 356, 15], [610, 352, 17], [634, 362, 11],
  [656, 364, 11], [680, 356, 14], [702, 350, 17], [760, 350, 17], [784, 357, 13], [808, 364, 11],
  [832, 364, 11], [856, 358, 14], [880, 354, 15], [904, 362, 11], [926, 364, 10], [948, 356, 15],
  [966, 360, 10],
];
const FOAM_SVG = FOAM.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
const FOAM_SHADE = FOAM.map(([x, y, r]) => `<circle cx="${x + r * 0.25}" cy="${y + r * 0.35}" r="${r * 0.62}"/>`).join('');
const FOAM_SHINE = FOAM.filter((_, i) => i % 2 === 0)
  .map(([x, y, r]) => `<circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${Math.max(2.5, r * 0.22)}"/>`)
  .join('');

/** Baloncuklar: [cx, cy, r, gecikme]. Uçarken yükseklikleriyle orantılı yükselip patlarlar. */
const BUBBLES = [
  [790, 262, 15, 0], [842, 224, 21, 0.35], [894, 250, 12, 0.15], [804, 170, 12, 0.6],
  [874, 158, 18, 0.25], [932, 196, 10, 0.75], [834, 104, 11, 0.5], [912, 100, 8, 0.9],
];
const BUBBLES_SVG = BUBBLES.map(
  ([x, y, r, d]) => `<g class="b" style="--d:${d}s;--rise:${-Math.round((y - 40) * 0.6)}px">
      <circle cx="${x}" cy="${y}" r="${r}" fill="#E1F5FE" fill-opacity=".5" stroke="#81D4FA" stroke-width="3"/>
      <path d="M${x - r * 0.6} ${y - r * 0.15} A${r * 0.62} ${r * 0.62} 0 0 1 ${x - r * 0.1} ${y - r * 0.6}" stroke="#FFFFFF" stroke-width="${Math.max(2, r * 0.18)}" fill="none" stroke-linecap="round"/>
      <circle cx="${x + r * 0.4}" cy="${y + r * 0.38}" r="${r * 0.18}" fill="#F8BBD0" opacity=".8"/>
      <g class="pop" stroke="#81D4FA" stroke-width="2.5" stroke-linecap="round">
        <path d="M${x} ${y - r - 4} v-7 M${x} ${y + r + 4} v7 M${x - r - 4} ${y} h-7 M${x + r + 4} ${y} h7"/>
      </g>
    </g>`,
).join('');

/** Nesne çizimleri. Sıra = çizim sırası (alttan üste). */
const ART = {
  // Küvetin üstündeki pencere: içi gökyüzü (arka planda). Açılınca kanatlar içeri döner;
  // açık kalınca küvetin buharı pencereden süzülür.
  window: `
    <g class="steam" pointer-events="none" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity=".8">
      <path d="M612 182 q-12 -18 0 -36 q12 -18 0 -36" style="--d:0s"/>
      <path d="M660 186 q12 -18 0 -36 q-12 -18 0 -36" style="--d:.7s"/>
      <path d="M700 182 q-10 -16 0 -32 q10 -16 0 -32" style="--d:1.3s"/>
    </g>
    <g class="closed" pointer-events="none">
      <rect x="567" y="56" width="146" height="128" fill="#E3F4FF" opacity=".25"/>
      <path d="M580 96 l22 -16 M656 96 l22 -16" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".6"/>
      <rect x="636" y="56" width="8" height="128" fill="#FFFFFF"/>
    </g>
    <rect x="561" y="50" width="158" height="140" rx="4" fill="none" stroke="#FFFFFF" stroke-width="12"/>
    <rect x="548" y="190" width="184" height="12" rx="4" fill="#F1F8F7"/>
    <g class="opened" pointer-events="none">
      <polygon points="567,56 536,44 536,198 567,184" fill="#E3F4FF" fill-opacity=".45" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
      <polygon points="713,56 744,44 744,198 713,184" fill="#E3F4FF" fill-opacity=".45" stroke="#FFFFFF" stroke-width="6" stroke-linejoin="round"/>
      <path d="M544 84 l14 -8 M722 84 l14 -8" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    </g>
    <path d="M548 40 H732 V60 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 q-11.5 12 -23 0 Z" fill="#F48FB1"/>
    <path d="M571 40 V62 M617 40 V62 M663 40 V62 M709 40 V62" stroke="#FCE4EC" stroke-width="7"/>
    <rect class="hit" x="561" y="62" width="158" height="128"/>`,

  // Lavabonun üstündeki kemerli ayna. Buğulu durur, buğuya parmakla bir gülen yüz çizilmiş.
  // Parlayınca buğu kalkar, camdan bir ışık geçer, köşelerde pırıltı; "shine" hatırlandıkça temiz kalır.
  mirror: `
    <path d="M326 226 V114 A74 64 0 0 1 474 114 V226 Z" fill="#FFFFFF" stroke="#9ED8D0" stroke-width="3"/>
    <path d="M340 214 V116 A60 52 0 0 1 460 116 V214 Z" fill="#CDEEFF"/>
    <g clip-path="url(#bathroom-glass)">
      <path d="M340 168 H460 M340 196 H460 M372 140 V214 M420 140 V214" stroke="#B5E2F5" stroke-width="2"/>
      <path class="streak" d="M356 150 l36 -40 M372 166 l50 -56" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity=".75"/>
      <polygon class="sweep" points="300,214 330,214 400,64 370,64" fill="#FFFFFF" opacity=".85"/>
      <g class="fog" pointer-events="none">
        <rect x="336" y="56" width="128" height="162" fill="#F4FAFD" opacity=".86"/>
        <g fill="#FFFFFF" opacity=".7"><circle cx="352" cy="200" r="20"/><circle cx="446" cy="132" r="22"/><circle cx="400" cy="92" r="18"/></g>
        <g fill="none" stroke="#CDEEFF" stroke-width="6" stroke-linecap="round">
          <circle cx="400" cy="160" r="30"/><path d="M386 167 q14 13 28 0"/>
        </g>
        <g fill="#CDEEFF"><circle cx="389" cy="151" r="4.5"/><circle cx="411" cy="151" r="4.5"/></g>
      </g>
    </g>
    <g class="sparkle" pointer-events="none" fill="#FFF59D" stroke="#FFD54F" stroke-width="1.5" stroke-linejoin="round">
      <path d="M352 84 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3 z" style="--d:0s"/>
      <path d="M452 196 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3 z" style="--d:.35s"/>
      <path d="M440 98 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z" style="--d:.6s"/>
    </g>`,

  // Kapı: menteşe solda. Açılınca kanat menteşeye doğru döner, koridorun ışığı yere vurur.
  // Kapının arkasındaki nesne kanadın sağ kenarından görünür; kapı açılınca tamamı ortaya çıkar.
  door: `
    <polygon class="spill" pointer-events="none" points="172,440 290,440 330,520 140,520" fill="#FFE6A6" opacity=".5"/>
    <rect x="30" y="104" width="12" height="336" fill="#C98B4E"/>
    <rect x="172" y="104" width="12" height="336" fill="#C98B4E"/>
    <rect x="24" y="98" width="166" height="14" rx="4" fill="#B9773E"/>
    <g class="panel">
      <rect x="42" y="112" width="130" height="328" fill="#E8A15B"/>
      <rect x="62" y="132" width="90" height="128" rx="7" fill="#D98E4A"/>
      <rect x="62" y="280" width="90" height="140" rx="7" fill="#D98E4A"/>
      <path d="M86 170 a21 21 0 0 1 42 0 v26 h-42 z" fill="#F3C08A"/>
      <rect x="42" y="140" width="6" height="18" fill="#8D6E63"/><rect x="42" y="390" width="6" height="18" fill="#8D6E63"/>
      <circle cx="160" cy="292" r="6.5" fill="#FFD54F"/><circle cx="158" cy="290" r="2" fill="#FFF8D6"/>
    </g>`,

  // Askıdaki havlu: düşerken askıdan kayar, yere yığılır, sonra yeniden askıda belirir.
  towel: `
    <circle cx="202" cy="146" r="6" fill="#90A4AE"/><circle cx="302" cy="146" r="6" fill="#90A4AE"/>
    <g class="cloth">
      <path d="M212 146 Q252 134 292 146 V162 H212 Z" fill="#F08C2E"/>
      <rect x="210" y="146" width="84" height="168" rx="6" fill="#FFB74D"/>
      <path d="M226 160 V300" stroke="#FFA726" stroke-width="5" stroke-linecap="round"/>
      <rect x="210" y="270" width="84" height="9" fill="#FFFFFF"/>
      <rect x="210" y="285" width="84" height="4" fill="#FFFFFF"/>
      <path d="M216 314 v8 M226 314 v8 M236 314 v8 M246 314 v8 M256 314 v8 M266 314 v8 M276 314 v8 M286 314 v8" stroke="#FFB74D" stroke-width="3" stroke-linecap="round"/>
    </g>
    <rect x="198" y="142" width="108" height="8" rx="4" fill="#B0BEC5"/>`,

  // Diş fırçası bardakta durur. Fırçalarken bardaktan çıkar, küçük bir dişi köpükle fırçalar,
  // diş pırıl pırıl olur ve fırça yerine iner.
  toothbrush: `
    <rect class="hit" x="430" y="164" width="44" height="110"/>
    <g class="tooth" pointer-events="none" transform="translate(-4 0)">
      <path d="M476 166 q-2 -12 10 -12 q6 0 8 3 q2 -3 8 -3 q12 0 10 12 q-1 10 -4 22 q-2 7 -6 0 q-2 -6 -8 -6 q-6 0 -8 6 q-4 7 -6 0 q-3 -12 -4 -22z" fill="#FFFFFF" stroke="#B0BEC5" stroke-width="2"/>
      <circle cx="488" cy="166" r="2" fill="#37474F"/><circle cx="500" cy="166" r="2" fill="#37474F"/>
      <path d="M489 172 q5 4 10 0" stroke="#37474F" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path class="ting" d="M516 150 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z" fill="#FFF59D" stroke="#FFD54F" stroke-width="1"/>
    </g>
    <g class="brushbody">
      <path d="M447 272 V208 Q447 200 452 200 Q457 200 457 208 V272 Z" fill="#29B6F6"/>
      <rect x="450" y="214" width="4" height="40" rx="2" fill="#E1F5FE"/>
      <rect x="449" y="186" width="6" height="18" fill="#29B6F6"/>
      <rect x="445" y="172" width="12" height="20" rx="5" fill="#29B6F6"/>
      <rect x="456" y="173" width="11" height="17" rx="2" fill="#FFFFFF"/>
      <path d="M459 174 v15 M463 174 v15" stroke="#81D4FA" stroke-width="2"/>
      <g class="foam" pointer-events="none" fill="#FFFFFF" stroke="#B3E5FC" stroke-width="1.5">
        <circle cx="470" cy="176" r="6" style="--d:0s"/><circle cx="462" cy="166" r="5" style="--d:.2s"/>
        <circle cx="476" cy="186" r="4" style="--d:.35s"/><circle cx="452" cy="164" r="4" style="--d:.5s"/>
        <circle cx="480" cy="170" r="3.5" style="--d:.1s"/>
      </g>
    </g>`,

  // Lavabonun kenarındaki sarı bardak.
  cup: `
    <rect class="hit" x="428" y="250" width="48" height="50"/>
    <path d="M436 ${CUP_RIM} H468 L465 298 Q465 300 463 300 H441 Q439 300 439 298 Z" fill="#FFCA28"/>
    <rect x="437" y="276" width="30" height="7" fill="#FFA000"/>
    <rect x="435" y="${CUP_RIM - 2}" width="34" height="6" rx="3" fill="#FFE082"/>
    <path d="M443 266 v26" stroke="#FFF3C4" stroke-width="3" stroke-linecap="round"/>`,

  // Bebek küvette: başı köpüğün üstünde. Yıkanırken kollarını kaldırıp başını ovar,
  // başında şampuan köpüğü kabarır, gözlerini sımsıkı kapar.
  baby: `
    <g transform="translate(50 0)">
    <circle class="hit" cx="680" cy="322" r="32"/>
    <path d="M640 380 Q642 348 680 346 Q718 348 720 380 Z" fill="#FFDCC0"/>
    <circle cx="654" cy="324" r="6" fill="#F7C9A3"/><circle cx="706" cy="324" r="6" fill="#F7C9A3"/>
    <circle cx="680" cy="322" r="26" fill="#FFDCC0"/>
    <path d="M675 298 q2 -12 12 -8 q6 4 -1 9" stroke="#A1887F" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="666" cy="333" rx="5" ry="3.5" fill="#FFAB91" opacity=".85"/><ellipse cx="694" cy="333" rx="5" ry="3.5" fill="#FFAB91" opacity=".85"/>
    <g class="eyes-open" fill="#3E2723"><circle cx="671" cy="321" r="3"/><circle cx="689" cy="321" r="3"/></g>
    <g class="eyes-closed" pointer-events="none" stroke="#3E2723" stroke-width="2.2" fill="none" stroke-linecap="round">
      <path d="M666 322 l5 -3 l5 3"/><path d="M684 322 l5 -3 l5 3"/>
    </g>
    <path class="smile" d="M673 332 q7 6 14 0" stroke="#C2185B" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <g class="shampoo" pointer-events="none" fill="#FFFFFF" stroke="#E1F5FE" stroke-width="2">
      <circle cx="662" cy="304" r="10"/><circle cx="698" cy="304" r="10"/><circle cx="680" cy="296" r="13"/>
      <circle cx="668" cy="288" r="8"/><circle cx="692" cy="287" r="8"/><circle cx="681" cy="279" r="7"/>
    </g>
    <g class="arms" fill="#F6C29A" stroke="#F6C29A" stroke-linecap="round">
      <path d="M650 376 L660 306" stroke-width="13" fill="none"/><path d="M710 376 L700 306" stroke-width="13" fill="none"/>
      <circle cx="660" cy="304" r="8.5" stroke="none"/><circle cx="700" cy="304" r="8.5" stroke="none"/>
    </g>
    <g class="splash" pointer-events="none" fill="#4FC3F7">
      <path d="M640 330 q4 6 0 9 q-4 -3 0 -9z" style="--x:-22px;--y:-26px"/><path d="M720 330 q4 6 0 9 q-4 -3 0 -9z" style="--x:22px;--y:-26px"/>
      <path d="M650 296 q4 6 0 9 q-4 -3 0 -9z" style="--x:-18px;--y:-30px"/><path d="M712 296 q4 6 0 9 q-4 -3 0 -9z" style="--x:18px;--y:-30px"/>
    </g>
    </g>`,

  // Parktaki ördek, burada plastik bir oyuncak: küvetin köpüğünde yüzer.
  duck: `<g transform="translate(30 -138)">${PARK.duck}</g>`,

  // Parktaki top küvetin altına kaçmış.
  ball: `<g transform="translate(235 -21)">${PARK.ball}</g>`,

  // Ayaklı küvet: duvarda musluk, kenarın üstünde kabarık köpük, altta altın ayaklar.
  // İçindekiler köpüğün ve kenarın arkasında kalır; altındakiler ayakların arasında görünür.
  bath: `
    <g fill="#B0BEC5">
      <circle cx="950" cy="300" r="9" fill="#90A4AE"/>
      <path d="M950 295 H918 Q904 295 904 309 V320 H914 V311 Q914 305 920 305 H950 Z"/>
      <rect x="926" y="270" width="6" height="16" fill="#90A4AE"/><rect x="958" y="270" width="6" height="16" fill="#90A4AE"/>
      <circle cx="929" cy="268" r="8" fill="#EF5350"/><circle cx="961" cy="268" r="8" fill="#42A5F5"/>
    </g>
    <g fill="#FFFFFF">${FOAM_SVG}</g>
    <g fill="#E1F5FE">${FOAM_SHADE}</g>
    <g fill="#FFFFFF">${FOAM_SHINE}</g>
    <path d="M566 476 Q550 506 546 530 L560 533 Q566 508 584 482 Z" fill="#FFB300"/>
    <path d="M900 476 Q916 506 920 530 L906 533 Q900 508 882 482 Z" fill="#FFB300"/>
    <circle cx="552" cy="538" r="10" fill="#FFA000"/><circle cx="914" cy="538" r="10" fill="#FFA000"/>
    <path d="M500 384 H966 Q964 468 912 486 Q733 502 554 486 Q502 468 500 384 Z" fill="#F48FB1"/>
    <path d="M514 396 Q518 450 560 470" stroke="#F8BBD0" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M540 430 q24 -14 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0" stroke="#EC6F9A" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g fill="#FCE4EC"><circle cx="588" cy="456" r="5"/><circle cx="684" cy="462" r="5"/><circle cx="780" cy="462" r="5"/><circle cx="876" cy="456" r="5"/></g>
    <rect x="490" y="${RIM}" width="486" height="18" rx="9" fill="#FFFFFF"/>
    <rect x="496" y="${RIM + 13}" width="474" height="4" rx="2" fill="#E3E8EC"/>`,

  // Lavanta renkli sabun küvetin kenarında. Düşerken kayıp yere iner, seker, söner ve yerinde belirir;
  // yerdeyken (küvetin altında, kapının arkasında) yerde kayar. Küvette ve bardakta biraz yüksekte yüzer.
  soap: `
    <circle class="hit" cx="565" cy="350" r="28"/>
    <g class="float">
      <rect x="543" y="${RIM - 18}" width="44" height="18" rx="8" fill="#9575CD"/>
      <rect x="543" y="${RIM - 18}" width="44" height="13" rx="7" fill="#B39DDB"/>
      <rect x="551" y="${RIM - 15}" width="18" height="4" rx="2" fill="#D1C4E9"/>
      <g fill="#FFFFFF" stroke="#B3E5FC" stroke-width="1.5">
        <circle cx="553" cy="${RIM - 22}" r="4"/><circle cx="565" cy="${RIM - 25}" r="5"/><circle cx="577" cy="${RIM - 21}" r="3.5"/>
      </g>
    </g>`,

  // Köpükten yükselen baloncuklar: uçarken yükselir, salınır, patlar; yerlerinde yenileri belirir.
  bubble: `
    <ellipse class="hit" cx="860" cy="184" rx="86" ry="104"/>
    ${BUBBLES_SVG}`,

  // Parktaki kedi paspasta yatar. Yıkanırken patisini yalar, yüzünü siler; sonunda pırıl pırıl olur.
  // Küvete taşınırsa ıslanır: tüylerinden damlalar düşer.
  cat: `
    <g transform="translate(-160 151)">
      ${PARK.cat}
      <g class="drip" pointer-events="none" fill="#4FC3F7">
        <path d="M446 380 q4 6 0 9 q-4 -3 0 -9z" style="--d:0s"/><path d="M488 382 q4 6 0 9 q-4 -3 0 -9z" style="--d:.3s"/>
        <path d="M512 384 q4 6 0 9 q-4 -3 0 -9z" style="--d:.55s"/><path d="M470 374 q4 6 0 9 q-4 -3 0 -9z" style="--d:.8s"/>
      </g>
      <ellipse class="tongue" pointer-events="none" cx="466" cy="402" rx="3" ry="4" fill="#F48FB1"/>
      <g class="paw">
        <ellipse cx="475" cy="409" rx="7.5" ry="6" fill="#FFE7C7" stroke="#D9772B" stroke-width="1.2"/>
        <path d="M472 413 v-3 M476 413 v-3 M480 412 v-3" stroke="#D9772B" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <g class="clean" pointer-events="none" fill="#FFF59D" stroke="#FFD54F" stroke-width="1.2" stroke-linejoin="round">
        <path d="M444 364 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/><path d="M500 372 l2.5 7 l7 2.5 l-7 2.5 l-2.5 7 l-2.5 -7 l-7 -2.5 l7 -2.5 z"/>
      </g>
    </g>`,
};

const BACKGROUND = `
  <defs>
    <pattern id="bathroom-tiles" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill="#D3F1EC"/><path d="M0 0.5 H40 M0.5 0 V40" stroke="#BCE5DF" stroke-width="2"/>
    </pattern>
    <pattern id="bathroom-tiles-low" x="0" y="264" width="60" height="60" patternUnits="userSpaceOnUse">
      <rect width="60" height="60" fill="#8FD5CC"/><path d="M0 1 H60 M1 0 V60" stroke="#E8FAF7" stroke-width="3"/>
      <rect x="8" y="8" width="16" height="5" rx="2.5" fill="#A6DFD8"/>
    </pattern>
    <pattern id="bathroom-floor" x="0" y="444" width="104" height="104" patternUnits="userSpaceOnUse">
      <rect width="104" height="104" fill="#F6ECDD"/><rect width="52" height="52" fill="#E6D3BB"/><rect x="52" y="52" width="52" height="52" fill="#E6D3BB"/>
    </pattern>
    <clipPath id="bathroom-glass"><path d="M340 214 V116 A60 52 0 0 1 460 116 V214 Z"/></clipPath>
    ${CUP_CLIPS}
  </defs>
  <rect width="1000" height="600" fill="#D3F1EC"/>
  <rect width="1000" height="252" fill="url(#bathroom-tiles)"/>
  <rect y="264" width="1000" height="176" fill="url(#bathroom-tiles-low)"/>
  <rect y="248" width="1000" height="19" fill="#FFFFFF"/>
  ${BAND}
  <rect y="444" width="1000" height="156" fill="url(#bathroom-floor)"/>
  <rect y="436" width="1000" height="10" fill="#6FBFB4"/>
  <rect x="42" y="112" width="130" height="328" fill="#FFE7A8"/>
  <rect x="42" y="396" width="130" height="44" fill="#F3CB7C"/>
  <rect x="80" y="160" width="54" height="70" rx="5" fill="#FFF3D0" stroke="#E0B060" stroke-width="4"/>
  <rect x="567" y="56" width="146" height="128" fill="#A8DEFF"/>
  <circle cx="688" cy="88" r="18" fill="#FFD54F"/>
  <g fill="#FFFFFF"><ellipse cx="606" cy="136" rx="24" ry="11"/><ellipse cx="624" cy="128" rx="17" ry="11"/></g>
  <path d="M567 168 Q610 150 650 162 Q690 174 713 158 V184 H567 Z" fill="#9CD69A"/>
  <ellipse cx="735" cy="552" rx="236" ry="12" fill="#3E2B22" opacity=".14"/>
  <ellipse cx="400" cy="448" rx="44" ry="7" fill="#3E2B22" opacity=".14"/>
  <path d="M384 346 H416 L420 444 Q400 450 380 444 Z" fill="#F4F8FA"/>
  <path d="M390 352 L392 440" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
  <path d="M320 304 H480 Q476 354 400 358 Q324 354 320 304 Z" fill="#FFFFFF"/>
  <path d="M336 316 Q350 344 394 348" stroke="#E3EEF3" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="312" y="294" width="176" height="14" rx="7" fill="#F4F8FA"/>
  <rect x="394" y="270" width="12" height="26" rx="3" fill="#B0BEC5"/>
  <path d="M406 272 H382 Q376 272 376 278 V284 H384 V280 H406 Z" fill="#B0BEC5"/>
  <circle cx="400" cy="268" r="7" fill="#90A4AE"/>
  <rect x="236" y="540" width="190" height="44" rx="22" fill="#9575CD"/>
  <path d="M256 562 H406" stroke="#B39DDB" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>
  <path d="M244 548 h-8 M244 562 h-10 M244 576 h-8 M418 548 h8 M418 562 h10 M418 576 h8" stroke="#9575CD" stroke-width="3" stroke-linecap="round"/>`;

export const SVG = buildSceneSvg({ id: 'bathroom', label: 'Banyo', background: BACKGROUND, art: ART });
