// node tools/dungeons/reach.mjs : can you WALK to everything? Floods each room of the checkroom from its start (hero 0.45 m wide) around the blocks the game really uses
// (js/data/land/redmoonRoomShapes.js, so run tools/land/rooms.mjs first) and looks whether each gate, hook, rope, chest and spot is close enough to use.
import { ROOMS } from '../../js/data/dungeons/checkroom.js';
import { SHAPES } from '../../js/data/land/redmoonRoomShapes.js';
let bad = 0; const R = .45, S = .2;
for (const r of ROOMS) {
  const s = SHAPES['check.' + r.id]; if (!s) { console.log('no shape', r.id); continue; } const [x0, z0, x1, z1] = s.walk, blocks = s.blocks.filter(b => !(r.walls || []).some(w => Math.abs(b[1] - w.z) < .01 && b[2] > 15));
  const free = (x, z) => (s.round ? Math.hypot(x, z) < s.round - R : x > x0 + R && x < x1 - R && z > z0 + R && z < z1 - R) && !blocks.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + R && Math.abs(z - b) < d / 2 + R);
  const seen = new Set(), key = (i, j) => i + ',' + j, q = [[Math.round(r.start[0] / S), Math.round(Math.min(r.start[1], z1 - R - .05) / S)]]; if (!free(q[0][0] * S, q[0][1] * S)) { console.log('BAD ', r.id, 'the start is blocked'); bad++; }
  seen.add(key(...q[0])); while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + a, j + b); if (!seen.has(k) && free((i + a) * S, (j + b) * S)) { seen.add(k); q.push([i + a, j + b]); } } }
  const cells = [...seen].map(k => k.split(',').map(v => v * S)), near = p => Math.min(...cells.map(([x, z]) => Math.hypot(x - p[0], z - p[1])));
  const see = (p, m, what) => { const d = near(p); if (d > m) { bad++; console.log('BAD ', r.id, what, 'is', d.toFixed(2), 'm out of reach (needs', m + ')'); } };
  for (const g of r.gates) see(g.at, 1.1, 'gate ' + g.id); for (const c of r.cleats) see(c.at, 1.6, 'hook ' + c.id); for (const l of r.loads || []) if (l.cord) see(l.cord, 1.6, 'rope ' + l.id); for (const p of r.props) if (p.what === 'chest') see(p.at, 1.6, 'chest');
}
console.log(bad ? bad + ' to fix' : 'everything can be reached');
