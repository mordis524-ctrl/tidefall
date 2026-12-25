// Real pictures of the windmill from the game's own camera, and of its waking film second by second.
//   node tools/land/mill.mjs <folder> [shot,shot] [--mill ready|awake|asleep] [--w 1280 --h 720]      THREE_DIR=<node_modules/three>
// Shots: a name from SHOTS, any place as `x_z`, or `t7.2` = the film at 7.2 seconds (the film shots must come in order, and last).
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const SHOTS = { road: [8, -34], front: [9, -44], door: [9.5, -48.6], brake: [15, -49], left: [-3, -52], right: [20, -56], behind: [8, -68], behindL: [0, -65.5], behindR: [16, -66], back: [8, -80], up: [11, -36, 110] };
const out = process.argv[2] || '/tmp/mill', want = (process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : Object.keys(SHOTS).join()).split(','), m = arg('mill', 'ready'); fs.mkdirSync(out, { recursive: true });
const t0 = Date.now(), say = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', ...a), G = await open(REPO, `?play&zone=bloomland&lvl=14&new=bloomland,windmill&noarrival${m === 'asleep' ? '' : '&mill=' + m}${arg('q', '')}`, { w: +arg('w', 1280), h: +arg('h', 720) }); await G.load(600); say('loaded');
if (!process.argv.includes('--hud')) { await G.p.evaluate(() => { C.renderer.domElement.classList.add('keepMe'); }); await G.p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas.keepMe{visibility:visible!important}' }); }      // --hud: with the bars and buttons
const settle = async n => { for (let i = 0; i < 400; i++) { await G.step(2, false); if (await G.p.evaluate(() => tfLand.covered())) break; await G.p.waitForTimeout(60); } await G.step(n, false); };
const snap = async id => { const r = await G.step(2, true); await G.p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 92 }); say(id, 'calls', r.at(-1)[0], 'triangles', r.at(-1)[1], 'programs', r.at(-1)[3]); };
let film = -1;
for (const id of want) {
  if (/^t[\d.]+$/.test(id)) { const at = Math.round(+id.slice(1) * 30); if (film < 0) { await G.p.evaluate(() => { tfLand.go(9, -45); tfLand.st.hp = 1e9; }); await settle(60); await G.p.evaluate(() => tfLand.act('mill:wake')); film = 0; } await G.step(Math.max(0, at - film - 2), false); film = at; await snap(id); continue; }
  const [x, z, n = 100] = SHOTS[id] || id.split('_').map(Number); await G.p.evaluate(([x, z]) => { tfLand.go(x, z); tfLand.st.hp = 1e9; }, [x, z]); await settle(n); await snap(id);
}
console.log(G.errs.slice(0, 8).join('\n') || 'no errors'); await G.close();
