// SHUFFLE (Dec 21): checks the shuffled dungeon runs without a browser. For every run in js/data/runs.js and
// 200 seeds (or: node tools/check-runs.mjs 500), it picks the rooms (js/runs/runPicker.js), lays them out
// (js/runs/runLayout.js) and reports: rooms that cross or crowd, repeats, plans outside the owner rule, picks that are
// not repeatable from the seed, decor off its floor, solid decor in a door lane, and how often each room comes up.
// Also checks that the classic run (no seed) is unchanged. Run from the repo folder: node tools/check-runs.mjs
import { RUNS } from '../js/data/runs.js';
import { pickRun, crossed } from '../js/runs/runPicker.js';
import { layoutRun, inPoly, polyEdgeDist } from '../js/runs/runLayout.js';

const N = +process.argv[2] || 200;
// pieces that block the way (have colliders) and how big they are
const SIZED = { crystalCluster: d => 1.18 * (d.size ?? 1), snowDrift: d => .78 * (d.size ?? 1), frostPine: d => .78 * (d.size ?? 1), basaltPillar: d => d.radius ?? 1.3, obsidianFan: d => 1.24 * (d.scale ?? 1) };
const SOLID = { brazier: .62, harborLantern: .46, iceLantern: .46, frozenLantern: .62, anvil: .84, basaltPillar: 1, brokenColumn: 1, crystalCluster: 1.2, mineCart: 1.3,
  crucible: 2, chainPost: .55, forgeChimney: 1.65, reefGarden: 1.7, beachedAnchor: 1.3, rowboat: 2.1, snowDrift: .9, frostPine: .8, frozenBarrel: .6, icicles: .4, keepFallenColumn: 1 };
let bad = 0;
const tally = new Map();   // repeated problems are counted, shown once
const fail = (...a) => { bad++; const k = a.filter((v, i) => i !== 1 || typeof v !== 'number').join(' '); if (!tally.has(k)) console.log('  FAIL', ...a); tally.set(k, (tally.get(k) || 0) + 1); };

for (const id in RUNS) {
  const run = RUNS[id], seen = new Map(), lengths = {};
  console.log(`== ${id}`);
  // classic (no seed): the old fixed run
  const classic = pickRun(run, null);
  if (classic.rooms.map(r => r.name).slice(0, -1).join() !== run.classic.join()) fail('classic rooms differ');
  if (crossed(layoutRun(classic), run)) fail('classic layout crosses');
  for (let s = 1; s <= N; s++) {
    const a = pickRun(run, s), L = layoutRun(a), names = a.rooms.slice(0, -1).map(r => r.name);
    if (a.seed !== s) { fail(id, s, 'fell back to the classic run'); continue; }
    const why = crossed(L, run); if (why) fail(id, s, 'crossed:', why);
    if (new Set(names).size !== names.length) fail(id, s, 'repeat', names.join());
    // owner rule: 3 to 5 fight rooms, then elite, treasure, boss
    const types = a.rooms.map(r => r.type), fights = types.filter(t => t === 'fight' || t === 'horde').length;
    if (fights < 3 || fights > 5 || types.slice(-3).join() !== 'elite,treasure,boss' || types.slice(0, -3).some(t => t !== 'fight' && t !== 'horde')) fail(id, s, 'plan', types.join());
    lengths[fights] = (lengths[fights] || 0) + 1;
    // repeatable: the same seed in a fresh pick gives the same rooms, swings and floors
    const again = JSON.stringify(layoutRun({ ...a }).walks) === JSON.stringify(L.walks);
    if (!again) fail(id, s, 'layout not repeatable');
    // levels by slot
    a.rooms.slice(0, -1).forEach((r, i) => { if (r.type === 'fight' || r.type === 'horde') { if (r.level !== i + 1) fail(id, s, 'level', r.name, r.level); } });
    for (const [i, R] of L.rooms.entries()) {
      if (!R.poly) continue;
      seen.set(R.def.name, (seen.get(R.def.name) || 0) + 1);
      // heavy enemies kept out of early waves
      for (const w of R.def.waves || []) for (const t in w.mix) if ((run.heavy?.[t] || 0) > R.def.level) fail(id, s, R.def.name, 'heavy', t, 'at level', R.def.level);
      // door mouths: where this room's corridors meet its edge
      const mouths = [];
      if (i > 0) { const [ux, uz] = L.rooms[i - 1].toNext; mouths.push([-ux, -uz]); }   // way in (toward the previous room)
      mouths.push(R.toNext);                                                              // way out
      for (const d of R.def.decor || []) {
        const x = R.c[0] + d.x, z = R.c[1] + d.z, sr = SIZED[d.type]?.(d) ?? SOLID[d.type];
        if (!inPoly(x, z, R.poly)) { fail(id, s, R.def.name, d.type, 'off the floor'); continue; }
        if (sr && polyEdgeDist(x, z, R.poly) < sr * .6) fail(id, s, R.def.name, d.type, 'hangs over the edge', polyEdgeDist(x, z, R.poly).toFixed(2));
        if (!sr) continue;
        // a solid piece must leave the outer third of every door lane clear (about the corridor's width)
        for (const [mx, mz] of mouths) {
          const reach = 1 / Math.hypot(mx / R.rx, mz / R.rz);
          for (let t = .65; t <= 1.001; t += .05) {
            const px = R.c[0] + mx * reach * t, pz = R.c[1] + mz * reach * t;
            if (Math.hypot(px - x, pz - z) < sr + 1.2) { fail(id, s, R.def.name, d.type, `in a door lane (${d.x},${d.z})`); break; }
          }
        }
      }
    }
  }
  const pool = Object.values(run.pool).flat();
  console.log('  rooms per run:', JSON.stringify(lengths));
  console.log('  room counts:', pool.map(r => `${r.name} ${seen.get(r.name) || 0}`).join(', '));
  for (const r of pool) if (!seen.get(r.name)) fail(id, 'never picked:', r.name);
}
for (const [k, n] of tally) if (n > 1) console.log(`  x${n}  ${k}`);
console.log(bad ? `${bad} problems` : 'all good');
process.exit(bad ? 1 : 0);
