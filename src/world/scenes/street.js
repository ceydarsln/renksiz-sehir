// @ts-check
// Sokak sahnesi: küçük bir kasaba sokağı. Kapısı açık bir ev, tenteli bir dükkân, bir ağaç,
// otobüs durağındaki bankta otobüs bekleyen bir kız; önde yol, yolda bir araba ve bir otobüs.
// Parktan tanıdıklar (güneş, bulut, kuş, ağaç, köpek, top) burada başka bir yerde karşına çıkar.
import { buildSceneSvg } from './build.js';
import { ART as PARK } from './park.js';

// ---- Kız: uygulamanın ilk insanı. Üç duruşu var, aynı ayak noktasına göre çizili. ----
// Evinde (bankta) oturur; başka bir yerdeyken, yürürken, koşarken ve yer değiştirirken ayakta;
// bankın altındayken dizlerine sarılıp yere çömelir. Hangisinin görüneceğini styles/street.css seçer.
const SKIN = '#F5C6A0';
const HAIR = '#5D3A1A';
const DRESS = '#EC407A';
const DRESS_DARK = '#C2185B';
const SHOE = '#E53935';

/** Baş, saç, yüz. cy: başın merkezi (yerel koordinat). */
function girlHead(cy) {
  return `
    <rect x="-3.5" y="${cy + 14}" width="7" height="8" fill="${SKIN}"/>
    <circle cx="-20" cy="${cy - 3}" r="8.5" fill="${HAIR}"/><circle cx="20" cy="${cy - 3}" r="8.5" fill="${HAIR}"/>
    <circle cx="0" cy="${cy}" r="18" fill="${SKIN}"/>
    <path d="M-18.5 ${cy + 1} C -19 ${cy - 15} -8 ${cy - 20} 0 ${cy - 20} C 8 ${cy - 20} 19 ${cy - 15} 18.5 ${cy + 1}
      C 14 ${cy - 7} 6 ${cy - 9} 0 ${cy - 5} C -6 ${cy - 10} -14 ${cy - 7} -18.5 ${cy + 1} Z" fill="${HAIR}"/>
    <circle cx="-14.5" cy="${cy - 6}" r="3.2" fill="#FFC83D"/><circle cx="14.5" cy="${cy - 6}" r="3.2" fill="#FFC83D"/>
    <path d="M14 ${cy - 17} l9 -6 l1 11 z M14 ${cy - 17} l-1 -10 l-6 6 z" fill="#FFC83D"/>
    <circle cx="-6.5" cy="${cy + 2}" r="2.4" fill="#1A1A1A"/><circle cx="6.5" cy="${cy + 2}" r="2.4" fill="#1A1A1A"/>
    <circle cx="-11" cy="${cy + 8}" r="3.2" fill="#F48FB1" opacity=".75"/><circle cx="11" cy="${cy + 8}" r="3.2" fill="#F48FB1" opacity=".75"/>
    <path d="M-5 ${cy + 8} Q0 ${cy + 12.5} 5 ${cy + 8}" stroke="#8D3B2B" stroke-width="2" fill="none" stroke-linecap="round"/>`;
}

/** Elbisenin puantiyeleri, yaka ve kabarık kollar. top: omuz çizgisi; dots: puantiye çizilsin mi. */
function girlTrim(top, dots = true) {
  return `
    <circle cx="-14" cy="${top + 4}" r="6" fill="${DRESS}"/><circle cx="14" cy="${top + 4}" r="6" fill="${DRESS}"/>
    <path d="M-7 ${top} Q0 ${top + 7} 7 ${top} Z" fill="#FFFFFF"/>${dots ? `
    <g fill="#FFFFFF" opacity=".85"><circle cx="-7" cy="${top + 17}" r="1.9"/><circle cx="6" cy="${top + 12}" r="1.9"/>
      <circle cx="9" cy="${top + 24}" r="1.9"/><circle cx="-12" cy="${top + 27}" r="1.9"/><circle cx="0" cy="${top + 25}" r="1.9"/></g>` : ''}`;
}

const leg = (x, top, len) => `
  <rect x="${x - 3.75}" y="${top}" width="7.5" height="${len}" rx="3.5" fill="${SKIN}"/>
  <rect x="${x - 3.75}" y="${top + len - 10}" width="7.5" height="7" fill="#FFFFFF"/>
  <ellipse cx="${x + (x < 0 ? -1 : 1)}" cy="${top + len - 1}" rx="7.5" ry="4.2" fill="${SHOE}"/>`;

const GIRL_STAND = `
  <g class="g-stand">
    <rect class="hit" x="-30" y="-104" width="60" height="104"/>
    <g class="leg leg-l">${leg(-7.5, -34, 31)}</g>
    <g class="leg leg-r">${leg(7.5, -34, 31)}</g>
    <path d="M-14 -58 Q-23 -48 -22 -37 M14 -58 Q23 -48 22 -37" stroke="${SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M-13 -62 H13 L24 -30 Q0 -25 -24 -30 Z" fill="${DRESS}"/>
    <path d="M-24 -30 Q0 -25 24 -30 L22.7 -34 Q0 -29 -22.7 -34 Z" fill="${DRESS_DARK}"/>
    ${girlTrim(-62)}${girlHead(-81)}
  </g>`;

// Bankta oturuş: ayak noktası oturağın üstü (kalçanın altı). Dizler yana, öne uzanır; bacaklar
// oturağın önünden sallanır, yere değmez. Önden çizilmiş oturuş ayakta duruyor gibi okunuyordu.
const GIRL_SIT = `
  <g class="g-sit">
    <rect class="hit" x="-30" y="-74" width="68" height="110"/>
    <rect x="16" y="-3" width="7.5" height="29" rx="3.5" fill="#E9B48C"/>
    <rect x="16" y="16" width="7.5" height="7" fill="#F1F1F1"/>
    <ellipse cx="24" cy="25" rx="8" ry="4.2" fill="#C62828"/>
    <path d="M-14 -28 Q-24 -18 -25 -4" stroke="${SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <path d="M-13 -34 H13 L18 -6 H-18 Z" fill="${DRESS}"/>
    <path d="M-19 -10 H28 Q35 -10 35 -3 Q35 4 28 4 H-17 Q-21 4 -21 0 V-6 Q-21 -10 -19 -10 Z" fill="${DRESS}"/>
    <path d="M24 -10 H28 Q35 -10 35 -3 Q35 4 28 4 H24 Z" fill="${DRESS_DARK}"/>
    <rect x="22" y="1" width="7.5" height="29" rx="3.5" fill="${SKIN}"/>
    <rect x="22" y="20" width="7.5" height="7" fill="#FFFFFF"/>
    <ellipse cx="30" cy="29" rx="8" ry="4.2" fill="${SHOE}"/>
    <path d="M14 -30 Q20 -20 20 -10" stroke="${SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${girlTrim(-34)}${girlHead(-53)}
  </g>`;

// Yere çömelmiş, dizlerine sarılmış: bankın altına sığar.
const GIRL_CROUCH = `
  <g class="g-crouch">
    <rect class="hit" x="-30" y="-84" width="60" height="84"/>
    <path d="M-13 -44 H13 L22 -5 Q0 1 -22 -5 Z" fill="${DRESS}"/>
    <path d="M-22 -5 Q0 1 22 -5 L21 -9 Q0 -3 -21 -9 Z" fill="${DRESS_DARK}"/>
    <rect x="-12" y="-28" width="8" height="24" rx="4" fill="${SKIN}"/><rect x="4" y="-28" width="8" height="24" rx="4" fill="${SKIN}"/>
    <rect x="-12" y="-12" width="8" height="6" fill="#FFFFFF"/><rect x="4" y="-12" width="8" height="6" fill="#FFFFFF"/>
    <ellipse cx="-9" cy="-3.5" rx="7.5" ry="4" fill="${SHOE}"/><ellipse cx="9" cy="-3.5" rx="7.5" ry="4" fill="${SHOE}"/>
    <circle cx="-8" cy="-28" r="6.5" fill="${SKIN}"/><circle cx="8" cy="-28" r="6.5" fill="${SKIN}"/>
    <path d="M-13 -40 Q-19 -27 -4 -25 M13 -40 Q19 -27 4 -25" stroke="${SKIN}" stroke-width="7" stroke-linecap="round" fill="none"/>
    ${girlTrim(-44, false)}${girlHead(-62)}
  </g>`;

// ---- Dükkân tentesi: kırmızı-beyaz çizgiler, altı dalgalı. ----
const AWNING = (() => {
  const x0 = 512;
  const n = 8;
  const w = 28;
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${x0 + w * i + w / 2}" cy="304" r="${w / 2}" fill="${i % 2 ? '#FFFFFF' : '#E53935'}"/>`;
  s += `<rect x="${x0}" y="278" width="${n * w}" height="27" fill="#E53935"/>`;
  for (let i = 1; i < n; i += 2) s += `<rect x="${x0 + w * i}" y="278" width="${w}" height="27" fill="#FFFFFF"/>`;
  return `${s}<rect x="${x0 - 4}" y="272" width="${n * w + 8}" height="8" rx="3" fill="#C62828"/>`;
})();

/** Evin pencereleri: çerçeve, haç kayıt, altında çiçek kutusu. */
const houseWindow = (x, y, w, h) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#BFE6FF" stroke="#FFFFFF" stroke-width="5"/>
  <path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="#FFFFFF" stroke-width="3"/>
  <path d="M${x + 6} ${y + 14} l10 -8" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  <g fill="#4CAF50"><ellipse cx="${x + 6}" cy="${y + h + 3}" rx="6" ry="3.5"/><ellipse cx="${x + w - 6}" cy="${y + h + 3}" rx="6" ry="3.5"/></g>
  <g><circle cx="${x + 10}" cy="${y + h + 1}" r="4.5" fill="#F06292"/><circle cx="${x + w / 2}" cy="${y + h}" r="4.5" fill="#FFD54F"/>
    <circle cx="${x + w - 10}" cy="${y + h + 1}" r="4.5" fill="#BA68C8"/></g>
  <rect x="${x - 5}" y="${y + h + 4}" width="${w + 10}" height="9" rx="3" fill="#A1887F"/>`;

/** Araba ve otobüs tekerleği: dönerken göbekteki çarpı görünür. */
const wheel = (cx, cy, r) => `<g class="wheel">
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#263238"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.45}" fill="#B0BEC5"/>
  <path d="M${cx} ${cy - r * 0.45} V${cy + r * 0.45} M${cx - r * 0.45} ${cy} H${cx + r * 0.45}" stroke="#78909C" stroke-width="2.5"/></g>`;

/** Bisiklet tekerleği: telli. */
const bikeWheel = (cx, cy) => `<g class="wheel">
  <circle cx="${cx}" cy="${cy}" r="22" fill="none" stroke="#37474F" stroke-width="5"/>
  <path d="M${cx} ${cy - 20} V${cy + 20} M${cx - 20} ${cy} H${cx + 20} M${cx - 14} ${cy - 14} L${cx + 14} ${cy + 14} M${cx + 14} ${cy - 14} L${cx - 14} ${cy + 14}"
    stroke="#B0BEC5" stroke-width="1.6"/>
  <circle cx="${cx}" cy="${cy}" r="3.5" fill="#78909C"/></g>`;

/** Nesne çizimleri. Anahtar = sözlükteki isim id'si. Sıra = çizim sırası (alttan üste). */
const ART = {
  sun: PARK.sun,

  // Ev: ön kapısı açık. Kapı boşluğu duvarda gerçek bir delik (evenodd), içerisi arka planda;
  // "in the house" diyince taşınan nesne kapıda görünür.
  house: `
    <rect x="228" y="118" width="24" height="44" fill="#B5675C"/>
    <rect x="224" y="111" width="32" height="9" rx="2" fill="#8E4A42"/>
    <path d="M66 196 H286 V400 H66 Z M180 400 V300 Q180 286 194 286 H258 Q272 286 272 300 V400 Z" fill="#FFD59E" fill-rule="evenodd"/>
    <rect x="66" y="204" width="220" height="9" fill="#F0BE82"/>
    <rect x="66" y="390" width="114" height="10" fill="#EDB673"/><rect x="272" y="390" width="14" height="10" fill="#EDB673"/>
    <polygon points="48,208 176,94 304,208" fill="#E2574C"/>
    <g fill="none" stroke="#C94438" stroke-width="3" stroke-linecap="round">
      <path d="M150 132 q8 6 16 0 q8 6 16 0 q8 6 16 0"/>
      <path d="M112 166 q8 6 16 0 q8 6 16 0 M208 166 q8 6 16 0 q8 6 16 0"/>
      <path d="M84 192 q8 6 16 0 q8 6 16 0 q8 6 16 0 M220 192 q8 6 16 0 q8 6 16 0 q8 6 16 0"/>
    </g>
    <path d="M48 208 L176 94 L304 208" fill="none" stroke="#B83A30" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="176" cy="164" r="15" fill="#BFE6FF" stroke="#FFFFFF" stroke-width="4"/>
    <path d="M176 149 V179 M161 164 H191" stroke="#FFFFFF" stroke-width="3"/>
    ${houseWindow(92, 224, 54, 46)}${houseWindow(206, 224, 54, 46)}${houseWindow(92, 302, 54, 46)}
    <path d="M180 400 V300 Q180 286 194 286 H258 Q272 286 272 300 V400" fill="none" stroke="#8D6E63" stroke-width="6"/>
    <path d="M177 289 L156 298 L156 404 L177 401 Z" fill="#2F80ED"/>
    <path d="M160.5 307 L173 302 V340 L160.5 344 Z M160.5 354 L173 350 V392 L160.5 395 Z" fill="#2569C9"/>
    <circle cx="162" cy="348" r="2.6" fill="#FFC83D"/>
    <rect x="172" y="398" width="108" height="9" rx="2" fill="#BCAAA4"/>`,

  shop: `
    <rect x="520" y="236" width="208" height="164" fill="#7FCBA4"/>
    <rect x="512" y="224" width="224" height="16" rx="4" fill="#4E9F7A"/>
    <rect x="572" y="243" width="104" height="28" rx="8" fill="#FFF8E7" stroke="#4E9F7A" stroke-width="3"/>
    <ellipse cx="596" cy="260" rx="12" ry="6.5" fill="#D7A86E"/>
    <path d="M590 256 l-3 6 M597 255 l-3 7 M604 256 l-3 6" stroke="#B98B55" stroke-width="2" stroke-linecap="round"/>
    <path d="M617 259 h18 l-3 8 h-12 z" fill="#E8A87C"/>
    <path d="M615 259 q0 -10 11 -10 q11 0 11 10 z" fill="#F48FB1"/>
    <circle cx="626" cy="248" r="3" fill="#E53935"/>
    <circle cx="655" cy="259" r="7" fill="#E53935"/>
    <path d="M655 252 q1 -4 4 -5" stroke="#5D4037" stroke-width="2" fill="none"/>
    ${AWNING}
    <rect x="534" y="322" width="96" height="60" rx="3" fill="#CFEFFF" stroke="#FFFFFF" stroke-width="5"/>
    <g fill="#FF9800"><circle cx="548" cy="345" r="7"/><circle cx="562" cy="345" r="7"/><circle cx="555" cy="335" r="7"/></g>
    <g fill="#E53935"><circle cx="602" cy="345" r="7"/><circle cx="616" cy="345" r="7"/><circle cx="609" cy="335" r="7"/></g>
    <rect x="536" y="352" width="92" height="4" fill="#FFFFFF"/>
    <g fill="#D7A86E"><ellipse cx="554" cy="373" rx="14" ry="7"/><ellipse cx="584" cy="373" rx="13" ry="7"/><ellipse cx="612" cy="373" rx="13" ry="7"/></g>
    <path d="M579 333 l12 -10 M585 339 l10 -9" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <rect x="520" y="384" width="120" height="16" fill="#5FAF89"/>
    <rect x="646" y="318" width="66" height="82" rx="3" fill="#6D4C41"/>
    <rect x="654" y="326" width="50" height="58" rx="2" fill="#CFEFFF"/>
    <path d="M671 336 l8 -7 l8 7" stroke="#5D4037" stroke-width="1.5" fill="none"/>
    <rect x="665" y="336" width="28" height="13" rx="3" fill="#FFC83D"/>
    <rect x="694" y="352" width="4" height="16" rx="2" fill="#FFC83D"/>
    <rect x="642" y="398" width="74" height="6" rx="2" fill="#BCAAA4"/>`,

  // Parktaki ağaç, biraz küçük, kaldırımda.
  tree: `<g transform="translate(380 420) scale(.8) translate(-167 -455)">${PARK.tree}</g>`,

  // Parktaki bulut, ağacın üstünde.
  cloud: `<g transform="translate(-100 -23)">${PARK.cloud}</g>`,

  // Parktaki kuş, evin bacasında.
  bird: `<g transform="translate(90 -1)">${PARK.bird}</g>`,

  // Durak bankı: uzun, sırtlıklı. Dokunma alanı yalnızca sırtlık hizasında; oturağın altı
  // boş kalsın ki bankın altındakilere dokunulabilsin.
  bench: `
    <rect class="hit" x="748" y="338" width="248" height="62"/>
    <rect x="770" y="344" width="9" height="58" fill="#6D3A1F"/><rect x="965" y="344" width="9" height="58" fill="#6D3A1F"/>
    <rect x="752" y="348" width="240" height="13" rx="5" fill="#A0522D"/>
    <rect x="752" y="367" width="240" height="13" rx="5" fill="#A0522D"/>
    <rect x="766" y="412" width="11" height="44" rx="2" fill="#6D3A1F"/><rect x="967" y="412" width="11" height="44" rx="2" fill="#6D3A1F"/>
    <rect x="748" y="398" width="248" height="8" rx="3" fill="#C06A3C"/>
    <rect x="748" y="404" width="248" height="10" rx="3" fill="#8B4513"/>
    <ellipse cx="771.5" cy="456" rx="9" ry="3" fill="#4E2A14"/><ellipse cx="972.5" cy="456" rx="9" ry="3" fill="#4E2A14"/>`,

  girl: `<g transform="translate(872 400)">${GIRL_SIT}${GIRL_STAND}${GIRL_CROUCH}</g>`,

  // Parktaki köpek, ağacın altında. Bacakları koşarken oynasın diye sınıf eklenir.
  dog: `<g class="dface"><g class="dbody"><g transform="translate(-163 -34)">${PARK.dog.replace('<g fill="#A86B32">', '<g class="dlegs" fill="#A86B32">')}</g></g></g>`,

  // Dükkânın önünde, ayağına dayanmış bisiklet.
  bike: `
    <rect class="hit" x="528" y="386" width="138" height="90"/>
    <path class="kick" d="M590 448 L579 471" stroke="#455A64" stroke-width="4" stroke-linecap="round"/>
    ${bikeWheel(556, 448)}${bikeWheel(634, 448)}
    <path d="M556 448 L590 448 L580 412 Z M580 412 L622 412 L590 448 M622 412 L634 448" stroke="#26A69A" stroke-width="6"
      stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <path d="M580 412 L577 401" stroke="#455A64" stroke-width="4"/>
    <path d="M565 400 Q578 394 591 399 Q585 405 568 404 Z" fill="#5D4037"/>
    <path d="M622 412 L620 398 Q620 393 612 393" stroke="#455A64" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="606" y="390" width="10" height="6" rx="3" fill="#263238"/>
    <path d="M626 399 H656 L651 419 H631 Z" fill="#D7A86E" stroke="#B98B55" stroke-width="2" stroke-linejoin="round"/>
    <path d="M631 406 H652 M636 399 V419 M646 399 V419" stroke="#B98B55" stroke-width="1.5"/>
    <circle cx="590" cy="448" r="6" fill="#455A64"/>
    <path d="M590 448 L598 458" stroke="#455A64" stroke-width="3" stroke-linecap="round"/>
    <rect x="593" y="457" width="11" height="4" rx="1.5" fill="#263238"/>`,

  // Parktaki top, kaldırımda.
  ball: `<circle class="hit" cx="316" cy="450" r="30"/><g transform="translate(-184 -95)">${PARK.ball}</g>`,

  // Araba arka şeritte, sola bakıyor. Fren yapınca arkadaki stop lambası yanar, lastik izi çıkar.
  car: `
    <g class="skid" pointer-events="none" fill="#37474F">
      <rect x="148" y="535" width="30" height="3.5" rx="1.5"/><rect x="234" y="535" width="30" height="3.5" rx="1.5"/>
    </g>
    <path d="M136 488 L157 457 Q161 451 169 451 H227 Q235 451 239 457 L258 488 Z" fill="#E53935"/>
    <path d="M150 486 L165 462 Q167 459 171 459 H194 V486 Z" fill="#BFE6FF"/>
    <path d="M202 486 V459 H224 Q228 459 230 462 L245 486 Z" fill="#BFE6FF"/>
    <path d="M170 480 l12 -14 M210 480 l10 -12" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <path d="M108 520 V502 Q108 487 124 486 H252 Q271 487 272 505 V520 Q272 526 266 526 H114 Q108 526 108 520 Z" fill="#E53935"/>
    <path d="M198 488 V522" stroke="#C62828" stroke-width="2"/>
    <rect x="205" y="495" width="11" height="3.5" rx="1.5" fill="#B71C1C"/><rect x="160" y="495" width="11" height="3.5" rx="1.5" fill="#B71C1C"/>
    <ellipse cx="112" cy="499" rx="4" ry="6" fill="#FFF59D"/>
    <rect x="266" y="494" width="6" height="12" rx="2" fill="#B71C1C"/>
    <g class="brake" pointer-events="none">
      <circle cx="270" cy="500" r="13" fill="#FF1744" opacity=".35"/><rect x="265" y="493" width="8" height="14" rx="2" fill="#FF1744"/>
    </g>
    <rect x="104" y="516" width="18" height="7" rx="3" fill="#90A4AE"/><rect x="258" y="516" width="18" height="7" rx="3" fill="#90A4AE"/>
    ${wheel(150, 522, 15)}${wheel(236, 522, 15)}`,

  // Otobüs ön şeritte, sağa bakıyor: kızın beklediği otobüs.
  bus: `
    <g class="skid" pointer-events="none" fill="#37474F">
      <rect x="712" y="587" width="32" height="3.5" rx="1.5"/><rect x="880" y="587" width="32" height="3.5" rx="1.5"/>
    </g>
    <rect x="738" y="458" width="66" height="12" rx="4" fill="#E0A100"/>
    <rect x="690" y="466" width="260" height="106" rx="16" fill="#FFC83D"/>
    <rect x="690" y="540" width="260" height="32" rx="12" fill="#F2AE1C"/>
    <rect x="690" y="526" width="260" height="10" fill="#FFFFFF"/>
    <g fill="#BFE6FF"><rect x="704" y="480" width="46" height="36" rx="6"/><rect x="758" y="480" width="46" height="36" rx="6"/><rect x="812" y="480" width="40" height="36" rx="6"/></g>
    <rect x="862" y="480" width="36" height="84" rx="4" fill="#BFE6FF" stroke="#E0A100" stroke-width="3"/>
    <path d="M880 482 V562" stroke="#E0A100" stroke-width="3"/>
    <path d="M908 476 H934 Q948 476 948 490 V530 H908 Z" fill="#BFE6FF"/>
    <path d="M712 506 l14 -18 M766 506 l14 -18 M820 506 l12 -16 M916 516 l18 -26" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <circle cx="941" cy="552" r="6" fill="#FFF59D"/>
    <rect x="690" y="544" width="7" height="16" rx="2" fill="#B71C1C"/>
    <g class="brake" pointer-events="none">
      <circle cx="693" cy="552" r="14" fill="#FF1744" opacity=".35"/><rect x="689" y="544" width="9" height="16" rx="2" fill="#FF1744"/>
    </g>
    <path d="M720 572 A24 24 0 0 1 768 572 Z M888 572 A24 24 0 0 1 936 572 Z" fill="#8D6E2F"/>
    <rect x="684" y="565" width="16" height="8" rx="3" fill="#90A4AE"/><rect x="940" y="565" width="16" height="8" rx="3" fill="#90A4AE"/>
    ${wheel(744, 570, 19)}${wheel(912, 570, 19)}`,
};

/** Arka plandaki uzak binaların pencereleri. */
const windows = (x0, y0, cols, rows, dx, dy) => {
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<rect x="${x0 + c * dx}" y="${y0 + r * dy}" width="12" height="16" rx="2"/>`;
  return s;
};

const BACKGROUND = `
  <rect width="1000" height="600" fill="#BFE6FF"/>
  <rect x="296" y="214" width="84" height="190" fill="#D3E4F1"/>
  <rect x="430" y="172" width="96" height="232" fill="#C9DDEE"/>
  <rect x="686" y="200" width="92" height="204" fill="#D3E4F1"/>
  <g fill="#E8F2FA">${windows(308, 230, 3, 4, 24, 36)}${windows(444, 190, 3, 6, 28, 34)}${windows(700, 216, 3, 5, 26, 34)}</g>
  <g fill="#7CC36A"><circle cx="8" cy="380" r="28"/><circle cx="44" cy="372" r="30"/><circle cx="74" cy="386" r="20"/></g>
  <g fill="#6AB35A"><circle cx="20" cy="396" r="18"/><circle cx="56" cy="394" r="16"/></g>
  <g transform="translate(84 0)">
    <rect x="94" y="284" width="96" height="118" fill="#F4DDB8"/>
    <polygon points="94,284 112,302 112,374 94,402" fill="#D2A97F"/>
    <polygon points="190,284 172,302 172,374 190,402" fill="#D2A97F"/>
    <polygon points="94,402 112,374 172,374 190,402" fill="#A8744E"/>
    <path d="M100 394 H184 M106 384 H178" stroke="#946240" stroke-width="2"/>
    <rect x="150" y="314" width="18" height="15" fill="#90CAF9" stroke="#8D6E63" stroke-width="2.5"/>
    <rect x="116" y="352" width="22" height="22" rx="2" fill="#C98B5A"/>
  </g>
  <path d="M502 404 V232 Q502 216 488 216" stroke="#546E7A" stroke-width="6" fill="none"/>
  <path d="M476 214 h24 l-4 10 h-16z" fill="#455A64"/>
  <ellipse cx="488" cy="225" rx="7" ry="3" fill="#FFE082"/>
  <rect x="494" y="396" width="16" height="10" rx="2" fill="#455A64"/>
  <rect x="754" y="306" width="234" height="96" fill="#E6F5FD"/>
  <path d="M762 316 l22 -22 M776 330 l36 -36" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".9" transform="translate(0 24)"/>
  <rect x="746" y="296" width="8" height="160" fill="#78909C"/><rect x="988" y="296" width="8" height="160" fill="#78909C"/>
  <rect x="736" y="288" width="264" height="14" rx="4" fill="#546E7A"/>
  <rect x="757" y="272" width="6" height="18" fill="#78909C"/>
  <circle cx="760" cy="262" r="19" fill="#1E88E5" stroke="#FFFFFF" stroke-width="3"/>
  <rect x="749" y="252" width="22" height="15" rx="4" fill="#FFFFFF"/>
  <rect x="752" y="255" width="7" height="5" rx="1" fill="#1E88E5"/><rect x="761" y="255" width="7" height="5" rx="1" fill="#1E88E5"/>
  <circle cx="754" cy="268" r="2.5" fill="#FFFFFF"/><circle cx="766" cy="268" r="2.5" fill="#FFFFFF"/>
  <rect x="0" y="400" width="1000" height="80" fill="#E8E1D3"/>
  <path d="M0 440 H1000" stroke="#D8CFBE" stroke-width="2"/>
  <path d="${Array.from({ length: 15 }, (_, i) => `M${30 + i * 70} 400 V440 M${65 + i * 70} 440 V478`).join(' ')}" stroke="#D8CFBE" stroke-width="2"/>
  <ellipse cx="380" cy="421" rx="38" ry="7" fill="#A88B6E"/>
  <rect x="0" y="476" width="1000" height="4" fill="#F3EEE4"/>
  <rect x="0" y="480" width="1000" height="10" fill="#C9BFAC"/>
  <rect x="0" y="490" width="1000" height="110" fill="#6F7C85"/>
  <g fill="#FFFFFF" opacity=".9">${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 90 + 14}" y="541" width="46" height="5" rx="2"/>`).join('')}</g>`;

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evinde iki nesne var: kız bankın üstünde (bank:on 0. sıra, ayağı oturağın tam ortası),
 * köpek ağacın altında (tree:under 0. sıra). Sonradan gelenler 1. sırada (bir adım solda).
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    girl: { foot: [872, 400], h: 101 },
    dog: { foot: [450, 458], h: 82 },
    ball: { foot: [316, 474], h: 48 },
    bike: { foot: [595, 472], h: 81 },
  },
  spots: {
    'house:in': { at: [226, 393], z: 'back', scale: 0.62, spread: 60 },
    'house:behind': { at: [64, 388], z: 'back', scale: 0.66, spread: 56 },
    'bench:on': { at: [872, 400], z: 'front', maxH: 60, spread: 110 },
    'bench:under': { at: [828, 456], z: 'back', scale: 0.55, spread: 80 },
    'tree:under': { at: [450, 458], z: 'front', spread: 90 },
  },
};

export const STREET_SVG = buildSceneSvg({ id: 'street', label: 'Sokak', background: BACKGROUND, art: ART });
