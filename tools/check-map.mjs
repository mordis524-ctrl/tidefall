// Checks the dungeon maps (js/data/dungeons/) without a browser: floors that touch where they should not, ways that start or end outside
// their rooms, steps in the floor, rooms nobody can reach, spots off the floor.   node tools/check-map.mjs
import { KEEP_MAP } from '../js/data/dungeons/drownedKeep.js';
import { EMBER_MAP } from '../js/data/dungeons/emberDepths.js';
import { ICE_MAP } from '../js/data/dungeons/iceCaverns.js';
import { TEST_MAP } from '../js/data/dungeons/testMap.js';
import { layoutMap } from '../js/runs/mapLayout.js';
import { inPoly, polyEdgeDist } from '../js/runs/runLayout.js';
let bad = 0; const fail = (...a) => { bad++; console.log('  FAIL', ...a); };
for (const [name, map] of [['test', TEST_MAP], ['drownedKeep', KEEP_MAP], ['emberDepths', EMBER_MAP], ['iceCaverns', ICE_MAP]]) {
  const L = layoutMap(map), n = L.rooms.length; let len = 0; console.log('== ' + name, n, 'rooms,', L.paths.length, 'ways,', L.gates.length, 'gates');
  for (const p of L.paths) {
    len += p.length; const [a, b] = [p.at(0), p.at(p.length)], A = L.rooms[p.from], B = L.rooms[p.to];
    if (!inPoly(a.x, a.z, A.poly)) fail(p.id, 'does not start in', A.id); if (!inPoly(b.x, b.z, B.poly)) fail(p.id, 'does not end in', B.id);
    if (p.sb - p.sa < 1.5) fail(p.id, 'rooms nearly touch', (p.sb - p.sa).toFixed(1));
    let y = null; for (let s = 0; s <= p.length; s += .1) { const q = p.at(s), h = L.floorAt(q.x, q.z), hits = [L.roomAt(q.x, q.z), L.pathAt(q.x, q.z)];
      if (h < -2.5) fail(p.id, 'hole at', q); if (y != null && Math.abs(h - y) > .16) { fail(p.id, 'step of', (h - y).toFixed(2), 'at', q.x.toFixed(1), q.z.toFixed(1)); } y = h; if (hits[0] && hits[0] !== A && hits[0] !== B) { fail(p.id, 'runs through', hits[0].id); break; } }
    // its sides keep clear of every other floor (1.4 m), except at its own ends
    for (let s = p.sa + 1; s < p.sb - 1; s += .5) { const q = p.at(s); for (const side of [-1, 1]) { const x = q.x - q.uz * side * (p.w / 2 + 1.4), z = q.z + q.ux * side * (p.w / 2 + 1.4), r = L.roomAt(x, z); if (r && r !== A && r !== B) { fail(p.id, 'crowds', r.id); s = 1e9; break; } const o = L.paths.find(o => o !== p && o.polys.some(P => inPoly(x, z, P))); if (o && s > p.sa + 3.5 && s < p.sb - 3.5) { fail(p.id, 'crowds the way', o.id, 'at', x.toFixed(1), z.toFixed(1)); s = 1e9; break; } } }
  }
  for (const a of L.rooms) for (const b of L.rooms) if (a.i < b.i && a.poly.some(([x, z]) => inPoly(x, z, b.poly) || polyEdgeDist(x, z, b.poly) < 2)) fail(a.id, 'and', b.id, 'are too close');
  for (const r of L.rooms) { const e = L.entry(r.i); if (!r.closed && !L.stand(e.x, e.z)) fail(r.id, 'entry off the floor'); if (!r.closed && r.def.lock && !r.def.boss && r.spawns.length < (r.def.top ? 3 : 8)) fail(r.id, 'few spawn points', r.spawns.length);
    for (const g of [r.def.groups || []].flat(2)) for (const [x, z] of g.spots && g.job !== 'perch' ? g.spots : [g.at]) if (!inPoly(r.c[0] + x, r.c[1] + z, r.poly)) fail(r.id, 'group off the floor', x, z);
    for (const k of ['chest', 'bossChest']) if (r.def[k] && polyEdgeDist(r.c[0] + r.def[k][0], r.c[1] + r.def[k][1], r.poly) < 1.2) fail(r.id, k, 'near the edge'); }
  // every way there open at the end; the first visit may only use a gate after what opens it is done
  const done = new Set([0]); let open = new Set(L.paths.filter(p => !p.def.opens).map(p => p.id)), grew = true;
  while (grew) { grew = false; for (const p of L.paths) if (!open.has(p.id) && p.def.opens !== 'final' && [...done].some(i => p.def.opens === L.rooms[i].id || (p.def.opens === 'far' && i === p.from) || (['bells', 'heat', 'key', 'wall', 'smash'].includes(p.def.opens) && i === p.from))) { open.add(p.id); grew = true; } for (const i of L.reach(0, p => open.has(p.id))) if (!done.has(i)) { done.add(i); grew = true; } }
  for (const r of L.rooms) if (!done.has(r.i) && !r.closed) fail('nobody can reach', r.id);
  const count = v => [].concat(v || []).reduce((s, w) => s + w.count + Object.values(w.plus || {}).reduce((a, b) => a + b, 0), 0);
  console.log('  ways', Math.round(len), 'm; enemies', L.rooms.filter(r => !r.secret).map(r => r.id + ' ' + (count(r.def.waves?.[0]) + (r.def.groups || []).reduce((s, g) => s + [].concat(g)[0].count, 0))).join(', '));
}
console.log(bad ? bad + ' problems' : 'all good'); process.exit(bad ? 1 : 0);
