// Yerel koordinatlarda çizilmiş kuklalar. Sahne ve küçük afişler aynı oyuncuları kullanır.
export const at = (x, y, scale, art, rotate = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rotate}) scale(${scale})">${art}</g>`;
const mirror = (art) => art + `<g transform="scale(-1 1)">${art}</g>`;
const eyes = mirror('<ellipse cx="13" cy="-3" rx="3.2" ry="4.7" fill="#31263a"/><circle cx="14" cy="-5" r="1.2" fill="white"/><ellipse cx="21" cy="5" rx="5" ry="3" fill="#ef7d73" opacity=".65"/>');
const smile = '<path d="M-6 8q6 8 12 0" fill="none" stroke="#4b2a35" stroke-width="2.6" stroke-linecap="round"/>';
const wings = mirror('<g class="flap"><path d="M24-8Q37-40 63-38Q65-28 52-21Q73-25 60-12Q54-7 44-6Q57-3 46 4Q36 9 23 2" fill="#fff9e6" stroke="#d0e6e9" stroke-width="2"/></g>');

export function pet(cat, coat = cat ? '#ffab45' : '#ffeed6') {
  const ear = cat ? '#ed8040' : '#884735';
  return `<path d="M8 35 Q43 46 48 24 Q51 15 43 17" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/>
  <ellipse cy="26" rx="19" ry="25" fill="${coat}"/><ellipse cy="32" rx="12" ry="16" fill="#fff6e4"/>
  ${mirror(`<path d="M12 24L34 12M10 41L22 51" stroke="${coat}" stroke-linecap="round" stroke-width="12"/>
  <circle cx="35" cy="11" r="6" fill="#fff3e2"/><circle cx="23" cy="51" r="6" fill="#fff3e2"/>`)}
  <path d="M-17 18Q0 26 17 18" stroke="${cat ? '#009f99' : '#e34f48'}" stroke-width="6" fill="none"/><circle cy="23" r="4.5" fill="#ffe483"/>
  ${cat ? mirror(`<path d="M8-16L25-35Q30-35 28-4" fill="${coat}"/><path d="M15-16L24-28L25-12" fill="#ff8d85"/>`) : ''}
  <ellipse cy="-1" rx="30" ry="23" fill="${coat}"/>
  ${cat ? `<path d="M-11-22l3 9 4-10 4 12 4-12 4 10 3-9" fill="${ear}"/>${mirror('<path d="M19 3l17-2M20 8l15 4" stroke="#784a33" stroke-width="1.7" stroke-linecap="round"/>')}`
    : mirror(`<path d="M16-19Q22-27 33-23Q54-16 52-1Q49 10 40 7Q34 4 30-4Z" fill="${ear}"/>`)}
  ${!cat ? '<ellipse cx="-12" cy="-5" rx="11" ry="13" fill="#bf7248"/>' : ''}
  ${eyes}<ellipse cy="8" rx="11" ry="9" fill="#fff7eb"/>
  ${!cat ? '<rect x="-4" y="7" width="8" height="12" rx="4" fill="#f2757b"/>' : ''}
  <path d="M-7 7Q-2 12 0 6Q3 12 7 7" fill="none" stroke="#543342" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M-5 2Q0-1 5 2Q0 11-5 2" fill="#483141"/>`;
}

const wingPig = `${wings}<path d="M26 6q21-3 15 6q-8 4-3-9q4-6 10-5" fill="none" stroke="#f48690" stroke-width="4"/>
  ${mirror('<path d="M12 13l4 17" stroke="#e67789" stroke-width="11" stroke-linecap="round"/><path d="M10-17Q27-38 27-25L25-6" fill="#f47887"/>')}
  <ellipse rx="32" ry="26" fill="#ffadb0"/>${eyes}<rect x="-11" y="2" width="22" height="14" rx="7" fill="#f27889"/>${mirror('<circle cx="4" cy="9" r="2" fill="#9d3d63"/>')}`;
const horse = `<path d="M19 9Q35 4 45 26Q35 21 29 30L19 20" fill="#6b3527"/>
  ${mirror('<path d="M14 14l5 22M10 17L7 35" stroke="#954f33" stroke-width="7" stroke-linecap="round"/>')}
  <ellipse cy="9" rx="28" ry="15" fill="#ba683d"/>
  <path d="M-18 9Q-15-26-27-27Q-6-37 0-11L3 9" fill="#7a3929"/>
  <path d="M-24 7L-31-33L-19-26L-10-36L-9 4" fill="#cc7947"/>
  <ellipse cx="-28" cy="-13" rx="18" ry="15" fill="#cc7947"/>
  <ellipse cx="-39" cy="-6" rx="13" ry="10" fill="#ffdbb7"/><circle cx="-44" cy="-7" r="2" fill="#543342"/>
  <circle cx="-28" cy="-16" r="3" fill="#362436"/><path d="M-34 3l-3-17M-35-1l24-19" stroke="#983140" stroke-width="3" fill="none"/>`;
const cake = `<ellipse cy="21" rx="53" ry="11" fill="#868ec1"/><ellipse cy="18" rx="55" ry="11" fill="#fff7db"/>
  <path d="M-37-9H39V19H-37Z" fill="#ffbd67"/><path d="M-37 7H39" stroke="#fff5cf" stroke-width="6"/>
  <path d="M-37 5H39" stroke="#df5760" stroke-width="2.5"/>
  <path d="M-38-12L26-27Q41-22 40-11L40 2Q33-4 29-2Q19 4 15-4Q7-10 4 0Q-1 9-9-3Q-13-7-21-4Q-38 4-38-12" fill="#fff4db"/>
  <path d="M-38-12H39" stroke="#ffe1c7" stroke-width="2"/>
  <path d="M5-28Q8-38 18-31Q32-32 25-23Q15-11 9-20Z" fill="#e94c54"/><path d="M15-30L5-38L16-36L22-40L19-31" fill="#318875"/>
  <path d="M11-26l1 2M18-23l1 2M21-28l1 2" stroke="#ffda84" stroke-width="2"/>`;
const elephant = `${mirror('<ellipse cx="26" cy="-4" rx="20" ry="27" fill="#797db0"/><ellipse cx="26" cy="-4" rx="14" ry="21" fill="#c5a3cb"/><rect x="5" y="13" rx="6" width="17" height="24" fill="#828cbd"/>')}
  <ellipse cy="4" rx="26" ry="28" fill="#828cbd"/><circle r="27" fill="#a6aed6"/>${eyes}
  <path d="M-1 6Q-4 41 19 24" stroke="#a6aed6" fill="none" stroke-width="13" stroke-linecap="round"/>
  <path d="M-6 10l9 1M-6 16l9 1" stroke="#7784b7" stroke-width="2"/>`;
export const bag = `<path d="M-19-8C-24-54 24-54 19-8" stroke="#824934" stroke-width="7" fill="none"/>
  <path d="M-33-14L-42 31Q-40 36-33 36H34Q42 34 42 29L34-14" fill="#be7041"/>
  <rect x="-34" y="-16" width="68" height="47" rx="8" fill="#f7b750"/><rect x="-34" y="-16" width="68" height="22" rx="5" fill="#df8051"/>
  <rect x="-6" y="-3" width="12" height="15" rx="2" fill="#ffe18d"/>`;

export const props = { rain: pet(true), cake, pigs: wingPig, horses: horse, bag, elephant };

export function kid(coat, pose = 'watch', dark = false) {
  const skin = dark ? '#ae6349' : '#ffbf8a';
  const hair = dark ? '#31233a' : '#5d3026';
  const hand = pose === 'stop' ? 'M19 38L47 16L46 -3' : pose === 'secret' ? 'M19 38L31 23L4 10' : pose === 'umbrella' ? 'M19 38L36 49L38 24' : 'M18 37L39 49L48 42';
  const end = pose === 'stop' ? [46,-3] : pose === 'secret' ? [4,10] : pose === 'umbrella' ? [38,24] : [48,42];
  return `${mirror('<path d="M12 61L16 92" stroke="#263b52" stroke-width="13" stroke-linecap="round"/><path d="M9 83h15v6q12 0 9 9H9Z" fill="#c14b43"/><path d="M9 97h24" stroke="#623446" stroke-width="3"/>')}
    ${dark ? '<g fill="#31233a"><circle cx="-34" cy="-18" r="16"/><circle cx="34" cy="-18" r="16"/></g>' : ''}
    <path d="M-20 38L-33 51L-42 43" fill="none" stroke="${coat}" stroke-width="17" stroke-linecap="round"/><circle cx="-43" cy="41" r="7" fill="${skin}"/>
    <path d="M-18 20Q0 12 18 20L31 73Q0 81-31 73Z" fill="${coat}"/>
    <path d="M0 30V74M-25 54l12 4M24 54l-12 4" stroke="#422339" opacity=".3" stroke-width="2.5"/>
    <g fill="#fff2ce"><circle cx="5" cy="39" r="2.5"/><circle cx="5" cy="50" r="2.5"/><circle cx="5" cy="61" r="2.5"/></g>
    <path d="M-23 24Q0 34 23 24" fill="none" stroke="#df5547" stroke-linecap="round" stroke-width="9"/>
    <g transform="rotate(${pose === 'watch' ? -10 : 0})">
      <path d="M-32 14Q-43-40 0-42Q47-42 33 14Q0 35-32 14" fill="${hair}"/>
      <ellipse cy="-1" rx="32" ry="27" fill="${skin}"/>
      <path d="M-32-4Q-35-36 2-33Q32-35 33-5Q14-10 7-20Q1-8-15-7L-11-15Q-22-6-32-4" fill="${hair}"/>
      ${eyes}${pose === 'watch' || pose === 'secret' ? '<ellipse cy="10" rx="4" ry="5" fill="#69323d"/>' : smile}
      ${dark ? '' : `<path d="M-38-8Q-32-49 2-47Q34-46 39-12Q0-22-38-8" fill="${coat}"/>
      <path d="M-39-7Q0-22 41-10" fill="none" stroke="${coat}" stroke-width="9" stroke-linecap="round"/><path d="M-19-25Q-11-39 3-39" stroke="#fff1af" stroke-width="4" fill="none" stroke-linecap="round"/>`}
    </g>
    <path d="${hand}" fill="none" stroke="${coat}" stroke-linecap="round" stroke-linejoin="round" stroke-width="16"/><circle cx="${end[0]}" cy="${end[1]}" r="8" fill="${skin}"/>`;
}
