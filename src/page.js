import { readFileSync } from 'node:fs';
const at = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), safe = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
/** One file with everything in it. `given` may hold a plan, or a film that was read on disk. */
export function page(given = null) {
  const loud = at('./media.js').match(/export (function loudness.*)/)[1], code = ['film', 'curve', 'plan', 'words'].map((f) => { const s = at(`./${f}.js`).replace(/^import .*$/gm, '').replace(/\bexport (?=const|function)/g, ''); return f === 'curve' ? `const { parseCurve, keepAt, drops, pin } = (() => { ${s}\n return { parseCurve, keepAt, drops, pin }; })();` : s; }).join('\n');
  return at('./page.html').replace('/*STAGE*/', () => at('./stage.min.js').replace(/<\/script/gi, '<\\/script')).replace('/*ENGINE*/', () => `${code}\n${loud}`).replace('id="given">null<', () => `id="given">${safe(given)}<`).replace('id="sample">null<', () => `id="sample">${safe(JSON.parse(at('../examples/coffee.json')))}<`);
}
