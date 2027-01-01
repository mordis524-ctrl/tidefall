// THE FIRE ISLAND (switch `fireIsland`, off; docs/FIREISLAND.md), the shape of its top. Pure, no three.js, runs in node. Meters, x = east, z = south. Heights are true: 0 = the sea, the land lies at 250.
// The one idea: a volcano went off the wrong way round. It pushed the land up on a pillar, left a hole that goes down where a mountain would go up, and the lava it threw froze in the air, a wave of black glass.
// The river of lava doesn't come out of the hole, it runs into it.
import { createSpiral, ease, mix } from './spiral.js';
import { dice, noise, curve, toPath } from '../northland/shape.js';
export { ease, mix, dice, noise, toPath };
const DEG = Math.PI / 180, TAU = Math.PI * 2;
export const TOP = 250;
// ---------- the outline: meters from the middle, by direction ----------
export const rimAt = a => 309 + 15 * Math.sin(2 * a + 1.2) + 9 * Math.sin(3 * a + .4) + 6 * Math.sin(5 * a + 2) + 2.6 * Math.sin(11 * a) + 1.6 * Math.sin(23 * a + 1);
export const PIER = { at: [0, 300], w: 7, from: 270, to: 322 };          // the landing of the lift that comes up from the sea: a tongue of rock and planks over the edge
export const LIFT = { at: [0, 317], r: 3.1 };
export const inland = (x, z) => { const land = rimAt(Math.atan2(x, z)) - Math.hypot(x, z), pier = z > PIER.from - 20 ? Math.min(PIER.w / 2 - Math.abs(x), PIER.to - z) : -99; return Math.max(land, pier); };          // below 0 = nothing but air
// ---------- the reverse volcano ----------
export const HOLE = { at: [14, 4], r: 128, floor: 16, flat: 46 };
export const DOWN = createSpiral({ at: HOLE.at, out: [HOLE.r, TOP], inn: [HOLE.flat, HOLE.floor], from: [119.5, TOP - .2], to: [51, HOLE.floor], turns: 2.5, a0: 12 * DEG, w: 7.4, goats: [
  { f: 200 * DEG, long: 64 * DEG, n: 20, w: 4.2 }, { f: 500 * DEG, long: 84 * DEG, n: 20, w: 4.2 },
], wide: [{ f: 78 * DEG, long: 13 * DEG, more: 3 }, { f: 300 * DEG, long: 12 * DEG, more: 5 }, { f: 640 * DEG, long: 14 * DEG, more: 4.5 }] });
export const inHole = (x, z) => HOLE.r - Math.hypot(x - HOLE.at[0], z - HOLE.at[1]);
export const polar = (deg, r, at = HOLE.at) => [at[0] + Math.sin(deg * DEG) * r, at[1] + Math.cos(deg * DEG) * r];
// the arm of the crane: a long pier over the hole, the second lift hangs at its end
export const ARM = { deg: 285, w: 4.6, out: 134, inn: 25.5 }; { const [x, z] = polar(ARM.deg, ARM.inn + 3.4); ARM.lift = [x, z]; ARM.r = 3.1; }
export const onArm = (x, z) => { const dx = x - HOLE.at[0], dz = z - HOLE.at[1], a = ARM.deg * DEG, along = dx * Math.sin(a) + dz * Math.cos(a), off = dx * Math.cos(a) - dz * Math.sin(a), far = Math.min(ARM.out - along, along - ARM.inn, ARM.w / 2 - Math.abs(off)), end = ARM.r + 1.5 - Math.hypot(x - ARM.lift[0], z - ARM.lift[1]); return Math.max(far, end); };          // meters inside its planks
// ---------- the river of lava: x, z, height of its surface ----------
export const RIVER = { w: 9.5, pts: [[224, -196, 276], [214, -172, 272.5], [196, -150, 268], [194, -124, 264.5], [208, -98, 261.5], [212, -72, 258.5], [200, -46, 255.5], [186, -22, 252.6], [176, -4, 250.6], [160, 4, 249.4], [143, 4, 249]] };
export const SPRING = { at: [226, -200], r: 12, y: 276.3 };
export const LAKE = { at: [47, 3.5], r: 15, y: 16.18 };          // where it all runs to, in the floor of the hole. It turns slowly and goes down in its middle
export const FALL = { deg: 90, r: 127 };
// ---------- places ----------
export const TOWN = { at: [0, 214], r: 47, h: TOP };                       // Volcano's Way (working name)
export const CRAFT = { at: [-22, -196], r: 52, h: 255 };                    // Crafter's Town, under the wave
export const WAVE = { at: [-40, -196], yaw: 0, s: 2.6, y: 241.5 };          // the great wave. Its back is west, it breaks toward the east, over the town. Its foot lies under the ground
export const CAVEMOUTH = { at: [-68, -194], h: 291 };
export const DEN = { at: [212, 120], h: 245.6 };                               // the low tunnel of the toads
export const SPA = { at: [-216, 18], steps: [[-170, 30, 251.5], [-196, 30, 255], [-222, 18, 259], [-250, 0, 263.5]] };
// round pools: x, z, r, height of the water, kind
export const POOLS = [
  { x: -176, z: 40, r: 9, y: 251.1 }, { x: -182, z: 8, r: 7, y: 251.1 }, { x: -204, z: 48, r: 8, y: 254.6 }, { x: -202, z: 16, r: 10, y: 254.6 }, { x: -228, z: 34, r: 8.5, y: 258.6 }, { x: -230, z: -4, r: 9.5, y: 258.6 }, { x: -254, z: 14, r: 8, y: 263.1 }, { x: -250, z: -22, r: 7, y: 263.1 },
  { x: -106, z: 196, r: 10, y: 249.5 }, { x: 84, z: -214, r: 9, y: 255.2 }, { x: 128, z: 214, r: 8, y: 247.6 },
];
export const DRAIN = { x: -150, z: -62, r: 11, y: 252.4, deep: 6.5 };        // the spring that runs backwards: it empties itself, and there is a way in at its bottom
// ---------- ways: x, z, height ----------
const P = (id, w, pts, soft) => ({ id, w, pts, soft });
export const WAYS = [
  P('main', 7, [[0, 318, TOP], [0, 292, TOP], [0, 262, TOP], [0, 236, TOP], [2, 196, TOP], [6, 168, TOP], [10, 146, TOP]]),
  P('hike', 5, [[64, 270, 250.8], [50, 256, 250.4], [34, 244, TOP], [18, 232, TOP]]),          // out of the tunnel, into the town
  P('west1', 5, [[-18, 200, TOP], [-60, 184, 250.5], [-104, 166, 252], [-136, 132, 251.5], [-154, 92, 251], [-162, 52, 251.6], [-166, 24, 251.6]]),
  P('spa', 4.4, [[-166, 24, 251.6], [-186, 28, 252.5], [-194, 32, 255.1], [-212, 32, 255.4], [-218, 20, 259.1], [-238, 14, 259.4], [-243, 2, 263.6], [-262, -4, 263.8], [-278, -14, 264.5]], 2.4),
  P('west2', 5, [[-166, 24, 251.6], [-164, -14, 252.4], [-168, -48, 253.4], [-160, -84, 254], [-136, -106, 254], [-104, -122, 253.6], [-66, -134, 253.4], [-34, -146, 254], [-16, -158, 254.8]]),
  P('east1', 5, [[20, 200, TOP], [64, 190, 249.6], [108, 176, 248.4], [146, 150, 247], [178, 114, 246], [196, 74, 247.4], [200, 34, 250], [196, 4, 252.4], [192, -11, 253.3]]),
  P('bridge', 4.6, [[192, -11, 253.3], [178, -37, 254.9]], 1.4),
  P('east2', 5, [[178, -37, 254.9], [166, -64, 255.8], [150, -96, 256.6], [126, -130, 256.4], [92, -160, 256], [56, -176, 255.4], [22, -184, 255]]),
  P('high', 4.4, [[150, -96, 256.6], [160, -128, 262], [168, -160, 268.4], [180, -190, 274.6], [196, -214, 279.6], [214, -226, 281.6]], 5),
  P('den', 4, [[178, 114, 246], [194, 118, 245.4], [205, 119.4, 245.5], [216, 120.6, 245.5]], 3),
  P('rim', 5.4, Array.from({ length: 33 }, (_, i) => { const a = (-196 + i * 11.2) ; return [...polar(a, 139), TOP]; }).filter(([x, z]) => Math.hypot(x - 153, z - 4) > 15)),
  P('craftSouth', 6, [[-14, -176, 255], [-12, -158, 254.6], [0, -146, 252], [8, -135, 250.2]]),
  // up to the cave in the wave: two long flights along its inner side
  P('waveA', 4.6, [[-32, -170, 255], [-44, -166, 256], [-52, -172, 258.4], [-55, -190, 265.2], [-56, -210, 272.8], [-58, -222, 276.6], [-63, -226, 277]], 1.2),
  P('waveB', 4.6, [[-63, -226, 277], [-67, -220, 278], [-67.5, -210, 283.4], [-67, -200, 289], [-68, -195, 290.8], [-74, -194, 291], [-82, -194, 291]], 1.2),
  P('balcony', 5, [[-103, -160, 291.6], [-99, -152, 291.8], [-90, -147, 291.8], [-80, -147, 291.8]], 1),
];
const boxOf = (L, m) => [Math.min(...L.map(p => p[0])) - m, Math.min(...L.map(p => p[1])) - m, Math.max(...L.map(p => p[0])) + m, Math.max(...L.map(p => p[1])) + m];
const BOXES = WAYS.map(w => boxOf(w.pts, 12)), RBOX = boxOf(RIVER.pts, 16);
export const wayAt = (x, z, more = 0) => { let best = null; for (let i = 0; i < WAYS.length; i++) { const b = BOXES[i]; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const q = toPath(WAYS[i].pts, x, z), d = q[0] - WAYS[i].w / 2; if (d < more && (!best || d < best.d)) best = { d, h: q[1], way: WAYS[i] }; } return best; };
export const riverAt = (x, z) => { if (x < RBOX[0] || x > RBOX[2] || z < RBOX[1] || z > RBOX[3]) return null; const [d, y] = toPath(RIVER.pts, x, z); return { d: d - RIVER.w / 2, y }; };          // d below 0 = in the lava
// caves, in the words of js/land/tunnels.js: x, z, floor, half its width, height of its roof
export const TUNNELS = [
  // behind the first fall of the river: from the way down, a quarter round below the rim, into the rock
  (() => { const f = (90 - 12) * DEG, [r, y] = DOWN.way(f), L = [[r - 1, 0], [r + 5, 0], [r + 12, -.4], [r + 20, -1.6], [r + 29, -3], [r + 37, -3]]; return { id: 'fall', name: 'behind the fall', cap: true, pts: L.map(([q, u], i) => [...polar(90 + (i > 3 ? (i - 3) * 2.2 : 0), q), y + u, [3.4, 3.4, 3.6, 5, 8.5, 7.5][i], [6.4, 6.4, 6.4, 8, 11, 9][i]]) }; })(),
  { id: 'den', name: 'the den', cap: true, pts: [[212, 120, 245.6, 3.2, 5.6], [218, 121, 245.3, 3, 5], [226, 124, 243.8, 2.9, 4.8], [233, 130, 241.8, 3.4, 5.2], [238, 138, 240, 7, 8], [239, 148, 239.2, 12.5, 11.5], [234, 158, 239.2, 10.5, 9.5]] },
  { id: 'wave', name: 'in the glass', hole: 24, pts: [[-71, -194, 291, 3.1, 6.2], [-78, -194, 291, 3.3, 6.4], [-86, -194, 291, 5.5, 10], [-98, -192, 290.6, 12.5, 18], [-106, -184, 290.6, 12, 18], [-108, -172, 291, 5, 8], [-105, -163, 291.4, 3.3, 6.4], [-101, -155, 291.7, 3.2, 6.2]] },
  { id: 'hike', name: 'the way down', cap: true, pts: [[60, 266, 250.8, 3, 5.6], [65, 271, 250.6, 2.9, 5.4], [72, 277, 249.4, 2.9, 5.2], [80, 282, 247.8, 2.9, 5.2], [89, 284, 246, 2.9, 5]] },          // comes up from the long way along the pillar (foot.js). At its end the other land begins
  { id: 'drain', name: 'under the spring', pts: [[DRAIN.x - 2, DRAIN.z, 245.9, 2.8, 5], [DRAIN.x - 9, DRAIN.z + 1, 244.6, 2.8, 4.6], [DRAIN.x - 16, DRAIN.z + 4, 241, 2.9, 4.8], [DRAIN.x - 24, DRAIN.z + 9, 237.4, 4, 6], [DRAIN.x - 34, DRAIN.z + 17, 236, 9.5, 10], [DRAIN.x - 44, DRAIN.z + 22, 236, 8.5, 9]], cap: true },
];
export const GLASS = { at: [-101, -190], r: 27 };          // the rock inside the wave, high enough to hold its cave
// ---------- heights ----------
function wild(x, z) {
  const n = noise(x / 46, z / 46) - .5, m = noise(x / 13 + 9, z / 13) - .5;
  let h = TOP + 2.6 * n + .7 * m;
  h += 9 * ease(60, 0, Math.hypot((x + 196) / 1.3, z - 176)) + 6 * ease(44, 0, Math.hypot(x + 236, z - 128));          // the coral hills in the southwest
  h += 30 * ease(118, 12, Math.hypot((x - 232) / 1.05, (z + 212) / 1.25)) + 5 * n * ease(120, 40, Math.hypot(x - 232, z + 212));          // the high corner the river comes from
  h -= 5.5 * ease(74, 20, Math.hypot(x - 196, (z - 122) / .9));                                            // the low field of small waves
  h += 19 * ease(37, 20, Math.hypot(x - 238, z - 142)) ;                                                    // the knoll over the den
  h += 5 * ease(150, 60, Math.hypot(x + 60, z + 230)); h += 12 * ease(25, 12, Math.hypot(x - 80, z - 279));          // the knoll the hike comes out of
  return h;
}
const flatten = (h, d, r, soft, y) => d < r + soft ? mix(y, h, ease(r, r + soft, d)) : h;
export function ground(x, z, built = true) {          // built = with the planks over the river, the arm over the hole and the pier: what one walks on. Without = what is drawn as ground
  if (built && onArm(x, z) > 0) return TOP;
  const c = inland(x, z); if (c < -3) return -6; const q = inHole(x, z);
  if (q > 0) return DOWN.height(x, z);
  let h = wild(x, z); const fine = .32 * (noise(x / 4.4 + 9, z / 4.4) - .5);
  // the hot terraces: pale steps, each with a low rim
  { const d = Math.hypot((x + 212) / 62, (z - 14) / 58); if (d < 1.25) { const s = -x + 7 * Math.sin(z * .06) + 4 * Math.sin(z * .13 + 1), S = [[158, 251.4], [189, 254.9], [215, 258.9], [241, 263.4]]; let y = h; for (const [a, b] of S) y = mix(y, b + .1 * fine, ease(a - 1, a + 2.4, s)); h = mix(h, y, 1 - ease(.92, 1.25, d)); } }
  h = flatten(h, Math.hypot(x - TOWN.at[0], z - TOWN.at[1]), TOWN.r, 26, TOWN.h); h = flatten(h, Math.hypot((x - CRAFT.at[0]) / 1.15, z - CRAFT.at[1]), CRAFT.r, 24, CRAFT.h); h = flatten(h, -q, 22, 24, TOP);          // level ground: both towns, the rim
  h = mix(TOP - 1, h, ease(0, 16, c) * .7 + .3);
  // the rock inside the wave
  { const d = Math.hypot((x - GLASS.at[0]) / 1.0, (z - GLASS.at[1]) / 1.32) + 2.4 * (noise(x / 7, z / 7) - .5); if (d < GLASS.r + 10) { h = mix(h, 316 - .14 * d * d * .1, ease(GLASS.r + 5, GLASS.r - 4, d)); } }
  for (const p of POOLS) { const d = Math.hypot(x - p.x, z - p.z) + .7 * Math.sin(Math.atan2(x - p.x, z - p.z) * 3 + p.x); if (d < p.r + 5) { h = mix(p.y + .28, h, ease(p.r + .8, p.r + 5, d)); h = mix(p.y - 1.15, h, ease(p.r - 3.6, p.r + .5, d)); } }
  { const d = Math.hypot(x - DRAIN.x, z - DRAIN.z); if (d < DRAIN.r + 6) { h = mix(DRAIN.y + .4, h, ease(DRAIN.r + 1, DRAIN.r + 6, d)); h = mix(DRAIN.y - DRAIN.deep, h, Math.min(1, Math.max(0, (d - 2.4) / (DRAIN.r - 1.6)))); } }
  const k = riverAt(x, z); if (k && k.d < 9) { h = mix(k.y + .75, h, ease(.6, 9, k.d)); h = mix(k.y - .55, h, ease(-1.3, .9, k.d)); }
  { const d = Math.hypot(x - SPRING.at[0], z - SPRING.at[1]); if (d < SPRING.r + 9) { const open = k ? ease(7, 1, k.d) : 0; h = mix(mix(SPRING.y + 2.4, k ? k.y + .6 : 0, open), h, ease(SPRING.r + 1.5, SPRING.r + 9, d)); h = mix(SPRING.y - .6, h, ease(SPRING.r - 2.4, SPRING.r + .2, d)); } }
  let best = null, sum = 0, w = 0; for (let i = 0; i < WAYS.length; i++) { const b = BOXES[i]; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const r = WAYS[i]; if (!built && r.id === 'bridge') continue; const t = toPath(r.pts, x, z), s = 1 - ease(r.w / 2, r.w / 2 + (r.soft ?? 4.5), t[0]); if (s > 0) { sum += s * s * t[1]; w += s * s; best = Math.max(best || 0, s); } } if (w) h = mix(h, sum / w, best);
  return h + (w && best > .9 ? 0 : fine);
}
// what the ground is, for its colors and for what grows: sand, grass, glass (black), crust (pale, hot), path
export function kindAt(x, z) {
  if (inHole(x, z) > -1) return 'hole'; const n = .7 * noise(x / 52 + 4, z / 52) + .3 * noise(x / 23, z / 23 + 8), m = noise(x / 6.5, z / 6.5 + 3), v = n + .16 * (m - .5);
  if (Math.hypot((x + 212) / 62, (z - 14) / 58) < 1.02) return 'crust';
  if (Math.hypot(x - GLASS.at[0], (z - GLASS.at[1]) / 1.32) < GLASS.r + 7) return 'glass';
  const k = riverAt(x, z); if (k && k.d < 3.2 + 3 * m) return 'glass'; const q = -inHole(x, z); if (q < 7 + 6 * n) return 'sand';
  const hot = ease(80, 30, Math.hypot(x - 196, z - 122)) + ease(60, 10, Math.hypot(x - 226, z + 200)); return v > .43 + .3 * hot ? 'grass' : 'sand';
}
export const COAST = Array.from({ length: 180 }, (_, i) => { const a = i / 180 * TAU; return [Math.sin(a) * rimAt(a), Math.cos(a) * rimAt(a)]; });
export const AREA = (() => { let s = 0; for (let i = 0; i < 2000; i++) s += rimAt(i / 2000 * TAU) ** 2 / 2 * TAU / 2000; return s; })();
