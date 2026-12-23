// THE REDMOON COAST AND THE CITY OF STAIRWATER, as data. Meters: x east, z south, north is uphill. h = height above the bay.
// Change a number here and the ground, the walls, the walking, the paint, the map and the checks all follow
// (tools/land/check.mjs says whether every place can still be reached). Colors: redmoonColors.js.
//
// terraces  flat floors, listed low to high. Where one ends above its neighbor a wall appears by itself.
// stairs    ways that climb: pts = [x, z, height]. They stand in front of the wall they climb (south of it). kind:'ramp' = no steps.
// roads     paths painted on wild ground. They don't change its height.
// bridges   two layers: over the deck, or under it. a, b = the two ends, ha, hb = their heights.
// plots     where houses stand: { kind, x, z, yaw, w, d }, front to +z (yaw 0 = the door looks south at the camera).
import { PAINTS, SKINS, COLORS, LOOK } from './redmoonColors.js';
import { REDMOON_SKY } from './redmoonSky.js';
import { REDMOON_BAY } from './redmoonBay.js';

const mix = (a, b, t) => a + (b - a) * t, ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) { const i = Math.floor(x), j = Math.floor(z), f = ease(0, 1, x - i), g = ease(0, 1, z - j); return mix(mix(dice(i, j), dice(i + 1, j), f), mix(dice(i, j + 1), dice(i + 1, j + 1), f), g); }
// heights along z, listed south to north: [z, h]
function slope(T, z) { for (let i = 1; i < T.length; i++) if (z >= T[i][0]) { const [a, h] = T[i - 1], [b, g] = T[i]; return mix(g, h, Math.min(1, (z - b) / (a - b))); } return T.at(-1)[1]; }

// ---------- wild ground ----------
const WEST = [[140, -7], [106, -3.4], [98, -.3], [92, 1], [86, 3.4], [66, 5], [44, 9], [14, 12.5], [-6, 15.5], [-40, 18.5], [-57, 18.9], [-63, 30], [-72, 31]];
const EAST = [[140, -7], [106, -3.4], [98, -.3], [91, 1.2], [85, 3], [78, 10.6], [60, 11.6], [47, 12], [20, 16], [-50, 16], [-57, 16.4], [-63, 30], [-72, 31]];
const BANK = [[140, -7], [106, -3.4], [98, -.3], [91, 1], [78, 1.3], [72, 2], [67, 8], [40, 8], [33, 12], [-20, 12], [-50, 20], [-57, 21], [-63, 30], [-72, 31]];   // between the city and the gorge
const BED = [[140, -7], [106, -3.2], [98, -.1], [90, .9], [60, 2], [20, 3.2], [-20, 5], [-34, 7.4], [-90, 31.4], [-100, 31.6]];
export const gorgeX = z => 96 + 10 * Math.sin(z * .035 + .6);
export const gorgeWide = z => 12.5 + 1.6 * Math.sin(z * .11) + 7.5 * Math.exp(-(((z - 18) / 15) ** 2));
export const TOR = { at: [72, -150], r: 10.5, h: 42 }, TARN = { at: [104, -118], r: 13 };
export const GATE = [-34, -100], GATE2 = [34, -100];     // the two ways from Bell Court out onto the moor
export const SHEPHERD = [-70, -156], LONGLEGS = [104, 18], VINEGAR = [-150, 29];
function wild(x, z) {
  const k = z + 2.6 * Math.sin(x * .07) + 1.4 * Math.sin(x * .19 + 1);
  let h;
  if (x < 0) h = slope(WEST, z > 60 || z < -50 ? k : z);
  else {
    const c = gorgeX(z), d = Math.abs(x - c), w = gorgeWide(z), bed = slope(BED, z) + .5 * (noise(x * .2, z * .2) - .5) * ease(94, 80, z);
    h = mix(bed, slope(x < c ? BANK : EAST, z > 60 || z < -50 ? k : z), ease(w, w + 6.5, d + 1.6 * (noise(x * .13 + 9, z * .13) - .5)));
  }
  const moor = ease(-68, -96, z);
  if (moor) {
    let m = 31.4 + 3.4 * (noise(x / 34 + 3, z / 34) - .35) + 1.1 * (noise(x / 11, z / 11 + 5) - .5) + 4.5 * ease(-120, -188, z);
    for (const [[a, b], r, y] of [[GATE, 7, 30.25], [GATE2, 7, 30.25], [SHEPHERD, 27, 34.4], [TARN.at, 15, 31.6], [TOR.at, 26, 35]]) m = mix(m, y, ease(r + 16, r, Math.hypot(x - a, z - b)));
    m -= 4 * ease(TARN.r, TARN.r - 5, Math.hypot(x - TARN.at[0], z - TARN.at[1]));
    h = mix(h, m, moor);
  }
  // the hills that hold the land in: west, east and north
  const rim = Math.max(ease(-172, -186, x), ease(172, 186, x)) * ease(100, 84, z) + ease(-200, -214, z);
  return h + Math.min(1.3, rim) * (13 + 7 * noise(x * .07, z * .07)) + .25 * (noise(x * .33, z * .33) - .5) * (z < 88 ? 1 : 0);
}

// ---------- the city's floors ----------
const terraces = [
  { id: 'pier', h: 1, skin: 'quay', rail: 0, poly: [[17, 94], [24, 94], [24, 120], [17, 120]] },
  { id: 'fishPier', h: 1, skin: 'quay', rail: 0, poly: [[-41, 94], [-31, 94], [-31, 109], [-41, 109]] },
  { id: 'breakwater', h: 1, skin: 'quay', rail: 0, poly: [[50, 94], [57, 93], [64, 104], [62, 121], [55, 121], [56, 106]] },
  { id: 'quay', name: 'Harbor Row', h: 1, skin: 'quay', rail: 0, poly: [[-61, 68], [62, 68], [61, 98.5], [30, 97], [0, 98], [-22, 96.5], [-60, 97.5]] },
  { id: 'ledge', h: 8, skin: 'garden', poly: [[60, 40], [83, 41], [83.5, 53], [78, 63], [60, 65]] },
  { id: 'market', name: 'Awning Market', h: 7, skin: 'market', rail: .45, poly: [[-61, 36], [61, 36], [61.5, 70.5], [36, 68.5], [12, 70], [-12, 70], [-32, 69], [-61, 71]] },
  { id: 'upper', name: 'Upper Row', h: 14, skin: 'upper', rail: .45, poly: [[-60, 20], [60.5, 20], [60.5, 41], [30, 39], [8, 40.2], [-14, 40], [-34, 41], [-60, 39.5]] },
  { id: 'back', name: 'Upper Row', h: 17.5, skin: 'upper', rail: .4, poly: [[-59, 2], [60, 2], [60, 22.5], [28, 21], [6, 22], [-20, 22.6], [-42, 21.6], [-59, 22]] },
  { id: 'gardens', name: 'The Hanging Gardens', h: 21, skin: 'garden', rail: .4, poly: [[-58, -36], [60, -36], [60, 4], [34, 5.6], [12, 4.6], [-12, 5], [-36, 4], [-58, 5.4]] },
  { id: 'cloister', name: 'The Hanging Gardens', h: 25, skin: 'garden', rail: .4, poly: [[-58, -67], [-40, -67], [-40, -31], [-48, -29.5], [-58, -30.5]] },
  { id: 'orchardWalk', name: 'The Hanging Gardens', h: 25, skin: 'garden', rail: .4, poly: [[40, -67], [60, -67], [60, -31], [50, -29.5], [40, -31]] },
  { id: 'court', name: 'Bell Court', h: 30, skin: 'court', rail: .5, poly: [[-46, -97], [46, -97], [46, -31], [24, -27.5], [-24, -27.5], [-46, -31]] },
  { id: 'palaceFloor', name: 'Bell Court', h: 31.8, skin: 'court', rail: .3, poly: [[-20, -92], [20, -92], [20, -77], [-20, -77]] },
  // the vineyards, west of the city: five long steps
  { id: 'vine1', h: 5, skin: 'farm', rail: 0, poly: [[-170, 62], [-68, 62], [-67, 84], [-92, 87], [-124, 84.5], [-150, 87], [-170, 84]] },
  { id: 'vine2', h: 9, skin: 'vines', rail: 0, poly: [[-170, 40], [-68, 40], [-67, 63], [-90, 66], [-118, 63.5], [-146, 66], [-170, 64]] },
  { id: 'vine3', h: 12.5, skin: 'farm', rail: 0, poly: [[-170, 10], [-68, 10], [-67, 41], [-94, 44], [-120, 42], [-148, 45], [-170, 42]] },
  { id: 'vine4', h: 15.5, skin: 'vines', rail: 0, poly: [[-170, -10], [-68, -10], [-67, 12], [-88, 15], [-116, 12.5], [-142, 13], [-170, 11]] },
  { id: 'vine5', h: 18.5, skin: 'farm', rail: 0, poly: [[-170, -54], [-68, -54], [-67, -7], [-96, -4.5], [-126, -7], [-152, -5], [-170, -8]] },
  { id: 'tor', name: 'Bald Tor', h: TOR.h, skin: 'tor', rail: .3, poly: Array.from({ length: 18 }, (_, i) => [+(TOR.at[0] + Math.sin(i / 18 * 6.2832) * TOR.r).toFixed(2), +(TOR.at[1] + Math.cos(i / 18 * 6.2832) * TOR.r).toFixed(2)]) },
  // the far end of the aqueduct and the toll yard
  { id: 'toll', h: 16, skin: 'quay', rail: 0, poly: [[127, -22], [148, -22], [148, -3], [127, -3]] },
];

// ---------- ways that climb ----------
export const STREET = [[0, 93, 1], [1, 88, 1], [1, 84, 1], [-1, 69.5, 7], [-1.5, 65.5, 7], [-8, 61, 7], [-15, 58.5, 7], [-15, 55, 7], [-15, 39, 14], [-15, 35.6, 14], [-9, 33.8, 14], [7, 35.6, 14], [13.6, 33.6, 14], [13.6, 30.5, 14], [14, 21.5, 17.5], [13.5, 13.5, 17.5], [12, 4, 21], [11.6, 1, 21], [6, -3, 21], [0, -5.5, 21], [0, -8.5, 21], [0, -28, 30], [0, -46, 30]];
const stairs = [
  { id: 'lanternSteps', skin: 'street', w: 9, rail: .35, pts: STREET },
  { id: 'palaceSteps', skin: 'street', w: 13, rail: 0, pts: [[0, -71.6, 30], [0, -77, 31.8], [0, -79, 31.8]] },
  // side alleys, west to east
  { id: 'ropeAlley', skin: 'lane', w: 3.8, pts: [[-46, 84, 1], [-46, 70, 7]] },
  { id: 'catAlley', skin: 'lane', w: 3.8, pts: [[-41, 55, 7], [-40, 39.5, 14]] },
  { id: 'thimbleStair', skin: 'lane', w: 3.6, pts: [[-32, 30.5, 14], [-32, 21.5, 17.5]] },
  { id: 'fernStair', skin: 'lane', w: 3.6, pts: [[-46, 13, 17.5], [-46, 4, 21]] },
  { id: 'cloisterStair', skin: 'lane', w: 4, pts: [[-52, -20.5, 21], [-52, -30.5, 25]] },
  { id: 'nunStair', skin: 'lane', w: 4, pts: [[-57, -47, 25], [-45, -47, 30]] },
  { id: 'netAlley', skin: 'lane', w: 3.8, pts: [[45, 84, 1], [45, 68.5, 7]] },
  { id: 'saltAlley', skin: 'lane', w: 3.8, pts: [[35, 55, 7], [36, 39, 14]] },
  { id: 'copperStair', skin: 'lane', w: 3.6, pts: [[47, 30.5, 14], [47, 21.5, 17.5]] },
  { id: 'lemonStair', skin: 'lane', w: 3.6, pts: [[37, 13.5, 17.5], [37, 5, 21]] },
  { id: 'walkStair', skin: 'lane', w: 4, pts: [[54, -20.5, 21], [54, -30.5, 25]] },
  { id: 'choirStair', skin: 'lane', w: 4, pts: [[58, -47, 25], [45, -47, 30]] },
  // gates to the vineyards
  { id: 'marketGate', kind: 'ramp', skin: 'dirt', w: 5, pts: [[-58, 56, 7], [-62, 56, 7], [-70, 56, 9], [-74, 56, 9]] },
  { id: 'upperGate', kind: 'ramp', skin: 'dirt', w: 5, pts: [[-57, 33, 14], [-61, 33, 14], [-69, 33, 12.5], [-73, 33, 12.5]] },
  { id: 'gardenGate', kind: 'ramp', skin: 'dirt', w: 5, pts: [[-55, -14, 21], [-59, -14, 21], [-69, -15, 18.5], [-73, -15, 18.5]] },
  { id: 'ledgeGate', kind: 'ramp', skin: 'dirt', w: 5, pts: [[58, 52, 7], [61, 52, 7], [66, 52, 8], [70, 52, 8]] },
  // vineyard stairs
  { id: 'beachSteps', skin: 'lane', w: 5, pts: [[-112, 93, .9], [-112, 85, 5]] },
  { id: 'vineA', skin: 'lane', w: 4, pts: [[-100, 74.5, 5], [-100, 64.5, 9]] },
  { id: 'vineB', skin: 'lane', w: 4, pts: [[-156, 74.5, 5], [-156, 64.5, 9]] },
  { id: 'vineC', skin: 'lane', w: 4, pts: [[-128, 51, 9], [-128, 42, 12.5]] },
  { id: 'vineD', skin: 'lane', w: 4, pts: [[-82, 51.5, 9], [-82, 42.5, 12.5]] },
  { id: 'vineE', skin: 'lane', w: 4, pts: [[-104, 21, 12.5], [-104, 13, 15.5]] },
  { id: 'vineF', skin: 'lane', w: 4, pts: [[-162, 19.5, 12.5], [-162, 11, 15.5]] },
  { id: 'villaSteps', skin: 'lane', w: 6, pts: [[-120, 2, 15.5], [-120, -6.5, 18.5]] },
  { id: 'vineG', skin: 'lane', w: 4, pts: [[-78, 2, 15.5], [-78, -5.5, 18.5]] },
  { id: 'hundredSteps', skin: 'lane', w: 5, pts: [[-140, -39, 18.5], [-140, -45, 21], [-139, -48, 21], [-136, -68, 30.6], [-136, -72, 30.9]] },
  // out of the gorge
  { id: 'crabTrail', kind: 'ramp', skin: 'shingle', w: 4.4, pts: [[113, 88, 1.2], [118, 82, 2.6], [131, 64, 11.2], [134, 60, 11.6]] },
  { id: 'goatSteps', skin: 'lane', w: 4.5, pts: [[152, -36, 16], [152, -48, 21.5], [153, -51, 21.5], [156, -69, 30.4], [156, -74, 30.9]] },
  { id: 'torSteps', skin: 'lane', w: 4, pts: [[72, -121, 35], [72, -123.5, 35], [72, -140, 42], [72, -143, 42]] },
];

// ---------- paths, bridges ----------
const roads = [
  { skin: 'dirt', w: 4.6, pts: [[-58, 92], [-84, 91.5], [-112, 93], [-150, 91]] },
  { skin: 'shingle', w: 5, pts: [[58, 90], [82, 89], [gorgeX(74), 74], [gorgeX(50), 50], [gorgeX(20), 20], [gorgeX(-10), -10], [gorgeX(-34), -34], [gorgeX(-60), -60], [gorgeX(-88), -88], [92, -98]] },
  { skin: 'shingle', w: 3.6, pts: [[gorgeX(80), 80], [113, 88]] },
  { skin: 'dirt', w: 4, pts: [[134, 60], [136, 47], [142, 20], [140, -4], [140, -22], [152, -36]] },
  { skin: 'dirt', w: 3.4, pts: [[126, 47], [136, 47]] },
  { skin: 'heath', w: 5, pts: [[-34, -97], [-32, -113], [-52, -134], [-70, -146]] },
  { skin: 'heath', w: 4.4, pts: [[-136, -70], [-128, -92], [-90, -104], [-34, -108], [34, -108], [92, -98], [132, -92], [156, -74]] },
  { skin: 'heath', w: 4, pts: [[92, -98], [80, -112], [72, -122]] },
  { skin: 'heath', w: 3.6, pts: [[34, -97], [32, -110], [22, -124], [12, -160], [-10, -184]] },
  { skin: 'heath', w: 3.4, pts: [[132, -92], [142, -130], [126, -168], [72, -178], [12, -160]] },
  { skin: 'heath', w: 3.4, pts: [[-128, -92], [-146, -128], [-138, -168]] },
];
const bridges = [
  { id: 'aqueduct', name: 'The Broken Aqueduct', a: [59, -12], b: [129, -12], ha: 21, hb: 16, w: 6.4, span: 14, thick: 1.1, rail: .9 },
  { id: 'ropeBridge', name: 'Fishwife Bridge', a: [82, 47], b: [127, 47], ha: 8, hb: 12, w: 3.6, arch: -.6, thick: .35, rail: .9 },
];

// ---------- houses ----------
const plots = [];
function row(id, z, d, [x0, x1], gaps, kinds, size = [7.2, 9.6]) {
  let x = x0, n = 0; const spans = [[x0, x0], ...gaps, [x1, x1]].sort((a, b) => a[0] - b[0]);
  for (let s = 1; s < spans.length; s++) {
    x = spans[s - 1][1]; const end = spans[s][0], room = end - x, mean = (size[0] + size[1]) / 2, k = Math.floor(room / mean + .35); if (k < 1) continue;
    const parts = Array.from({ length: k }, (_, i) => .85 + .3 * dice(id, s, i)), sum = parts.reduce((a, b) => a + b, 0), use = Math.min(room, k * size[1]); x += (room - use) / 2;
    for (const p of parts) { const w = p / sum * use, kind = kinds[n % kinds.length]; plots.push({ id: `${id}.${++n}`, kind, x: +(x + w / 2).toFixed(2), z: +(z + (dice(id, n, 8) - .5) * .7).toFixed(2), yaw: 0, w: +(w - .35).toFixed(2), d }); x += w; }
  }
}
row(1, 74.2, 6.6, [-59, 59], [[-49.2, -42.8], [-7.5, 8.5], [42, 48.2]], ['shop', 'house', 'house', 'shop', 'tall']);
row(2, 44.6, 6.8, [-59, 59], [[-44.5, -37], [-22.5, -7.8], [31.8, 39.2]], ['shop', 'house', 'tall', 'shop', 'house', 'shop']);
row(3, 26, 6, [-56, 59], [[-35.4, -28.8], [6.8, 20.6], [43.8, 50.2]], ['cottage', 'cottage', 'shop']);
row(4, 9, 6.4, [-57, 59], [[-49.4, -42.6], [5.6, 20], [33.6, 40.4]], ['house', 'cottage', 'house', 'tall']);
plots.push(
  { id: 'fighters', kind: 'hall', name: 'guild', x: -30, z: -24, yaw: 0, w: 14, d: 8.6 }, { id: 'teahouse', kind: 'shop', x: 28, z: -25, yaw: 0, w: 9, d: 6.4 }, { id: 'glasshouse', kind: 'cottage', x: 43, z: -23, yaw: 0, w: 8.4, d: 6 }, { id: 'keeper', kind: 'cottage', x: -14.5, z: -25.4, yaw: 0, w: 7, d: 5.4 },
  { id: 'palace', kind: 'palace', x: 0, z: -85.9, yaw: 0, w: 40, d: 11.4, origin: [0, -80] }, { id: 'bellTower', kind: 'tower', x: 0, z: -58, yaw: 0, w: 14, d: 14, r: 7.8, h: 27 }, { id: 'court.1', kind: 'hall', x: -38, z: -64, yaw: Math.PI / 2, w: 11, d: 8 }, { id: 'court.2', kind: 'hall', x: 38, z: -64, yaw: -Math.PI / 2, w: 11, d: 8 }, { id: 'courtHouse', kind: 'hall', x: 36.5, z: -39, yaw: -Math.PI / 2, w: 10, d: 8 },
  { id: 'cloister.1', kind: 'house', x: -52.5, z: -61, yaw: 0, w: 8.4, d: 6.6 }, { id: 'walk.1', kind: 'house', x: 53.5, z: -61, yaw: 0, w: 8.6, d: 6.6 }, { id: 'walk.2', kind: 'cottage', x: 56.4, z: -39, yaw: -Math.PI / 2, w: 6, d: 4.6 },
  { id: 'villa', kind: 'villa', x: -110, z: -33, yaw: 0, w: 20, d: 12 }, { id: 'villa.barn', kind: 'barn', x: -86, z: -40, yaw: .3, w: 10, d: 7 },
  { id: 'farm.1', kind: 'house', x: -84, z: 70.5, yaw: 0, w: 8.6, d: 6.6 }, { id: 'farm.2', kind: 'barn', x: -138, z: 71.5, yaw: 0, w: 11, d: 7 }, { id: 'farm.3', kind: 'cottage', x: -92, z: 24, yaw: 0, w: 7.4, d: 6 }, { id: 'farm.4', kind: 'barn', x: -118, z: 22, yaw: -.2, w: 10, d: 7 }, { id: 'press', kind: 'hall', x: -94, z: 4, yaw: 0, w: 10, d: 7 },
  { id: 'tollhouse', kind: 'house', x: 141, z: -16.5, yaw: 0, w: 8, d: 6.4 }, { id: 'eastFarm', kind: 'cottage', x: 156, z: 30, yaw: -.3, w: 8, d: 6 }, { id: 'smuggler', kind: 'cottage', x: 110, z: 66, yaw: -.5, w: 6, d: 5 },
  { id: 'hut', kind: 'cottage', x: 40, z: -128, yaw: .2, w: 7, d: 5.6 }, { id: 'northHut', kind: 'cottage', x: -146, z: -178, yaw: .3, w: 7, d: 5.6 },
);
// market stalls: low, and never in the line between the camera and the street
for (const [x, z] of [[8, 61], [15, 61.6], [22, 61], [29, 62], [48, 61], [-28, 61], [-35, 61.6], [-50, 61]]) plots.push({ id: `stall${x}`, kind: 'stall', x, z, yaw: 0, w: 3.6, d: 2.4, plain: true, h: 2.3 });
for (const [x, z] of [[-48, 90], [-26, 90.5], [30, 90.5]]) plots.push({ id: `fish${x}`, kind: 'stall', x, z, yaw: 0, w: 3.8, d: 2.4, plain: true, h: 2.2 });

// ---------- rocks, trees, standing stones: solid round things (kind picks the stand-in shape) ----------
const solids = [{ kind: 'fountain', x: 0, z: 54, r: 2.6 }, { kind: 'fountain', x: 24, z: -12, r: 3.2 }, { kind: 'fountain', x: -24, z: -8, r: 2.4 }];
const ring = (n, [x, z], r, kind, size, turn = 0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + turn; solids.push({ kind, x: +(x + Math.sin(a) * r).toFixed(2), z: +(z + Math.cos(a) * r).toFixed(2), r: size }); } };
ring(9, SHEPHERD, 28.5, 'stone', .9, .35); ring(5, [22, -146], 6, 'stone', .8, .2); ring(4, [-112, -120], 5, 'stone', .7, .4);
for (const [x, z] of [[-50, -6], [-41, -14], [14, -14], [36, -4], [48, -8], [52, 0], [-18, -16], [24, -60], [-55, -40], [-24, -60], [-18, -42], [18, -42], [-24, -70], [24, -70]]) solids.push({ kind: 'tree', x, z, r: .6 });
for (let i = 0; i < 170; i++) {
  const x = -168 + 336 * dice(i, 1), z = -196 + 280 * dice(i, 2); if (Math.abs(x) < 64 && z > -104) continue;
  const near = (P, w) => P.some((p, k) => k && (() => { const [a, b] = P[k - 1], [c, d] = p, l = (c - a) ** 2 + (d - b) ** 2, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < w; })());
  if (roads.some(r => near(r.pts, r.w / 2 + 2.2)) || stairs.some(s => near(s.pts, s.w / 2 + 2.6)) || bridges.some(b => near([b.a, b.b], 9)) || [[SHEPHERD, 32], [LONGLEGS, 21], [VINEGAR, 16], [TOR.at, 17], [TARN.at, 16]].some(([p, r]) => Math.hypot(p[0] - x, p[1] - z) < r) || plots.some(p => Math.hypot(p.x - x, p.z - z) < 11)) continue;
  solids.push({ kind: z < -70 || x > 70 ? (i % 3 ? 'rock' : 'pine') : i % 4 ? 'tree' : 'rock', x: +x.toFixed(1), z: +z.toFixed(1), r: i % 3 ? .6 : 1.1 });
}

// ---------- names: who is where, what can be found. at = where a hero stands. map = a mark on the map once seen ----------
const spots = [
  { id: 'boat', name: 'Old Wendell’s boat', at: [20.5, 117], map: 'anchor' }, { id: 'quay', name: 'Harbor Row', at: [6, 91] }, { id: 'brassLine', name: 'The brass line, step sixty-one', at: [-1, 69.4], map: 'star', small: true }, { id: 'fishMarket', name: 'The fish market', at: [-36, 101], map: 'drop' },
  { id: 'monsterGuild', name: 'A door below the tide line', at: [-26, 79.6], map: 'skull' }, { id: 'marketSquare', name: 'Awning Market', at: [6, 57], map: 'chest' },
  { id: 'upperStreet', name: 'Upper Row', at: [-20, 34.5] }, { id: 'landing', name: 'The Lantern Steps', at: [13.7, 16.5], map: 'flame' }, { id: 'backStreet', name: 'Upper Row', at: [-20, 16] },
  { id: 'gardens', name: 'The Hanging Gardens', at: [-8, -3], map: 'flower' }, { id: 'fighters', name: 'The Fighters’ hall', at: [-30, -17], map: 'sword' }, { id: 'court', name: 'Bell Court', at: [0, -38], map: 'bell' }, { id: 'palace', name: 'The palace steps', at: [0, -69], map: 'shield' }, { id: 'tower', name: 'Under the great bell', at: [0, -47.6] },
  { id: 'villa', name: 'The empty villa', at: [-110, -24], map: 'star' }, { id: 'cave', name: 'The cellar under the villa', at: [-106, -1.8], map: 'drop', small: true }, { id: 'press', name: 'The old wine press', at: [-94, 9.6] },
  { id: 'deckWest', name: 'The aqueduct', at: [64, -12] }, { id: 'deck', name: 'On the aqueduct', at: [94, -12], map: 'arrow' }, { id: 'under', name: 'Under the aqueduct', at: [gorgeX(-12), -12], under: true }, { id: 'ropeMiddle', name: 'Fishwife Bridge', at: [104, 47] }, { id: 'ropeUnder', name: 'Under Fishwife Bridge', at: [gorgeX(47), 47], under: true },
  { id: 'toll', name: 'The toll yard', at: [136, -9] }, { id: 'eastRim', name: 'The east rim', at: [146, 18] }, { id: 'gorge', name: 'The gorge', at: [gorgeX(60), 60] }, { id: 'weepingSlope', name: 'The Weeping Slope', at: [gorgeX(-60), -60] },
  { id: 'moorGate', name: 'The Moor Gate', at: [-34, -99], map: 'arrow' }, { id: 'moor', name: 'Redmoon Moor', at: [-31, -114] }, { id: 'tarn', name: 'Lantern Tarn', at: [104, -101], map: 'drop' }, { id: 'tor', name: 'Bald Tor', at: [72, -154], map: 'star' }, { id: 'stones', name: 'The Five Aunts', at: [22, -146], map: 'star', small: true },
  { id: 'vinegar', name: 'A cellar yard', at: [-150, 24] }, { id: 'longlegs', name: 'The wide bend', at: [104, 30] }, { id: 'shepherd', name: 'The quiet pasture', at: [-70, -134] },
];
const secrets = [
  { id: 'breakwaterEnd', at: [58.5, 118], hint: 'the end of the breakwater' }, { id: 'ledgeEnd', at: [80, 57], hint: 'the ledge outside the market gate' }, { id: 'cove', at: [-160, 93], hint: 'the far end of the beach' },
  { id: 'villaBack', at: [-118, -45], hint: 'behind the empty villa' }, { id: 'vineCorner', at: [-166, -2], hint: 'the last row of vines' }, { id: 'aqueductFoot', at: [gorgeX(-24) + 9, -24], hint: 'by the feet of the aqueduct' }, { id: 'rimEnd', at: [166, 70], hint: 'where the east rim runs out' },
  { id: 'choirCorner', at: [30, -94], hint: 'behind the palace' }, { id: 'northWest', at: [-160, -186], hint: 'the corner of the moor nobody mows' }, { id: 'northEast', at: [160, -180], hint: 'past the last cairn' }, { id: 'tarnShore', at: [122, -120], hint: 'the far shore of the tarn' }, { id: 'pierUnder', at: [-58, 80], hint: 'the last house on Harbor Row' },
];

// ---------- enemies: only outside the city ----------
const camps = [
  { id: 'beach', at: [-136, 92], foes: ['crab', 'sailor', 'sailor'] }, { id: 'vines1', at: [-120, 76], foes: ['sailor', 'archer', 'sailor'] }, { id: 'vines2', at: [-112, 54], foes: ['skeleton', 'skeleton', 'archer'] }, { id: 'vines2w', at: [-150, 54], foes: ['crab', 'sailor', 'archer'] },
  { id: 'vines3', at: [-106, 34], foes: ['skeleton', 'sailor', 'skeleton', 'archer'] }, { id: 'vines4', at: [-140, 2], foes: ['crab', 'archer', 'sailor'] }, { id: 'villaYard', name: 'The villa yard', at: [-132, -26], foes: ['frostTitan', 'skeleton', 'archer', 'skeleton'], chief: true },
  { id: 'gorge1', at: [gorgeX(66) - 3, 66], foes: ['crab', 'crab', 'sailor'] }, { id: 'gorge2', at: [gorgeX(-34), -34], foes: ['skeleton', 'archer', 'crab', 'skeleton'] }, { id: 'rim1', at: [148, 52], foes: ['sailor', 'archer', 'sailor'] }, { id: 'rim2', at: [158, 6], foes: ['skeleton', 'archer', 'archer', 'skeleton'] }, { id: 'rim3', name: 'The toll thieves', at: [138, -40], foes: ['frostTitan', 'sailor', 'archer', 'sailor'], chief: true },
  { id: 'moor1', at: [-96, -88], foes: ['skeleton', 'skeleton', 'archer', 'skeleton'] }, { id: 'moor2', at: [2, -122], foes: ['skeleton', 'crab', 'archer'] }, { id: 'moor3', at: [58, -104], foes: ['frostTitan', 'skeleton', 'archer'] }, { id: 'moor4', at: [146, -110], foes: ['frostTitan', 'frostTitan', 'archer'] },
  { id: 'moor5', at: [128, -156], foes: ['frostTitan', 'skeleton', 'skeleton', 'archer'] }, { id: 'moor6', at: [-136, -140], foes: ['frostTitan', 'archer', 'archer', 'skeleton'] }, { id: 'moor7', name: 'The north cairns', at: [30, -182], foes: ['frostTitan', 'frostTitan', 'skeleton', 'archer'], chief: true }, { id: 'moor8', at: [-24, -176], foes: ['crab', 'frostTitan', 'archer'] },
];

const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
export const REDMOON = {
  id: 'redmoon', name: 'Redmoon Coast', start: [20.5, 114], bounds: [-195, -225, 195, 135], mapSize: 200, step: .5, lattice: 1.5,
  sea: 0, water: -.12, wild, moon: [.34, .74, .6], farFog: .0016, bossGround: SHEPHERD, bellTop: [0, 62, -58],
  outline: [[-172, 97], [-60, 98.5], [-42, 98], [-42, 111], [-30, 111], [-30, 98], [15.5, 99], [15.5, 121], [25.5, 121], [25.5, 98], [50, 98], [53, 108], [53, 123], [64, 123], [66, 102], [80, 99], [140, 97], [172, 88], [172, -198], [90, -202], [0, -199], [-90, -202], [-172, -198]],
  coast: [[-195, 99], [-60, 98], [-42, 98], [-42, 110], [-30, 110], [-30, 97], [16, 98], [16, 121], [25, 121], [25, 98], [50, 98], [55, 122], [63, 122], [65, 102], [195, 96], [195, -225], [-195, -225]],
  tall: { house: 6.6, tall: 8.6, cottage: 4.4, shop: 5.4, hall: 8.2, stall: 2.6, palace: 13, tower: 30, villa: 7.4, barn: 5 },   // walls of each kind, without the roof
  terraces, stairs, roads, bridges, plots, solids, spots, secrets, camps,
  forbidden: [Array.from({ length: 18 }, (_, i) => [TARN.at[0] + Math.sin(i / 18 * 6.2832) * (TARN.r - 1.5), TARN.at[1] + Math.cos(i / 18 * 6.2832) * (TARN.r - 1.5)])],
  bosses: [{ id: 'vinegar', name: 'Old Vinegar', at: VINEGAR, r: 13, level: 20 }, { id: 'longlegs', name: 'The Longlegs Arch', at: LONGLEGS, r: 17, level: 28 }, { id: 'shepherd', name: 'The Shepherd of No Sheep', at: SHEPHERD, r: 26, level: 40 }],
  inlays: [
    { x: 0, z: 54, r: 6.4, points: 12, colors: ['#d79f6f', '#a85a52', '#ffe3ae', '#c25f52'] }, { x: 0, z: -41, r: 9, points: 16, colors: ['#ecd0a4', '#a8504f', '#fff1cf', '#d98a5a'] }, { x: 24, z: -12, r: 6.5, points: 10, colors: ['#d9b48c', '#4f9a8a', '#ffe9bd', '#e07a9a'] }, { x: -24, z: -8, r: 5, points: 8, colors: ['#d9b48c', '#8a6aa8', '#ffe9bd', '#e0a05a'] },
    { x: SHEPHERD[0], z: SHEPHERD[1], r: 9, points: 18, colors: ['#8d7596', '#5f4f80', '#c9a5b8', '#a687ac'] }, { x: 0, z: 88, r: 5, points: 10, colors: ['#c7a07c', '#4f8f8a', '#ffe3ae', '#d9805a'] },
  ],
  lines: [{ id: 'brassLine', a: [-5.5, 69.1], b: [3.5, 69.1], w: .34, color: '#e0a030', light: '#fff0b0' }],   // step sixty-one: how high the water came
  // three places to stand still and look: eye = where the camera goes (from the spot: x, up, z), to = what it looks at (true height)
  overlooks: [
    { id: 'court', name: 'The bay from Bell Court', at: [-22, -31.2], r: 2.6, eye: [2.2, 6, -7.5], to: [18, 2, 190] },
    { id: 'villa', name: 'The bay from the villa', at: [-111, -9.6], r: 2.6, eye: [-2, 5, -7.5], to: [-92, 1, 190] },
    { id: 'tor', name: 'All of it, from Bald Tor', at: [72, -148], r: 2.8, eye: [1.5, 5, -7], to: [-16, 12, 120] },
  ],
  lamps: [
    ...plots.filter(p => !p.yaw && p.kind !== 'stall' && p.kind !== 'tower' && p.kind !== 'palace').map(p => [p.x, p.z + p.d / 2 + 1, 5]), ...plots.filter(p => p.kind === 'stall').map(p => [p.x, p.z + 1.6, 4]),
    ...[[-10, -49], [10, -49], [30, -57], [-30, -57], [-24, -41], [24, -31], [-8, -32], [8, -32], [-9, -69], [9, -69], [-15, -75], [15, -75]].map(([x, z]) => [x, z, 6]), ...STREET.flatMap(([x, z], i) => i && i < STREET.length - 1 ? [[x - 4, z, 4.5], [x + 4, z, 4.5]] : []),
    [18, 100, 5], [23, 109, 5], [18, 117, 5], [-36, 104, 5], [60, 117, 5], [-52, 92, 6], [52, 92, 6], [12, 92, 6], [-14, 92, 6],
  ],
  shore: (x, z) => z < 76 || (Math.abs(x) < 59 && z < 97) ? 9 : wild(x, z), 
  paintAt: (x, z) => z < -150 + 14 * Math.sin(x * .05) ? 'high' : z < -60 ? 'moor' : x < -30 ? (z > 80 ? 'coast' : 'vines') : x > 30 ? (Math.abs(x - gorgeX(z)) < gorgeWide(z) + 4 ? 'gorge' : z > 82 ? 'coast' : 'rim') : 'coast',
  paints: PAINTS, skins: SKINS, ...COLORS, look: LOOK, sky: REDMOON_SKY, bay: REDMOON_BAY, bayBox: [-195, 60, 195, 135],
  regions: [   // first match wins. level = the lowest and highest level its enemies take
    { id: 'harbor', name: 'Harbor Row', city: true, poly: box(-61, 69, 66, 126) }, { id: 'market', name: 'Awning Market', city: true, poly: box(-61, 40, 61, 69) }, { id: 'upper', name: 'Upper Row', city: true, poly: box(-60, 5, 61, 40) },
    { id: 'gardens', name: 'The Hanging Gardens', city: true, poly: [[-60, 5], [60, 5], [60, -67], [46, -67], [46, -30], [-46, -30], [-46, -67], [-60, -67]] }, { id: 'court', name: 'Bell Court', city: true, poly: box(-46, -98, 46, -30) },
    { id: 'terraces', name: 'The Terraces', level: [16, 24], poly: box(-200, -60, -60, 140) }, { id: 'gorge', name: 'The Broken Aqueduct', level: [20, 30], poly: box(60, -60, 200, 140) },
    { id: 'moor', name: 'Redmoon Moor', level: [28, 40], poly: box(-200, -230, 200, -60) },
  ],
  campRules: { place: 34, remove: 52, leash: 27, again: 260, loot: { gold: [14, 24], stones: 1, potions: 1 } },
};
