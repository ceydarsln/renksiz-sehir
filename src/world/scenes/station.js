// @ts-check
// Tren istasyonu: küçük bir peron. Rayların karşısında istasyon binası (çatısında kuş), rayda bir
// lokomotif ve uzun pencereli mavi bir vagon. Perondaki direkte zilli büyük saat; bankta sokaktan
// tanıdık kız ve bileti; bavullu bir adam, trene el sallayan bir kadın ve bir köpek.
// Kurallar src/core/slots/station.js'te, hareketler styles/station.css'te.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

// ---------- İnsanlar ----------
// Her insanın üç duruşu var, hepsi aynı ayak noktasına göre çizili (yerel 0,0):
//   p-stand  ayakta (ayak = yer)
//   p-seat   bankta oturuş (ayak = oturağın üstü, bacaklar oturağın önünden sarkar)
//   p-floor  yere oturmuş, dizlerine sarılmış (ayak = yer); bankın altına da sığar
// Hangisinin görüneceğini styles/station.css seçer. El sallayanlarda kalkık kol (.arm-wave) gizli
// durur, sallarken iner koldan (.arm-rest) devralır. Bekleyenlerin başının üstünde üç nokta (.dots).

const dots = (cy) => `
  <g class="dots" pointer-events="none" fill="#546E7A">
    <circle cx="-14" cy="${cy}" r="5"/><circle cx="0" cy="${cy}" r="5"/><circle cx="14" cy="${cy}" r="5"/>
  </g>`;

// ---- Kız: sokaktaki kızın aynısı (pembe elbise, sarı tokalı saç örgüleri). ----
const G_SKIN = '#F5C6A0';
const G_HAIR = '#5D3A1A';
const G_DRESS = '#EC407A';
const G_DRESS_DARK = '#C2185B';
const G_SHOE = '#E53935';

/** Baş, saç, yüz. cy: başın merkezi. */
function girlHead(cy) {
  return `
    <rect x="-3.5" y="${cy + 14}" width="7" height="8" fill="${G_SKIN}"/>
    <circle cx="-20" cy="${cy - 3}" r="8.5" fill="${G_HAIR}"/><circle cx="20" cy="${cy - 3}" r="8.5" fill="${G_HAIR}"/>
    <circle cx="0" cy="${cy}" r="18" fill="${G_SKIN}"/>
    <path d="M-18.5 ${cy + 1} C -19 ${cy - 15} -8 ${cy - 20} 0 ${cy - 20} C 8 ${cy - 20} 19 ${cy - 15} 18.5 ${cy + 1}
      C 14 ${cy - 7} 6 ${cy - 9} 0 ${cy - 5} C -6 ${cy - 10} -14 ${cy - 7} -18.5 ${cy + 1} Z" fill="${G_HAIR}"/>
    <circle cx="-14.5" cy="${cy - 6}" r="3.2" fill="#FFC83D"/><circle cx="14.5" cy="${cy - 6}" r="3.2" fill="#FFC83D"/>
    <path d="M14 ${cy - 17} l9 -6 l1 11 z M14 ${cy - 17} l-1 -10 l-6 6 z" fill="#FFC83D"/>
    <circle cx="-6.5" cy="${cy + 2}" r="2.4" fill="#1A1A1A"/><circle cx="6.5" cy="${cy + 2}" r="2.4" fill="#1A1A1A"/>
    <circle cx="-11" cy="${cy + 8}" r="3.2" fill="#F48FB1" opacity=".75"/><circle cx="11" cy="${cy + 8}" r="3.2" fill="#F48FB1" opacity=".75"/>
    <path d="M-5 ${cy + 8} Q0 ${cy + 12.5} 5 ${cy + 8}" stroke="#8D3B2B" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

/** Elbisenin puantiyeleri, yaka ve kabarık kollar. top: omuz çizgisi. */
function girlTrim(top, withDots = true) {
  return `
    <circle cx="-14" cy="${top + 4}" r="6" fill="${G_DRESS}"/><circle cx="14" cy="${top + 4}" r="6" fill="${G_DRESS}"/>
    <path d="M-7 ${top} Q0 ${top + 7} 7 ${top} Z" fill="#FFFFFF"/>${withDots ? `
    <g fill="#FFFFFF" opacity=".85"><circle cx="-7" cy="${top + 17}" r="1.9"/><circle cx="6" cy="${top + 12}" r="1.9"/>
      <circle cx="9" cy="${top + 24}" r="1.9"/><circle cx="-12" cy="${top + 27}" r="1.9"/><circle cx="0" cy="${top + 25}" r="1.9"/></g>` : ''}`;
}

/** Kalkık, el sallayan kol: omuzdan (x, y) yukarı. */
const girlWave = (x, y) => `
  <g class="arm-wave">
    <path d="M${x} ${y} Q${x + 13} ${y - 9} ${x + 16} ${y - 30}" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="${x + 16}" cy="${y - 34}" r="5.5" fill="${G_SKIN}"/>
  </g>`;

const girlLeg = (x, top, len) => `
  <rect x="${x - 3.75}" y="${top}" width="7.5" height="${len}" rx="3.5" fill="${G_SKIN}"/>
  <rect x="${x - 3.75}" y="${top + len - 10}" width="7.5" height="7" fill="#FFFFFF"/>
  <ellipse cx="${x + (x < 0 ? -1 : 1)}" cy="${top + len - 1}" rx="7.5" ry="4.2" fill="${G_SHOE}"/>`;

const GIRL_STAND = `
  <g class="p-stand">
    <rect class="hit" x="-30" y="-104" width="60" height="104"/>
    ${girlLeg(-7.5, -34, 31)}${girlLeg(7.5, -34, 31)}
    <path d="M-14 -58 Q-23 -48 -22 -37" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path class="arm-rest" d="M14 -58 Q23 -48 22 -37" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M-13 -62 H13 L24 -30 Q0 -25 -24 -30 Z" fill="${G_DRESS}"/>
    <path d="M-24 -30 Q0 -25 24 -30 L22.7 -34 Q0 -29 -22.7 -34 Z" fill="${G_DRESS_DARK}"/>
    ${girlTrim(-62)}${girlHead(-81)}${girlWave(15, -59)}
  </g>`;

// Bankta oturuş (sokaktaki gibi): dizler yana, öne uzanır; bacaklar oturağın önünden sallanır.
const GIRL_SEAT = `
  <g class="p-seat">
    <rect class="hit" x="-30" y="-74" width="68" height="110"/>
    <rect x="16" y="-3" width="7.5" height="29" rx="3.5" fill="#E9B48C"/>
    <rect x="16" y="16" width="7.5" height="7" fill="#F1F1F1"/>
    <ellipse cx="24" cy="25" rx="8" ry="4.2" fill="#C62828"/>
    <path d="M-14 -28 Q-24 -18 -25 -4" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M-13 -34 H13 L18 -6 H-18 Z" fill="${G_DRESS}"/>
    <path d="M-19 -10 H28 Q35 -10 35 -3 Q35 4 28 4 H-17 Q-21 4 -21 0 V-6 Q-21 -10 -19 -10 Z" fill="${G_DRESS}"/>
    <path d="M24 -10 H28 Q35 -10 35 -3 Q35 4 28 4 H24 Z" fill="${G_DRESS_DARK}"/>
    <rect x="22" y="1" width="7.5" height="29" rx="3.5" fill="${G_SKIN}"/>
    <rect x="22" y="20" width="7.5" height="7" fill="#FFFFFF"/>
    <ellipse cx="30" cy="29" rx="8" ry="4.2" fill="${G_SHOE}"/>
    <path class="arm-rest" d="M14 -30 Q20 -20 20 -10" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${girlTrim(-34)}${girlHead(-53)}${girlWave(15, -31)}
  </g>`;

// Yere oturmuş, dizlerine sarılmış (sokaktaki çömelişin aynısı).
const GIRL_FLOOR = `
  <g class="p-floor">
    <rect class="hit" x="-30" y="-84" width="60" height="84"/>
    <path d="M-13 -44 H13 L22 -5 Q0 1 -22 -5 Z" fill="${G_DRESS}"/>
    <path d="M-22 -5 Q0 1 22 -5 L21 -9 Q0 -3 -21 -9 Z" fill="${G_DRESS_DARK}"/>
    <rect x="-12" y="-28" width="8" height="24" rx="4" fill="${G_SKIN}"/><rect x="4" y="-28" width="8" height="24" rx="4" fill="${G_SKIN}"/>
    <rect x="-12" y="-12" width="8" height="6" fill="#FFFFFF"/><rect x="4" y="-12" width="8" height="6" fill="#FFFFFF"/>
    <ellipse cx="-9" cy="-3.5" rx="7.5" ry="4" fill="${G_SHOE}"/><ellipse cx="9" cy="-3.5" rx="7.5" ry="4" fill="${G_SHOE}"/>
    <circle cx="-8" cy="-28" r="6.5" fill="${G_SKIN}"/><circle cx="8" cy="-28" r="6.5" fill="${G_SKIN}"/>
    <path d="M-13 -40 Q-19 -27 -4 -25" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path class="arm-rest" d="M13 -40 Q19 -27 4 -25" stroke="${G_SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${girlTrim(-44, false)}${girlHead(-62)}${girlWave(15, -41)}
  </g>`;

// ---- Adam: yeşil ceket, kırmızı kravat, bıyık. Saatine bakıp bekler. ----
const M_SKIN = '#E0A878';
const M_SKIN_DARK = '#C98B5E';
const M_HAIR = '#4E342E';
const M_JACKET = '#00897B';
const M_JACKET_DARK = '#00695C';
const M_PANTS = '#37474F';
const M_SHOE = '#5D4037';

/** Adamın başı. cy: başın merkezi. */
function manHead(cy) {
  return `
    <rect x="-5" y="${cy + 14}" width="10" height="10" fill="${M_SKIN_DARK}"/>
    <g class="head">
      <circle cx="-18.5" cy="${cy + 2}" r="5" fill="${M_SKIN_DARK}"/><circle cx="18.5" cy="${cy + 2}" r="5" fill="${M_SKIN_DARK}"/>
      <circle cx="0" cy="${cy}" r="19" fill="${M_SKIN}"/>
      <path d="M-19 ${cy - 1} Q-21 ${cy - 22} 0 ${cy - 21} Q21 ${cy - 22} 19 ${cy - 1} Q17 ${cy - 12} 6 ${cy - 13} Q-6 ${cy - 15} -14 ${cy - 7} Q-17 ${cy - 4} -19 ${cy - 1} Z" fill="${M_HAIR}"/>
      <path d="M-11 ${cy - 5} h7 M4 ${cy - 5} h7" stroke="${M_HAIR}" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="-7" cy="${cy + 1}" r="2.5" fill="#1A1A1A"/><circle cx="7" cy="${cy + 1}" r="2.5" fill="#1A1A1A"/>
      <circle cx="0" cy="${cy + 5}" r="3.4" fill="${M_SKIN_DARK}"/>
      <path d="M-11 ${cy + 11} Q-5 ${cy + 6} 0 ${cy + 9} Q5 ${cy + 6} 11 ${cy + 11} Q5 ${cy + 14} 0 ${cy + 11} Q-5 ${cy + 14} -11 ${cy + 11} Z" fill="${M_HAIR}"/>
    </g>`;
}

/** Ceket, gömlek ve kravat. top: omuz çizgisi, bottom: ceketin eteği. */
function manJacket(top, bottom) {
  return `
    <path d="M-24 ${top + 4} Q-27 ${(top + bottom) / 2} -23 ${bottom} H23 Q27 ${(top + bottom) / 2} 24 ${top + 4} Q0 ${top - 3} -24 ${top + 4} Z" fill="${M_JACKET}"/>
    <path d="M-9 ${top} L0 ${top + 18} L9 ${top} Z" fill="#FFFFFF"/>
    <path d="M-3 ${top + 3} H3 L5 ${top + 26} L0 ${top + 32} L-5 ${top + 26} Z" fill="#E53935"/>
    <path d="M-9 ${top} L-3 ${top + 30} M9 ${top} L3 ${top + 30}" stroke="${M_JACKET_DARK}" stroke-width="2.5" stroke-linecap="round"/>
    <rect x="9" y="${top + 34}" width="10" height="4" rx="1.5" fill="${M_JACKET_DARK}"/>`;
}

const manArm = (cls, d, hx, hy) => `
  <g class="${cls}">
    <path d="${d}" stroke="${M_JACKET}" stroke-width="11" stroke-linecap="round" fill="none"/>
    <circle cx="${hx}" cy="${hy}" r="6" fill="${M_SKIN}"/>
  </g>`;

const MAN_STAND = `
  <g class="p-stand">
    <rect class="hit" x="-34" y="-152" width="68" height="152"/>
    <rect x="-16" y="-62" width="13" height="58" rx="4" fill="${M_PANTS}"/>
    <rect x="3" y="-62" width="13" height="58" rx="4" fill="${M_PANTS}"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="5" fill="${M_SHOE}"/>
    <g class="tap"><ellipse cx="12" cy="-4" rx="11" ry="5" fill="${M_SHOE}"/></g>
    ${manArm('arm-l', 'M-22 -106 Q-32 -88 -30 -68', -30, -63)}
    ${manArm('arm-r', 'M22 -106 Q32 -88 30 -68', 30, -63)}
    ${manJacket(-114, -54)}
    ${manArm('arm-watch', 'M-22 -106 Q-34 -92 -27 -82 L-9 -88', -5, -89)}
    <g class="watch" pointer-events="none"><rect x="-17" y="-94" width="9" height="10" rx="2.5" fill="#FFC83D"/><circle cx="-12.5" cy="-89" r="2.6" fill="#FFFFFF"/></g>
    ${manHead(-131)}${dots(-166)}
  </g>`;

// Bankta: uyluklar öne uzanır (önden kısa görünür), baldırlar oturağın önünden yere iner.
const MAN_SEAT = `
  <g class="p-seat">
    <rect class="hit" x="-34" y="-102" width="68" height="166"/>
    <rect x="-18" y="-2" width="12" height="58" rx="4" fill="${M_PANTS}"/>
    <rect x="6" y="-2" width="12" height="58" rx="4" fill="${M_PANTS}"/>
    <ellipse cx="-13" cy="58" rx="11" ry="5" fill="${M_SHOE}"/><ellipse cx="13" cy="58" rx="11" ry="5" fill="${M_SHOE}"/>
    ${manJacket(-64, -8)}
    <rect x="-22" y="-12" width="44" height="17" rx="7" fill="${M_PANTS}"/>
    ${manArm('arm-l', 'M-22 -56 Q-31 -36 -20 -14', -18, -11)}
    ${manArm('arm-r', 'M22 -56 Q31 -36 20 -14', 18, -11)}
    ${manHead(-81)}${dots(-116)}
  </g>`;

// Yerde: dizler kalkık, kollar dizlere sarılı.
const MAN_FLOOR = `
  <g class="p-floor">
    <rect class="hit" x="-34" y="-104" width="68" height="104"/>
    ${manJacket(-66, -4)}
    <rect x="-17" y="-42" width="13" height="38" rx="5" fill="${M_PANTS}"/>
    <rect x="4" y="-42" width="13" height="38" rx="5" fill="${M_PANTS}"/>
    <circle cx="-10.5" cy="-41" r="8" fill="${M_PANTS}"/><circle cx="10.5" cy="-41" r="8" fill="${M_PANTS}"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="5" fill="${M_SHOE}"/><ellipse cx="12" cy="-4" rx="11" ry="5" fill="${M_SHOE}"/>
    ${manArm('arm-l', 'M-22 -58 Q-30 -40 -12 -36', -9, -36)}
    ${manArm('arm-r', 'M22 -58 Q30 -40 12 -36', 9, -36)}
    ${manHead(-83)}${dots(-118)}
  </g>`;

// ---- Kadın: mor manto, sarı atkı, topuz saç. Trene beyaz mendille el sallar. ----
const W_SKIN = '#B9784E';
const W_SKIN_DARK = '#A0643E';
const W_HAIR = '#2B1B17';
const W_COAT = '#7E57C2';
const W_COAT_DARK = '#5E35B1';
const W_SCARF = '#FFC83D';
const W_SHOE = '#D81B60';

function womanHead(cy) {
  return `
    <rect x="-4" y="${cy + 13}" width="8" height="10" fill="${W_SKIN_DARK}"/>
    <circle cx="0" cy="${cy - 19}" r="10" fill="${W_HAIR}"/>
    <path d="M-19 ${cy + 8} Q-24 ${cy - 18} 0 ${cy - 19} Q24 ${cy - 18} 19 ${cy + 8} Q10 ${cy + 4} 0 ${cy + 4} Q-10 ${cy + 4} -19 ${cy + 8} Z" fill="${W_HAIR}"/>
    <circle cx="0" cy="${cy}" r="17" fill="${W_SKIN}"/>
    <path d="M-17 ${cy - 2} Q-16 ${cy - 17} 0 ${cy - 17} Q16 ${cy - 17} 17 ${cy - 2} Q8 ${cy - 11} 2 ${cy - 10} Q-8 ${cy - 11} -17 ${cy - 2} Z" fill="${W_HAIR}"/>
    <circle cx="-17" cy="${cy + 5}" r="2.8" fill="${W_SCARF}"/><circle cx="17" cy="${cy + 5}" r="2.8" fill="${W_SCARF}"/>
    <circle cx="-6" cy="${cy + 1}" r="2.4" fill="#1A1A1A"/><circle cx="6" cy="${cy + 1}" r="2.4" fill="#1A1A1A"/>
    <circle cx="-10" cy="${cy + 7}" r="3" fill="#E57373" opacity=".6"/><circle cx="10" cy="${cy + 7}" r="3" fill="#E57373" opacity=".6"/>
    <path d="M-5 ${cy + 8} Q0 ${cy + 12} 5 ${cy + 8}" stroke="#7B2E2E" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

/** Manto ve atkı. top: omuz çizgisi, bottom: eteği. */
function womanCoat(top, bottom) {
  return `
    <path d="M-17 ${top + 2} Q-27 ${top + 40} -27 ${bottom} H27 Q27 ${top + 40} 17 ${top + 2} Q0 ${top - 4} -17 ${top + 2} Z" fill="${W_COAT}"/>
    <rect x="-21" y="${top + 30}" width="42" height="6" rx="2" fill="${W_COAT_DARK}"/>
    <g fill="${W_COAT_DARK}"><circle cx="0" cy="${top + 20}" r="2.2"/><circle cx="0" cy="${top + 46}" r="2.2"/></g>
    <path d="M-13 ${top - 1} Q0 ${top + 7} 13 ${top - 1} L13 ${top + 5} Q0 ${top + 13} -13 ${top + 5} Z" fill="${W_SCARF}"/>
    <path d="M6 ${top + 7} L13 ${top + 26} L5 ${top + 25} Z" fill="${W_SCARF}"/>`;
}

const womanArm = (cls, d, hx, hy) => `
  <g class="${cls}">
    <path d="${d}" stroke="${W_COAT}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="${hx}" cy="${hy}" r="5" fill="${W_SKIN}"/>
  </g>`;

/** Kalkık kol ve elinde beyaz mendil. */
const womanWave = (x, y) => `
  <g class="arm-wave">
    <path d="M${x} ${y} Q${x + 16} ${y - 10} ${x + 20} ${y - 34}" stroke="${W_COAT}" stroke-width="9" stroke-linecap="round" fill="none"/>
    <circle cx="${x + 20}" cy="${y - 38}" r="5" fill="${W_SKIN}"/>
    <path class="hanky" d="M${x + 22} ${y - 42} L${x + 40} ${y - 36} L${x + 33} ${y - 18} Q${x + 26} ${y - 24} ${x + 22} ${y - 38} Z" fill="#FFFFFF" stroke="#90CAF9" stroke-width="2" stroke-linejoin="round"/>
  </g>`;

const WOMAN_STAND = `
  <g class="p-stand">
    <rect class="hit" x="-32" y="-150" width="64" height="150"/>
    <rect x="-12" y="-44" width="8" height="40" rx="3" fill="${W_SKIN_DARK}"/><rect x="4" y="-44" width="8" height="40" rx="3" fill="${W_SKIN_DARK}"/>
    <ellipse cx="-9" cy="-4" rx="8.5" ry="4.5" fill="${W_SHOE}"/><ellipse cx="9" cy="-4" rx="8.5" ry="4.5" fill="${W_SHOE}"/>
    ${womanArm('arm-l', 'M-18 -100 Q-29 -80 -27 -60', -27, -56)}
    ${womanArm('arm-rest', 'M18 -100 Q29 -80 27 -60', 27, -56)}
    ${womanCoat(-104, -40)}
    ${womanHead(-122)}${womanWave(18, -100)}
  </g>`;

const WOMAN_SEAT = `
  <g class="p-seat">
    <rect class="hit" x="-32" y="-100" width="64" height="160"/>
    <rect x="-15" y="0" width="8" height="52" rx="3" fill="${W_SKIN_DARK}"/><rect x="7" y="0" width="8" height="52" rx="3" fill="${W_SKIN_DARK}"/>
    <ellipse cx="-12" cy="53" rx="8.5" ry="4.5" fill="${W_SHOE}"/><ellipse cx="12" cy="53" rx="8.5" ry="4.5" fill="${W_SHOE}"/>
    ${womanCoat(-56, -4)}
    <path d="M-25 -12 H25 Q29 -12 29 -6 V4 Q0 8 -29 4 V-6 Q-29 -12 -25 -12 Z" fill="${W_COAT}"/>
    ${womanArm('arm-l', 'M-18 -52 Q-28 -32 -18 -12', -16, -9)}
    ${womanArm('arm-rest', 'M18 -52 Q28 -32 18 -12', 16, -9)}
    ${womanHead(-74)}${womanWave(18, -52)}
  </g>`;

const WOMAN_FLOOR = `
  <g class="p-floor">
    <rect class="hit" x="-32" y="-102" width="64" height="102"/>
    ${womanCoat(-58, -3)}
    <rect x="-14" y="-38" width="9" height="34" rx="4" fill="${W_SKIN_DARK}"/><rect x="5" y="-38" width="9" height="34" rx="4" fill="${W_SKIN_DARK}"/>
    <path d="M-24 -40 Q0 -50 24 -40 L22 -28 Q0 -36 -22 -28 Z" fill="${W_COAT}"/>
    <ellipse cx="-10" cy="-4" rx="8.5" ry="4.5" fill="${W_SHOE}"/><ellipse cx="10" cy="-4" rx="8.5" ry="4.5" fill="${W_SHOE}"/>
    ${womanArm('arm-l', 'M-18 -54 Q-28 -40 -10 -36', -8, -36)}
    ${womanArm('arm-rest', 'M18 -54 Q28 -40 10 -36', 8, -36)}
    ${womanHead(-76)}${womanWave(18, -54)}
  </g>`;

// ---- Köpek: parktaki köpek. Ayakta ve oturmuş iki duruşu var (park çizimiyle aynı koordinatlar). ----
const DOG_HEAD = `
  <circle cx="656" cy="432" r="22" fill="#C68642"/>
  <ellipse cx="676" cy="442" rx="13" ry="9" fill="#E0B07A"/>
  <circle cx="686" cy="437" r="5" fill="#1A1A1A"/>
  <circle cx="661" cy="425" r="3" fill="#1A1A1A"/>
  <ellipse cx="642" cy="432" rx="9" ry="17" fill="#8D5524" transform="rotate(20 642 432)"/>
  <path d="M670 450 q6 4 12 0" stroke="#7A3E12" stroke-width="2" fill="none"/>`;

const DOG_STAND = `
  <g class="d-stand">
    <path class="tail" d="M568 452 C 550 440 550 424 558 416" stroke="#C68642" stroke-width="8" fill="none" stroke-linecap="round"/>
    <g class="dlegs" fill="#A86B32"><rect x="576" y="462" width="10" height="30" rx="3"/><rect x="594" y="464" width="10" height="28" rx="3"/><rect x="622" y="464" width="10" height="28" rx="3"/><rect x="640" y="462" width="10" height="30" rx="3"/></g>
    <ellipse cx="610" cy="460" rx="44" ry="22" fill="#C68642"/>
    <g class="dhead">${DOG_HEAD}</g>
    <path d="M638 448 q14 9 28 2" stroke="#E53935" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g transform="translate(656 0)">${dots(394)}</g>
  </g>`;

// Oturmuş köpek: arka ayakları altında, göğsü dik, ön ayakları gergin; başı biraz yukarıda.
const DOG_SIT = `
  <g class="d-sit">
    <path class="tail" d="M576 488 C 556 492 546 486 548 474" stroke="#C68642" stroke-width="8" fill="none" stroke-linecap="round"/>
    <ellipse cx="596" cy="468" rx="27" ry="24" fill="#C68642"/>
    <ellipse cx="610" cy="488" rx="15" ry="5" fill="#A86B32"/>
    <ellipse cx="620" cy="446" rx="21" ry="34" fill="#C68642" transform="rotate(24 620 446)"/>
    <g fill="#A86B32"><rect x="628" y="448" width="10" height="44" rx="3"/><rect x="644" y="446" width="10" height="46" rx="3"/></g>
    <g transform="translate(-4 -26)">
      <g class="dhead">${DOG_HEAD}</g>
      <path d="M638 448 q14 9 28 2" stroke="#E53935" stroke-width="5" fill="none" stroke-linecap="round"/>
      <g transform="translate(656 0)">${dots(394)}</g>
    </g>
  </g>`;

// ---------- Tren ----------

/** Vagon tekerleği: dönerken göbekteki çarpı görünür. */
const wheel = (cx, cy, r) => `<g class="wheel">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#263238"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="#B0BEC5"/>
  <path d="M${cx} ${cy - r * 0.5} V${cy + r * 0.5} M${cx - r * 0.5} ${cy} H${cx + r * 0.5}" stroke="#78909C" stroke-width="2.5"/></g>`;

/** Lokomotifin büyük tekerleği: kırmızı göbek, dört parmak. */
const bigWheel = (cx, cy) => `<g class="wheel">
  <circle cx="${cx}" cy="${cy}" r="24" fill="#263238"/>
  <circle cx="${cx}" cy="${cy}" r="18" fill="#37474F"/>
  <path d="M${cx} ${cy - 18} V${cy + 18} M${cx - 18} ${cy} H${cx + 18}" stroke="#90A4AE" stroke-width="3"/>
  <circle cx="${cx}" cy="${cy}" r="7" fill="#E53935"/></g>`;

const TRAIN = `
  <rect class="hit" x="486" y="232" width="512" height="224"/>
  <g class="steam steam-top" pointer-events="none" fill="#FFFFFF">
    <circle cx="956" cy="226" r="14"/><circle cx="968" cy="196" r="19"/><circle cx="982" cy="158" r="24"/>
  </g>
  <rect x="486" y="382" width="16" height="9" rx="2" fill="#455A64"/><rect x="482" y="378" width="6" height="17" rx="2" fill="#263238"/>
  <rect x="508" y="408" width="254" height="16" rx="3" fill="#37474F"/>
  ${wheel(545, 437, 17)}${wheel(588, 437, 17)}${wheel(682, 437, 17)}${wheel(725, 437, 17)}
  <path fill-rule="evenodd" fill="#2F80ED" d="M514 252 H756 Q770 252 770 266 V402 Q770 414 758 414 H512 Q500 414 500 402 V266 Q500 252 514 252 Z
    M526 282 H744 Q754 282 754 292 V334 Q754 344 744 344 H526 Q516 344 516 334 V292 Q516 282 526 282 Z"/>
  <rect x="516" y="282" width="238" height="62" rx="10" fill="#E3F4FF" opacity=".25"/>
  <path d="M526 336 l20 -20 M540 338 l12 -12 M706 304 l16 -16" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".75"/>
  <rect x="516" y="282" width="238" height="62" rx="10" fill="none" stroke="#FFFFFF" stroke-width="5"/>
  <path d="M575.5 282 V344 M635 282 V344 M694.5 282 V344" stroke="#FFFFFF" stroke-width="5"/>
  <path d="M492 260 Q496 236 524 234 H746 Q774 236 778 260 Z" fill="#1E5FB8"/>
  <rect x="500" y="362" width="270" height="13" fill="#FFC83D"/>
  <path d="M500 392 H770" stroke="#2569C9" stroke-width="2.5"/>
  <g fill="#2569C9"><circle cx="512" cy="266" r="2.5"/><circle cx="758" cy="266" r="2.5"/><circle cx="512" cy="402" r="2.5"/><circle cx="758" cy="402" r="2.5"/></g>
  <rect x="766" y="390" width="20" height="9" rx="2" fill="#37474F"/>

  <rect x="776" y="398" width="214" height="14" rx="3" fill="#37474F"/>
  <rect x="782" y="254" width="82" height="146" rx="6" fill="#C62828"/>
  <rect x="774" y="240" width="98" height="18" rx="6" fill="#263238"/>
  <rect x="798" y="274" width="50" height="46" rx="8" fill="#BFE6FF" stroke="#FFFFFF" stroke-width="4"/>
  <path d="M806 312 l16 -16 M820 314 l12 -12" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".75"/>
  <rect x="782" y="340" width="82" height="11" fill="#FFC83D"/>
  <path d="M940 302 L944 262 H936 Q934 248 948 246 H962 Q976 248 974 262 H966 L970 302 Z" fill="#263238"/>
  <path d="M862 300 H962 Q976 300 976 314 V384 Q976 398 962 398 H862 Z" fill="#E53935"/>
  <path d="M896 302 A 14 14 0 0 1 924 302 Z" fill="#FFC83D"/>
  <rect x="882" y="300" width="9" height="98" fill="#FFC83D"/><rect x="930" y="300" width="9" height="98" fill="#FFC83D"/>
  <path d="M870 316 H950" stroke="#FF8A80" stroke-width="4" stroke-linecap="round" opacity=".7"/>
  <rect x="966" y="304" width="18" height="90" rx="8" fill="#37474F"/>
  <rect x="976" y="318" width="16" height="17" rx="4" fill="#455A64"/><circle cx="986" cy="326.5" r="6" fill="#FFF59D"/>
  <path d="M966 412 H992 L984 450 H966 Z" fill="#455A64"/>
  <path d="M972 418 V446 M980 418 L978 446" stroke="#263238" stroke-width="2.5"/>
  <rect x="938" y="412" width="30" height="20" rx="4" fill="#263238"/>
  ${bigWheel(820, 430)}${bigWheel(874, 430)}${bigWheel(928, 430)}
  <g class="rod">
    <rect x="816" y="433" width="116" height="7" rx="3.5" fill="#CFD8DC"/>
    <g fill="#FFC83D"><circle cx="820" cy="436.5" r="4"/><circle cx="874" cy="436.5" r="4"/><circle cx="928" cy="436.5" r="4"/></g>
  </g>
  <g class="steam steam-low" pointer-events="none" fill="#FFFFFF">
    <circle cx="790" cy="446" r="17"/><circle cx="766" cy="438" r="12"/><circle cx="968" cy="444" r="17"/><circle cx="992" cy="432" r="12"/>
  </g>
  <g class="sparks" pointer-events="none" fill="#FFC83D">
    <path d="M820 454 l4 -9 l3 9 l9 -2 l-7 6 l6 7 l-9 -3 l-5 7 l-1 -9 l-9 -1 z"/>
    <path d="M928 454 l4 -9 l3 9 l9 -2 l-7 6 l6 7 l-9 -3 l-5 7 l-1 -9 l-9 -1 z"/>
  </g>`;

// ---------- Diğer nesneler ----------

/** Bavul: turuncu, kayışlı, üstünde sap; yarısından kapak gibi açılır, içinden çamaşır fırlar. Ayak (0,0). */
const SUITCASE = `
  <rect class="hit" x="-46" y="-74" width="92" height="76"/>
  <g class="laundry" pointer-events="none">
    <g class="sock"><path d="M-14 -40 v14 q0 7 -8 7 h-6 q-5 0 -5 -5 q0 -5 5 -5 h3 v-11 z" fill="#E53935"/>
      <path d="M-14 -36 h-7 M-14 -31 h-7" stroke="#FFFFFF" stroke-width="2.5"/></g>
    <g class="shirt"><path d="M-6 -40 l-9 5 l4 7 l4 -2 v13 h16 v-13 l4 2 l4 -7 l-9 -5 q-7 5 -14 0 z" fill="#42A5F5"/></g>
    <g class="pants"><path d="M14 -40 h22 v6 l-4 10 l-6 -4 l-1 -6 l-1 6 l-6 4 l-4 -10 z" fill="#FFFFFF" stroke="#F06292" stroke-width="2"/>
      <g fill="#F06292"><circle cx="20" cy="-35" r="1.8"/><circle cx="29" cy="-34" r="1.8"/><circle cx="25" cy="-28" r="1.8"/></g></g>
  </g>
  <g class="case-base">
    <rect x="-42" y="-33" width="84" height="29" rx="7" fill="#FF8A3D"/>
    <rect x="-22" y="-33" width="9" height="29" fill="#E65100"/><rect x="13" y="-33" width="9" height="29" fill="#E65100"/>
    <circle cx="-30" cy="-1" r="4" fill="#5D4037"/><circle cx="30" cy="-1" r="4" fill="#5D4037"/>
  </g>
  <ellipse class="case-inside" cx="0" cy="-33" rx="40" ry="5" fill="#6D4C41"/>
  <g class="case-lid">
    <path d="M-12 -59 V-66 Q-12 -71 -7 -71 H7 Q12 -71 12 -66 V-59" fill="none" stroke="#5D4037" stroke-width="5" stroke-linecap="round"/>
    <rect x="-42" y="-60" width="84" height="28" rx="7" fill="#FF9F57"/>
    <rect x="-22" y="-60" width="9" height="28" fill="#E65100"/><rect x="13" y="-60" width="9" height="28" fill="#E65100"/>
    <rect x="-20.5" y="-38" width="6" height="7" rx="1.5" fill="#FFC83D"/><rect x="14.5" y="-38" width="6" height="7" rx="1.5" fill="#FFC83D"/>
    <circle cx="-31" cy="-46" r="6" fill="#4DB85A"/><path d="M0 -52 l2.4 5 5.4 .6 -4 3.7 1.1 5.3 -4.9 -2.7 -4.9 2.7 1.1 -5.3 -4 -3.7 5.4 -.6 z" fill="#FFFFFF" opacity=".9"/>
    <rect x="25" y="-51" width="11" height="9" rx="2" fill="#2F80ED" transform="rotate(12 30 -46)"/>
  </g>`;

/** Bilet: çentikli sarı kart, koçanı noktalı çizgiyle ayrık. Ayak (0,0), hafif eğik durur. */
const TICKET = `
  <circle class="hit" cx="0" cy="-17" r="30"/>
  <g transform="rotate(-10 0 -2)">
    <path d="M-25 -32 H25 V-22 A5 5 0 0 0 25 -12 V-2 H-25 V-12 A5 5 0 0 0 -25 -22 Z" fill="#FFC83D" stroke="#E0A100" stroke-width="2"/>
    <path d="M12 -30 V-4" stroke="#E0A100" stroke-width="2" stroke-dasharray="3 3"/>
    <rect x="-18" y="-26" width="23" height="4.5" rx="2" fill="#E65100"/>
    <rect x="-18" y="-18" width="16" height="3.5" rx="1.7" fill="#FB8C00"/><rect x="-18" y="-11" width="20" height="3.5" rx="1.7" fill="#FB8C00"/>
    <path d="M18.5 -22 l1.8 3.7 4 .5 -2.9 2.8 .7 4 -3.6 -2 -3.6 2 .7 -4 -2.9 -2.8 4 -.5 z" fill="#E53935"/>
  </g>`;

/** Saat: perondaki direk, iki yüzlü yeşil çerçeveli saat, tepesinde zil. */
const CLOCK = `
  <rect class="hit" x="420" y="96" width="40" height="462"/>
  <circle class="hit" cx="440" cy="188" r="50"/>
  <rect x="434" y="228" width="12" height="320" fill="#455A64"/>
  <rect x="430" y="232" width="20" height="9" rx="3" fill="#607D8B"/>
  <rect x="430" y="320" width="20" height="8" rx="3" fill="#607D8B"/>
  <rect x="430" y="520" width="20" height="8" rx="3" fill="#607D8B"/>
  <path d="M422 556 L428 540 H452 L458 556 Z" fill="#37474F"/>
  <g class="ring-lines" pointer-events="none" fill="none" stroke="#FFB300" stroke-width="5" stroke-linecap="round">
    <path d="M410 108 q-9 12 -4 26"/><path d="M398 98 q-14 20 -6 44"/>
    <path d="M470 108 q9 12 4 26"/><path d="M482 98 q14 20 6 44"/>
  </g>
  <g class="clock-body">
    <rect x="437" y="128" width="6" height="18" fill="#455A64"/>
    <g class="bell">
      <path d="M424 131 Q424 106 440 104 Q456 106 456 131 L461 136 H419 Z" fill="#FFC107"/>
      <path d="M430 128 Q430 112 438 109" stroke="#FFE082" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="440" cy="101" r="4" fill="#FFB300"/>
      <circle cx="440" cy="138" r="4.5" fill="#E0A100"/>
    </g>
    <circle cx="440" cy="188" r="44" fill="#2E7D32"/>
    <circle cx="440" cy="188" r="35" fill="#FFFFFF"/>
    <g fill="#455A64">
      <circle cx="440" cy="160" r="3"/><circle cx="468" cy="188" r="3"/><circle cx="440" cy="216" r="3"/><circle cx="412" cy="188" r="3"/>
      <circle cx="454" cy="163.8" r="1.8"/><circle cx="464.2" cy="174" r="1.8"/><circle cx="464.2" cy="202" r="1.8"/><circle cx="454" cy="212.2" r="1.8"/>
      <circle cx="426" cy="212.2" r="1.8"/><circle cx="415.8" cy="202" r="1.8"/><circle cx="415.8" cy="174" r="1.8"/><circle cx="426" cy="163.8" r="1.8"/>
    </g>
    <path d="M440 188 L428 178" stroke="#263238" stroke-width="5" stroke-linecap="round"/>
    <path class="min-hand" d="M440 188 L452 164" stroke="#263238" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="440" cy="188" r="4.5" fill="#E53935"/>
  </g>`;

/** Bank: dökme demir ayaklı, tahta çıtalı, sırtlıklı. Dokunma alanı yalnızca oturak ve sırtlık hizasında. */
const BENCH = `
  <rect class="hit" x="18" y="426" width="314" height="80"/>
  <rect x="36" y="428" width="9" height="62" fill="#37474F"/><rect x="305" y="428" width="9" height="62" fill="#37474F"/>
  <rect x="22" y="430" width="306" height="15" rx="6" fill="#C0703C"/>
  <rect x="22" y="451" width="306" height="15" rx="6" fill="#C0703C"/>
  <path d="M30 437 H320 M30 458 H320" stroke="#D98A4E" stroke-width="3" stroke-linecap="round"/>
  <rect x="18" y="484" width="314" height="10" rx="4" fill="#D98A4E"/>
  <rect x="18" y="492" width="314" height="13" rx="4" fill="#A0522D"/>
  <path d="M40 504 Q34 530 44 554 M310 504 Q316 530 306 554" stroke="#37474F" stroke-width="10" fill="none" stroke-linecap="round"/>
  <path d="M26 486 Q14 470 28 462 M324 486 Q336 470 322 462" stroke="#37474F" stroke-width="6" fill="none" stroke-linecap="round"/>
  <ellipse cx="44" cy="555" rx="10" ry="3.5" fill="#263238"/><ellipse cx="306" cy="555" rx="10" ry="3.5" fill="#263238"/>`;

// Bütün taşınanlar iki iç sarmal taşır: .ride (trene binince trenle gider), .lift (pencerede küçükler
// görünsün diye yukarı kalkar). Bkz. styles/station.css.
const wrap = (x, y, inner) => `<g class="ride"><g class="lift"><g transform="translate(${x} ${y})">${inner}</g></g></g>`;

/** Nesne çizimleri. Anahtar = sözlükteki isim id'si. Sıra = çizim sırası (alttan üste). */
const ART = {
  // Parktaki güneş, gökyüzünün ortasında.
  sun: `<g transform="translate(-240 -22)">${PARK.sun}</g>`,
  train: TRAIN,
  bench: BENCH,
  clock: CLOCK,
  // Parktaki kuş, istasyon binasının çatısında. Saatten sonra çizilir: uçarken saatin önünden geçsin.
  bird: `<g transform="translate(98 27)">${PARK.bird}</g>`,
  ticket: wrap(105, 488, TICKET),
  girl: wrap(180, 488, `<g class="person">${GIRL_SEAT}${GIRL_STAND}${GIRL_FLOOR}</g>`),
  man: wrap(600, 556, `<g class="person">${MAN_STAND}${MAN_SEAT}${MAN_FLOOR}</g>`),
  suitcase: wrap(668, 560, SUITCASE),
  // Parktaki köpek (aynı çizim), peronda.
  dog: `<g class="ride"><g class="lift"><g transform="translate(162 102)">${DOG_STAND}${DOG_SIT}</g></g></g>`,
  woman: wrap(880, 566, `<g class="person">${WOMAN_STAND}${WOMAN_SEAT}${WOMAN_FLOOR}</g>`),
};

/** Raydaki traversler. */
const sleepers = Array.from({ length: 28 }, (_, i) => `<rect x="${i * 36 + 4}" y="437" width="22" height="20" rx="2"/>`).join('');

/** İstasyon binasının kemerli penceresi. */
const archWindow = (x, y) => `
  <path d="M${x} ${y + 60} V${y + 20} Q${x} ${y} ${x + 24} ${y} Q${x + 48} ${y} ${x + 48} ${y + 20} V${y + 60} Z" fill="#BFE6FF" stroke="#FFFFFF" stroke-width="5"/>
  <path d="M${x + 24} ${y + 2} V${y + 60} M${x} ${y + 30} H${x + 48}" stroke="#FFFFFF" stroke-width="3"/>
  <path d="M${x + 8} ${y + 26} l12 -12" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <rect x="${x - 5}" y="${y + 60}" width="58" height="9" rx="3" fill="#A1887F"/>
  <g><circle cx="${x + 8}" cy="${y + 58}" r="5" fill="#F06292"/><circle cx="${x + 24}" cy="${y + 57}" r="5" fill="#FFD54F"/><circle cx="${x + 40}" cy="${y + 58}" r="5" fill="#BA68C8"/></g>`;

const BACKGROUND = `
  <rect width="1000" height="600" fill="#BFE6FF"/>
  <path d="M300 400 C 420 320 520 330 610 366 C 700 318 860 300 1000 344 V430 H300 Z" fill="#A6DA8E"/>
  <path d="M380 420 C 520 372 640 384 760 404 C 860 380 940 376 1000 386 V430 H380 Z" fill="#8CCB78"/>
  <g fill="#6AB35A"><circle cx="618" cy="372" r="20"/><circle cx="642" cy="366" r="24"/><circle cx="890" cy="352" r="22"/><circle cx="914" cy="360" r="18"/></g>
  <g fill="#7E5A3C"><rect x="638" y="384" width="6" height="18"/><rect x="900" y="372" width="6" height="18"/></g>
  <path d="M500 406 H1000 V426 H500 Z" fill="#B5675C"/>
  <path d="M500 406 H1000" stroke="#C98B7F" stroke-width="4"/>
  <path d="${Array.from({ length: 13 }, (_, i) => `M${520 + i * 40} 406 V426`).join(' ')}" stroke="#9E5449" stroke-width="2"/>

  <rect x="296" y="108" width="28" height="46" fill="#B5675C"/><rect x="292" y="102" width="36" height="9" rx="2" fill="#8E4A42"/>
  <polygon points="0,224 56,140 344,140 400,224" fill="#D9534A"/>
  <g fill="none" stroke="#C0443B" stroke-width="3" stroke-linecap="round">
    <path d="M70 166 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0"/>
    <path d="M46 196 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0 q10 7 20 0"/>
  </g>
  <path d="M0 224 L56 140 H344 L400 224" fill="none" stroke="#B83A30" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
  <rect x="20" y="222" width="360" height="184" fill="#FFE3B8"/>
  <rect x="20" y="222" width="360" height="10" fill="#F0C890"/>
  <rect x="20" y="392" width="360" height="16" fill="#E8B98A"/>
  ${archWindow(50, 290)}${archWindow(302, 290)}
  <path d="M164 406 V322 Q164 288 200 288 Q236 288 236 322 V406 Z" fill="#8D6E63"/>
  <path d="M172 406 V324 Q172 296 200 296 Q228 296 228 324 V406 Z" fill="#5D4037"/>
  <path d="M200 298 V406" stroke="#8D6E63" stroke-width="4"/>
  <circle cx="192" cy="352" r="3" fill="#FFC83D"/><circle cx="208" cy="352" r="3" fill="#FFC83D"/>
  <rect x="134" y="240" width="132" height="40" rx="8" fill="#2E7D32" stroke="#1B5E20" stroke-width="3"/>
  <g fill="#FFFFFF">
    <rect x="168" y="250" width="40" height="18" rx="4"/><rect x="208" y="254" width="22" height="14" rx="3"/>
    <rect x="216" y="246" width="6" height="8" rx="1"/>
    <circle cx="176" cy="272" r="4.5"/><circle cx="196" cy="272" r="4.5"/><circle cx="222" cy="272" r="4.5"/>
  </g>
  <path d="M60 240 v18 M110 240 v18 M290 240 v18 M340 240 v18" stroke="#B5675C" stroke-width="2"/>

  <rect x="0" y="424" width="1000" height="40" fill="#BCAA94"/>
  <g fill="#8D6E63">${sleepers}</g>
  <path d="M0 444 H1000" stroke="#90A4AE" stroke-width="4"/>
  <path d="M0 456 H1000" stroke="#78909C" stroke-width="5"/>
  <rect x="0" y="462" width="1000" height="14" fill="#ECE4D6"/>
  <rect x="0" y="476" width="1000" height="124" fill="#DCD2C1"/>
  <rect x="0" y="480" width="1000" height="7" fill="#FFC83D"/>
  <path d="M0 530 H1000 M0 576 H1000" stroke="#CFC4B1" stroke-width="2"/>
  <path d="${Array.from({ length: 12 }, (_, i) => `M${40 + i * 90} 487 V530 M${85 + i * 90} 530 V576 M${40 + i * 90} 576 V600`).join(' ')}" stroke="#CFC4B1" stroke-width="2"/>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Bankta evi olan iki şey: kız 0. sırada (oturağın ortası), bilet 1. sırada (bir adım solda).
 * Trenin içi: taşınan vagonun arkasında, uzun pencereden görünür; sabit ölçek (0,55) sayesinde
 * yan yana gelenler hep pencere bandının içinde kalır (adım 45, bant 516–754).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    girl: { foot: [180, 488], h: 104 },
    ticket: { foot: [105, 488], h: 36 },
    man: { foot: [600, 556], h: 152 },
    suitcase: { foot: [668, 560], h: 72 },
    woman: { foot: [880, 566], h: 150 },
    dog: { foot: [775, 594], h: 82 },
  },
  spots: {
    'bench:on': { at: [180, 488], z: 'front', scale: 1, spread: 75 },
    'bench:under': { at: [175, 556], z: 'back', scale: 0.5, spread: 70 },
    'bench:behind': { at: [175, 474], z: 'back', scale: 0.8, spread: 85 },
    'clock:under': { at: [440, 562], z: 'front', scale: 1, spread: 85 },
    'clock:behind': { at: [440, 546], z: 'back', scale: 0.92, spread: 80 },
    'train:in': { at: [657, 372], z: 'back', scale: 0.55, spread: 75 },
  },
  durations: { 'act-wait': 2600, 'act-wave': 2200, 'act-sit': 2400, 'act-open': 2000 },
};

export const SVG = buildSceneSvg({ id: 'station', label: 'Tren istasyonu', background: BACKGROUND, art: ART });
