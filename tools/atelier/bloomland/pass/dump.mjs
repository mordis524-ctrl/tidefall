// Where the rock of the pass has to stand: node dump.mjs <folder>. For every half meter along the way: the middle, the direction to the side, the
// height of the floor and, on both sides, how far out the land's own ground reaches each height (the rock stands just in front of it).
import fs from 'fs'; import { BLOOMLAND as land, PASS as OUT } from '../../../../js/data/land/bloomland.js'; import { PASS } from '../../../../js/data/land/bloomPass.js';
const smooth = P => { const Q = []; for (let i = 0; i < P.length - 1; i++) { const p = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]]; for (let k = 0; k < 40; k++) { const t = k / 40; Q.push([0, 1].map(c => .5 * (2 * p[1][c] + (p[2][c] - p[0][c]) * t + (2 * p[0][c] - 5 * p[1][c] + 4 * p[2][c] - p[3][c]) * t * t + (3 * p[1][c] - p[0][c] - 3 * p[2][c] + p[3][c]) * t ** 3))); } } Q.push(P.at(-1)); return Q; };
function rows(P, from, to, ground) {
  const Q = smooth(P), L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  const at = s => { if (s <= 0) { const d = [Q[0][0] - Q[3][0], Q[0][1] - Q[3][1]], l = Math.hypot(...d); return [Q[0][0] - d[0] / l * s, Q[0][1] - d[1] / l * s]; } let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map(c => Q[i - 1][c] + (Q[i][c] - Q[i - 1][c]) * t); };
  const out = []; for (let s = from; s <= (to ?? L.at(-1)); s += .5) { const c = at(s), a = at(s - .8), b = at(s + .8), d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l], y = ground ? ground(...c) : 0, row = { s, c, n, y, side: [] };
    for (const q of [-1, 1]) { const r = []; if (ground) for (let h = 0; h <= 17; h += .5) { let o = 1.5; while (o < 16 && ground(c[0] + n[0] * q * o, c[1] + n[1] * q * o) < y + Math.max(.35, h)) o += .1; r.push(+o.toFixed(2)); } row.side.push(r); } out.push(row); }
  return out;
}
const dir = process.argv[2]; fs.writeFileSync(dir + '/vale.json', JSON.stringify(rows(PASS.path, 4.5, 46))); fs.writeFileSync(dir + '/dandle.json', JSON.stringify(rows(OUT, 0, 41, land.wild)));
{ const g = []; for (let z = 86; z <= 110; z += .5) g.push(Array.from({ length: 73 }, (_, i) => +land.wild(-26 + i * .5, z).toFixed(2))); fs.writeFileSync(dir + '/lawn.json', JSON.stringify(g)); }      // the ground around the ledge
const w = JSON.parse(fs.readFileSync(dir + '/dandle.json')); console.log(w.length, w.filter((_, i) => i % 8 === 0).map(r => [r.s, r.c.map(v => +v.toFixed(1)), +r.y.toFixed(1), r.side.map(q => [q[0], q[6], q[12], q[20], q[30]])].join(' | ')).join('\n'));
