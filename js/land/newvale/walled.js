// THE NEW BELLWAKE VALE: is this spot of ground behind a piece of cliff? Pure, runs in node.
// Two pieces don't always meet, and between them one saw the grassy slope behind the wall, like through a window. Ground in there is painted as rock (ground.js) and nothing grows on it (cover.js).
import { CLIFFS } from '../../data/land/newvale/rocks.js';
const CELL = 6, key = (x, z) => Math.floor(x / CELL) * 4096 + Math.floor(z / CELL), BESIDE = 1.5, FRONT = .9;          // meters: how far beyond its side and its foot a piece still counts
const sort = L => { const cells = new Map(); for (const [x, y, z, fx, fy, fz, w, , wide, step] of L) {
  if (step) continue; const s = Math.sin(w), c = Math.cos(w), r = (fx - x) * s + (fz - z) * c + FRONT, half = wide / 2 + BESIDE, o = { x, z, s, c, r, half, foot: fy - .1, top: y }, R = Math.hypot(half, r); for (let i = Math.floor((x - R) / CELL); i <= Math.floor((x + R) / CELL); i++) for (let j = Math.floor((z - R) / CELL); j <= Math.floor((z + R) / CELL); j++) { const k = i * 4096 + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); }
} return cells; };
// 0 = open ground, up to 1 = between two pieces or behind their edge (rock if it is a slope), 2 = the drawn rock itself covers it (rock in any case: one only sees it through a slot). y = height of the ground there, rocks = H.rocks
export const walledBy = L => { const cells = sort(L); return function walled(x, z, y, rocks) {          // HOMEISLAND: any land's own cliffs
  if (rocks?.inside(x, y + .15, z)) return 2; let v = 0; for (const o of cells.get(key(x, z)) || []) { if (y < o.foot || y > o.top - .5) continue; const dx = x - o.x, dz = z - o.z, out = dx * o.s + dz * o.c; if (out < .4 || out > o.r) continue; const side = o.half - Math.abs(dx * o.c - dz * o.s); if (side > 0) v = Math.max(v, Math.min(1, side / .5)); } return v;
} };
export const walled = walledBy(CLIFFS);
