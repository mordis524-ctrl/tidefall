// THE NEW BELLWAKE VALE (switch `newBellwake`, off): everything about it as data. Shape: shape.js, colors: colors.js, buildings: buildings.js.
// Step 1 of 3 is the shape: no enemies, no chests, no words. What each spot is for: docs/NEWBELLWAKE.md.
import { ground, inland, inForest, toPath, dice, ease, COAST, RAMPS, STREAM, POND, BASINS, TUNNELS, COVE, CLEARING, ARENA, COURT, GROTTO } from './shape.js';
import { PAINTS, SKINS, LOOK } from './colors.js';
import { SOLIDS, BRIDGES, PIER } from './buildings.js';
import { thingSolids } from './things.js';
import { brushVale } from './flora.js';
import { SHADE } from '../../../land/newvale/shade.js';

// ---------- roads (painted). Where they climb they follow RAMPS ----------
const on = id => RAMPS.find(r => r.id === id).pts.map(p => [p[0], p[1]]), road = (pts, w = 4.6) => ({ skin: 'path', w, pts });
const roads = [
  road([[30, 184], [30, 176], [18, 172], ...on('beachRoad'), [-20, 108], [10, 96], [44, 82], ...on('shelfRoad'), [38, -14], [22, -30], [16, -54], [28, -76], ...on('castleRoad'), [62, -138], [46, -131], [20, -129], [0, -130], [0, -138]], 5.6),      // from the boat to the castle
  road([[4, 172], [-40, 172], [-76, 168], [-97, 166.4], [-116, 163.7], [-146, 158], [-168, 154]], 4.2),                    // to the village
  road([[-20, 108], [-44, 92], [-62, 76], [-68, 66]], 3.8), road([[-52, 86], [-76, 92.6], [-90.5, 91.9], [-109.5, 90.1], [-136, 80], [-168, 52]], 3.4),       // the mill, and over the stream to the western meadow
  road([[16, -54], [-14, -62], [-50, -57], [-82, -58.2], [-101, -59.8], [-122, -78], [-138, -96], [-150, -112], [-164, -124], [-175.5, -132.5]], 4),       // to the Keep
  road([[-190, -94], [-176, -92], [-150, -88], [-130, -86]], 3), road(on('caveOut'), 3),
  road([[62, -138], [76, -156], [92, -170], [112, -180], [130, -183]], 3.4),      // the way to the flower land
  road([[30, 176], [70, 174], [116, 166], [158, 146], [186, 128], [196, 112], [205, 96], [209, 82], [196, 66], [178, 58], [172, 42], [186, 28], [208, 24], [218, 10], [210, -2], [207, -12]], 3.4),       // through the forest
  road([[199, -52], [186, -68], [192, -86], [176, -98], [156, -92], [142, -84], [120, -80], [92, -76], [60, -82], [28, -76]], 3.2), road([[60, -8], [38, -14]], 5.6),
];
for (const r of RAMPS) if (['behindCastle', 'grottoSlot'].includes(r.id)) roads.push(road(r.pts.map(p => [p[0], p[1]]), 2));

// Mistralune's walk: out of his clearing, over the meadow and home again. Nothing grows or stands nearer than GIANT meters
export const GIANT = 8.5;
export const ROUTE = [[205, -28], [180, -22], [160, -6], [146, 16], [132, 40], [122, 66], [96, 84], [64, 96], [24, 112], [-14, 126], [-36, 104], [-34, 76], [-22, 58], [10, 60], [40, 58], [58, 78], [92, 100], [128, 92], [152, 74], [152, 48], [156, 22], [166, 0], [184, -18], [205, -28]];

const spots = [      // `&spot=<id>` starts there
  { id: 'landing', name: 'The landing', at: [30, 208], map: 'anchor' }, { id: 'village', name: 'The way to the village', at: [-164, 156], map: 'arrow' }, { id: 'mill', name: 'Saffron Mill', at: [-62, 68], map: 'wheel' }, { id: 'meadow', name: 'The meadow', at: [10, 96] }, { id: 'arena', name: 'Brasscap’s field', at: [-35, -20], map: 'skull' },
  { id: 'keep', name: 'The Drowned Keep', at: [-172, -129], map: 'tower' }, { id: 'castle', name: 'The castle', at: [0, -126], map: 'tower' }, { id: 'crossing', name: 'A closed way', at: [130, -180], map: 'arrow' },
  { id: 'forest', name: 'The forest', at: [196, 112] }, { id: 'woods', name: 'The forest', at: [178, 58] }, { id: 'clearing', name: 'The clearing', at: [205, -8], map: 'flower' }, { id: 'grotto', name: 'A way into the rock', at: [150, -112] }, { id: 'inGrotto', name: 'The grotto', at: [94, -145], under: true }, { id: 'hollow', name: 'Behind the water', at: [-92, -113], under: true }, { id: 'keepShore', name: 'The Keep from below', at: [-206, -163] },
  { id: 'cave', name: 'The cave below', at: [-250, 38], map: 'arrow' }, { id: 'inCave', name: 'Inside the cave', at: [-136, -28], under: true }, { id: 'caveTop', name: 'The cave above', at: [-212, -66] }, { id: 'falls', name: 'The falls', at: [-78, -78], map: 'drop' }, { id: 'strand', name: 'The western strand', at: [-256, 10] },
  { id: 'hideWest', at: [-253, -90] }, { id: 'hideNorth', at: [-155, -196] }, { id: 'hideEast', at: [205, -177] }, { id: 'hideSouth', at: [224, 112] },
];

// ---------- the forest: where every tree stands ----------
const ways = roads.map(r => r.pts), plants = [], solids = [...SOLIDS, ...thingSolids(ground)];
const steep = (x, z) => Math.hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2;
const free = (x, z, r) => ways.every((p, i) => toPath(p, x, z)[0] > roads[i].w / 2 + r) && RAMPS.every(w => toPath(w.pts, x, z)[0] > w.w / 2 + r) && toPath(ROUTE, x, z)[0] > GIANT + r && spots.every(s => Math.hypot(s.at[0] - x, s.at[1] - z) > 3.5 + r) && STREAM.every(s => toPath(s.pts, x, z)[0] > s.w / 2 + 1.5 + r)
  && Math.hypot(x - ARENA.at[0], z - ARENA.at[1]) > ARENA.r + 8 && Math.hypot(x - COURT.at[0], z - COURT.at[1]) > COURT.r + 8 && Math.hypot(x - GROTTO.at[0], z - GROTTO.at[1]) > GROTTO.r + 2 && SOLIDS.every(s => Math.hypot(x - s.x, z - s.z) > (s.r || Math.hypot(s.w, s.d) / 2) + 3 + r);
function tree(x, z, s, kind) { plants.push({ x: +x.toFixed(2), z: +z.toFixed(2), y: ground(x, z), s, kind, turn: dice(x, z, 7) * 6.283 }); solids.push({ kind: 'tree', x, z, r: .52 * s, slim: true }); }
// the ring around the clearing: the oldest ones, shoulder to shoulder, open only where a path or his walk comes in
for (let i = 0; i < 26; i++) { const a = i / 26 * 6.2832, r = CLEARING.r + 4.5 + 2 * dice(i, 3), x = CLEARING.at[0] + Math.sin(a) * r, z = CLEARING.at[1] + Math.cos(a) * r; if (free(x, z, 1.2) && inForest(x, z) > 1) tree(x, z, 1.55 + .25 * dice(i, 5), 1), plants.at(-1).ring = true; }
const STEP = 7.2;
for (let j = -24; j < 18; j++) for (let i = 15; i < 38; i++) {
  const x = (i + .15 + .7 * dice(i, j, 1)) * STEP + (j % 2 ? STEP / 2 : 0), z = (j + .15 + .7 * dice(i, j, 2)) * STEP, d = inForest(x, z); if (d < 2 || dice(i, j, 4) > .62 + .03 * d) continue;
  if (Math.hypot(x - CLEARING.at[0], z - CLEARING.at[1]) < CLEARING.r + 10 || !free(x, z, 1.5) || steep(x, z) > .75) continue; tree(x, z, .85 + .5 * dice(i, j, 3), dice(i, j, 5) < .3 ? 1 : 0);
}
// single trees and small groups on the levels, well away from the view between the landing and the castle
for (const [a, b, n, k] of [[-126, 104, 4, 0], [-190, 44, 5, 0], [-150, 50, 3, 2], [-214, -4, 4, 0], [-24, 82, 1, 2], [70, 112, 3, 0], [-128, -2, 4, 2], [-60, 8, 3, 0], [44, 14, 3, 2], [72, -44, 4, 0], [100, -50, 4, 0], [-112, -86, 2, 0], [-184, -132, 3, 0], [-100, -178, 4, 2], [-128, -150, 4, 0], [70, -186, 4, 2], [98, -200, 3, 0], [58, -118, 2, 2], [-14, -92, 1, 2], [-210, 128, 2, 0]])
  for (let q = 0; q < n; q++) { const x = a + (dice(a, q, 1) - .5) * 16, z = b + (dice(b, q, 2) - .5) * 16; if (free(x, z, 1) && steep(x, z) < .6 && !plants.some(p => Math.hypot(p.x - x, p.z - z) < 4.5)) tree(x, z, .75 + .45 * dice(a, q, 3), k); }

const box = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], ring = (at, r, n = 20) => Array.from({ length: n }, (_, i) => [at[0] + Math.sin(i / n * 6.2832) * r, at[1] + Math.cos(i / n * 6.2832) * r]);
const paintAt = (x, z) => { const h = ground(x, z) + 1.4 * (dice(Math.floor(x / 2), Math.floor(z / 2)) - .5); if (Math.hypot(x - CLEARING.at[0], z - CLEARING.at[1]) < CLEARING.r) return 'clearing'; if (inForest(x, z) > 0) return h < 5.4 ? 'sand' : 'wood'; return h < 6.6 ? 'sand' : h < 31 ? 'meadow' : h < 57 ? 'shelf' : 'top'; };
export const NEWVALE = {
  id: 'newBellwake', name: 'Bellwake Vale', start: [30, 214], bounds: [-300, -252, 294, 246], mapSize: 300, step: .5, lattice: 1.25, dab: 1.1,
  sea: -6, water: -.75, wild: ground, moon: [-.62, .60, .50], farFog: LOOK.fog.density, bossGround: ARENA.at,
  outline: null, coast: COAST, stream: STREAM, pond: POND, basins: BASINS, tunnels: TUNNELS,
  terraces: [], stairs: [PIER, ...BRIDGES].map(b => ({ id: b.id || 'pier', kind: 'ramp', w: b.w, skin: b.id ? 'path' : 'plank', rail: 0, pts: [[...b.a, b.h[0]], [...b.b, b.h[1]]] })), ramps: RAMPS, roads, bridges: [], plots: [], solids, plants, spots, secrets: [], overlooks: [], camps: [], bosses: [], finds: [], rides: [],
  forbidden: [ring(POND.at, POND.r - 2.5), ring(COVE.at, COVE.r + 4)],
  regions: [   // first match wins
    { id: 'clearing', name: 'The clearing', level: [1, 8], poly: ring(CLEARING.at, CLEARING.r + 4) }, { id: 'forest', name: 'The forest', level: [1, 8], poly: box(126, -160, 262, 116) }, { id: 'castle', name: 'The castle', level: [1, 8], poly: [[-170, -240], [170, -240], [170, -150], [104, -146], [50, -106], [0, -94], [-16, -66], [-48, -66], [-64, -96], [-120, -104], [-166, -150]] },
    { id: 'shelf', name: 'The high shelf', level: [1, 8], poly: box(-226, -160, 126, 14) }, { id: 'mill', name: 'Saffron Mill', level: [1, 8], poly: box(-110, 30, -44, 100) }, { id: 'meadow', name: 'The meadow', level: [1, 8], poly: box(-240, 0, 130, 140) }, { id: 'beach', name: 'The beach', level: [1, 8], poly: box(-320, -320, 320, 320) },
  ],
  campRules: { place: 34, remove: 52, leash: 27, again: 260, loot: { gold: [10, 18], stones: 1, potions: 1 } },
  paints: PAINTS, skins: SKINS, shade: '#4a3a6c', curb: '#ffe0b0', sand: ['#ffeec2', '#f2d9a4', '#d8b98a', '#6cc8c0'], blooms: ['#fa6679', '#ffde77', '#fff0bc', '#ffc7ee'], lampColor: '#ffe0a0', walls: { tint: [1, .9, .9] }, look: LOOK, paintAt, brush: brushVale, shadeGLSL: SHADE,
};
