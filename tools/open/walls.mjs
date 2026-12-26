// Does the camera ever stand in stone or look through it? In the narrow pass, at the gate, under the arch and along the cliffs, all the way around.
//   node tools/open/walls.mjs [folder for pictures]
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url'; import { CLIFFS } from '../../js/data/land/bloomCliffs.js';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2], G = await open(REPO, '?play&zone=bloomland&lvl=14&new=openCamera&noarrival', { w: 960, h: 540 }), p = G.p, ev = (f, a) => p.evaluate(f, a); await G.load(400);
let left = 1; for (let i = 0; i < 400 && left; i++) { await G.step(20, false); left = await ev(() => tfOpen.rockLeft); } console.log('rock still to learn', left);
const spots = [['pass', -5, 141], ['pass', -5, 136], ['pass', -5, 131], ['pass', -6, 126], ['pass', -6, 121], ['pass', -7, 116], ['pass', -7, 111], ['pass', -8, 106], ['gate', -139, 6], ['gate', -139, 2], ['arch', 124, 45, true], ['arch', 122, 49, true], ['boots', -119, -145], ['mouse', -62, 10]]; for (let i = 0; i < CLIFFS.length; i += 23) { const c = CLIFFS[i], l = Math.hypot(c[3], c[5]) || 1; for (const d of [2.2, -2.2]) spots.push(['cliff', c[0] + c[3] / l * d, c[2] + c[5] / l * d]); }
const sum = {}; let shot = 0;
for (const [name, x, z, under] of spots) {
  if (!await ev(([x, z, u]) => { if (!(tfOpen.H.clearAt(x, z) > .05) && !u) return false; tfLand.go(x, z, !!u); return true; }, [x, z, under])) continue; await G.step(4, false); const S = sum[name] ??= { views: 0, inStone: 0, through: 0, near: 0 };
  for (let y = 0; y < 360; y += 20) { await ev(y => { tfOpen.rig.look(y, y % 60 === 0 ? 4 : 14); }, y); await G.step(5, false);
    const r = await ev(() => { const o = tfOpen.rig.out, P = tfOpen.P, e = [P.x, tfOpen.lift.heroY + 1.4, P.z]; let wall = 0; const n = Math.ceil(o.dist / .15); for (let k = 5; k < n; k++) { const f = k / n; if (tfOpen.solid.stone(e[0] + (o.x - e[0]) * f, e[2] + (o.z - e[2]) * f, e[1] + (o.y - e[1]) * f)) wall++; } return [tfOpen.solid.stone(o.x, o.z, o.y), wall > 1, o.dist]; });
    S.views++; if (r[0]) S.inStone++; if (r[1]) S.through++; if (r[2] < 1.8) S.near++;
    if (out && name !== 'cliff' && y % 120 === 0 && shot < 24) { await G.step(1, true); await p.screenshot({ path: `${out}/wall_${String(shot++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85 }); } } }
let bad = 0; for (const [k, s] of Object.entries(sum)) { const ok = s.inStone === 0 && s.through <= Math.max(1, s.views * .03); if (!ok) bad++; console.log((ok ? 'ok    ' : 'WRONG ') + k, JSON.stringify(s)); }
console.log([...new Set(G.errs)].filter(e => !/value of undefined/.test(e)).slice(0, 4).join('\n').slice(0, 700) || 'no errors'); await G.close(); process.exit(bad ? 1 : 0);
