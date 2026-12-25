// Terminalden: /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/cli.js
// Hazır olmayan bir sahne yuvasını da katmak için: ... -m tests/cli.js -- party
// (yuva sahneyi açması için sözlük ve sahneler yüklenmeden önce ayarlanmalı; bu yüzden içe aktarma dinamik)
/** @type {any} */ (globalThis).RS_DEV_SLOTS = [...(/** @type {any} */ (globalThis).arguments ?? [])];
const { results } = await import('./harness.js');
await import('./specs.js');

const out = globalThis.print ?? console.log;
for (const r of results) out(`${r.ok ? 'GEÇTİ' : 'KALDI'}  ${r.name}${r.ok ? '' : `\n        ${r.error}`}`);
const failed = results.filter((r) => !r.ok).length;
out(`\n${results.length - failed} geçti, ${failed} kaldı`);
