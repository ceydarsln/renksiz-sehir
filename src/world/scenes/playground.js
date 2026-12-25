// @ts-check
// Oyun parkı sahnesi. Güneşli bir öğleden sonra: çitle çevrili çimenlikte bir kaydırak, bir salıncak,
// bir tahterevalli, önde kum havuzu ve yağmurdan kalmış bir su birikintisi; gökte uçurtma.
// Parktan tanıdıklar (güneş, uçurtma, kedi, köpek, top) burada oyun oynar: kedi kaydırağın
// tepesinde, köpek kum havuzunda, top birikintide. Kız salıncakta oturur, çocuk arkasında itmeye hazır.
// Kuralları src/core/slots/playground.js'te, hareketleri styles/playground.css'te.
import { buildSceneSvg } from './build.js';
import { ART as park } from './park.js';

/** Bir çizimi (x, y)'ye taşır, ölçekler, döndürür. */
const at = (x, y, scale, art, rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">${art}</g>`;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const mirror = (art) => art + `<g transform="scale(-1 1)">${art}</g>`;

// ---- Çocuklar: önden çizilmiş, yerel koordinatta ayak (0, 98). İki duruşları var. ----
// Ayakta (p-stand) ayakları ayak noktasında; oturuşta (p-sit) kalçası ayak noktasında, gövde 24 birim
// aşağıda ve bacaklar oturağın önünden sarkar. Hangisinin görüneceğini styles/playground.css seçer.
// Kollar ayrı gruplar (arm-l, arm-r): itmek, fırlatmak ve zıplamak için omuzdan döner.
const eyes = mirror(
  '<ellipse cx="13" cy="-3" rx="3.2" ry="4.7" fill="#31263a"/><circle cx="14" cy="-5" r="1.2" fill="white"/><ellipse cx="21" cy="5" rx="5" ry="3" fill="#ef7d73" opacity=".65"/>',
);
const smile = '<path d="M-6 8q6 8 12 0" fill="none" stroke="#4b2a35" stroke-width="2.6" stroke-linecap="round"/>';
const SIT = 24;

/**
 * @param {string} coat  Mont rengi (şapka da aynı renk)
 * @param {{dark?: boolean, hand?: string}} [o]  dark: koyu ten, örgü topuz; hand: sol elde saklı bir parça
 */
function kid(coat, { dark = false, hand = '' } = {}) {
  const skin = dark ? '#ae6349' : '#ffbf8a';
  const hair = dark ? '#31233a' : '#5d3026';
  const upper = `
    ${dark ? '<g fill="#31233a"><circle cx="-34" cy="-18" r="16"/><circle cx="34" cy="-18" r="16"/></g>' : ''}
    <g class="arm-l" style="transform-origin:-20px 38px"><path d="M-20 38L-33 51L-42 43" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-43" cy="41" r="7" fill="${skin}"/></g>
    <path d="M-18 20Q0 12 18 20L31 73Q0 81-31 73Z" fill="${coat}"/>
    <path d="M0 30V74M-25 54l12 4M24 54l-12 4" stroke="#422339" opacity=".3" stroke-width="2.5"/>
    <g fill="#fff2ce"><circle cx="5" cy="39" r="2.5"/><circle cx="5" cy="50" r="2.5"/><circle cx="5" cy="61" r="2.5"/></g>
    <path d="M-23 24Q0 34 23 24" fill="none" stroke="#df5547" stroke-linecap="round" stroke-width="9"/>
    <path d="M-32 14Q-43-40 0-42Q47-42 33 14Q0 35-32 14" fill="${hair}"/>
    <ellipse cy="-1" rx="32" ry="27" fill="${skin}"/>
    <path d="M-32-4Q-35-36 2-33Q32-35 33-5Q14-10 7-20Q1-8-15-7L-11-15Q-22-6-32-4" fill="${hair}"/>
    ${eyes}${smile}
    ${dark ? '' : `<path d="M-38-8Q-32-49 2-47Q34-46 39-12Q0-22-38-8" fill="${coat}"/>
    <path d="M-39-7Q0-22 41-10" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><path d="M-19-25Q-11-39 3-39" stroke="#fff1af" stroke-width="4" fill="none" stroke-linecap="round"/>`}
    <g class="arm-r" style="transform-origin:18px 37px"><path d="M18 37L39 49L48 42" fill="none" stroke="${coat}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="42" r="8" fill="${skin}"/></g>
    ${hand}`;
  const legs = mirror('<path d="M12 61L16 92" stroke="#263b52" stroke-width="13" stroke-linecap="round"/><path d="M9 83h15v6q12 0 9 9H9Z" fill="#c14b43"/><path d="M9 97h24" stroke="#623446" stroke-width="3"/>');
  const dangle = mirror('<path d="M12 92L14 113" stroke="#263b52" stroke-width="13" stroke-linecap="round"/><path d="M9 110h15v6q12 0 9 9H9Z" fill="#c14b43"/><path d="M9 124h24" stroke="#623446" stroke-width="3"/>');
  return `
    <rect class="hit" x="-46" y="-50" width="92" height="150"/>
    <g class="p-stand">${legs}<g class="upper">${upper}</g></g>
    <g class="p-sit">${dangle}<g transform="translate(0 ${SIT})"><g class="upper">${upper}</g></g></g>`;
}

/** Su birikintisindeki birinin ayağında halka; yalnızca birikintideyken görünür (styles/playground.css). */
const ripple = (x, y, rx) => `<g class="ripple" pointer-events="none">
  <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.22}" fill="#62bddd" opacity=".85"/>
  <ellipse cx="${x}" cy="${y}" rx="${rx * 0.8}" ry="${rx * 0.16}" fill="none" stroke="#d2f9fc" stroke-width="3"/></g>`;

/** Su sıçrantısı: zıplayan ya da kazanın ayağından. Saklı başlar. */
const splash = `<g class="splash" pointer-events="none" fill="#4eafe6">${many(7, (i) => `<circle cx="${(i - 3) * 12}" cy="${-2 - (i % 3) * 6}" r="${4 + (i % 3)}"/>`)}</g>`;
const disc = '<ellipse rx="29" ry="7" fill="#d33565"/><ellipse cy="-3" rx="27" ry="6" fill="#ff7897"/><ellipse cy="-3" rx="15" ry="3" fill="#ffcc5c"/>';

const tree = `<rect x="-8" y="-95" width="16" height="96" rx="6" fill="#9a573e"/>
  <g fill="#46895b"><circle cx="-25" cy="-103" r="37"/><circle cx="18" cy="-110" r="40"/></g>
  <circle cy="-140" r="38" fill="#6ca553"/><ellipse cx="-11" cy="-152" rx="13" ry="10" fill="#92c768"/>`;

const BACKGROUND = `
  <rect width="1000" height="600" fill="#b9e7f6"/>
  ${at(5, 15, 0.36, park.cloud)}${at(201, 3, 0.72, park.cloud)}${at(521, 97, 0.34, park.cloud)}
  <path d="M0 297Q184 146 360 261T729 243Q884 181 1000 217V600H0" fill="#91c97e"/>
  <path d="M0 296Q233 261 445 313T1000 284V600H0" fill="#b4d985"/>
  <path d="M-6 417Q224 321 520 410T1008 382V450Q788 550 478 461T-6 500" fill="#f3d398"/>
  ${[10, 308, 642, 918, 986].map((x, i) => at(x, 303, 0.62 + (i % 3) * 0.22, tree)).join('')}
  <g fill="#ffecba"><rect y="262" width="1000" height="8"/><rect y="295" width="1000" height="8"/>
    ${many(34, (i) => `<path d="M${i * 31} 319v-66l7-9 7 9v66Z"/>`)}
  </g>
  ${many(36, (i) => at((i * 157 + 51) % 998, 331 + ((i * 113) % 257), 0.5 + 0.17 * (i % 3), '<path d="M-8-9L0 0L6-12" stroke="#73af52" stroke-width="4" fill="none" stroke-linecap="round"/>'))}
  <ellipse cx="229" cy="378" rx="175" ry="16" fill="#728846" opacity=".25"/>
  <ellipse cx="531" cy="393" rx="121" ry="13" fill="#728846" opacity=".25"/>
  <ellipse cx="819" cy="407" rx="153" ry="13" fill="#728846" opacity=".25"/>`;

/** Nesne çizimleri. Sıra = çizim sırası (alttan üste). Taşınanların hepsi bir "ride" grubunda:
 * salıncakta sallanmak, tahterevallide inip kalkmak ve altında ezilmek ona uygulanır. */
const ART = {
  // Parktaki güneş, aynı köşede. Parlayınca birikinti ışıldar.
  sun: park.sun,

  // Parktaki uçurtma, salıncağın üstünde.
  kite: at(340, -20, 0.85, park.kite),

  // Kaydırak: merdiven solda, tepesinde korkuluklu bir platform, oluk sağa iner.
  slide: `
    <g stroke="#167984" stroke-linecap="round"><path d="M85 372L146 179H229V378M144 183V147Q144 120 161 120H217Q233 120 233 142V180" fill="none" stroke-width="13"/>
    <path d="M99 334H165M109 301H174M120 268H182M130 235H189M139 202H197" stroke-width="9"/>
    <path d="M153 372L207 181" stroke-width="12"/></g>
    <path d="M140 179H229C252 185 280 350 368 352H389" fill="none" stroke="#da5039" stroke-width="35" stroke-linecap="round"/>
    <path d="M140 169H229C252 175 280 340 368 342H389" fill="none" stroke="#ff9c38" stroke-width="20" stroke-linecap="round"/>
    <path d="M146 164H227C250 170 278 334 368 337H389" fill="none" stroke="#ffe17a" stroke-width="5" stroke-linecap="round"/>`,

  // Parktaki kedi, kaydırağın tepesinde.
  cat: `<g class="ride">${at(-285, -255, 1, park.cat)}${ripple(213, 160, 44)}</g>`,

  // Çocuk salıncağın arkasında (salıncağın bacağı önünden geçer), itmeye hazır.
  boy: `<g class="ride">${at(454, 294, 0.86, kid('#ffb528'))}${ripple(454, 378, 34)}${at(454, 377, 1, splash)}</g>`,

  // Salıncak: iki ayaklı çerçeve, ip ve oturak (ropes) üst çubuktan (534, 155) sallanır.
  swing: `
    <path d="M413 391L458 155H608L652 391M491 391L458 155M563 391L608 155" stroke="#317ead" stroke-width="14" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M426 155H638" stroke="#f05541" stroke-width="19" stroke-linecap="round"/>
    <g class="ropes"><path d="M503 155V325M565 155V325" stroke="#725339" stroke-width="5" fill="none"/>
    <g fill="#ffe47d"><circle cx="503" cy="155" r="6"/><circle cx="565" cy="155" r="6"/></g>
    <rect x="493" y="319" width="82" height="15" rx="7" fill="#dc5247"/></g>`,

  // Kız salıncakta oturur; sol elinde (köpeğe bakan yanda) saklı bir frizbi, fırlatınca görünür.
  girl: `<g class="ride">${at(534, 248, 0.72, kid('#e9638f', { dark: true, hand: at(-43, 41, 1, `<g class="frisbee" pointer-events="none">${disc}</g>`) }))}${ripple(534, 319, 30)}</g>`,

  // Tahterevalli: boşken sol ucu yerde (plank -22°); biri binince ağırlığıyla sağa devrilir.
  seesaw: `
    <path d="M785 404L824 325L864 404Z" fill="#2c899f"/>
    <g class="plank"><rect x="684" y="316" width="282" height="19" rx="9" fill="#e67935"/>
    <path d="M735 315V289M914 315V289" stroke="#3f697b" stroke-width="9" stroke-linecap="round"/>
    <path d="M724 289h23M903 289h23" stroke="#d84a43" stroke-width="9" stroke-linecap="round"/>
    <path d="M692 315h34M924 315h34" stroke="#e34c47" stroke-width="12" stroke-linecap="round"/></g>
    <circle cx="824" cy="326" r="11" fill="#fff1aa"/>`,

  // Kum havuzu: tahta çerçeve, kum, bir tepecik, kova ve kürek.
  sandbox: `
    <path d="M65 467H303L370 545V567H28V545Z" fill="#a45737"/>
    <path d="M65 460H303L370 545H28Z" fill="#df8642"/>
    <path d="M78 473H297L343 532H53Z" fill="#ffe09d"/>
    <path d="M82 517q19-48 52 0Z" fill="#f8c463"/>
    <g fill="#f2b865">${many(22, (i) => `<circle cx="${80 + ((i * 97) % 211)}" cy="${480 + ((i * 59) % 50)}" r="2"/>`)}</g>
    <rect x="27" y="535" width="344" height="16" rx="7" fill="#f6a554"/>
    <path d="M280 483l8 38h28l6-38" fill="#e45342"/><ellipse cx="301" cy="483" rx="21" ry="6" fill="#b13b3b"/>
    <path d="M281 481q20-44 40 0" fill="none" stroke="#468eaa" stroke-width="5"/>`,

  // Parktaki köpek, sola dönmüş, kum havuzunda. Kazarken arkasına kum (birikintide su) sıçrar;
  // yakalarken ağzına bir frizbi gelir.
  dog: `<g class="ride">${at(818, 26, 1, `<g transform="scale(-1 1)">${park.dog}</g>`)}
    ${ripple(208, 518, 52)}
    ${at(130, 480, 1, `<g class="caught" pointer-events="none">${disc}</g>`)}
    ${at(284, 526, 1, splash)}
    <g class="sand" fill="#ebae52" pointer-events="none">${many(7, (i) => `<circle cx="${236 + i * 4}" cy="${508 + (i % 3) * 3}" r="${3 + (i % 4)}" style="--d:${0.07 * i}s"/>`)}</g></g>`,

  // Yağmurdan kalmış su birikintisi; ışıltıları güneş parlayınca yanıp söner.
  puddle: `<path d="M612 511Q620 477 701 492Q741 458 800 482Q897 469 892 501Q979 524 904 554Q847 570 797 554Q682 581 667 550Q567 548 612 511" fill="#62bddd"/>
    <path class="glint" d="M638 513q48-14 84-8M855 541l36-6M719 540q32 8 54 2" stroke="#d2f9fc" stroke-width="5" fill="none" stroke-linecap="round"/>`,

  // Parktaki top, birikintinin içinde.
  ball: `<g class="ride">${at(277, -35, 1, park.ball)}${ripple(777, 532, 30)}</g>`,
};

export const SVG = buildSceneSvg({ id: 'playground', label: 'Oyun parkı', background: BACKGROUND, art: ART });

/**
 * Cümle tezgâhı yerleşimi; alanların anlamı park.js'teki LAYOUT'ta.
 * Evde: kız salıncakta (swing:on, ayağı oturağın üstü), çocuk salıncağın arkasında, kedi kaydırağın
 * tepesinde, köpek kum havuzunda, top birikintide; hepsi kendi yerinin 0. sırası.
 * Kaydırak, salıncak ve tahterevallinin üstü sabit ölçekli: oradaki hareketler (kayma, sallanma,
 * inip kalkma) her taşınan için aynı uzunlukta olsun (styles/playground.css bu ölçeklerle hesaplı).
 * Tahterevallinin üstü, boşken yukarıda duran sağ oturaktır; binen oraya oturur, sonra tahterevalli
 * ağırlığıyla devrilir ve binen (ride grubu) oturakla birlikte aşağı iner.
 * @type {import('../engine/scene.js').Layout}
 */
export const LAYOUT = {
  movers: {
    girl: { foot: [534, 319], h: 107 },
    boy: { foot: [454, 379], h: 126 },
    dog: { foot: [205, 518], h: 82 },
    cat: { foot: [205, 160], h: 53 },
    ball: { foot: [777, 534], h: 48 },
  },
  spots: {
    'slide:on': { at: [205, 160], z: 'front', scale: 0.75, spread: 51 },
    'slide:under': { at: [253, 378], z: 'front', maxH: 64, spread: 55 },
    'swing:on': { at: [534, 319], z: 'front', scale: 0.8, spread: 44 },
    'swing:behind': { at: [454, 379], z: 'back', maxH: 126, spread: 60 },
    'seesaw:on': { at: [926, 267], z: 'front', scale: 0.6, spread: 52 },
    'seesaw:under': { at: [909, 408], z: 'back', maxH: 45, spread: 40 },
    'sandbox:in': { at: [205, 518], z: 'front', maxH: 99, spread: 73 },
    'puddle:in': { at: [777, 534], z: 'front', maxH: 96, spread: 76 },
  },
  durations: { 'act-play': 3000, 'act-push': 2400, 'act-throw': 2100, 'act-catch': 1800 },
};
