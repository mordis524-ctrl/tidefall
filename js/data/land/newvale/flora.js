// THE NEW BELLWAKE VALE: which small flowers grow where, and the painter's brush for the ground under them, the paths and the shores. Pure data and dice, no three.js: the ground painter's worker reads it too.
// The heads are the Dandledown's (SMALL in js/data/land/bloomColors.js), the way they grow is Bellwake's own: no stripes, but wide pools and rivers of two kinds that run into each other, pink and gold on the
// meadow, violet and blue on the shelf, bluebells under the trees. At least a third of every level is calm grass. Looks: js/land/newvale/cover.js
import { brushPaths } from '../bloomPlants.js';
import { noise, ease, toPath, inForest, STREAM, POND, ARENA, COURT, CLEARING, keepLocal, COVE } from './shape.js';

// big pools: x, z, half length, half width, turned (degrees), the two kinds in it
export const POOLS = [
  [58, 108, 40, 13, 14, 'cosmos', 'daisy'], [-6, 78, 22, 10, -20, 'cosmos', 'clover'], [-44, 36, 26, 9, 8, 'cup', 'daisy'], [-52, 62, 15, 9, 40, 'cup', 'tulip'], [-128, 78, 24, 10, -28, 'cup', 'daisy'], [-196, 56, 26, 11, -48, 'cosmos', 'daisy'], [-150, 28, 22, 9, -20, 'tulip', 'cup'], [-216, 6, 24, 10, 78, 'cosmos', 'clover'], [84, 78, 22, 9, 30, 'poppy', 'daisy'], [18, 126, 30, 7, 2, 'daisy', 'cosmos'], [-88, 118, 17, 8, 14, 'daisy', 'cosmos'],
  [-24, 104, 24, 8, -34, 'poppy', 'daisy'], [36, 88, 20, 7, 48, 'cosmos', 'cup'], [118, 98, 20, 9, -12, 'cosmos', 'daisy'], [-176, 74, 20, 8, 24, 'cup', 'cosmos'], [-232, 26, 16, 8, 62, 'daisy', 'cosmos'],          // rivers through the middle of the meadow
  [-4, -58, 26, 8, 18, 'bell', 'lavender'], [66, -20, 18, 9, -30, 'lavender', 'cosmos'], [-92, 4, 18, 8, 50, 'cosmos', 'bell'], [-182, -62, 20, 9, 12, 'bell', 'daisy'],          // and over the high shelf
  [58, -46, 32, 11, -12, 'lavender', 'bell'], [-20, 14, 34, 9, 6, 'lavender', 'cosmos'], [-130, -20, 26, 11, 24, 'bell', 'lavender'], [-150, -98, 26, 10, -16, 'lavender', 'daisy'], [-70, -84, 15, 8, 10, 'bell', 'daisy'], [104, -58, 13, 24, 6, 'bell', 'daisy'], [-60, -62, 14, 6, 0, 'lavender', 'clover'],
  [-58, -168, 13, 24, 6, 'poppy', 'poppy'], [84, -166, 22, 10, 30, 'poppy', 'poppy'], [-122, -150, 20, 13, 60, 'poppy', 'poppy'], [40, -116, 20, 6, -18, 'poppy', 'poppy'],          // the castle level: only this one still grows there, dark as blood
  [178, 96, 22, 12, 30, 'bell', 'corn'], [160, 40, 18, 22, 10, 'bell', 'corn'], [222, 44, 16, 24, 8, 'bell', 'lavender'], [156, -36, 16, 20, 0, 'corn', 'bell'], [216, -88, 22, 16, 20, 'bell', 'lavender'], [150, -126, 16, 18, 0, 'lavender', 'bell'], [188, -140, 24, 9, 6, 'bell', 'daisy'],
];
const DRIFTS = { meadow: ['daisy', 0, 0, 'cup', 0, 0, 'cosmos', 0], shelf: ['bell', 0, 0, 'daisy', 0, 0], top: ['poppy', 0, 0, 0, 0, 0], wood: ['bell', 0, 0, 0, 'daisy', 0], clearing: ['daisy', 'clover', 0, 0], sand: [0] }, dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
export const FOOT = { meadow: 'cosmos', shelf: 'lavender', top: 'poppy', wood: 'bell', clearing: 'daisy' };          // who gathers at the foot of a rock
const free = (x, z) => Math.hypot(x - ARENA.at[0], z - ARENA.at[1]) > 22 && Math.hypot(x - COURT.at[0], z - COURT.at[1]) > 25;          // where somebody will fight there is short grass
// { id, k = how thick it grows here 0 to 1 } or null
export function flowerAt(area, x, z) {
  if (area === 'sand' || !free(x, z)) return null; const w = 7 * (noise(x / 13 + 3, z / 13) - .5) + 2.4 * (noise(x / 4.1, z / 4.1 + 7) - .5); let best = null;
  for (const [a, b, l, h, deg, one, two] of POOLS) { const dx = x - a, dz = z - b; if (dx * dx + dz * dz > (l + h) ** 2) continue; const t = deg / 57.296, c = Math.cos(t), s = Math.sin(t), u = dx * c + dz * s, v = -dx * s + dz * c + 5 * Math.sin(u * .11 + a), d = (1 - Math.hypot(u / l, v / h)) * Math.min(l, h) + w; if (d > 0 && (!best || d > best.d)) best = { d, id: Math.sin(u * .16 + 1.4 * Math.sin(v * .35) + a) + .7 * Math.sin(v * .42 + b) + w * .16 > .35 ? two : one }; }
  if (best) return { id: best.id, k: ease(0, 3.2, best.d) };
  const D = DRIFTS[area]; if (!D) return null; const c = 17, u = x + 3 * Math.sin(z * .21) + 1.1 * Math.sin(z * .9 + x * .3), v = z + 3 * Math.sin(x * .19 + 1); let m = 1e9, q = 0;
  for (let a = Math.floor(u / c) - 1, n = 0; n < 3; n++) for (let b = Math.floor(v / c) - 1, r = 0; r < 3; r++) { const p = a + n, e = b + r, d = Math.hypot(u - (p + dice(p, e, 31)) * c, (v - (e + dice(p, e, 32)) * c) * 1.3); if (d < m) { m = d; q = dice(p, e, 33); } }
  const id = D[(q * D.length) | 0], k = ease(5.4, 2.8, m); return id && k > .02 ? { id, k: k * .8 } : null;
}
// ---------- the painter's brush, called once for each square of ground after the paths (js/land/paint.js) ----------
const FAR = { cosmos: '#d87fb0', daisy: '#d4e0cc', clover: '#d8a8c4', cup: '#dcca54', tulip: '#dc9a4c', poppy: '#d86858', lavender: '#9a86d4', bell: '#7c9ae0', corn: '#6c88e0' }, DARK = { cosmos: '#7a9a68', daisy: '#78b878', clover: '#84b080', cup: '#98b450', tulip: '#94a850', poppy: '#7c9a50', lavender: '#5f9a90', bell: '#4c9088', corn: '#4c8a88' };
export function brushVale(land, tools) {
  const { cells, oval, roll, g, fine, near, free: open } = tools, s = fine ? .5 : 1.6;
  brushPaths(land, tools);
  cells(s, (i, j, a, b) => { const x = a + roll(i, j, 51) * s, z = b + roll(i, j, 52) * s, area = land.paintAt(x, z), f = flowerAt(area, x, z); if (!f || roll(i, j, 53) > f.k * .95 || !open(x, z)) return; const t = roll(i, j, 54); g.globalAlpha = fine ? .32 : .60; oval(x, z, s * (.55 + .5 * t), s * (.4 + .3 * t), fine || t < .35 ? DARK[f.id] : FAR[f.id], roll(i, j, 55) * 3); });
  // banks: a hem of sand and pale pebbles along the stream and the pond, only where it runs over grass
  const q = fine ? .45 : 1.4, bank = (x, z) => { let m = Math.hypot(x - POND.at[0], z - POND.at[1]) - POND.r + .3; for (const S of STREAM) m = Math.min(m, toPath(S.pts, x, z)[0] - S.w / 2 + .1); return m; };
  if (near([-125, -175, -78, 206])) cells(q, (i, j, a, b) => { const x = a + roll(i, j, 61) * q, z = b + roll(i, j, 62) * q; if (x < -124 || x > -78) return; const d = bank(x, z) + .7 * (roll(i, j, 63) - .5) + .4 * Math.sin(x * .9 + z * .7); if (d > 1.5 || d < -4) return; const t = roll(i, j, 64); g.globalAlpha = .82; oval(x, z, q * (.6 + .4 * t), q * (.4 + .3 * t), d < -.6 ? ['#a8b8a0', '#c8c8a4'][t < .5 ? 0 : 1] : d < .8 ? ['#ecd8a8', '#f8ecc8', '#dcc090'][t * 3 | 0] : ['#a4d480', '#c8e090'][t < .6 ? 0 : 1], t * 3); }, [-125, -175, -78, 206]);
  // the village's houses stand on trodden earth and paving
  if (near([COVE.at[0] - 26, COVE.at[1] - 26, COVE.at[0] + 26, COVE.at[1] + 26])) cells(1.1, (i, j, a, b) => { const x = a + roll(i, j, 71), z = b + roll(i, j, 72); if (Math.hypot(x - COVE.at[0], z - COVE.at[1]) > 23) return; const t = roll(i, j, 73); g.globalAlpha = .8; oval(x, z, 1.1, .8, ['#d8b890', '#c4a080', '#e4cca4', '#a8c088'][t * 3.3 | 0], t * 3); }, [COVE.at[0] - 24, COVE.at[1] - 24, COVE.at[0] + 24, COVE.at[1] + 24]);
  // damp sand where the tide has been, and the green line of weed above it
  const w = fine ? .8 : 2; cells(w, (i, j, a, b) => { const x = a + roll(i, j, 81) * w, z = b + roll(i, j, 82) * w, h = land.wild(x, z); if (h > 2.3) return; const t = roll(i, j, 83), line = Math.abs(h - 1.25 - .5 * Math.sin(x * .13) * Math.sin(z * .11)); if (line < .10 && t > .45) { g.globalAlpha = .5; oval(x, z, w * .5, w * .22, t > .75 ? '#8a9a6c' : '#b89870', t * 3); } else if (h < 1.1) { g.globalAlpha = .30; oval(x, z, w * .9, w * .6, h < .4 ? '#c8a27c' : '#d8b48a', t * 3); } });
  g.globalAlpha = 1;
}
