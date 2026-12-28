// The attack on Halfstorm's village, played by a script (raidBot.js).   THREE_DIR=<node_modules/three> node tools/open/valeraid.mjs [fights=1] [skill 0..1 =.55] [level=5]
// Says how long every part took, what he lost, whether he stood anywhere, and what the last picture costs.   WALK=1 = instead: presses the hero against every piece on the beach from all sides and says where he can't get away
import { open } from '../speed/harness.mjs'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), [, , fights = 1, skill = .55, lvl = 5] = process.argv, walk = !!process.env.WALK;
const G = await open(REPO, `?play&zone=newBellwake&lvl=${lvl}&new=nearAll,packHits,lowBlade,villageRaid&noarrival&spot=raid${walk ? '&raid=won' : ''}`, { w: 960, h: 540, seed: +(process.env.SEED || 3) }); await G.load(500);
if (walk) console.log(await G.p.evaluate(async () => {
  const D = await import(location.origin + '/js/data/land/newvale/raid.js'), M = await import(location.origin + '/js/controls/moveKeys.js'), L = tfLand, P = L.player.position, bad = []; let n = 0; window.__draw = false; const run = async k => { for (let i = 0; i < k; i++) { __pump(33.3); if (i % 60 === 0) await new Promise(r => setTimeout(r)); } };
  await run(30); const spots = [[...D.STALL.at, 5, 'stall'], [...D.WRECK.at, 7, 'wreck'], ...D.BARRICADES.map(b => [...b.at, 4, 'barricade ' + b.id]), ...[1, 5, 9, 13, 17].map(z => [...D.fromGate(0, -z), 3, 'street ' + z]), [...D.fromGate(0, 2), 4, 'gate']];
  for (const [x, z, r, name] of spots) for (let a = 0; a < 12; a++) { const q = a * Math.PI / 6, sx = x + Math.sin(q) * r, sz = z + Math.cos(q) * r; if (L.H.clearAt(sx, sz) < .5) continue; L.go(sx, sz); await run(6); n++;
    const push = async (dx, dz, k) => { const y = tfOpen.rig.yaw * Math.PI / 180, w = Math.atan2(dx, -dz) - y; M.setStick({ x: Math.sin(w), z: -Math.cos(w) }); await run(k); M.setStick(null); }; await push(x - sx, z - sz, 40); if (a % 3 === 0) { tfOpen.hands.press('jump'); await push(x - sx, z - sz, 35); } const was = [P.x, P.z]; let best = 0; for (const t of [0, 1.57, 3.14, 4.71]) { await push(Math.sin(q + t), Math.cos(q + t), 22); best = Math.max(best, Math.hypot(P.x - was[0], P.z - was[1])); if (best > 1.5) break; } if (best < 1.5) bad.push(name + ' ' + was.map(v => v.toFixed(1))); }
  return n + ' tries, stuck: ' + (bad.join(' | ') || 'nowhere'); }));
else {
  await G.p.evaluate(fs.readFileSync(path.join(REPO, 'tools/open/raidBot.js'), 'utf8') + `;0`); await G.p.evaluate(s => raidBot(s), +skill);
  for (let i = 0; i < +fights; i++) { if (i) await G.p.evaluate(async s => { tfRaid.again(); tfLand.go(-160, 160); await raidBot(s); }, +skill); const r = await G.p.evaluate(() => __run(500, 'done')); console.log(JSON.stringify(r)); }
}
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 10).join('\n') || 'no errors'); await G.close();
