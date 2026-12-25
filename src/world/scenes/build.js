// @ts-check
// Bir sahnenin SVG'sini kurar. Her nesne <g class="obj"> içinde; renk filtresi dışta,
// sonra "pose" (cümleyle taşındığı yer), "mood" (solma salınımı) ve en içte "actor"
// (fiil hareketleri). Böylece bankın altına taşınan köpek orada da zıplayabilir.

/** Renk filtresi: doygunluk + hafif soluklaştırma. Değerleri sahne motoru canlı günceller. */
function filter(id) {
  return `<filter id="sat-${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="1000" height="600" color-interpolation-filters="sRGB">
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncR type="linear" slope="0.7" intercept="0.1"/><feFuncG type="linear" slope="0.7" intercept="0.1"/><feFuncB type="linear" slope="0.7" intercept="0.1"/></feComponentTransfer>
  </filter>`;
}

/**
 * @param {{id: string, label: string, background: string, art: Record<string, string>}} scene
 *   art: nesne id → çizim. Sıra = çizim sırası (alttan üste).
 */
export function buildSceneSvg({ id, label, background, art }) {
  const ids = Object.keys(art);
  return `
<svg class="scene-${id}" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${label}">
  <defs>${filter('bg')}${ids.map(filter).join('')}</defs>
  <g id="bg" filter="url(#sat-bg)">${background}</g>
  ${ids
    .map(
      (obj) => `<g id="obj-${obj}" class="obj" data-word="${obj}" filter="url(#sat-${obj})" tabindex="0" role="button">
      <g class="pose"><g class="mood"><g class="actor">${art[obj]}</g></g></g></g>`,
    )
    .join('\n')}
  <g id="overlay"></g>
</svg>`;
}
