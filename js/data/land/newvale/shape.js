// THE NEW BELLWAKE VALE, the shape of the ground (switch `newBellwake`). Pure numbers, runs in node. Notes: docs/NEWBELLWAKE.md.
// Meters: x east, z south, height above the sea. Four levels from the beach up to the castle, a slope of forest along the east side.
// Move a number here and the ground, the walking, the paint and the map follow: node tools/land/newvale.mjs
const mix = (a, b, t) => a + (b - a) * t, clamp01 = t => t < 0 ? 0 : t > 1 ? 1 : t;
export const ease = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); }, line = (a, b, v) => clamp01((v - a) / (b - a));
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
export { dice };
export function noise(x, z) { const i = Math.floor(x), j = Math.floor(z), f = ease(0, 1, x - i), g = ease(0, 1, z - j); return mix(mix(dice(i, j), dice(i + 1, j), f), mix(dice(i, j + 1), dice(i + 1, j + 1), f), g); }
const table = (T, v) => { if (v >= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v >= T[i][0]) return mix(T[i][1], T[i - 1][1], (v - T[i][0]) / (T[i - 1][0] - T[i][0])); return T.at(-1)[1]; };

// how far (x, z) is inside a shape (below 0 = outside)
function inner(P) {
  const n = P.length, q = new Float64Array(n * 5); P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % n]; q.set([a, b, c - a, d - b, (c - a) ** 2 + (d - b) ** 2], i * 5); });
  return (x, z) => { let m = 1e12, c = false; for (let k = 0; k < q.length; k += 5) { const u = x - q[k], v = z - q[k + 1], dx = q[k + 2], dz = q[k + 3]; let t = (u * dx + v * dz) / q[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const e = u - dx * t, f = v - dz * t, d = e * e + f * f; if (d < m) m = d; if ((v < 0) !== (v < dz) && u < v / dz * dx) c = !c; } return c ? Math.sqrt(m) : -Math.sqrt(m); };
}
// [meters from a line of points, how far along it 0 to 1, the height there when the points carry one]
export function toPath(P, x, z) {
  let m = 1e12, at = 0, h = 0, run = 0; if (!P.run) { let s = 0; P.run = P.map((p, i) => i ? s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0); }
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (d < m) { m = d; at = P.run[i - 1] + (P.run[i] - P.run[i - 1]) * t; h = a.length > 2 ? mix(a[2], b[2], t) : 0; } }
  return [Math.sqrt(m), at / P.run.at(-1), h];
}

// ---------- the outlines ----------
export const COAST = [[-272, 44], [-268, -6], [-266, -56], [-258, -108], [-238, -134], [-222, -160], [-196, -184], [-180, -196], [-130, -229], [-60, -234], [6, -234], [84, -231], [146, -216], [194, -200], [238, -152], [260, -96], [266, -40], [267, 30], [258, 90], [230, 138], [184, 174], [121, 194], [40, 200], [-35, 199], [-90, 194], [-140, 184], [-176, 184], [-200, 192], [-236, 186], [-252, 164], [-248, 126], [-254, 88]];
export const MEADOW = [[-246, -110], [-250, -50], [-246, 0], [-238, 44], [-214, 78], [-172, 102], [-140, 116], [-100, 134], [-60, 144], [-20, 148], [30, 146], [80, 134], [130, 122], [180, 104], [220, 60], [220, -60], [100, -120], [-120, -120], [-222, -140]];
export const SHELF = [[-224, -62], [-212, -38], [-190, -20], [-160, 4], [-126, 16], [-95, 22], [-40, 32], [10, 36], [60, 22], [100, 4], [140, -14], [210, -20], [210, -140], [0, -170], [-160, -170], [-196, -148], [-206, -128], [-206, -100], [-214, -82]];
export const TOP = [[-166, -150], [-146, -124], [-114, -107], [-84, -104], [-62, -96], [-46, -78], [-41, -69], [-24, -69], [-18, -80], [-4, -92], [30, -104], [58, -108], [90, -124], [106, -146], [128, -160], [158, -166], [166, -184], [148, -202], [84, -212], [6, -216], [-70, -214], [-124, -204], [-146, -186], [-164, -170]];
export const FOREST = [[134, 112], [128, 60], [124, 10], [122, -50], [120, -104], [128, -146], [176, -160], [214, -152], [242, -108], [254, -50], [256, 24], [246, 78], [216, 108], [180, 126]];
const inCoast = inner(COAST), inMeadow = inner(MEADOW), inShelf = inner(SHELF), inTop = inner(TOP), inWood = inner(FOREST);
export const inland = (x, z) => inCoast(x + 3 * Math.sin(z * .06) + 1.2 * Math.sin(z * .21), z + 3 * Math.sin(x * .05 + 1) + 1.2 * Math.sin(x * .19));
export const inForest = (x, z) => inWood(x, z);

// heights of each level, by z: every level climbs a little toward the castle
const HIGH = {
  meadow: [[150, 15], [110, 17.5], [70, 20.6], [30, 23.4], [-20, 24], [-150, 22]],
  shelf: [[34, 39], [0, 41], [-60, 45], [-110, 47]],
  top: [[-78, 67], [-120, 68], [-240, 68]],
  wood: [[122, 6], [70, 12.5], [26, 21], [2, 28], [-58, 28], [-92, 36], [-125, 43], [-165, 45]],
};
// ---------- places that need flat ground: [x, z, height, flat out to, melted in by] ----------
export const CLEARING = { at: [205, -28], r: 29, h: 28 }, ARENA = { at: [-35, -30], r: 25, h: 42.6 }, COURT = { at: [0, -125], r: 19, h: 68 }, GROTTO = { at: [140, -121], r: 5, h: 38.5 };
const PADS = [[-250.7, 32.8, 3.4, 2.2, 4.2], 
  [...CLEARING.at, 28, 29, 46], [...ARENA.at, 42.6, 25, 36], [...COURT.at, 68, 21, 34],
  [103, -137, 61.5, 5, 9], [152, -163, 46, 8, 13], [140, -156, 46, 6, 11],
  [-78, 58, 21, 9, 18], [-160, -114, 45.6, 20, 30], [-176, -132, 46.2, 9, 18], [138, -184, 68, 9, 15], [30, 176, 3, 9, 24], [72, 176, 3.2, 14, 24], [-180, 152, 3.2, 12, 20],
];
// Under water, around the foot of the rocks: from the Keep's shore to the western strand one wades along here. Without it the way from the big gate home was once around the whole island (1,200 m instead of 400)
const SANDBAR = { h: -.5, half: 2.1, pts: [[-240.5, -138], [-245.5, -132], [-250.5, -126], [-254.5, -120.5], [-257.5, -115], [-259, -110]] };
// ---------- ways cut into the ground: [x, z, height] ----------
export const RAMPS = [
  { id: 'beachRoad', w: 6.4, pts: [[4, 172, 3.9], [-20, 164, 4.6], [-46, 152, 8.2], [-62, 138, 11.6], [-58, 124, 14.4], [-42, 116, 16.9]] },
  { id: 'shelfRoad', w: 6.4, pts: [[72, 66, 21.2], [90, 56, 23.6], [106, 40, 27.4], [106, 22, 31.2], [94, 6, 35.4], [74, -4, 39.6], [60, -8, 41.6]] },
  { id: 'castleRoad', w: 6.4, pts: [[48, -88, 46.4], [66, -98, 49.6], [88, -108, 54.0], [106, -120, 58.2], [116, -134, 61.4], [108, -148, 64.4], [90, -150, 67.0], [76, -148, 68]] },
  { id: 'caveIn', w: 7, pts: [[-258, 38, 3.2], [-246, 38, 3.6], [-240, 38, 3.8]] },
  { id: 'caveOut', w: 7.5, pts: [[-206, -62, 39.6], [-214, -64, 39.6], [-214, -76, 40.4], [-204, -87, 43.8], [-196, -93, 46.4], [-190, -94, 47.4]] },
  { id: 'behindCastle', w: 4, pts: [[-112, -196, 68], [-124, -208, 66.6], [-138, -210, 63], [-152, -200, 60], [-158, -192, 59]] },          // round the back of the castle, along the outside
  { id: 'grottoSlot', w: 4.4, pts: [[160, -104, 38.4], [152, -111, 38.4], [146, -117, 38.5], [138, -121.5, 38.5]] },
  { id: 'coveEast', w: 5, pts: [[226, 122, 4.4], [222, 112, 4.2], [214, 106, 4]] },
];
// ---------- the stream, one piece per level: [x, z, height of the water]. Between two pieces it falls ----------
export const STREAM = [
  { w: 7, pts: [[-90.5, -160, 67], [-92, -151, 67], [-92, -134, 66.9], [-88, -118, 66.6], [-90, -104, 66.2], [-91, -95, 66.1]] },
  { w: 6, pts: [[-91, -95, 45.2], [-93, -78, 44.9], [-91, -60, 44.2], [-97, -38, 43], [-94, -14, 41.4], [-99, 6, 40.1], [-100, 19, 39.4], [-101, 30, 39.3]] },
  { w: 6, pts: [[-101, 30, 22.6], [-96, 48, 21.6], [-101, 70, 20.0], [-99, 92, 18.0], [-105, 114, 16.3], [-106, 128, 15.4], [-108, 142, 15.2]] },
  { w: 7, pts: [[-108, 142, 4.6], [-104, 156, 3.4], [-108, 170, 2.2], [-112, 180, .8], [-113, 192, .0], [-114, 202, -.1]] },
];
export const POND = { at: [-90, -162], r: 9, y: 67 }, BASINS = [{ at: [-91, -92], r: 7.5, y: 45.2 }, { at: [-101, 33], r: 7.5, y: 22.6 }, { at: [-108, 145], r: 7, y: 4.6 }];

// ---------- the three stone bridges: a and b = the two ends, h = the height at each end, w = width ----------
export const BRIDGES = [
  { id: 'beach', a: [-97, 166.4], b: [-116, 163.7], h: [3.95, 3.7], w: 7 },
  { id: 'mill', a: [-90.5, 91.9], b: [-109.5, 90.1], h: [19.3, 18.8], w: 7 },
  { id: 'shelf', a: [-82, -58.2], b: [-101, -59.8], h: [45.4, 45.6], w: 7 },
];
// In front of each end the ground is as high as the way, over its whole width. It lay up to half a meter lower on one side, and one looked in under the stones (the owner, Dec 29).
// strip = the piece of ground drawn over the end of the wild one (js/land/mesh.js). flat = this far from the end it stays level, melt = and from there it runs into the land; side = the same across the way, from the edge on
export const LANDING = { strip: 1.9, flat: 2.1, melt: 6, side: [.9, 3.4], under: [-3, -1] };
function landings(x, z, h) {
  for (const b of BRIDGES) {
    const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], l = Math.hypot(dx, dz), px = x - b.a[0], pz = z - b.a[1], s = (px * dx + pz * dz) / l, o = Math.abs(px * dz - pz * dx) / l - b.w / 2, N = LANDING; if (s < -N.melt || s > l + N.melt || o > N.side[1]) continue;
    const near = s < l / 2, out = near ? -s : s - l, k = ease(N.under[0], N.under[1], out) * ease(N.melt, N.flat, out) * ease(N.side[1], N.side[0], o); if (k > 0) h = mix(h, b.h[near ? 0 : 1], k);
  } return h;
}

const cliff = (d, x, z) => { const e = d + 3.2 * (noise(x / 9 + 3, z / 9) - .5) + 1.6 * (noise(x / 3.7, z / 3.7 + 5) - .5), step = ease(.50, .60, noise(x / 24 + 11, z / 24 + 4)); return mix(ease(-2.6, 1.8, e), .5 * ease(-11.5, -8, e) + .5 * ease(-2.2, 1.8, e), step); };   // here and there a shelf halfway up
const blob = (x, z, a, b, r0, r1) => ease(r1, r0, Math.hypot(x - a, z - b) + 1.5 * (noise(x / 4 + a, z / 4) - .5));
export function ground(x, z) {
  const n1 = noise(x / 31 + 5, z / 31 + 2), n2 = noise(x / 11 + 1, z / 11 + 8), sea = inland(x, z);
  let h = sea < 0 ? Math.max(-7, sea * .17) : 4.4 * (1 - Math.exp(-sea / 14)) + 1.5 * (n2 - .4) * ease(8, 24, sea);
  if (sea < -8) return h;
  const m = inMeadow(x, z); if (m > -14) h = mix(h, table(HIGH.meadow, z) + 3.4 * (n1 - .5) + 1.0 * (n2 - .5), cliff(m, x, z));
  const s = inShelf(x, z); if (s > -14) h = mix(h, table(HIGH.shelf, z) + 2.4 * (n1 - .5) + .8 * (n2 - .5), cliff(s, x, z));
  { const f = inWood(x, z), soft = 4.5 + 13 * ease(176, 150, x) * ease(-136, -108, z); if (f > -soft) h = mix(h, table(HIGH.wood, z) + 2.6 * (n1 - .5) + 1.1 * (n2 - .5), ease(-soft, soft * .6, f + 9 * (n1 - .5) * ease(5, 14, soft) + 2 * (n2 - .5))); }
  const t = inTop(x, z); if (t > -14) h = mix(h, table(HIGH.top, z) + (1.6 * (n1 - .5) * ease(2, 12, t) + .5 * (n2 - .5)) * ease(54, 66, Math.hypot(x, z + 174)), cliff(t, x, z));
  // a head of rock over the way out of the cave
  h = Math.max(h, mix(h, 55 + 3 * (n2 - .5), blob(x, z, -180, -60, 17, 23)));
  // spurs of rock across the western strand, and stacks at the north-eastern corner: what lies behind them can't be seen from the beach
  // SPEED: asked for every new blade of grass: plain counting, or every call leaves a kilobyte behind for the browser to clear away (that clearing is a hiccup)
  for (let i = 0; i < SPURS.length; i++) { const S = SPURS[i], r = S[1], top = S[2], q = toPath(S[0], x, z), d = q[0], k = q[1]; if (d < r + 4) h = Math.max(h, mix(h, top * (1 - .5 * k) + 2.4 * (n2 - .5), ease(r + 2.4, r - .4, d + 2 * (noise(x / 3, z / 3) - .5)))); }
  for (let i = 0; i < PADS.length; i++) { const p = PADS[i], d = Math.hypot(x - p[0], z - p[1]); if (d < p[4]) h = mix(p[2], h, ease(p[3], p[4], d)); }
  // the stream
  { const d = Math.hypot(x - POND.at[0], z - POND.at[1]); if (d < POND.r + 7) h = mix(POND.y - .7 * ease(POND.r + .5, POND.r - 3, d) - .1, h, ease(POND.r, POND.r + 6, d)); }
  for (let i = 0; i < BASINS.length; i++) { const b = BASINS[i], d = Math.hypot(x - b.at[0], z - b.at[1]); if (d < b.r + 7 && h < b.y + 7) h = mix(b.y - .75, mix(Math.max(h, b.y + .3), h, ease(b.r + 1, b.r + 7, d)), ease(b.r - 2.5, b.r + .7, d)); }
  for (let i = 0; i < STREAM.length; i++) { const S = STREAM[i], q = toPath(S.pts, x, z), d = q[0], y = q[2], half = S.w / 2; if (d < half + 7 && h > y - 1.6 && h < y + 9) h = mix(y - .55, mix(Math.min(Math.max(h, y + .35), y + 2.2), h, ease(half + 1.5, half + 7, d)), ease(half - 1.6, half + 1.4, d)); }
  { const d = Math.hypot(x - POND.at[0], z - POND.at[1]); if (d < POND.r + 1) h = mix(Math.min(h, POND.y - .56), h, ease(POND.r - 2, POND.r + 1, d)); }          // the bank of the stream doesn't go on into the pond it comes from: there stood a ring of earth in the water, and an invisible wall around the middle (the owner, Dec 27)
  for (let i = 0; i < RAMPS.length; i++) { const w = RAMPS[i]; if (!w.box) { const X = w.pts.map(p => p[0]), Z = w.pts.map(p => p[1]); w.box = [Math.min(...X) - 9, Math.min(...Z) - 9, Math.max(...X) + 9, Math.max(...Z) + 9]; } const b = w.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const q = toPath(w.pts, x, z), d = q[0], y = q[2]; if (d < w.w / 2 + 2.6) h = mix(y, h, ease(w.w / 2 + .3, w.w / 2 + 2.6, d)); }
  for (let i = 0; i < MOUTHS.length; i++) { const m = MOUTHS[i], dx = x - m.at[0], dz = z - m.at[1], s = dx * m.way[0] + dz * m.way[1], o = Math.abs(dz * m.way[0] - dx * m.way[1]); if (s > 0 && s < 16 && o < m.half + 4) h = Math.max(h, mix(h, m.floor + m.roof + 3.4, ease(0, 1.3, s) * ease(m.half + 4, m.half + 2, o))); else if (s <= 0 && s > -5 && o < m.half + 2.6) h = mix(m.floor, h, Math.max(ease(m.half + .6, m.half + 2.6, o), ease(-2.5, -5, s))); }
  h = keepShore(x, z, h); h = villageCove(x, z, h, n2); if (h < SANDBAR.h && x > -266 && x < -232 && z < -104 && z > -146) h = mix(SANDBAR.h, h, ease(SANDBAR.half, SANDBAR.half + 2, toPath(SANDBAR.pts, x, z)[0]));
  return landings(x, z, h);
}
// ---------- the Drowned Keep is a whole cliff: flat ground on top, a straight wall down to the sea, and in front of it shallow water one wades through ----------
// local: across = along the cliff (+ = southwest), out = toward the sea (0 = the edge of the cliff). The building in front of the wall: KEEP in buildings.js
export const KEEPAT = { at: [-190, -148], out: [-.677, -.736], h: 47, half: 27, court: 21, water: -.42 };
export const keepLocal = (x, z) => { const K = KEEPAT, dx = x - K.at[0], dz = z - K.at[1]; return [dx * K.out[1] - dz * K.out[0], dx * K.out[0] + dz * K.out[1]]; };
function keepShore(x, z, h) {
  const K = KEEPAT; if (Math.hypot(x - K.at[0], z - K.at[1]) > 75) return h; const [a, o] = keepLocal(x, z), side = Math.abs(a);
  if (o > -16 && o <= 3.4 && side < K.half + 6) h = mix(h, K.h, ease(K.half + 6, K.half - 3, side) * ease(-16, -8, o) * ease(3.4, 2.6, o));          // the top reaches the edge
  if (o > 1 && o < 52 && side < K.half + 14) { const k = ease(K.half + 14, K.half + 1, side) * ease(2.4, 3.6, o); h = mix(h, Math.min(h, K.water + .25 * (noise(x / 5, z / 5) - .5) - ease(K.court, K.court + 16, o) * 2.6), k); }
  return h;
}
// ---------- the village: a small rocky cove behind the gate. A ring of rock nobody climbs, inside it a harbor and two steps for the houses, open to the sea in the southwest ----------
export const COVE = { at: [-221, 160], r: 29, high: 10.2, open: [-.62, .78], harbor: [-227, 168], hr: 12.5, quay: 1.5 };
function villageCove(x, z, h, n2) {
  const C = COVE, dx = x - C.at[0], dz = z - C.at[1], d = Math.hypot(dx, dz); if (d > C.r + 14) return h; const w = 3 * (noise(x / 7, z / 7) - .5) + 1.4 * (noise(x / 2.8, z / 2.8 + 9) - .5), e = d + w;
  const face = (dx * C.open[0] + dz * C.open[1]) / (d || 1), gap = ease(.80, .93, face) * ease(8, 20, d), back = ease(.4, -.6, face), at = Math.hypot(x - C.harbor[0], z - C.harbor[1]);
  const floor = mix(-1.6, C.quay + 3.4 * ease(C.hr + 4.5, C.hr + 6.5, at + .4 * w) + 2.8 * ease(C.hr + 13, C.hr + 15, at + .4 * w), ease(C.hr, C.hr + .8, at));          // harbor, quay, one step up, another step up
  const rim = (C.high * (1 - .16 * back) + 1.6 * (n2 - .5) + 1.6 * (noise(x / 5 + 2, z / 5) - .5)) * (1 - gap) - 1.8 * gap;          // low enough toward the meadow to look over it onto the roofs
  const gate = ease(7.5, 5.5, Math.abs((x + 186) * -.217 + (z - 150) * .976)) * ease(-206, -200, x);          // behind the gate the rock stays low, the gate itself closes the gap
  let v = mix(mix(floor, -1.8, gap), rim, ease(C.r - 9, C.r - 5.5, e)); v = mix(v, Math.min(v, 9.5), gate);
  return mix(v, h, ease(C.r + 1.5, C.r + 6, e));
}
// where a cave comes out: a point on the face of the rock, the way in, and the size of the opening. `cave` = which one (TUNNELS)
export const MOUTHS = [{ cave: 'cave', at: [-236.5, 38], way: [.99, -.14], floor: 3.8, roof: 6.3, half: 3.9 }, { cave: 'cave', at: [-203, -62], way: [1, 0], floor: 39.6, roof: 6.8, half: 4.1 },
  { cave: 'grotto', at: [133, -124], way: [-.914, -.406], floor: 38.5, roof: 5.8, half: 3.6 }, { cave: 'hollow', at: [-91, -102.4], way: [0, -1], floor: 45.4, roof: 5.4, half: 3.3 }];
const SPURS = [[[[-236, -74], [-248, -72], [-252, -71]], 4, 12], [[[-222, -112], [-238, -115], [-244, -117]], 4.5, 13], [[[246, -100], [248, -102], [250, -103]], 4, 12], [[[211, -157], [217, -162]], 3.5, 11], [[[188, -168], [192, -181]], 4, 13], [[[206, 112], [214, 118]], 2.6, 9], [[[228, 100], [234, 112]], 2.6, 9]];

// ---------- the cave: from the western strand, under the meadow, up through the shelf. [x, z, floor, half its width, height of the roof] ----------
export const CAVE = { id: 'cave', name: 'the cave', porch: 5, pts: [
  [-246, 38, 3.6, 4.0, 6.4], [-236, 38, 3.8, 3.9, 6.3], [-216, 35, 4.6, 3.9, 5.8], [-196, 26, 6.4, 4.1, 6.0], [-178, 12, 9.4, 3.9, 5.8], [-164, -4, 12.6, 4.3, 6.2],
  [-150, -18, 15.0, 8.5, 10], [-136, -28, 16.2, 12.5, 14.5], [-122, -40, 18.4, 8.5, 11.5],
  [-114, -56, 22.0, 4.4, 6.8], [-120, -70, 25.4, 4.1, 6.2], [-136, -78, 29.0, 4.0, 6.0], [-154, -76, 32.8, 4.0, 6.0], [-168, -68, 36.2, 4.1, 6.2], [-184, -63, 39.0, 4.0, 6.4], [-198, -62, 39.6, 4.1, 6.7], [-207, -62, 39.6, 4.2, 6.9]] };
// ---------- the grotto: from the forest in under the castle, one wide cavern at its end ----------
export const GROTTOCAVE = { id: 'grotto', name: 'the grotto', cap: true, pts: [[143, -119.5, 38.5, 3.7, 5.8], [133, -124, 38.5, 3.6, 5.8], [122, -129, 37.4, 3.6, 5.4], [110, -136, 36.6, 4.2, 6.2], [101, -142, 36.2, 8, 10.5], [89, -147, 36, 14.5, 15], [81, -150, 36, 14.5, 14.5]] };
// ---------- the hollow behind the top waterfall ----------
export const HOLLOW = { id: 'hollow', name: 'the hollow', cap: true, pts: [[-91, -96, 45.2, 3.4, 5.4], [-91, -102, 45.4, 3.3, 5.4], [-91, -108, 45.5, 3.5, 5.6], [-93, -115, 45.6, 6.6, 7.8], [-95, -119, 45.6, 6.6, 7.4]] };
export const TUNNELS = [CAVE, GROTTOCAVE, HOLLOW];
