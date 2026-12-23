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
import { PIECES } from './redmoonMade.js';
import { houseRow, dress, blocksOf, lightsOf, redRope } from './redmoonDress.js';
import { SPACES } from './redmoonRooms.js';
import { CHANGES } from './redmoonChanges.js';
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
export const TOWER = [92, 118];                          // the Tower Nobody Finished, on its own small island (js/tower/)
export const SHEPHERD = [-70, -156], LONGLEGS = [104, 18], VINEGAR = [-150, 29];
function wild(x, z) {
  const k = z + 2.6 * Math.sin(x * .07) + 1.4 * Math.sin(x * .19 + 1);
  let h;
  if (x < 0) h = slope(WEST, z > 60 || z < -50 ? k : z);
  else {
    const c = gorgeX(z), d = Math.abs(x - c), w = gorgeWide(z), bed = slope(BED, z) + .5 * (noise(x * .2, z * .2) - .5) * ease(94, 80, z);
    h = mix(bed, slope(x < c ? BANK : EAST, z > 60 || z < -50 ? k : z), ease(w, w + 6, d + .7 * (noise(x * .13 + 9, z * .13) - .5)));
  }
  if (Math.abs(x) < 72 && z > 94) h = Math.min(h, -3 + 4.5 * ease(63, 72, Math.abs(x)));      // deep water right at the quay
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
  { id: 'fishPier', h: 1, skin: 'quay', rail: 0, poly: [[-30, 94], [-20, 94], [-20, 109], [-30, 109]] },
  { id: 'breakwater', h: 1, skin: 'quay', rail: 0, poly: [[50, 94], [57, 93], [64, 104], [62, 121], [55, 121], [56, 106]] },
  // a low stone causeway from the breakwater to the island of the tower
  { id: 'causeway', h: 1, skin: 'quay', rail: 0, poly: [[60, 108.6], [70, 111.6], [80, 113.6], [80, 119.8], [69, 118], [60, 115.4]], show: [[60, 108.6], [70, 111.6], [77.9, 113.2], [77.5, 119.2], [69, 118], [60, 115.4]] },
  { id: 'towerWharf', h: 1, skin: 'quay', rail: 0, poly: [[75.4, 113], [80, 113.6], [83, 124], [90, 130], [90, 134.8], [83.6, 134.8], [78.4, 130.4], [75.4, 123]], show: [[75.4, 113], [78, 113.4], [77.3, 118], [78.2, 123], [80.7, 127.4], [84.6, 130.7], [87.4, 131.9], [84.6, 134.6], [83.2, 134.4], [78.4, 130.4], [75.4, 123]] },      // the island's own lawn begins where the paving ends
  { id: 'towerIsle', h: 1, skin: 'quay', rail: 0, show: false, poly: Array.from({ length: 28 }, (_, i) => [+(TOWER[0] + Math.sin(i / 28 * 6.2832) * 16).toFixed(2), +Math.min(134.8, TOWER[1] + Math.cos(i / 28 * 6.2832) * 16).toFixed(2)]) },
  { id: 'quay', name: 'Harbor Row', h: 1, skin: 'quay', rail: 0, poly: [[-61, 68], [62, 68], [61, 97], [-34.6, 97], [-34.6, 86.6], [-43.4, 86.6], [-43.4, 97], [-60, 97]] },
  { id: 'slip', h: -2.4, skin: 'quay', rail: 0, poly: [[-43.4, 86.6], [-34.6, 86.6], [-34.6, 99], [-43.4, 99]] },      // water comes in here, to the door below the tide line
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
  { id: 'toll', h: 21, skin: 'quay', rail: .4, poly: [[128, -24], [150, -24], [150, -5], [128, -5]] },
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
  { id: 'tollSteps', skin: 'lane', w: 5, pts: [[139, 6.4, 16], [139, -5, 21]] },
  { id: 'goatSteps', skin: 'lane', w: 4.5, pts: [[152, -36, 16], [152, -48, 21.5], [153, -51, 21.5], [156, -69, 30.4], [156, -74, 30.9]] },
  { id: 'torSteps', skin: 'lane', w: 4, pts: [[72, -121, 35], [72, -123.5, 35], [72, -140, 42], [72, -143, 42]] },
];

// ---------- paths, bridges ----------
const roads = [
  { skin: 'dirt', w: 4.6, pts: [[-58, 92], [-84, 91.5], [-112, 93], [-150, 91]] },
  { skin: 'shingle', w: 5, pts: [[58, 90], [79, 92], [91, 90], [98.4, 81], [98, 72], [gorgeX(62), 60], [gorgeX(50), 50], [gorgeX(20), 20], [gorgeX(-10), -10], [gorgeX(-34), -34], [gorgeX(-60), -60], [gorgeX(-88), -88], [92, -98]] },
  { skin: 'shingle', w: 3.6, pts: [[98.4, 81], [113, 88]] },
  // worn ground around a place (patch: no lanterns along it): Jo's forge, the house on its side, Marl's yard
  { skin: 'shingle', w: 8.4, patch: true, pts: [[78.6, 85.4], [87.4, 85.4]] }, { skin: 'shingle', w: 5.4, patch: true, pts: [[84.4, 80], [94.6, 79.6]] }, { skin: 'dirt', w: 9.8, patch: true, over: true, pts: [[-83.4, -16.8], [-80.4, -16.8]] }, { skin: 'dirt', w: 3.4, patch: true, over: true, pts: [[-72, -15], [-79, -15.4]] },
  { skin: 'dirt', w: 4, pts: [[134, 60], [136, 47], [142, 20], [139, 8]] },
  { skin: 'dirt', w: 3.4, pts: [[142, 14], [156, 4], [156, -22], [152, -36]] },
  { skin: 'dirt', w: 3.4, pts: [[126, 47], [136, 47]] },
  { skin: 'heath', w: 5, pts: [[-34, -97], [-32, -113], [-52, -134], [-70, -146]] },
  { skin: 'heath', w: 4.4, pts: [[-136, -70], [-128, -92], [-90, -104], [-34, -108], [34, -108], [92, -98], [132, -92], [156, -74]] },
  { skin: 'heath', w: 4, pts: [[92, -98], [80, -112], [72, -122]] },
  { skin: 'heath', w: 3.6, pts: [[34, -97], [32, -110], [22, -124], [12, -160], [-10, -184]] },
  { skin: 'heath', w: 3.4, pts: [[132, -92], [142, -130], [126, -168], [72, -178], [12, -160]] },
  { skin: 'heath', w: 3.4, pts: [[-128, -92], [-146, -128], [-138, -168]] },
];
const bridges = [
  { id: 'aqueduct', name: 'The Broken Aqueduct', a: [59, -12], b: [129.4, -12], ha: 21, hb: 21, w: 4.4, span: 11.7, piece: true, thick: 1.1, rail: .9 },
  { id: 'ropeBridge', name: 'Fishwife Bridge', a: [82, 47], b: [127, 47], ha: 8, hb: 12, w: 3.6, arch: -.6, thick: .35, rail: .9 },
];

// ---------- houses ----------
const ROOF = (roof, more = {}) => ({ c: { roof, ...more } });
const plots = [
  ...houseRow(1, 70, [-60, 60], [[-49, -43], [-7.4, 9.4], [42.4, 47.6]], ['house_a', 'house_c', 'shop_front', 'house_low', 'house_a', 'cafe']),
  ...houseRow(2, 40.6, [-60, 60], [[-43.6, -37.4], [-21.6, -8.4], [32.6, 38.8]], ['shop_front', 'house_b', 'house_a', 'cafe', 'house_c', 'shop_front', 'house_a']),
  ...houseRow(3, 22.4, [-58, 60], [[-34.8, -29.4], [7.4, 20], [44.4, 49.6]], ['house_low', 'shop_front', 'house_low', 'cafe']),
  ...houseRow(4, 5.6, [-57, 60], [[-48.6, -43.4], [5.6, 20], [34.4, 39.6]], ['house_a', 'house_c', 'house_low', 'house_b', 'house_a']),
];
plots.push(
  { id: 'fighters', piece: 'house_c', x: -30, z: -24, yaw: 0, s: 1.4, c: { roof: 'rosewine', shutter: 'moss' } }, { id: 'teahouse', piece: 'cafe', x: 28, z: -25, yaw: 0, s: 1.2 }, { id: 'glasshouse', piece: 'house_a', x: 43, z: -23, yaw: 0, s: 1.05 }, { id: 'keeper', piece: 'house_low', x: -14.5, z: -25.4, yaw: 0, s: 1.05, c: { roof: 'rosewine', shutter: 'plum' } },
  { id: 'palace', kind: 'palace', x: 0, z: -85.9, yaw: 0, w: 40, d: 11.4, origin: [0, -80] }, { id: 'bellTower', kind: 'tower', x: 0, z: -58, yaw: 0, w: 14, d: 14, r: 7.8, h: 27 }, { id: 'court.1', piece: 'house_c', x: -38, z: -64, yaw: Math.PI / 2, s: 1.15, c: { stone: 'cream' } }, { id: 'court.2', piece: 'house_c', x: 38, z: -64, yaw: -Math.PI / 2, s: 1.15, c: { stone: 'cream' } }, { id: 'courtHouse', piece: 'house_a', x: 36.5, z: -39, yaw: -Math.PI / 2, s: 1.15, c: { stone: 'cream' } },
  { id: 'cloister.1', piece: 'house_a', x: -52.5, z: -61, yaw: 0, s: 1.1 }, { id: 'walk.1', piece: 'house_b', x: 53.5, z: -61, yaw: 0, s: 1.05 }, { id: 'walk.2', piece: 'house_low', x: 56.4, z: -39, yaw: -Math.PI / 2, s: 1 },
  { id: 'villa', piece: 'old_villa', x: -110, z: -33, yaw: 0, s: 1.3 }, { id: 'villa.barn', piece: 'house_low', x: -86, z: -40, yaw: .3, s: 1.35 },
  { id: 'farm.1', piece: 'house_a', x: -84, z: 70.5, yaw: 0, s: 1.1 }, { id: 'farm.2', piece: 'house_low', x: -138, z: 71.5, yaw: 0, s: 1.4 }, { id: 'farm.3', piece: 'house_low', x: -92, z: 24, yaw: 0, s: 1.1 }, { id: 'farm.4', piece: 'house_low', x: -118, z: 22, yaw: -.2, s: 1.35 }, { id: 'press', piece: 'house_c', x: -94, z: 4, yaw: 0, s: 1.05 },
  { id: 'tollhouse', piece: 'house_b', x: 141, z: -16.5, yaw: 0, s: 1.1 }, { id: 'eastFarm', piece: 'house_a', x: 156, z: 30, yaw: -.3, s: 1.05 }, { id: 'smuggler', piece: 'house_low', x: 110, z: 66, yaw: -.5, s: 1 },
  { id: 'hut', piece: 'house_low', x: 40, z: -128, yaw: .2, s: 1.1 }, { id: 'northHut', piece: 'house_low', x: -146, z: -178, yaw: .3, s: 1.1 },
);
for (const p of plots) if (p.piece) { const { size } = PIECES[p.piece], k = p.s || 1; p.kind ??= 'house'; p.w ??= +(size[0] * k).toFixed(2); p.d ??= +(size[2] * k).toFixed(2); p.h ??= +(size[1] * k).toFixed(2); p.blocks = [...blocksOf(p), ...(p.back ? [p.back] : [])]; }   // back = nobody squeezes in behind a row

// ---------- rocks, trees, standing stones: solid round things (kind picks the stand-in shape) ----------
const solids = [];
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
  { id: 'boat', name: 'Old Wendell’s boat', at: [20.5, 117], map: 'anchor' }, { id: 'quay', name: 'Harbor Row', at: [6, 91] }, { id: 'brassLine', name: 'The brass line, step sixty-one', at: [-1, 69.4], map: 'star', small: true }, { id: 'fishMarket', name: 'The fish market', at: [-25, 101], map: 'drop' },
  { id: 'tower', name: 'The Tower Nobody Finished', at: [90, 131], map: 'star' },
  { id: 'monsterGuild', name: 'A door below the tide line', at: [-33.4, 88.6], map: 'skull' }, { id: 'marketSquare', name: 'Awning Market', at: [6, 57], map: 'chest' },
  { id: 'upperStreet', name: 'Upper Row', at: [-20, 34.5] }, { id: 'landing', name: 'The Lantern Steps', at: [13.7, 16.5], map: 'flame' }, { id: 'backStreet', name: 'Upper Row', at: [-20, 16] },
  { id: 'gardens', name: 'The Hanging Gardens', at: [-8, -3], map: 'flower' }, { id: 'fighters', name: 'The Fighters’ hall', at: [-30, -17], map: 'sword' }, { id: 'court', name: 'Bell Court', at: [0, -38], map: 'bell' }, { id: 'palace', name: 'The palace steps', at: [0, -69], map: 'shield' }, { id: 'tower', name: 'Under the great bell', at: [0, -47.6] },
  { id: 'villa', name: 'The empty villa', at: [-110, -24], map: 'star' }, { id: 'cave', name: 'The cellar under the villa', at: [-106, -1.8], map: 'drop', small: true }, { id: 'press', name: 'The old wine press', at: [-94, 9.6] },
  { id: 'deckWest', name: 'The aqueduct', at: [64, -12] }, { id: 'deck', name: 'On the aqueduct', at: [94, -12], map: 'arrow' }, { id: 'under', name: 'Under the aqueduct', at: [gorgeX(-12), -12], under: true }, { id: 'ropeMiddle', name: 'Fishwife Bridge', at: [104, 47] }, { id: 'ropeUnder', name: 'Under Fishwife Bridge', at: [gorgeX(47), 47], under: true },
  { id: 'toll', name: 'The toll yard', at: [139, -9] }, { id: 'eastRim', name: 'The east rim', at: [146, 18] }, { id: 'gorge', name: 'The gorge', at: [gorgeX(60), 60] }, { id: 'weepingSlope', name: 'The Weeping Slope', at: [gorgeX(-60), -60] },
  { id: 'moorGate', name: 'The Moor Gate', at: [-34, -99], map: 'arrow' }, { id: 'moor', name: 'Redmoon Moor', at: [-31, -114] }, { id: 'tarn', name: 'Lantern Tarn', at: [104, -101], map: 'drop' }, { id: 'tor', name: 'Bald Tor', at: [72, -154], map: 'star' }, { id: 'stones', name: 'The Five Aunts', at: [22, -146], map: 'star', small: true },
  { id: 'vinegar', name: 'A cellar yard', at: [-150, 24] }, { id: 'longlegs', name: 'The wide bend', at: [104, 30] }, { id: 'shepherd', name: 'The quiet pasture', at: [-70, -134] },
];
const secrets = [
  { id: 'breakwaterEnd', at: [58.5, 118], hint: 'the end of the breakwater' }, { id: 'ledgeEnd', at: [80, 57], hint: 'the ledge outside the market gate' }, { id: 'cove', at: [-160, 93], hint: 'the far end of the beach' },
  { id: 'villaBack', at: [-118, -46], hint: 'behind the empty villa' }, { id: 'vineCorner', at: [-166, -2], hint: 'the last row of vines' }, { id: 'aqueductFoot', at: [gorgeX(-24) + 9, -24], hint: 'by the feet of the aqueduct' }, { id: 'rimEnd', at: [166, 70], hint: 'where the east rim runs out' },
  { id: 'choirCorner', at: [30, -94], hint: 'behind the palace' }, { id: 'northWest', at: [-160, -186], hint: 'the corner of the moor nobody mows' }, { id: 'northEast', at: [160, -180], hint: 'past the last cairn' }, { id: 'tarnShore', at: [122, -120], hint: 'the far shore of the tarn' }, { id: 'pierUnder', at: [-58.5, 82], hint: 'the last house on Harbor Row' },
];

// ---------- enemies: only outside the city ----------
const camps = [
  { id: 'beach', at: [-136, 92], foes: ['crab', 'sailor', 'sailor'] }, { id: 'vines1', at: [-120, 76], foes: ['sailor', 'archer', 'sailor'] }, { id: 'vines2', at: [-112, 54], foes: ['skeleton', 'skeleton', 'archer'] }, { id: 'vines2w', at: [-150, 54], foes: ['crab', 'sailor', 'archer'] },
  { id: 'vines3', at: [-106, 34], foes: ['skeleton', 'sailor', 'skeleton', 'archer'] }, { id: 'vines4', at: [-140, 2], foes: ['crab', 'archer', 'sailor'] }, { id: 'villaYard', name: 'The villa yard', at: [-132, -26], foes: ['frostTitan', 'skeleton', 'archer', 'skeleton'], chief: true },
  { id: 'gorge1', at: [gorgeX(66) - 3, 66], foes: ['crab', 'crab', 'sailor'] }, { id: 'gorge2', at: [gorgeX(-34), -34], foes: ['skeleton', 'archer', 'crab', 'skeleton'] }, { id: 'rim1', at: [148, 52], foes: ['sailor', 'archer', 'sailor'] }, { id: 'rim2', at: [158, 6], foes: ['skeleton', 'archer', 'archer', 'skeleton'] }, { id: 'rim3', name: 'The toll thieves', at: [138, -40], foes: ['frostTitan', 'sailor', 'archer', 'sailor'], chief: true },
  { id: 'moor1', at: [-96, -88], foes: ['skeleton', 'skeleton', 'archer', 'skeleton'] }, { id: 'moor2', at: [2, -122], foes: ['skeleton', 'crab', 'archer'] }, { id: 'moor3', at: [58, -104], foes: ['frostTitan', 'skeleton', 'archer'] }, { id: 'moor4', at: [146, -110], foes: ['frostTitan', 'frostTitan', 'archer'] },
  { id: 'moor5', at: [128, -156], foes: ['frostTitan', 'skeleton', 'skeleton', 'archer'] }, { id: 'moor6', at: [-136, -140], foes: ['frostTitan', 'archer', 'archer', 'skeleton'] }, { id: 'moor7', name: 'The north cairns', at: [30, -182], foes: ['frostTitan', 'frostTitan', 'skeleton', 'archer'], chief: true }, { id: 'moor8', at: [-24, -176], foes: ['crab', 'frostTitan', 'archer'] },
];

// ---------- everything else that stands on the land (redmoonDress.js), what of it is in the way, and where its lamps throw light ----------
const rope = redRope(STREET.slice(1, -1));
solids.push({ kind: 'none', x: 45.2, z: 11.2, w: 1.2, d: 2.8, yaw: 0 });          // a gap between two houses nobody should squeeze into
solids.push({ kind: 'none', x: TOWER[0], z: TOWER[1], r: 9.7 });
const bosses = [{ id: 'vinegar', name: 'Old Vinegar', at: VINEGAR, r: 13, level: 20 }, { id: 'longlegs', name: 'The Longlegs Arch', at: LONGLEGS, r: 17, level: 28 }, { id: 'shepherd', name: 'The Shepherd of No Sheep', at: SHEPHERD, r: 26, level: 40 }];
const overlooks = [
  { id: 'court', name: 'The bay from Bell Court', at: [-22, -31.2], r: 2.6, eye: [2.2, 6, -7.5], to: [18, 2, 190] },
  { id: 'villa', name: 'The bay from the villa', at: [-111, -9.6], r: 2.6, eye: [-2, 5, -7.5], to: [-92, 1, 190] },
  { id: 'tower', name: 'The Tower Nobody Finished', at: [67.4, 114.6], r: 2.2, eye: [-9, 3.2, 13], to: [90, 23, 116] },
  { id: 'tor', name: 'All of it, from Bald Tor', at: [72, -148], r: 2.8, eye: [1.5, 5, -7], to: [-16, 12, 120] },
];
const inlays = [
  { x: 2, z: 54, r: 6.4, points: 12, colors: ['#a7a0b4', '#2f4a72', '#f0dcc4', '#dca04a'] }, { x: 0, z: -41, r: 7.6, points: 16, colors: ['#a7a0b8', '#34336e', '#f0dfc8', '#e0a84a'] }, { x: 24, z: -12, r: 6.5, points: 10, colors: ['#a8a6b4', '#1f5c66', '#f2e2c8', '#e0a04c'] }, { x: -24, z: -8, r: 5, points: 8, colors: ['#aaa2b8', '#4a3a80', '#f2e0cc', '#dca850'] },
  { x: SHEPHERD[0], z: SHEPHERD[1], r: 9, points: 18, colors: ['#8a84a8', '#33306a', '#c9bcd0', '#a89ab8'] }, { x: 1, z: 91.6, r: 3.6, points: 10, colors: ['#a09cb0', '#24506e', '#ecdac4', '#dc9c48'] },
];
// ankle-deep water: down the gorge beside the path, and out of the tarn
export const brookX = z => gorgeX(z) + 6.4 + 1.5 * Math.sin(z * .16);
const brooks = [{ w: 3, pts: Array.from({ length: 58 }, (_, i) => { const z = -84 + i * 3; return [+brookX(z).toFixed(2), z]; }) }, { w: 2, pts: [[116, -112], [121, -104], [118, -97], [112, -92], [108, -86], [brookX(-83), -83]] }];
const placed = dress({ rope, plots, stairs, terraces, solids, bridges, camps, spots, secrets, roads, bosses, overlooks, inlays, brooks, skins: SKINS });
solids.push(...placed.flatMap(p => p.ghost || p.late ? [] : blocksOf(p).map(b => ({ ...b, kind: 'none' }))));
const lights = placed.flatMap(lightsOf);
// lanterns of one piece that hang close together make one pool on the ground, not five on top of each other
const pools = []; for (const l of lights) { if (l.r <= 1.5 || l.of.late) continue; const p = pools.find(q => q.of === l.of && Math.hypot(q.x - l.x, q.z - l.z) < 5); if (p) { p.n++; p.x += (l.x - p.x) / p.n; p.z += (l.z - p.z) / p.n; p.r = Math.max(p.r, l.r); } else pools.push({ ...l, n: 1 }); }

const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
export const REDMOON = {
  id: 'redmoon', name: 'Redmoon Coast', start: [20.5, 114], bounds: [-195, -225, 195, 135], mapSize: 200, step: .5, lattice: 1.5,
  sea: 0, water: -.12, wild, moon: [.34, .74, .6], farFog: .0016, bossGround: SHEPHERD, bellTop: [-.2, 58.7, -44.85],
  outline: [[-172, 97], [-60, 98.5], [-31, 98], [-31, 111], [-19, 111], [-19, 98], [15.5, 99], [15.5, 121], [25.5, 121], [25.5, 98], [50, 98], [53, 108], [53, 123], [64, 123], [65, 119], [75.2, 121.4], [75.2, 124], [78, 131], [83, 134.9], [87, 134.9], [97, 134.6], [101, 133], [106.6, 126], [108.6, 118], [104, 107], [92, 102], [81, 106], [77, 112], [66, 109], [66, 102], [80, 99], [140, 97], [172, 88], [172, -198], [90, -202], [0, -199], [-90, -202], [-172, -198]],
  coast: [[-195, 99], [-60, 98], [-31, 98], [-31, 110], [-19, 110], [-19, 97], [16, 98], [16, 121], [25, 121], [25, 98], [50, 98], [55, 122], [63, 122], [64, 117], [77, 120], [79, 127], [84, 132], [92, 133.8], [100, 132], [106, 126], [107, 118], [104, 108], [92, 103], [82, 106], [78, 113], [65, 110], [65, 102], [195, 96], [195, -225], [-195, -225]],
  tall: { house: 6.6, tall: 8.6, cottage: 4.4, shop: 5.4, hall: 8.2, stall: 2.6, palace: 13, tower: 30, villa: 7.4, barn: 5 },   // walls of each kind, without the roof
  dress: placed, lights, rope, changes: CHANGES,
  terraces, stairs, roads, bridges, plots, solids, spots, secrets, camps, rooms: SPACES, giants: true,
  forbidden: [[[80, 98], [114, 98], [114, 118], [92, 118], [82.6, 112.6]], Array.from({ length: 18 }, (_, i) => [TARN.at[0] + Math.sin(i / 18 * 6.2832) * (TARN.r - 1.5), TARN.at[1] + Math.cos(i / 18 * 6.2832) * (TARN.r - 1.5)])],
  bosses,
  inlays, brooks,
  // three places to stand still and look: eye = where the camera goes (from the spot: x, up, z), to = what it looks at (true height)
  overlooks,
  lamps: [
    ...pools.map(l => [l.x, l.z + .4, Math.min(6.5, l.r * 1.05), l.color]),
    [0, -46, 6], [-9, -69, 6], [9, -69, 6], [52, 92, 5], [23, 109, 5], [18, 117, 5],
  ],
  shore: (x, z) => z < 76 || (Math.abs(x) < 59 && z < 97) ? 9 : wild(x, z), 
  paintAt: (x, z) => z < -150 + 14 * Math.sin(x * .05) ? 'high' : z < -60 ? 'moor' : x < -30 ? (z > 80 ? 'coast' : 'vines') : x > 30 ? (Math.abs(x - gorgeX(z)) < gorgeWide(z) + 4 ? 'gorge' : z > 82 ? 'coast' : 'rim') : 'coast',
  paints: PAINTS, skins: SKINS, ...COLORS, look: LOOK, sky: REDMOON_SKY, bay: REDMOON_BAY, bayBox: [-195, 60, 195, 135],
  regions: [   // first match wins. level = the lowest and highest level its enemies take
    { id: 'tower', name: 'The Tower Nobody Finished', city: true, poly: box(66, 101, 110, 136) },
    { id: 'harbor', name: 'Harbor Row', city: true, poly: box(-61, 69, 66, 126) }, { id: 'market', name: 'Awning Market', city: true, poly: box(-61, 40, 61, 69) }, { id: 'upper', name: 'Upper Row', city: true, poly: box(-60, 5, 61, 40) },
    { id: 'gardens', name: 'The Hanging Gardens', city: true, poly: [[-60, 5], [60, 5], [60, -67], [46, -67], [46, -30], [-46, -30], [-46, -67], [-60, -67]] }, { id: 'court', name: 'Bell Court', city: true, poly: box(-46, -98, 46, -30) },
    { id: 'terraces', name: 'The Terraces', level: [16, 24], poly: box(-200, -60, -60, 140) }, { id: 'gorge', name: 'The Broken Aqueduct', level: [20, 30], poly: box(60, -60, 200, 140) },
    { id: 'moor', name: 'Redmoon Moor', level: [28, 40], poly: box(-200, -230, 200, -60) },
  ],
  // what grows where (js/land/cover.js): by wild paint or by floor. kinds = 0 grass, 1 heather, 2 fern, 3 flowers, 4 tall dry grass, 5 clover, 6 thrift, 7 reeds,
  // 8 cotton grass, 9 bluebells, 10 gorse, 11 wine red grass, 12 moss with stars, 13 red heather, 14 poppies, 15 rust bracken. drifts = patches: [most, some, few]
  cover: {
    coast: { thick: .8, size: .8, kinds: [4, 0, 6, 3] }, vines: { thick: .8, size: .75, kinds: [0, 5, 3, 4] }, rim: { thick: .92, size: .85, drifts: [[0, 14, 3], [4, 0, 14], [11, 4, 6], [0, 3, 9], [10, 0, 3], [6, 0, 5], [4, 11, 0]] }, gorge: { thick: .9, size: .85, drifts: [[2, 0, 5], [15, 2, 12], [0, 9, 5], [7, 0, 2], [2, 12, 9], [0, 6, 5]] },
    moor: { thick: 1, size: .95, drifts: [[1, 13, 2], [8, 0, 12], [11, 4, 13], [13, 1, 8], [10, 4, 12], [9, 0, 2], [0, 12, 9], [15, 11, 4], [1, 4, 9]] }, high: { thick: 1, size: 1, drifts: [[8, 11, 4], [13, 12, 1], [11, 4, 8], [1, 13, 12], [12, 8, 9], [4, 15, 13]] }, garden: { thick: .7, size: .62, kinds: [0, 5, 3, 3, 6] }, farm: { thick: .8, size: .72, kinds: [0, 5, 3, 4] },
  },
  campRules: { place: 34, remove: 52, leash: 27, again: 260, loot: { gold: [14, 24], stones: 1, potions: 1 } },
};
