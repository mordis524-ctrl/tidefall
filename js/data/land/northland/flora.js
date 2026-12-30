// THE HOME ISLAND, what grows on it (switch `islandBeauty`, docs/NORTHLAND.md "Step 2"). Pure data and dice, no three.js. Drawn by js/land/newvale/cover.js with the Dandledown's small flowers and grass.
// The island's own idea: along the old stones, straight from the lighthouse out to sea, runs one river of white and gold flowers, even over the sand. White grows nowhere else, so one sees the line from the lamp.
// Everything else is sea blue and pink: bells around the hill, sea pinks (`clover`) and lavender on the grass below.
import { ground, along, LIGHT, TONGUE, DUNE, ARCH, COVE, noise, ease } from './shape.js';
import { CAMP } from './camp.js';
import { brushPaths } from '../bloomPlants.js';

export const RIVER = { from: 15, to: 131, half: [5.2, 3.4], sand: .62 };          // meters from the lighthouse, half its width at both ends, how thick it stands on sand
// big pools: x, z, half length, half width, turned (degrees), the two kinds in it
const POOLS = [
  [-19, -8, 11, 6, 60, 'bell', 'lavender'], [-6, -30, 13, 5, 10, 'bell', 'bell'], [15, -24, 8, 5, -40, 'lavender', 'bell'], [-13, 5, 8, 4.5, -20, 'bell', 'clover'], [-34, -41, 11, 5, 14, 'lavender', 'bell'], [-45, -36, 6, 4, 80, 'clover', 'lavender'],
  [-20, 20, 14, 5, 12, 'clover', 'lavender'], [16, 23, 10, 4, -8, 'clover', 'bell'], [38, -11, 9, 5, 80, 'lavender', 'clover'], [30, -25, 8, 4, 40, 'clover', 'clover'], [-36, 5, 6, 11, 0, 'lavender', 'clover'], [-7, 25, 7, 3, 0, 'clover', 'bell'], [33, 18, 7, 4, -30, 'lavender', 'bell'],
];
const DRIFTS = { meadow: ['clover', 0, 'lavender', 0, 0, 'clover', 0], hill: ['bell', 0, 0, 'clover', 0, 0] }, dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
export const FOOT = { meadow: 'clover', hill: 'bell' };          // who gathers at the foot of a rock
export const GRASS = { meadow: [.36, .30, 1.05], hill: [.30, .26, .95], sand: [.4, .3, 1] };          // how high the lawn is, how much higher in waves, its islands of long grass
export function river(x, z) { const [s, o] = along(x, z), R = RIVER; if (s < R.from || s > R.to || Math.abs(o) > 9) return 0; const k = (s - R.from) / (R.to - R.from), half = R.half[0] + (R.half[1] - R.half[0]) * k, w = 1.5 * Math.sin(s * .13 + 1) * (.4 + .6 * k) + 2.6 * (noise(x / 4.2 + 5, z / 4.2) - .5), gap = noise(x / 8.5, z / 8.5 + 21); return ease(0, 2.2, half - Math.abs(o - w)) * (.35 + .65 * ease(.22, .42, gap)); }
// { id, k = how thick it grows here 0 to 1 } or null
export function flowerAt(area, x, z) {
  const sand = area === 'sand', r = river(x, z); if (r > .03) return { id: noise(x / 2.6 + 3, z / 2.6) > .60 ? 'cup' : 'daisy', k: sand ? r * RIVER.sand : r }; if (sand) return null;
  const w = 6 * (noise(x / 9 + 3, z / 9) - .5) + 2.2 * (noise(x / 3.3, z / 3.3 + 7) - .5); let best = null;
  for (const [a, b, l, h, deg, one, two] of POOLS) { const dx = x - a, dz = z - b; if (dx * dx + dz * dz > (l + h) ** 2) continue; const t = deg / 57.296, c = Math.cos(t), s = Math.sin(t), u = dx * c + dz * s, v = -dx * s + dz * c + 2 * Math.sin(u * .3 + a), d = (1 - Math.hypot(u / l, v / h)) * Math.min(l, h) + w; if (d > 0 && (!best || d > best.d)) best = { d, id: Math.sin(u * .33 + 1.4 * Math.sin(v * .5) + a) + w * .16 > .35 ? two : one }; }
  if (best) return { id: best.id, k: ease(0, 2.6, best.d) };
  const D = DRIFTS[area]; if (!D) return null; const c = 11, u = x + 2 * Math.sin(z * .31) + .8 * Math.sin(z * .9 + x * .3), v = z + 2 * Math.sin(x * .29 + 1); let m = 1e9, q = 0;
  for (let a = Math.floor(u / c) - 1, n = 0; n < 3; n++) for (let b = Math.floor(v / c) - 1, e = 0; e < 3; e++) { const p = a + n, f = b + e, d = Math.hypot(u - (p + dice(p, f, 31)) * c, (v - (f + dice(p, f, 32)) * c) * 1.3); if (d < m) { m = d; q = dice(p, f, 33); } }
  const id = D[(q * D.length) | 0], k = ease(3.9, 1.9, m); return id && k > .02 ? { id, k: k * .8 } : null;
}
// on the sand: dune grass in combs above the tide, thicker by the stones, and the river of flowers
export function sandy(x, z, y, q, e, byStone) {
  if (y < 1.75 || Math.hypot(x - COVE.at[0], z - COVE.at[1]) < COVE.r + 1 || Math.hypot(x - 10, z - 51) < 9) return null;          // the cove and the middle of the big beach stay free
  const f = flowerAt('sand', x, z); if (f && q < f.k * .8) return { green: e < .5 ? 13 : 15, s: .95, tall: f.id === 'cup' ? .60 : .66, flower: f.id, size: 1 };
  const comb = Math.sin(x * .27 + 2 * Math.sin(z * .13)) * Math.sin(z * .31 + 1.7 * Math.sin(x * .11)) + .5 * (noise(x / 5, z / 5) - .5), high = ease(2.1, 3.1, y); if (q < .62 * high * ease(.24, .60, comb) || f && q < .5 * f.k + .2) return { green: e < .68 ? 15 : 14, s: .95 + .4 * e, tall: .52 + .40 * e }; return null;
}
// where nothing grows: under and around everything that stands there, the lighthouse and its stair, the arch
export const NO = [[LIGHT[0], LIGHT[1], 6.6], [ARCH.at[0], ARCH.at[1], 4.6], [DUNE.at[0], DUNE.at[1], 3], ...CAMP.filter(c => c.trod).map(c => [c.x, c.z, c.trod])];
export const GROWS = { flowerAt, FOOT, GRASS, sandy, no: NO, BOULDERS: [], MOUTHS: [], paved: () => false, low: 1.75, farLow: 2.1 };
// blossoms that hang down the cliffs around the hill: sea green and cream, about every second wall (js/land/newvale/beauty.js)
export const HANGS = ([x, y, z, , , , , h, , step]) => !step && h > 3 && y > 6 && noise(x / 9 + 5, z / 9 + 11) > .46 ? ['fern', y > 10 ? 'lagoon' : 'cream'] : null;
// ---------- the painter's brush, once for the whole ground after the paths (js/land/paint.js): color under the flowers, trodden earth around the camp, the line the last tide has left ----------
const FAR = { daisy: '#e6ecd2', cup: '#e4d470', clover: '#dcaccc', lavender: '#a294da', bell: '#86a8e4' }, DARK = { daisy: '#80bc86', cup: '#a0bc68', clover: '#7cb490', lavender: '#5f9f98', bell: '#4f9a96' };
export function brushNorth(land, tools) {
  const { cells, oval, roll, g, free: open } = tools; brushPaths(land, tools);
  cells(.5, (i, j, a, b) => { const x = a + roll(i, j, 51) * .5, z = b + roll(i, j, 52) * .5, area = land.paintAt(x, z), f = flowerAt(area, x, z), sand = area === 'sand'; if (!f || roll(i, j, 53) > f.k * .95 || !open(x, z)) return; const t = roll(i, j, 54); g.globalAlpha = sand ? .26 : .34; oval(x, z, .5 * (.55 + .5 * t), .5 * (.4 + .3 * t), sand ? ['#b8c890', '#d8cf98'][t < .5 ? 0 : 1] : t < .4 ? FAR[f.id] : DARK[f.id], roll(i, j, 55) * 3); });
  for (const c of CAMP) { if (!c.trod || c.sand) continue; const R = c.trod + .5; cells(.42, (i, j, a, b) => { const x = a + roll(i, j, 71) * .42, z = b + roll(i, j, 72) * .42, d = Math.hypot(x - c.x, z - c.z) + 1.1 * (noise(x * 1.1, z * 1.1) - .5); if (d > R) return; const t = roll(i, j, 73); g.globalAlpha = .62 * ease(R, R - .9, d); oval(x, z, .36, .28, ['#e6cb9a', '#d2b283', '#f2dcb0', '#c2a478'][t * 3.99 | 0], t * 3); }, [c.x - R - 1, c.z - R - 1, c.x + R + 1, c.z + R + 1]); }
  // the tide's line: one thin, broken hem of dry weed and small stuff, and damp sand below it. Small dabs, big ones look like stains
  cells(.34, (i, j, a, b) => { const x = a + roll(i, j, 81) * .34, z = b + roll(i, j, 82) * .34, h = ground(x, z); if (h > 1.9 || h < -.8) return; const t = roll(i, j, 83), line = Math.abs(h - 1.32 - .16 * Math.sin(x * .31) * Math.sin(z * .27)); if (line < .045 && t > .45) { g.globalAlpha = .34; oval(x, z, .13, .06, t > .8 ? '#8c8a68' : '#b89870', t * 40); } else if (h < 1.05) { g.globalAlpha = .20; oval(x, z, .34, .26, h < .4 ? '#c8a27c' : '#d8b48a', t * 3); } });
  g.globalAlpha = 1;
}
