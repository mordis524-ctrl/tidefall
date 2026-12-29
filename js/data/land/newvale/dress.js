// WHAT LIES AROUND ON HALFSTORM (beauty pass, Dec 27): the beach after a tide, the holes Brasscap has dug, fallen trunks in the forest, the thieves' two camps. Pure data and dice.
// Shapes and drawing: js/land/newvale/dress.js. What one bumps into is in BULK. Old things and washed-up things, nothing that glows but the two campfires.
import { noise, dice, inForest, ARENA, COVE, KEEPAT, keepLocal } from './shape.js';
// [kind, x, z, degrees, size]. The same piece never stands twice in one picture with the same turn
export const PLACED = [
  // Brasscap's field: he comes up somewhere else every day
  ...[[-52, -12, 1.25], [-20, -10, .9], [-14, -38, 1.2], [-47, -46, 1], [-30, -52, 1.15], [-60, -32, .85], [-24, -26, .7], [-40, -24, .8]].map(([x, z, s], i) => ['mound', x, z, i * 77, s]),
  // fallen trunks beside the forest path. Two of them aren't trunks (camps.js, logOne and logTwo), so these keep one guessing
  ['trunk', 181, 82, 30, 1], ['trunk', 203, 74, 110, .85], ['trunk', 159, 60, 70, .9], ['trunk', 177, 34, 15, .8], ['trunk', 214, 20, 140, 1.05], ['trunk', 186, -72, 60, .95], ['trunk', 170, -104, 100, .8], ['trunk', 226, 8, 20, .9],
  // the grain thieves in the western meadow, and their leader on the shelf
  ['tent', -193, 60, 60, 1.30], ['tent', -192, 69, 125, 1.17], ['fire', -187, 64.5, 0, 1], ['sack', -190.5, 65.5, 20, 1], ['sack', -191.3, 64.7, 95, .9], ['sack', -190.4, 64.6, 160, 1.05], ['sack', -184, 60.4, 40, .95], ['box', -185, 69, 15, 1],
  ['tent', -154, -69, 20, 1.49], ['tent', -146, -71.5, -35, 1.30], ['tent', -157.5, -64, 80, 1.23], ['fire', -149.5, -65, 0, 1.15], ['sack', -151.5, -69.5, 10, 1], ['sack', -150.6, -70, 100, .9], ['sack', -153, -58.6, 60, 1], ['box', -144, -66.5, 30, 1], ['box', -143.4, -65.2, 70, .8], ['box', -157.6, -59.6, 10, .9],
  // big pieces the sea has brought
  ['drift', 48, 192, 25, 1.3], ['drift', -22, 189, 160, 1], ['drift', -92, 190, 70, 1.1], ['drift', 112, 186, 200, 1.2], ['drift', 160, 166, 120, 1], ['drift', -238, 96, 80, 1.15], ['drift', -258, 28, 10, 1.2], ['drift', -262, -24, 100, 1], ['drift', -250, 66, 45, .9], ['drift', -150, 178, 30, 1],
  ['net', 14, 187, 30, 1], ['net', -52, 186, 110, .9], ['net', -146, 171, 200, 1],
];
// a trunk is solid from end to end, for whoever walks and for whoever jumps on it (`log`, js/land/newvale/solid.js)
export const TRUNK = { w: 4.4, d: 1.0, top: .92 };
export const BULK = { tent: [[0, .2, 1.35], [0, -.9, 1.1]], box: [[0, 0, .55]], fire: [[0, 0, .55]] };
export function dressSolids(ground) {
  return PLACED.flatMap(([k, x, z, deg, s]) => k === 'trunk' ? [{ kind: 'box', x, z, w: TRUNK.w * s, d: TRUNK.d * s, yaw: deg / 57.2958, top: ground(x, z) + TRUNK.top * s, slim: true, log: {} }] : (BULK[k] || []).map(([u, v, r]) => { const a = deg / 57.2958, c = Math.cos(a), q = Math.sin(a), X = x + (u * c + v * q) * s, Z = z + (-u * q + v * c) * s; return { kind: 'round', x: X, z: Z, r: r * s, top: ground(x, z) + (k === 'tent' ? 1.9 : .9) * s, slim: true }; }));
}
// strewn by dice: kind → [how many tries, lowest, highest ground, how close to its likes, size from, to, only where the noise is above]
const STREW = { shell: [900, .15, 2.3, 0, .55, 1.25, .42], star: [420, .1, 1.7, 0, .7, 1.2, .5], weed: [520, .7, 1.7, 0, .7, 1.4, .46], stick: [420, .6, 3.4, 0, .6, 1.2, .4], dune: [3600, 2.1, 5.6, 0, .7, 1.35, .54], stones: [420, .3, 4.5, 0, .7, 1.5, .5] };
export function strew(land, H) {
  const out = [], [x0, z0, x1, z1] = land.bounds, seg = (p, q, x, z) => { const dx = q[0] - p[0], dz = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t); };
  const roads = (x, z) => { let m = 99; for (const r of land.roads) for (let i = 1; i < r.pts.length; i++) m = Math.min(m, seg(r.pts[i - 1], r.pts[i], x, z) - r.w / 2); return m; };
  let s = 0; for (const [k, [n, lo, hi, , a, b, over]] of Object.entries(STREW)) { s++; let made = 0; for (let i = 0; i < n * 14 && made < n; i++) {
    const x = x0 + (x1 - x0) * dice(i, s, 201), z = z0 + (z1 - z0) * dice(i, s, 202), h = land.wild(x, z); if (h < lo || h > hi || land.paintAt(x, z) !== 'sand') continue; if (noise(x / 9 + s * 7, z / 9 + s * 3) < over || H.clearAt(x, z) < .15) continue;
    if (Math.hypot(x - COVE.at[0], z - COVE.at[1]) < COVE.r + 5) continue; { const [p, q] = keepLocal(x, z); if (Math.abs(p) < KEEPAT.half + 10 && q > -4 && q < 60) continue; } if (roads(x, z) < .4) continue;
    out.push([k, x, z, dice(i, s, 203) * 360, a + (b - a) * dice(i, s, 204)]); made++; } }
  return out;
}
export const inArena = (x, z) => Math.hypot(x - ARENA.at[0], z - ARENA.at[1]), woody = (x, z) => inForest(x, z) > 0;
