// Real pictures of the Dandledown from the game camera and its lookouts.
//   node tools/land/beauty.mjs <folder> [shot,shot] [--w 1280 --h 720] [--q "&nogiants"]      THREE_DIR=<node_modules/three>
// Shots with `look` stand still until the camera has turned to the view. Shots with `cam` put a free camera somewhere (only for closer study, not for scoring).
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
export const SHOTS = {
  first: { at: [-8, 101.6], look: true }, mill: { at: [8, -42], look: true }, shelf: { at: [160, 14], look: true }, brink: { at: [14, -184], look: true },
  puffs: { at: [-71, 52], look: true }, napwater: { at: [-95, 71], look: true },
  arrive: { at: [-8, 107] }, ribbons: { at: [-12, 60] }, ribbons2: { at: [30, 40] }, puff: { at: [-120, 26] }, puff2: { at: [-88, 20] }, puffEdge: { at: [-68, 50] }, lake: { at: [-92, 56] },
  falls: { at: [58, -20] }, shelves: { at: [96, 40] }, bare: { at: [94, -126] }, bare2: { at: [112, -118] }, upland: { at: [-33, -120] }, cape: { at: [-168, -8] }, hollow: { at: [-139, 9] }, knoll: { at: [-96, -60] },
  tree: { at: [-120, 26], cam: [[6, 4, 13], [0, 5, 0]] },
};
const out = process.argv[2] || '/tmp/beauty', want = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3].split(',') : Object.keys(SHOTS).filter(k => !SHOTS[k].cam)); fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(), G = await open(REPO, '?play&zone=bloomland&lvl=14&new=bloomland&noarrival' + arg('q', ''), { w: +arg('w', 1280), h: +arg('h', 720) }); await G.load(400); console.log('loaded', ((Date.now() - t0) / 1000).toFixed(0) + 's');
await G.p.evaluate(() => { C.renderer.domElement.classList.add('keepMe'); }); await G.p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas.keepMe{visibility:visible!important}' });
for (const id of want) {
  const s = SHOTS[id] || (() => { if (id.startsWith('film')) return { at: [-8, 107], film: +id.slice(4) / 10 }; const [x, z] = id.split('_').map(Number); return { at: [x, z] }; })(); await G.p.evaluate(([x, z]) => { tfLand.go(x, z); tfLand.st.hp = 1e9; }, s.at);
  for (let i = 0; i < 400; i++) { await G.step(2, false); if (await G.p.evaluate(() => tfLand.covered())) break; await G.p.waitForTimeout(60); }
  await G.step(s.look ? 110 : 45, false); if (s.cam) await G.p.evaluate(([[a, b, c], [d, e, f]]) => { const L = tfLand, y = L.H.groundAt(L.player.position.x, L.player.position.z), X = L.player.position.x, Z = L.player.position.z; L.views.look({ from: [X + a, y + b, Z + c], to: [X + d, y + e, Z + f], cut: true }); }, s.cam);
  if (s.film !== undefined) { await G.p.evaluate(() => { tfLand.arrival.start(); }); await G.step(Math.round(s.film * 30), false); }
  const r = await G.step(2, true); await G.p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 92 }); console.log(id, 'calls', r.at(-1)[0], 'triangles', r.at(-1)[1], ((Date.now() - t0) / 1000).toFixed(0) + 's'); if (s.film !== undefined) await G.p.evaluate(() => tfLand.arrival.reset()); if (s.cam) { await G.p.evaluate(() => { tfLand.views.reset(); }); }
}
console.log(G.errs.slice(0, 8).join('\n') || 'no errors'); await G.close();
