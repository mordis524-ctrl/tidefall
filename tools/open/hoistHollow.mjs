// Hoist, the secret hollow: a script runs from the upper street through the cleft to the chest and opens it, with the old cliffs and with the new ones.
//   THREE_DIR=<node_modules/three> node tools/open/hoistHollow.mjs [folder for two pictures]
import { open } from '../speed/harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), out = process.argv[2]; let bad = 0;
for (const soft of ['', ',softCliffs']) {
  const G = await open(REPO, '?play&zone=hoist&lvl=6&new=nearAll,packHits,lowBlade,hoist,hoistPieces' + soft + '&noarrival&at=hoist.welcome&hour=10', { w: 960, h: 540 }); await G.load(900);
  const r = await G.p.evaluate(async () => { window.__draw = false; const M = await import('/js/controls/moveKeys.js'), S = await import('/js/data/land/hoist/shape.js'), C = await import('/js/data/land/hoist/chests.js'), O = tfOpen, L = tfLand, [cx, cz] = C.CHESTS[0].at, way = [[-55, 18.9], [-58.6, 19.6], [-59, 23], [cx, cz - 1.9]]; L.go(-52.4, 18); for (let i = 0; i < 5; i++) __pump(); let n = 0, tight = 9;
    for (const [x, z] of way) for (let i = 0; i < 260 && Math.hypot(O.P.x - x, O.P.z - z) > .5; i++, n++) { O.rig.look(Math.atan2(x - O.P.x, O.P.z - z) * 180 / Math.PI, 5); O.rig.reset(); M.setStick({ x: 0, z: -1 }); __pump(); if (i > 8) tight = Math.min(tight, L.H.clearAt(O.P.x, O.P.z)); }
    M.setStick({ x: 0, z: 0 }); for (let i = 0; i < 10; i++) __pump(); return { at: [+O.P.x.toFixed(1), +O.P.z.toFixed(1)], left: +Math.hypot(O.P.x - cx, O.P.z - cz).toFixed(2), frames: n, tight: +tight.toFixed(2) }; });
  const ok = r.left < 2.6; if (!ok) bad++; console.log((ok ? 'ok   ' : 'FAIL ') + 'he gets to the chest' + (soft ? ', new cliffs' : ', old cliffs'), JSON.stringify(r));
  if (out) { await G.step(3, true); await G.p.screenshot({ path: `${out}/hollow${soft ? '-soft' : ''}.jpg`, type: 'jpeg', timeout: 120000 }); await G.p.evaluate(() => { tfLand.go(-58.6, 18.6); tfOpen.rig.look(180, 5); tfOpen.rig.reset(); }); await G.step(3, true); await G.p.screenshot({ path: `${out}/mouth${soft ? '-soft' : ''}.jpg`, type: 'jpeg', timeout: 120000 }); }
  const errs = G.errs.filter(e => !/undefined/.test(e)); if (errs.length) console.log(errs.slice(0, 4).join('\n')); await G.close();
}
process.exit(bad ? 1 : 0);
