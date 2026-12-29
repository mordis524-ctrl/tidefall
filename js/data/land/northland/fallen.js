// THE HOME ISLAND: more broken stone on the hill and along the long sand (the owner, Dec 29: "not a ton, just a little bit"). Pure data and pure sums, no three.js. Drawn by js/land/northland/fallen.js.
import { LIGHT, TURN, out, dice } from './shape.js';
const D = 180 / Math.PI;
// ---------- a few more of ChatGPT's old walls: like OLDWALLS in things.js, last value = mirrored. Small by the hill, bigger farther out ----------
const sand = (n, s, o, deg, size, sunk, mirror) => [n, ...out(s, o), TURN * D + deg, size, sunk, mirror], hill = (n, x, z, deg, size, sunk, mirror) => [n, LIGHT[0] + x, LIGHT[1] + z, deg, size, sunk, mirror];
export const MORE = [
  hill('OldWall_B', -10.8, -5.5, 292, .95, .35, true), hill('OldWall_A', -7.5, -10.6, 24, 1.15, .2, false), hill('OldWall_C', 12, 6.6, 118, .9, .3, true),
  sand('OldWall_A', 57, -8.2, 24, 1.1, .3, true), sand('OldWall_B', 80, 8.4, 205, 1.3, .55, false), sand('OldWall_C', 107, 7.6, 196, 1.7, .6, true),
];
// ---------- curved pieces in the stone of the lighthouse: cream plaster, a blue band, bare blocks where it has come off ----------
// kind 'arc':  a slice of a round wall that still stands, leaning.  x, z = the middle of its foot, deg = where its outside looks, r = how round, turn = how many degrees of the circle, high, lean in degrees, band [from, to] in meters up, hole = a window [degrees, meters up]
// kind 'drum': a whole ring lying on its side, half in the sand. One walks through it.  deg = where its hole looks, long = how far through
const arc = (id, [x, z], deg, more) => ({ id, kind: 'arc', x, z, deg, ...more });
export const CHUNKS = [
  arc('hill', [LIGHT[0] + 9.2, LIGHT[1] - 9.6], 136, { part: 'hill', r: 5.2, turn: 62, high: 2.5, lean: 7, sunk: .35, band: null, thick: .7 }),
  arc('near', out(69, -8.6), TURN * D + 196, { part: 'sand', r: 6, turn: 74, high: 3.6, lean: 9, sunk: .5, band: [2, 3.2], thick: .8 }),
  { id: 'drum', kind: 'drum', part: 'sand', x: out(98, -.4)[0], z: out(98, -.4)[1], deg: TURN * D + 90 + 7, r: 5.5, long: 6.2, sunk: .9, band: [2.1, 3.9], thick: .85 },
  arc('far', out(116, 7.6), TURN * D + 338, { part: 'sand', r: 7, turn: 72, high: 4.9, lean: 11, sunk: .6, band: [2.9, 4.4], hole: [-4, 1.5], thick: .95 }),
];
// single blocks that broke off: [x, z, size, sunk]. Low ones only, feet go around the bigger ones
export const BLOCKS = [[69, -5.8, .8], [66, -6.4, .6], [72.4, -6.2, .7], [93.2, 4.2, .9], [94, -6.6, .8], [102.6, 5.4, .75], [103, -5.6, 1], [111.6, 5.2, .9], [119.5, 4.4, .85], [115, 3.6, .65], [87, -8.8, .75], [62, 9.4, .6]].map(([s, o, k]) => [...out(s, o), k, 'sand']).concat([[11.6, -6.8, .6], [7.4, -12.4, .55], [-9.6, -8.2, .5], [10.2, 8.8, .5]].map(([x, z, k]) => [LIGHT[0] + x, LIGHT[1] + z, k, 'hill']));
// how high an arc still is at t = 0..1 along it: broken in steps, never a clean line
export const topOf = (c, t, i = 0) => c.high * Math.min(1, .5 + 1.5 * Math.min(t + .04, (1 - t) * .8 + .06)) - .5 * dice(i, c.x, 3);
const COLS = c => Math.max(4, Math.round(c.r * c.turn / 57.3 / 1.05)); export { COLS };
export function fallenSolids(ground) {
  const S = [], put = (c, u, v, w, d, more, high) => { const a = c.deg / D, s = Math.sin(a), k = Math.cos(a), x = c.x + u * k + v * s, z = c.z - u * s + v * k, yaw = a + more; S.push({ x, z, w, d, yaw, top: ground(c.x, c.z) + high }, { x, z, w: w + .3, d: d + .3, yaw, slim: true }); };
  for (const c of CHUNKS) {
    if (c.kind === 'drum') { for (const e of [-1, 1]) { const inn = 3.55, w = c.r + .1 - inn; put(c, e * (inn + w / 2), 0, w, c.long - .4, 0, 2.4); } continue; }
    const n = COLS(c), tan = Math.tan(c.lean / D); for (let i = 0; i < n; i += 2) { const m = Math.min(2, n - i), t = (i + m / 2) / n, a = (t - .5) * c.turn / D, h = Math.max(topOf(c, i / n, i), topOf(c, (i + m) / n, i + 1)) - c.sunk, R = c.r - c.thick / 2, back = h * tan / 2; put(c, Math.sin(a) * R, Math.cos(a) * R - c.r - back, m * c.r * c.turn / D / n + .1, c.thick + back, a, h); }
  }
  for (const [x, z, k] of BLOCKS) if (k > .55) S.push({ x, z, r: k * .62, slim: true });
  return S;
}
