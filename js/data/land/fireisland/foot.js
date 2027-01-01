// THE FOOT OF THE FIRE ISLAND: the landing in the sea, the sand that leads to the pillar, and the long way up around it (docs/FIREISLAND.md). Pure. The same numbers for x and z as on the island above it, so what hangs over it is the real one.
import { createSpiral, ease, mix } from './spiral.js';
import { dice, noise, toPath } from '../northland/shape.js';
import { LIFT } from './shape.js';
const DEG = Math.PI / 180;
export const PILLAR = { at: [0, 0], r: 128, waist: 60, top: 212 };
export const UP = createSpiral({ at: PILLAR.at, out: [PILLAR.r, 4], inn: [PILLAR.waist, PILLAR.top], from: [119.5, 4.2], to: [71, 182], turns: 1.72, a0: -6 * DEG, w: 6.6, wide: [{ f: 105 * DEG, long: 13 * DEG, more: 5 }, { f: 330 * DEG, long: 14 * DEG, more: 5 }, { f: 520 * DEG, long: 12 * DEG, more: 4 }] });
export const LANDING = { at: [0, 313], r: 17, h: 2.4, lift: LIFT };          // the rock in the sea where boats tie up and the lift stands
export const SPIT = { w: 11, pts: [[0, 138, 3.6], [-7, 168, 2.9], [-10, 196, 2.3], [-3, 226, 2.2], [5, 256, 2.2], [3, 284, 2.4], [0, 300, 2.4]] };
const end = UP.all, [er, ey] = UP.way(end), ea = UP.angle(end), pol = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
const cf = 330 * DEG, [cr, cy] = UP.way(cf), ca = UP.angle(cf);
export const TUNNELS = [
  { id: 'up', name: 'the last stretch', cap: true, pts: [[...pol(ea - .02, er - .5), ey, 3.1, 5.8], [...pol(ea, er - 7), ey, 3, 5.6], [...pol(ea + .05, er - 15), ey + 1, 2.9, 5.4], [...pol(ea + .22, er - 23), ey + 2.6, 2.9, 5.2], [...pol(ea + .5, er - 29), ey + 4, 2.9, 5]] },
  { id: 'rest', name: 'the cool cave', cap: true, pts: [[...pol(ca, cr - .5), cy, 3.2, 5.6], [...pol(ca + .01, cr - 7), cy, 3, 5.2], [...pol(ca + .05, cr - 14), cy, 5, 6.6], [...pol(ca + .1, cr - 21), cy, 7, 8], [...pol(ca + .17, cr - 25), cy, 6, 7]] },
];
export const END = { at: [TUNNELS[0].pts[4][0], TUNNELS[0].pts[4][1]] };
const shoreOf = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z), isle = 152 + 7 * Math.sin(2 * a + 1) + 4 * Math.sin(5 * a) + 2 * Math.sin(11 * a + 2) - r, land = LANDING.r + 1.2 * Math.sin(a * 40) - Math.hypot(x - LANDING.at[0], z - LANDING.at[1]), [d] = toPath(SPIT.pts, x, z), sand = SPIT.w / 2 + 2 * Math.sin(z * .09) + 1.3 * Math.sin(z * .23 + 1) - d; return [Math.max(isle, land, sand), isle, land, sand]; };
export const shore = (x, z) => shoreOf(x, z)[0];
export function ground(x, z) {
  const r = Math.hypot(x, z); if (r < PILLAR.r) return UP.height(x, z);
  const [c, isle, land] = shoreOf(x, z), m = noise(x / 9, z / 9) - .5;
  let h = c < 0 ? Math.max(-6, .2 + c * .15 - Math.max(0, -c - 9) * .2) : .2 + 2.5 * (1 - Math.exp(-c / 4.5)) + .4 * m * ease(1, 5, c);
  if (isle > 0) h = mix(h, 4 + .5 * m, ease(4, 16, isle)); h = mix(4, h, ease(PILLAR.r, PILLAR.r + 9, r));
  if (land > 0) h = mix(h, LANDING.h, ease(.4, 2.2, land)); { const [d, y] = toPath(SPIT.pts, x, z), k = 1 - ease(2, 4.6, d); if (k > 0) h = mix(h, y, k); }
  return h;
}
export const COAST = Array.from({ length: 160 }, (_, i) => { const a = i / 160 * Math.PI * 2; let r = 345; while (r > 100 && shore(Math.sin(a) * r, Math.cos(a) * r) < 0) r -= 1; return [Math.sin(a) * r, Math.cos(a) * r]; });
export { ease, mix, dice, noise };
