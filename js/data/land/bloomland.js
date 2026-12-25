// THE DANDLEDOWN (working name): the first land attached to Bellwake Vale, as data. Design: docs/BLOOMLAND.md.
// Meters: x east, z south, north is uphill. h = height. Its edge is a cliff above a sea of clouds.
// Change a number here and the ground, the walking, the paint, the map and the checks follow: node tools/land/check.mjs bloomland
import { brushPaths, brushRibbons, brushPlaces, grow } from './bloomPlants.js';
import { FINDS, RIDES } from './bloomFinds.js';
import { PAINTS, SKINS, COLORS, LOOK } from './bloomColors.js';

const mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, line = (a, b, v) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, z) { const i = Math.floor(x), j = Math.floor(z), f = ease(0, 1, x - i), g = ease(0, 1, z - j); return mix(mix(dice(i, j), dice(i + 1, j), f), mix(dice(i, j + 1), dice(i + 1, j + 1), f), g); }
function slope(T, z) { for (let i = 1; i < T.length; i++) if (z >= T[i][0]) { const [a, h] = T[i - 1], [b, g] = T[i]; return mix(g, h, Math.min(1, (z - b) / (a - b))); } return T.at(-1)[1]; }

// ---------- where things are ----------
export const PASS = [[-3, 149], [-9, 137], [-4, 125], [-8, 113], [-8, 104]];      // the way in, from its far end to the balcony
export const CLOCK = [-96, -78], BARE = [114, -130], MILL = [8, -58], HOLLOW = [-140, 8], LAKE = { at: [-112, 54], r: 17 }, FALLS = [66, -31], TOOTH = [111, 46];
export const LEVELS = { clock: 24, bare: 36, mill: 34, hollow: -5 };
// the brook, from under the falls to the lake: [x, z]
export const BROOK = [[66, -26], [60, -18], [48, -9], [30, -6], [12, 2], [-8, 14], [-28, 16], [-48, 22], [-66, 34], [-82, 38], [-97, 47]];
const toPath = (P, x, z) => { let m = 1e9, at = 0, run = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l2 = (c - a) ** 2 + (d - b) ** 2, l = Math.sqrt(l2), t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l2)), q = Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); if (q < m) { m = q; at = run + l * t; } run += l; } return [m, at / run]; };
// the brink: how far (x, z) is inside the edge of the land, in meters (below 0 = over the clouds)
const EDGE = [[-60, 152], [-96, 126], [-150, 104], [-176, 60], [-182, 4], [-170, -44], [-160, -84], [-142, -116], [-128, -168], [-88, -196], [-34, -188], [14, -200], [52, -184], [84, -176], [112, -178], [146, -160], [156, -128], [150, -94], [170, -62], [184, -10], [176, 48], [152, 88], [98, 112], [60, 134], [44, 152]];
const inEdge = (x, z) => { let c = false; for (let i = 0, j = EDGE.length - 1; i < EDGE.length; j = i++) { const [a, b] = EDGE[i], [u, v] = EDGE[j]; if ((b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
const CLOSED = [...EDGE, EDGE[0]];
export const inland = (x, z) => { const u = x + 3.4 * Math.sin(z * .13) + 1.6 * Math.sin(z * .37 + x * .1), v = z + 3 * Math.sin(x * .12 + 2) + 1.4 * Math.sin(x * .41); const d = toPath(CLOSED, u, v)[0]; return inEdge(u, v) ? d : -d; };

// where a path crosses the brook, flat stones lie in the water: [x, z, direction of the path]
export const FORDS = [[-9.2, 14.7, .15], [-25.5, 15.9, -1.0]];
// ---------- the ground ----------
const SPINE = [[100, 5.5], [84, 5], [60, 5.4], [34, 4.4], [14, 3.2], [-4, 4.6], [-30, 9], [-60, 12.5], [-92, 17], [-104, 18.5], [-200, 21]];
const shelfX = (n, z) => [80, 106, 133][n] + 5 * Math.sin(z * .055 + n * 1.7) + 2.2 * Math.sin(z * .17 + n);
function hills(x, z) {
  const n1 = noise(x / 27 + 5, z / 27 + 2), n2 = noise(x / 10 + 1, z / 10 + 8);
  let h = slope(SPINE, z) + 6 * (n1 - .42) + 1.1 * (n2 - .5);
  // the Ribbons: long soft waves of hill, so the striped fields bend over them
  h += 2.9 * Math.sin(x * .062 + z * .021) * ease(100, 84, z) * ease(8, 30, z) * ease(-96, -70, x);
  // west: the Puffwoods lie a little lower, with round knolls
  const west = ease(-62, -88, x) * ease(-34, -14, z); h = mix(h, 5 + 4.4 * noise(x / 17 + 3, z / 17) + 1.2 * (n2 - .5), west);
  // the lake
  { const d = Math.hypot(x - LAKE.at[0], (z - LAKE.at[1]) * 1.12); h = mix(h, 2.2, ease(LAKE.r + 13, LAKE.r + 1, d)); h -= 2.6 * ease(LAKE.r + 1, LAKE.r - 7, d); }
  // east: the Shelves, three steps of coral cliff
  if (x > 62) {
    const k = ease(-58, -47, z + 5 * Math.sin(x * .09)) * ease(96, 86, z + 4 * Math.sin(x * .11)), wob = 1.6 * (n1 - .5);
    let s = h; for (const [n, y] of [[0, 11], [1, 18.5], [2, 27]]) s = mix(s, y + wob + 1.4 * (n2 - .5) * .6, ease(shelfX(n, z), shelfX(n, z) + 3.4, x)); h = mix(h, s, k);
  }
  // the upland behind the northern cliff
  { const c = -101 + 5 * Math.sin(x * .05 + 1) + 2 * Math.sin(x * .16), up = ease(c, c - 3.6, z); h = mix(h, 27 + 3.4 * (n1 - .45) + 1.2 * (n2 - .5) + 3 * ease(-150, -190, z), up); }
  // Clockmane's Knoll: a round hill with a flat, sunny top
  { const d = Math.hypot(x - CLOCK[0], z - CLOCK[1]); h = mix(h, LEVELS.clock, 1 - line(23, 23 + 13 + 12 * ease(CLOCK[1] - 26, CLOCK[1] + 6, z), d) ** .9); }
  // Millstone Hill: the highest round hill (min(h, 8): until Dec 25 it lifted the whole land to 8 m, there were no waves in the Ribbons and Napwater lay under the grass)
  { const d = Math.hypot(x - MILL[0], z - MILL[1]) + 1.2 * Math.sin(Math.atan2(x - MILL[0], z - MILL[1]) * 3 + 1) * line(12, 30, Math.hypot(x - MILL[0], z - MILL[1])); h = Math.max(h, mix(LEVELS.mill, Math.min(h, 8), line(13, 51, d))); h = mix(h, LEVELS.mill, ease(15, 11, d)); }
  // the Bare Hill: a table of rock behind a gap, and one ridge that leads over
  { const d = Math.hypot(x - BARE[0], z - BARE[1]) + 1.6 * Math.sin(Math.atan2(x - BARE[0], z - BARE[1]) * 5), [r, t] = toPath([[62, -124], [74, -122], [89, -125.4]], x, z);
    h = mix(h, 9, ease(46, 41, d)); h = mix(LEVELS.bare, h, ease(27, 30.5, d)); if (d > 23) h = mix(mix(27.5, LEVELS.bare, line(.08, .92, t)), h, ease(3.8, 5.8, r + .8 * (n2 - .5))); }
  // the Humming Hollow: a bowl sunk into the meadow, its cliff on the north side, open to the south-east
  { const dx = x - HOLLOW[0], dz = z - HOLLOW[1], d = Math.hypot(dx, dz * 1.15), a = Math.atan2(dx, dz), way = ease(1.05, .45, Math.abs(a - .75)), rim = 14 + 1.2 * Math.sin(a * 4);
    h = mix(LEVELS.hollow + .5 * (n2 - .5), mix(Math.max(h, 7.5 * ease(4, -10, dz)), h, way), mix(ease(rim, rim + 3.2, d), line(rim - 3, rim + 22, d), way)); }
  // the brook's bed, and the pool under the falls
  { const [d, t] = toPath(BROOK, x, z); if (d < 17) { const bed = slope([[1, 6.5], [.9, 6.3], [.7, 5.4], [.45, 4.3], [.2, 2.8], [.08, 1.8], [0, 1.4]], 1 - t); h = mix(bed - .5, mix(Math.min(Math.max(h, bed + 1 - 4 * ease(LAKE.r + 9, LAKE.r + 1, Math.hypot(x - LAKE.at[0], (z - LAKE.at[1]) * 1.12))), bed + 1.6), h, ease(5, 17, d)), ease(1.3, 5, d)); } }
  for (const [a, b] of FORDS) { const [, t] = toPath(BROOK, a, b), bed = slope([[1, 6.5], [.9, 6.3], [.7, 5.4], [.45, 4.3], [.2, 2.8], [.08, 1.8], [0, 1.4]], 1 - t); h = mix(bed - .06, h, ease(2.3, 4.2, Math.hypot(x - a, z - b))); }
  { const d = Math.hypot(x - 65, z + 25); h = mix(6.2, h, ease(4.5, 9, d)); }
  // the bluff the falls come down from
  { const d = Math.hypot(x - 73, (z + 45) * 1.05) + 1.3 * Math.sin(Math.atan2(x - 73, z + 45) * 4 + 1); h = mix(Math.max(h, 22 + 1.5 * (n1 - .5)), h, ease(10.5, 14, d)); }
  { const d = Math.hypot(x - 67, (z + 34.4) * .8); h = mix(6.3, h, ease(2.7, 4, d)); }        // the hollow behind the water
  // a headland along the western edge, above the Puffwoods
  { const w = -157 + 3 * Math.sin(z * .09) + 1.4 * Math.sin(z * .23), k = ease(w, w - 3.4, x) * ease(48, 43, z) * ease(-72, -60, z); h = mix(h, Math.max(h, 15 + 1.4 * (n1 - .5)), k); }
  // the Tooth: a needle of rock on the middle shelf, with a way over to it from the top
  { const d = Math.hypot(x - TOOTH[0], z - TOOTH[1]) + .6 * Math.sin(Math.atan2(x - TOOTH[0], z - TOOTH[1]) * 5); h = mix(27.6, h, ease(4.8, 7.2, d)); }
  // the south wall: the balcony, and the cliff the pass is cut into
  { const c = 96.5 + 2.6 * Math.sin(x * .07 + .6) + 1.4 * Math.sin(x * .21), wall = ease(c, c + 3.4, z); const crown = 26 + 5 * n1 + ease(18, 44, Math.abs(x + 8)) * (9 * noise(x / 23 + 9, 3) + 5 * Math.sin(x * .11 + 1)) - 4 * ease(40, 62, Math.abs(x + 4)); h = mix(h, mix(15, crown, ease(108, 114 + 5 * noise(x / 9, 7), z + 2 * Math.sin(x * .2))), wall);        // a broken line against the sky, not a wall with a flat top
    const [d, t] = toPath(PASS, x, z), w = 3.1 + .7 * Math.sin(z * .5) + 9 * ease(116, 106, z); if (z > 99) h = mix(mix(14, 15, t), h, ease(w, w + 3, d)); }
  // the edge of the world
  const e = inland(x, z); return e > 4.6 ? h : Math.max(-42, h - 76 * line(0, 6, 4.6 - e) ** 2.3);      // the lip bends over softly, so the edge is a curve and not a stair
}

// ---------- ways that climb: cut into the ground, their ends always meet it ----------
const way = (id, w, P, more = {}) => {
  const run = [0]; for (let i = 1; i < P.length; i++) run.push(run[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const a = P[0][2] ?? hills(P[0][0], P[0][1]), b = P.at(-1)[2] ?? hills(P.at(-1)[0], P.at(-1)[1]), L = run.at(-1), soft = 2.5;
  return { id, w, pts: P.map(([x, z, h], i) => [x, z, h ?? +mix(a, b, line(soft, L - soft, run[i])).toFixed(2)]), box: [Math.min(...P.map(p => p[0])) - 6, Math.min(...P.map(p => p[1])) - 6, Math.max(...P.map(p => p[0])) + 6, Math.max(...P.map(p => p[1])) + 6] };
};
const ramps = [
  way('westWay', 4.6, [[-14, 100], [-24, 95.5], [-38, 91], [-52, 86], [-60, 79]]),
  way('eastWay', 4.6, [[-1, 100], [11, 95.5], [26, 92], [40, 87], [47, 79]]),
  // the Shelves
  way('shelfA', 4, [[70, 56], [77, 55], [90, 50], [96, 48]]), way('shelfB', 4, [[70, 4], [78, 3], [90, -2], [96, -3]]),
  way('shelfC', 3.6, [[94, 24], [101, 23], [104, 16], [105, 7], [111, 0], [118, -1]]), way('shelfD', 3.6, [[96, 70], [102, 71], [113, 66], [121, 60]]),
  way('shelfE', 3.4, [[121, 34], [127, 33], [131, 26], [132, 16], [138, 9], [146, 8]]), way('shelfF', 3.4, [[118, -30], [125, -31], [136, -28], [144, -24]]),
  // up to the high land in the north
  way('northWay', 4.6, [[-44, -84], [-43, -92], [-37, -101], [-33, -111], [-33, -116]]), way('goatWay', 3.6, [[52, -88], [53, -95], [56, -103], [60, -112], [61, -118]]),
  way('capeWay', 3.6, [[-136, -36], [-144, -42], [-154, -44], [-162, -38], [-166, -32]]), way('shelfNorth', 3.6, [[140, -34], [139, -44], [131, -53], [118, -60], [104, -64], [98, -67]]),
];

// the ways are cut into the hills, with natural rock on both sides
export function ground(x, z) {
  let h = hills(x, z);
  for (const w of ramps) { const b = w.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const [r, y] = along(w.pts, x, z); if (r < w.w / 2 + 2.4) h = mix(y, h, ease(w.w / 2 + .3, w.w / 2 + 2.4, r)); }
  return h;
}
function along(P, x, z) { let m = 1e9, y = 0; for (let i = 1; i < P.length; i++) { const [a, b, p] = P[i - 1], [c, d, q] = P[i], t = line(0, 1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)), k = Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t); if (k < m) { m = k; y = p + (q - p) * t; } } return [m, y]; }

// ---------- paths that are only painted ----------
const spiral = (from, to, turns, a0, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = mix(from, to, t), a = a0 + turns * 6.2832 * t; return [+(MILL[0] + Math.sin(a) * r).toFixed(1), +(MILL[1] + Math.cos(a) * r).toFixed(1)]; });
const roads = [
  { skin: 'path', w: 4, pts: [...PASS.map(p => [...p]), [-10, 102.5], [-14, 100]] }, { skin: 'path', w: 4, pts: [[-8, 104], [-5, 102], [-1, 100]] },
  { skin: 'path', w: 3.6, pts: [[-60, 79], [-58, 68], [-46, 52], [-30, 40], [-14, 28], [-10, 14], [-2, -2], [6, -8]] },
  { skin: 'path', w: 3.6, pts: [[47, 79], [50, 66], [44, 50], [26, 36], [8, 30], [-14, 28]] }, { skin: 'path', w: 3.4, pts: [[50, 66], [62, 60], [70, 56]] }, { skin: 'path', w: 3.2, pts: [[44, 50], [54, 28], [60, 10], [70, 4]] },
  { skin: 'path', w: 3.4, pts: [[-46, 52], [-66, 50], [-84, 60], [-92, 76], [-112, 82], [-134, 70], [-142, 50], [-132, 34], [-125, 24], [-131, 16]] }, { skin: 'path', w: 3, pts: [[-132, 34], [-112, 22], [-92, 8], [-84, -14], [-84, -34], [-90, -52]] }, { skin: 'path', w: 3, pts: [[-14, 28], [-40, 6], [-62, -8], [-84, -14]] },
  { skin: 'path', w: 3.2, pts: [[6, -8], ...spiral(47, 13, 1.12, .1, 22)] },
  { skin: 'path', w: 3.2, pts: [[-26, -30], [-42, -48], [-48, -68], [-44, -84]] }, { skin: 'path', w: 3, pts: [[44, -28], [54, -50], [52, -72], [52, -88]] },
  { skin: 'path', w: 3, pts: [[96, 48], [95, 36], [94, 24]] }, { skin: 'path', w: 3, pts: [[96, 48], [97, 60], [96, 70]] }, { skin: 'path', w: 3, pts: [[96, -3], [94, 8], [94, 24]] }, { skin: 'path', w: 3, pts: [[121, 60], [122, 46], [121, 34]] }, { skin: 'path', w: 3, pts: [[118, -1], [118, -16], [118, -30]] }, { skin: 'path', w: 3, pts: [[146, 8], [152, -8], [146, -24]] },
  { skin: 'path', w: 3, pts: [[98, -67], [80, -74], [62, -82], [52, -88]] },
  { skin: 'path', w: 3.4, pts: [[-33, -116], [-40, -134], [-66, -150], [-92, -166]] }, { skin: 'path', w: 3.4, pts: [[-33, -116], [-10, -126], [14, -140], [34, -132], [50, -124], [62, -124]] }, { skin: 'path', w: 3, pts: [[61, -118], [62, -124]] }, { skin: 'path', w: 3, pts: [[14, -140], [16, -160], [14, -182]] },
];
for (const w of ramps) roads.push({ skin: 'path', w: w.w - .8, pts: w.pts.map(p => [p[0], p[1]]) });
const bridges = [{ id: 'arch', name: 'The Eyebrow', a: [136, 44], b: [111, 46], ha: 0, hb: 0, w: 3.8, arch: 1.2, thick: 1.6, rail: 0, span: 24, piece: true }];
for (const b of bridges) { b.ha = +ground(...b.a).toFixed(2); b.hb = +ground(...b.b).toFixed(2); }

// ---------- names ----------
const spots = [
  { id: 'pass', name: 'The Squeeze', at: [-4, 126], map: 'arrow' }, { id: 'look', name: 'First Look', at: [-8, 104], map: 'star' }, { id: 'ribbons', name: 'The Ribbons', at: [-12, 60], map: 'flower' }, { id: 'ribbonsEast', name: 'The Ribbons', at: [36, 62] },
  { id: 'dawdle', name: 'The Dawdle', at: [-9, 20], map: 'drop' }, { id: 'falls', name: 'Spillover Falls', at: [58, -20], map: 'drop' }, { id: 'lake', name: 'Napwater', at: [-92, 56], map: 'drop' }, { id: 'puffwoods', name: 'The Puffwoods', at: [-120, 26], map: 'flower' }, { id: 'hollow', name: 'Humming Hollow', at: [-139, 9], map: 'sparkle' },
  { id: 'shelfLow', name: 'The Shelves', at: [96, 40], map: 'star' }, { id: 'shelfMid', name: 'The Shelves', at: [120, 40] }, { id: 'shelfTop', name: 'The top shelf', at: [156, 20] }, { id: 'eyebrow', name: 'The Eyebrow', at: [124, 45], map: 'arrow' }, { id: 'tooth', name: 'The Tooth', at: [111, 46], map: 'star', small: true }, { id: 'archUnder', name: 'Under the Eyebrow', at: [122, 45], under: true }, { id: 'cape', name: 'The west cape', at: [-168, -8] }, { id: 'northShelf', name: 'The north shelf', at: [148, -28] },
  { id: 'mill', name: 'Millstone Hill', at: [8, -43], map: 'wheel' }, { id: 'knoll', name: 'A sunny knoll', at: [-90, -57] }, { id: 'upland', name: 'The Brink', at: [-33, -120], map: 'star' }, { id: 'brinkWest', name: 'The Brink', at: [-100, -166] }, { id: 'brinkNorth', name: 'The end of the world', at: [14, -183], map: 'star' }, { id: 'ridge', name: 'The Bare Hill', at: [70, -123], map: 'skull' }, { id: 'bare', name: 'The Bare Hill', at: [94, -126] },
  { id: 'eastRim', name: 'The east meadow', at: [30, -98] }, { id: 'under', name: 'Under the falls', at: [66, -26] },
];
const secrets = [
  { id: 'lakeWest', at: [-150, 66] }, { id: 'southWest', at: [-74, 104] }, { id: 'southEast', at: [66, 104] }, { id: 'shelfEnd', at: [168, 40] }, { id: 'northWest', at: [-118, -150] }, { id: 'westCape', at: [-168, 30] }, { id: 'shelfCorner', at: [116, 74] }, { id: 'behindMill', at: [8, -92] }, { id: 'northEastCape', at: [158, -72] },
];
const overlooks = [
  { id: 'look', name: 'First Look', at: [-8, 101.6], r: 3, eye: [0, 7.5, 10], to: [0, 13, -90] },
  { id: 'mill', name: 'All of it, from Millstone Hill', at: [8, -42], r: 3, eye: [-1, 5, -6.5], to: [-10, 8, 90] },
  { id: 'puffs', name: 'The first of the tall ones', at: [-71, 52], r: 3, room: 4, eye: [8, 2.0, 4.5], to: [-128, 21, 22] },
  { id: 'napwater', name: 'Napwater', at: [-95, 71], r: 3, room: 4, eye: [3.4, 5.2, 8.5], to: [-122, 5, 30] },
  { id: 'shelf', name: 'The Shelves', at: [160, 14], r: 3, eye: [6, 5, 7], to: [20, 14, -50] },
  { id: 'brink', name: 'The end of the world', at: [14, -184], r: 3, eye: [0, 6, 10], to: [10, 10, -400] },
];
const bosses = [{ id: 'clockmane', name: 'Clockmane', at: CLOCK, r: 20, level: 17 }, { id: 'pickmenot', name: 'The Pick-Me-Not', at: BARE, r: 24, level: 34 }];

// ---------- enemies ----------
const B = 'blowball', T = 'twolip', K = 'looseKite', H = 'haymaker';
const camps = [
  { id: 'ribbon1', at: [-34, 66], foes: [B, B, B] }, { id: 'ribbon2', at: [14, 60], foes: [B, B, T, B] }, { id: 'ribbon3', at: [36, 34], foes: [T, B, B, T] }, { id: 'ribbon4', at: [-46, 34], foes: [B, B, B, B, K] },
  { id: 'puff1', at: [-80, 82], foes: [B, B, T] }, { id: 'puff2', at: [-142, 84], foes: [T, T, B, B] }, { id: 'puff3', at: [-104, 12], foes: [B, K, B, B] }, { id: 'puff4', name: 'The puff thieves', at: [-150, -24], foes: [H, B, B, T], chief: true },
  { id: 'shelf1', at: [92, 34], foes: [K, T, T] }, { id: 'shelf2', at: [118, 14], foes: [H, K] }, { id: 'shelf3', at: [118, -14], foes: [K, K, T] }, { id: 'shelf4', name: 'The top shelf', at: [158, -14], foes: [H, K, K, T], chief: true },
  { id: 'hill1', at: [-34, -42], foes: [T, T, K] }, { id: 'hill2', at: [58, -58], foes: [H, B, B, B] }, { id: 'hill3', at: [84, -80], foes: [H, T, K] },
  { id: 'brink1', at: [-66, -132], foes: [H, K, T, T] }, { id: 'brink2', at: [-8, -152], foes: [H, H, K] }, { id: 'brink3', name: 'The last haystacks', at: [40, -164], foes: [H, H, K, K], chief: true }, { id: 'brink4', at: [-96, -140], foes: [K, K, K, T] },
];

// ---------- what grows, and what of it is in the way ----------
const roadNear = (x, z, r) => roads.some(o => toPath(o.pts, x, z)[0] < o.w / 2 + r);
function near(x, z, what) {      // no tree near a path, a camp, a boss, a view or anything one can find
  const t = what === 'tree', d = (p, r) => Math.hypot(p[0] - x, p[1] - z) < r;
  return bosses.some(b => d(b.at, b.r + (t ? 13 : 2))) || camps.some(c => d(c.at, t ? 8.5 : 5)) || spots.some(s => d(s.at, t ? 5 : 3)) || secrets.some(s => d(s.at, 3.5)) || FINDS.some(f => d(f.at, t ? 6 : f.room || 4)) || overlooks.some(o => d(o.at, o.room ?? (t ? 17 : 7)) || (t && z < o.at[1] + 2 && o.id === 'look' && Math.abs(x - o.at[0]) < 16 && z > 60))
    || d(HOLLOW, 19) || (t && toPath([[56, -124], [74, -122], [90, -126]], x, z)[0] < 11) || d(LAKE.at, LAKE.r + 1) || d(FALLS, t ? 13 : 7) || d(TOOTH, 9) || toPath(BROOK, x, z)[0] < (t ? 6 : 3.4) || roadNear(x, z, t ? 2.6 : .9) || Math.abs(ground(x, z + 3) - ground(x, z)) > (t ? 1.8 : 9) || bridges.some(b => toPath([b.a, b.b], x, z)[0] < 6);
}
for (const r of RIDES) spots.push({ id: 'seed.' + r.id, name: 'A giant seed', at: r.from, map: 'wing', small: true }), secrets.push({ id: 'down.' + r.id, at: r.to });
const { plants, solids } = grow({ land: { mill: { at: MILL }, lion: CLOCK }, ground, inland, near, paths: [...roads.map(r => r.pts), ...ramps.map(r => r.pts)],
  open: [...camps.map(c => [...c.at, 5]), ...spots.map(s => [...s.at, 2.5]), ...FINDS.map(f => [...f.at, 3.5]), ...bosses.map(b => [...b.at, b.r]), ...overlooks.map(o => [...o.at, 3])] });
// Loose rock along every cliff: on its lip, so no edge is a clean cut, on its face and at its foot (looks only, it lies where nobody can stand): [x, z, height, size, which way it looks]
export const SCREE = []; { const free = (x, z) => !(Math.hypot(x - PASS[3][0], z - 118) < 22 || Math.hypot(x - HOLLOW[0], z - HOLLOW[1] + 9) < 7 || Math.hypot(x - FALLS[0], z - FALLS[1]) < 7 || ramps.some(w => along(w.pts, x, z)[0] < w.w / 2 + 1.9) || roads.some(o => toPath(o.pts, x, z)[0] < o.w / 2 + 1.6) || bridges.some(b => toPath([b.a, b.b], x, z)[0] < 5));
  const add = (x, z, h, s, a) => { if (free(x, z) && !SCREE.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.1)) SCREE.push([+x.toFixed(2), +z.toFixed(2), +h.toFixed(2), +s.toFixed(2), +a.toFixed(2)]); };
  for (let j = -80; j < 45; j++) for (let i = -75; i < 75; i++) { const x = (i + dice(i, j, 91)) * 2.6, z = (j + dice(i, j, 92)) * 2.6, h = ground(x, z), t = dice(i, j, 94); if (h < -8) continue; const e = 1.4, a = (ground(x + e, z) - ground(x - e, z)) / (2 * e), b = (ground(x, z + e) - ground(x, z - e)) / (2 * e), k = Math.hypot(a, b);
    if (k > 1.25) { const ci = Math.floor(x / 11), cj = Math.floor(z / 11), cx = (ci + .25 + .5 * dice(ci, cj, 96)) * 11, cz = (cj + .25 + .5 * dice(ci, cj, 97)) * 11, l = Math.hypot(x - cx, z - cz) / 5.5; if (dice(ci, cj, 98) < .62 && l < 1 && dice(i, j, 93) < .95 - .45 * l) add(x, z, h, Math.max(.7, 3.1 - 2.6 * l) * (.8 + .35 * t), Math.atan2(a, b)); continue; }
    let drop = 0, w = 0; for (let q = 0; q < 8; q++) { const d = h - ground(x + Math.sin(q * .785) * 2.6, z + Math.cos(q * .785) * 2.6); if (d > drop) { drop = d; w = q * .785; } } if (drop < 2.4 || dice(i, j, 95) > .42) continue; let far = .4; while (far < 2.6 && h - ground(x + Math.sin(w) * far, z + Math.cos(w) * far) < .7) far += .2; add(x + Math.sin(w) * far, z + Math.cos(w) * far, h - .25, .7 + 1.0 * t * t, w + Math.PI); } }
solids.push({ kind: 'mill', x: MILL[0], z: MILL[1], r: 5.4 });
const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
export const BLOOMLAND = {
  id: 'bloomland', name: 'The Dandledown', start: [-5, 141.5], bounds: [-195, -210, 195, 156], mapSize: 200, step: .5, lattice: 1.25, dab: 1.1,
  sea: -36, water: -30, wild: ground, moon: [-.58, .66, .42], farFog: .0021, bossGround: CLOCK,
  outline: null, coast: EDGE, lake: { ...LAKE, y: 1.55 }, brook: BROOK,
  terraces: [], stairs: [], ramps, roads, bridges, plots: [], solids, plants, finds: FINDS, rides: RIDES, spots, secrets, overlooks, camps, bosses, forbidden: [Array.from({ length: 20 }, (_, i) => [LAKE.at[0] + Math.sin(i / 20 * 6.2832) * (LAKE.r - 3.5), LAKE.at[1] + Math.cos(i / 20 * 6.2832) * (LAKE.r - 3.5) / 1.12])],
  mill: { at: MILL, r: 5.2 },
  regions: [   // first match wins. level = the lowest and highest level its enemies take
    { id: 'pass', name: 'The Squeeze', level: [10, 11], poly: box(-60, 100, 60, 156) }, { id: 'bare', name: 'The Bare Hill', level: [18, 18], poly: box(72, -176, 170, -92) }, { id: 'hollow', name: 'Humming Hollow', level: [12, 14], poly: box(-158, -8, -122, 26) },
    { id: 'knoll', name: 'The sunny knoll', level: [14, 16], poly: box(-124, -106, -66, -50) }, { id: 'brink', name: 'The Brink', level: [16, 18], poly: box(-200, -215, 200, -98) }, { id: 'shelves', name: 'The Shelves', level: [13, 16], poly: box(74, -92, 200, 100) },
    { id: 'puffwoods', name: 'The Puffwoods', level: [11, 14], poly: box(-200, -50, -66, 120) }, { id: 'mill', name: 'Millstone Hill', level: [13, 15], poly: box(-66, -98, 74, -12) }, { id: 'ribbons', name: 'The Ribbons', level: [10, 12], poly: box(-200, -215, 200, 160) },
  ],
  campRules: { place: 34, remove: 52, leash: 27, again: 260, loot: { gold: [10, 18], stones: 1, potions: 1 } },
  paints: PAINTS, skins: SKINS, ...COLORS, look: LOOK,
  brush: (land, tools) => { brushPaths(land, tools); brushRibbons(land, tools); brushPlaces(land, tools); }, paintAt: (x, z) => { const u = x + 4 * Math.sin(z * .19), v = z + 4 * Math.sin(x * .17); if (Math.hypot(u - BARE[0], v - BARE[1]) < 34) return 'bare'; if (v < -103) return 'brink'; if (u > 78 && v < 94 && v > -92) return 'shelf'; if (u < -66 && v > -44) return 'puff'; if (v < -14) return 'hill'; return 'ribbon'; },
};
