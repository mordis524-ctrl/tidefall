// Real pictures of the pass between Bellwake and the Dandledown (switch `squeeze`), from both sides, the way a player sees it.
//   node tools/land/pass.mjs <folder> [vale|dandle|both] [shot,shot] [--w 1280 --h 720] [--q "&old=..."]      THREE_DIR=<node_modules/three>
// vale: gate = game camera on the way to the crack, mouth = right in front of it, run<z> = he runs by himself and has reached that z (run-98)
// dandle: in<z> = running out (in130), film<n> = n tenths of a second after he has reached the light (film52), <x>_<z> = game camera there
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const out = process.argv[2] || '/tmp/pass-shots', side = process.argv[3] || 'both', list = process.argv[4] && !process.argv[4].startsWith('--') ? process.argv[4].split(',') : null; fs.mkdirSync(out, { recursive: true });
const ALL = { vale: ['far', 'gate', 'mouth', 'run-91', 'run-99', 'run-106', 'run-112'], dandle: ['in130', 'in125', 'in119', 'in115', 'film20', 'film36', 'film56', 'film80', 'film110', '-8_94', '-8_109', '-6_117', '-4_125'] }, FAR = { far: [90, -70], gate: [94, -74.5], mouth: [97.4, -80.5] };
const size = { w: +arg('w', 1280), h: +arg('h', 720) }, t0 = Date.now(), say = (...a) => console.log(...a, ((Date.now() - t0) / 1000).toFixed(0) + 's');
async function go(q) { const G = await open(REPO, q + arg('q', ''), size); await G.load(500); await G.p.evaluate(() => C.renderer.domElement.classList.add('keepMe')); await G.p.addStyleTag({ content: 'body *{visibility:hidden!important} canvas.keepMe{visibility:visible!important}' }); say('loaded', q); return G; }
const snap = async (G, id) => { const r = await G.step(2, true); await G.p.screenshot({ path: path.join(out, id + '.jpg'), type: 'jpeg', quality: 93 }); say(id, 'calls', r.at(-1)[0], 'triangles', r.at(-1)[1], 'programs', r.at(-1)[3]); };
if (side !== 'dandle') {
  const G = await go('?play&zone=bellwake&new=bloomland,squeeze&valeSpot=pass&lvl=14'), z = () => G.p.evaluate(() => tfVale.player.position.z);
  for (const id of (list || ALL.vale).filter(k => FAR[k] || /^(run|at:)/.test(k))) {
    if (FAR[id] || id.startsWith('at:')) { const at = FAR[id] || id.slice(3).split('_').map(Number); await G.p.evaluate(([x, z]) => tfWorld.travel ? tfWorld.travel(x, z) : (tfVale.player.position.x = x, tfVale.player.position.z = z), at); await G.step(75, false); }
    else if (id.startsWith('run')) { const to = +id.slice(3); if (await z() < to) { await G.p.evaluate(() => { tfVale.player.position.x = 97; tfVale.player.position.z = -79; }); await G.step(20, false); } if (await z() > -87) { await G.p.evaluate(() => { tfVale.player.position.x = 98.5; tfVale.player.position.z = -82; }); await G.step(4, false); await G.p.evaluate(() => { tfVale.player.position.x = 99.3; tfVale.player.position.z = -87; }); } for (let i = 0; i < 400 && await z() > to; i++) await G.step(1, false); }
    await snap(G, 'vale_' + id);
  }
  console.log(G.errs.slice(0, 8).join('\n') || 'no errors'); await G.close();
}
if (side !== 'vale') {
  const G = await go('?play&zone=bloomland&lvl=14&spot=arrive&new=bloomland,squeeze,windmill&flight&nogiants'), z = () => G.p.evaluate(() => tfLand.player.position.z); let film = -1;
  for (const id of (list || ALL.dandle).filter(k => /^(in\d|film\d|-?[\d.]+_)/.test(k))) {
    if (id.startsWith('in')) { const to = +id.slice(2); for (let i = 0; i < 600 && await z() > to; i++) await G.step(1, false); }
    else if (id.startsWith('film')) { if (film < 0) { for (let i = 0; i < 900; i++) { await G.step(1, false); if (await G.p.evaluate(() => !!document.querySelector('.comingOut'))) break; } film = 0; } const n = Math.round((+id.slice(4) / 10) * 30); await G.step(Math.max(1, n - film), false); film = n; }
    else { const at = id.split('_').map(Number); await G.p.evaluate(() => { tfLand.arrival?.reset?.(); dispatchEvent(new KeyboardEvent('keydown', { key: 'x' })); }); await G.step(4, false); await G.p.evaluate(([x, z]) => { tfLand.go(x, z); tfLand.st.hp = 1e9; }, at); for (let i = 0; i < 300; i++) { await G.step(2, false); if (await G.p.evaluate(() => tfLand.covered())) break; await G.p.waitForTimeout(50); } await G.step(70, false); }
    await snap(G, 'dandle_' + id);
  }
  console.log(G.errs.slice(0, 8).join('\n') || 'no errors'); await G.close();
}
