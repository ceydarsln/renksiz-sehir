// Küçük bir kukla tiyatrosu. Her perde aynı çerçevenin içinde kendi dekorunu ve oyuncularını kurar.
import { at, bag, kid, pet, props } from './puppets.js';

const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const pair = (art) => art + `<g transform="translate(960 0) scale(-1 1)">${art}</g>`;
const moving = (name, art, delay = 0) => `<g class="motion ${name}" style="animation-delay:${delay}s">${art}</g>`;
const shadow = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="12" fill="#242039" opacity=".24"/>`;
const star = '<path d="M0-9Q1 0 7 0Q1 1 0 9Q-1 0-7 0Q-1-1 0-9" fill="#fff2a5"/>';
const defs = `<defs>
  <linearGradient id="velvet" x2="1" y2="0"><stop stop-color="#5f132d"/><stop offset=".38" stop-color="#aa2544"/><stop offset=".7" stop-color="#db4252"/><stop offset="1" stop-color="#8d193a"/></linearGradient>
  <linearGradient id="valance" x2="0" y2="1"><stop stop-color="#70162e"/><stop offset=".55" stop-color="#bb2e47"/><stop offset="1" stop-color="#e45454"/></linearGradient>
  <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#284478"/><stop offset=".65" stop-color="#68b7c6"/><stop offset="1" stop-color="#ffc68f"/></linearGradient>
  <linearGradient id="day" x2="0" y2="1"><stop stop-color="#5fb7d5"/><stop offset=".85" stop-color="#ffefc0"/></linearGradient>
  <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#c2846c"/><stop offset="1" stop-color="#fad8a1"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#ffee99" stop-opacity=".83"/><stop offset="1" stop-color="#ffde75" stop-opacity="0"/></radialGradient>
  <pattern id="paper-stripe" width="34" height="10" patternUnits="userSpaceOnUse"><rect width="13" height="10" fill="#fff3cb" opacity=".15"/></pattern>
</defs>`;

const frame = `<g>
  <rect y="450" width="960" height="60" fill="#7d3b38"/><path d="M0 452H960V478H0Z" fill="#bd724a"/>
  ${many(20,i=>`<path d="M${i*55-65} 477l${(10-i)*6} -25" stroke="#9f583e" stroke-width="2"/>`)}
  <path d="M0 478H960" stroke="#e6a162" stroke-width="5"/>
  <path d="M0 486H960V511H0Z" fill="#582332"/>
  ${many(18,i=>at(21+i*54,498,1,'<circle r="9" fill="#953e36"/><circle r="5" fill="#ffdf83"/><circle r="3" fill="#fff5c7"/>'))}
  ${pair(`<path d="M0 0H190Q170 191 69 313Q112 361 119 451Q71 480 0 454Z" fill="#411934" opacity=".45"/>
  <path d="M0 0H174Q152 193 61 305Q99 350 112 448Q84 474 0 448Z" fill="url(#velvet)" stroke="#701a36" stroke-width="4"/>
  <path d="M155 4Q123 200 48 297Q104 181 100 0M47 4Q52 100 16 275Q77 162 81 3M36 304Q75 382 76 456L45 457Q49 392 36 304M10 312Q29 419 21 454H0V310" fill="#78152f" opacity=".82"/>
  <path d="M124 41Q104 195 51 270M43 345Q64 408 61 448" fill="none" stroke="#ee6260" stroke-width="6" opacity=".62"/>
  <path d="M-4 283L61 299Q68 306 57 318L-4 303Z" fill="#ffcc61" stroke="#9e5230" stroke-width="3"/>
  <path d="M4 291L54 304Q87 321 79 356" fill="none" stroke="#ffe299" stroke-width="5"/>
  <path d="M79 348l-12 30q12 6 25 0Z" fill="#f4ad3d"/><circle cx="79" cy="349" r="7" fill="#ffe790"/>`)}
  <path d="M0 0H960V40Q826 154 682 52Q480 145 278 52Q139 154 0 40Z" fill="#481631" opacity=".35"/>
  ${pair(`<path d="M-8-4H330Q227 113 112 90Q36 80-8 40Z" fill="url(#valance)" stroke="#f6b959" stroke-width="5"/>
  <path d="M20 0Q129 143 304 0Q128 105 57 0M54 0Q126 95 272 0" fill="#771c35" opacity=".62"/>`)}
  <path d="M182-8H778Q480 167 182-8Z" fill="url(#valance)" stroke="#ffcf70" stroke-width="5"/>
  <path d="M255 0Q474 145 712 0Q477 111 309 0M322 0Q480 91 681 0" fill="#801d39" opacity=".64"/>
  ${at(480,47,1.8,'<path fill="#ffce68" d="M0-13L4-4L14-4L6 3L9 13L0 7L-9 13L-6 3L-14-4L-4-4Z"/>')}
</g>`;

const cloud = '<path d="M-73 8Q-73-13-44-10C-40-48 7-46 17-23Q46-33 49-9Q76-11 76 8Q69 16 49 16H-49Q-74 16-73 8" fill="#fdf8e6"/>';
const lamp = `<path d="M0 0V167M-15 167H15" stroke="#153854" stroke-width="10" stroke-linecap="round"/>
  <circle r="73" fill="url(#light)"/><path d="M-16-21H16L11 11H-11Z" fill="#ffe7a1" stroke="#223750" stroke-width="5"/>
  <path d="M-22-21L0-43L22-21" fill="#223750"/><circle cy="-42" r="4" fill="#ffd260"/>`;
function town(rain) {
  const house = (i) => {
    const h = [111,136,96,130,91,112,83][i%7];
    return at(45+i*89,418-h,1,`<rect width="87" height="${h}" fill="${['#486891','#427a90','#50618b','#355979'][i%4]}"/>
      <path d="M-4 1L42-32L91 1Z" fill="#2e456a"/><rect x="58" y="-30" width="10" height="21" fill="#2e456a"/>
      ${many(9,j=>`<rect x="${10+j%3*25}" y="${12+Math.floor(j/3)*28}" width="12" height="17" rx="2" fill="${(i+3*j)%5<2?'#ffda85':'#2b4d6b'}"/>`)}`);
  };
  return `<rect width="960" height="460" fill="url(#dusk)"/>
    <circle cx="712" cy="140" r="104" fill="url(#light)"/><circle cx="712" cy="140" r="39" fill="#fff1be"/>
    ${many(45,i=>at(88+(i*219)%788,78+(i*43)%177,.2+i%4*.13,star))}
    <g opacity=".34">${at(245,165,1.8,cloud)}${at(671,206,1.52,cloud)}${at(451,122,1,cloud)}</g>
    ${many(10,house)}
    ${pair(`<path d="M90 386Q106 342 135 354Q182 288 202 350Q248 367 242 404H90" fill="#215065"/><path d="M145 359Q132 289 183 269Q218 237 229 299Q242 337 206 356Z" fill="#296278"/>
    <path d="M184 405V301M185 343l-19-22M185 330l21-20" fill="none" stroke="#1d4159" stroke-width="8" stroke-linecap="round"/>`)}
    <rect y="395" width="960" height="61" fill="#326078"/>
    ${many(26,i=>`<rect x="${93+i*137%756}" y="${403+i*29%47}" width="${20+i%5*11}" height="3" rx="1.5" fill="${i%3?'#6bafbc':'#f1b687'}" opacity=".65"/>`)}
    ${pair(at(152,260,.91,lamp))}
    ${rain ? many(105,i=>at(80+i*283%830,30+i*177%420,1,moving('downpour','<path d="M0 -52l-10 29" stroke="#c2ecff" stroke-width="3" stroke-linecap="round" opacity=".78"/>',-i*.137))) : ''}
    ${shadow(480,435,102)}`;
}
const umbrella = `<path d="M0-9V140q0 23 15 16q9-3 7-12" fill="none" stroke="#573443" stroke-width="7" stroke-linecap="round"/>
  <g class="motion canopy"><path d="M-133 31C-119-72 119-72 133 31Q101 3 68 31Q33 3 0 31Q-33 3-68 31Q-101 3-133 31" fill="#f45b48"/>
  <path d="M0-45Q-58-39-68 31Q-33 3 0 31M0-45Q57-39 68 31Q98 3 133 31Q118-42 0-45" fill="#ff9a56"/>
  <circle cy="-46" r="6" fill="#5e3642"/></g>`;
const child = (x, pose, dark = false) => at(x,288,1.47,kid(dark?'#5bb9a5':'#ffc33d',pose,dark));
function weather(literal) {
  const animals = [[260,190,1.18,-21],[405,135,.85,18],[583,166,1.07,24],[710,264,1.1,-23],[335,294,.76,21],[605,326,.72,-20]];
  return town(!literal) + (literal ? animals.map(([x,y,s,a],i)=>at(x,y,s,moving('tumble', pet(i%2===0, ['#ffa745','#faf5db','#fff1da','#eba86a','#e9edef','#fff3dc'][i]),-i*.69),a)).join('') : at(532,185,1.18,umbrella)) +
    child(480,literal?'watch':'umbrella');
}

function meadow() {
  return `<rect width="960" height="460" fill="url(#day)"/><circle cx="696" cy="159" r="51" fill="#fff2ac"/>
  ${at(240,153,1,cloud)}${at(660,204,1.35,cloud)}${at(483,120,.7,cloud)}
  <path d="M0 393Q113 121 442 345Q680 165 960 310V460H0Z" fill="#70ac89"/>
  <path d="M0 368Q242 306 536 389Q746 312 960 306V462H0Z" fill="#a7ca73"/>
  <path d="M80 430Q461 344 880 396L917 457H80Z" fill="#e6bd71"/>
  ${many(24,i=>at(110+i*173%749,363+i*147%61,.36+i%4*.12,star))}`;
}
function room() {
  return `<rect width="960" height="460" fill="url(#wall)"/><rect width="960" height="460" fill="url(#paper-stripe)"/>
  ${pair(`<rect x="162" y="118" width="140" height="175" rx="65" fill="url(#dusk)" stroke="#fff0c9" stroke-width="12"/>
    <path d="M232 118V294M162 204H302" stroke="#fff0c9" stroke-width="8"/>
    ${at(201,175,1.5,star)}${at(276,250,1,star)}`)}
  <rect y="374" width="960" height="86" fill="#b66c50"/><path d="M0 374H960" stroke="#ffdd9e" stroke-width="13"/>
  <ellipse cx="480" cy="426" rx="300" ry="28" fill="#517f80"/><ellipse cx="480" cy="426" rx="277" ry="21" stroke="#f9c97d" stroke-width="3" fill="none"/>`;
}
const art = {
  rain: weather,
  pigs: (literal) => meadow() + child(370,'watch') + (literal ?
    at(558,193,2.22,moving('drift',props.pigs),-8) + at(683,301,1.25,moving('drift',props.pigs,-2),15) + at(251,199,1.13,moving('drift',props.pigs,-1),-18)
    : at(595,230,2,`<circle cx="-74" cy="55" r="6" fill="#fff9e9"/><circle cx="-57" cy="43" r="10" fill="#fff9e9"/><ellipse rx="89" ry="63" fill="#fff9e9"/>${props.pigs}<path d="M-50-45L50 45M-50 45L50-45" stroke="#d84242" stroke-width="9" stroke-linecap="round" opacity=".9"/>`)),
  cake: (literal) => room() + (literal ? shadow(480,397,175) + at(480,300,3.38,moving('reveal',props.cake)) + at(295,194,2,star) + at(661,265,2.7,star) :
    child(304,'smile') + at(570,254,1.22,`<rect x="-124" y="-89" width="248" height="182" rx="15" fill="#fff7da" stroke="#945d41" stroke-width="8"/>
    <path d="M-110-76H0V-38C-38-62-38 0 0-22V0H-110Z" fill="#f8b63b"/>
    <path d="M-110 0H0V76H-110Z" fill="#56ab97"/><path d="M0 0H110V76H0V45C-40 58-40 6 0 26Z" fill="#3186aa"/>
    ${moving('fit-piece','<path d="M0-76H110V0H0V-22C-38 0-38-62 0-38Z" fill="#e45c4c"/>')}${at(117,-95,2,star)}`)),
  horses: (literal) => meadow() + (literal ? `<path d="M315 306Q484 428 594 295M326 305Q559 362 740 287" stroke="#623744" stroke-width="6" fill="none"/>` + child(266,'smile') +
    at(554,333,2.55,moving('prance',props.horses)) + at(751,326,2.16,moving('prance',props.horses,-.4)) :
    child(361,'stop') + moving('brake',child(632,'smile',true)) + at(493,191,1,'<circle r="52" fill="#e34c44" stroke="#fff9d7" stroke-width="8"/><rect x="-33" y="-8" width="66" height="16" rx="3" fill="#fff9d7"/>')),
  bag: (literal) => room() + (literal ? at(480,233,1.9,moving('peek',pet(true))) + at(480,334,2.5,bag) : child(309,'secret') + child(657,'watch',true) +
    at(481,325,1.5,moving('reveal','<rect x="-60" y="-24" width="120" height="85" rx="6" fill="#e75b4e"/><path d="M0 61V-28Q-52-86-40-49Q-30-25 0-28Q52-86 40-49Q30-25 0-28M-68-18H68" fill="none" stroke="#ffdd6f" stroke-width="14"/>'))),
  elephant: (literal) => room() + child(242,'watch') + child(722,'watch',true) + (literal ?
    at(480,271,4.14,moving('prance',props.elephant)) : at(480,338,1.2,`<path d="M-34-41H34Q12-19 37 5Q58 42 23 65H-23Q-58 42-37 5Q-12-19-34-41" fill="#76caca"/><path d="M-11-41L2-12L-10 3L22 32L8 64" fill="none" stroke="#522e42" stroke-width="7"/><path d="M41 63L71 36L83 64M-55 60L-89 62L-64 30" fill="#a4dad9"/><path d="M0-78V-112M26-73L49-95M-26-73L-49-95" stroke="#dd4e48" stroke-width="8" stroke-linecap="round"/>`)),
};
export function stage(play, phase) {
  const literal = phase === 'literal';
  const solved = phase === 'solved';
  return `<svg class="puppet-stage" viewBox="0 0 960 510" role="img" aria-label="${literal ? play.literal : play.scene}">
    ${defs}${art[play.id](literal)}
    ${solved ? many(26,i=>at(130+i*163%708,100+i*103%307,1+i%3*.46,moving('twinkle',star,-i*.18))) : ''}${frame}</svg>`;
}
export function thumbnail(id) {
  return `<svg viewBox="-54 -45 108 90" aria-hidden="true">${id === 'rain' ? at(-18,-7,.78,pet(true),-12)+at(19,2,.64,pet(false),15) : at(0,3,id === 'pigs' ? .8 : .93,props[id])}</svg>`;
}
