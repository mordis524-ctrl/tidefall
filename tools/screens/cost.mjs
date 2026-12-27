// What the new screens cost: the same places with and without the switch. Draws, triangles, and the page's own work for one picture (script, style, layout; no graphics card here, so no FPS).
// node tools/screens/cost.mjs     THREE_DIR=<node_modules/three>
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), rows = {};
for (const round of [1, 2]) for (const [name, more] of [['before', ''], ['after', ',newScreens']]) {
  const G = await open(REPO, `?play&zone=bloomland&lvl=14&new=nearAll,packHits${more}&noarrival&gear=all`, { w: 1280, h: 720 }), p = G.p; await G.load(500); const ev = (f, a) => p.evaluate(f, a), cdp = await p.context().newCDPSession(p); await cdp.send('Performance.enable');
  await ev(async () => { window.I = await import('/js/game/index.js'); I.G.godMode = true; });
  const measure = async at => { const get = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value])), a = await get(); let calls = [], own = 0;
    for (let i = 0; i < 150; i++) { own += await ev(() => { window.__draw = false; C.renderer.info.reset(); const t = __real(); __pump(); const d = __real() - t; document.body.offsetWidth; return d; }); } const b = await get(); for (let i = 0; i < 3; i++) calls.push((await G.step(1, true))[0]);
    const ms = k => (b[k] - a[k]) / 150 * 1000; ((rows[at] ??= {})[name] ??= []).push({ draws: calls[2][0], triangles: calls[2][1], script: own / 150, page: ms('LayoutDuration') + ms('RecalcStyleDuration') }); };
  await ev(() => tfLand.go(-10, 74)); await G.step(220, false); await measure('exploring');
  await ev(() => { tfLand.go(-46, 46); tfLand.camps.reset(); }); for (let i = 0; i < 100; i++) { await G.step(2, false); if (await ev(() => tfLand.covered())) break; await p.waitForTimeout(30); } await measure('in a fight'); await G.close();
}
for (const [at, r] of Object.entries(rows)) for (const [n, l] of Object.entries(r)) { const q = k => (l.reduce((a, b) => a + b[k], 0) / l.length); console.log(at.padEnd(12), n.padEnd(7), 'draws', q('draws').toFixed(0), 'triangles', (q('triangles') / 1000).toFixed(0) + 'k', 'script', q('script').toFixed(2) + ' ms', 'style and layout', q('page').toFixed(2) + ' ms'); }
