// THE TEST TAVERN (switch `tavernRoom`, off): a furnished house on the meadow of the new Bellwake to walk around in, with a tavern hall, a small store and a guest room.
// ONLY FOR TESTING the furniture kit (js/data/furniture.js): the real tavern belongs to the village (docs/VILLAGE.md). Pure data. Drawn by js/land/newvale/tavernRoom.js.
import { FURNITURE_ROOM } from '../../furniture.js'; import { ground } from './shape.js';
export const TAVERN = { at: [-86, 118], x: [-7.5, 14.5], z: [-6, 6], high: 6.6, split: 7.5, thick: .4 };          // inside measures. split = the wall between the hall and the two small rooms
// walls: along x or z, from, to, the other number, [doorways: from, to]. A doorway is 3 m tall
export const DOOR_HIGH = 3;
export const WALLS = [
  { along: 'x', from: -7.7, to: 14.7, at: -6.2, doors: [] }, { along: 'x', from: -7.7, to: 14.7, at: 6.2, doors: [[.4, 2.6]] },
  { along: 'z', from: -6, to: 6, at: -7.7, doors: [] }, { along: 'z', from: -6, to: 6, at: 14.7, doors: [] },
  { along: 'z', from: -6, to: 6, at: 7.7, doors: [[-5.5, -3.4], [2.8, 4.9]] }, { along: 'x', from: 7.9, to: 14.5, at: 0, doors: [] },
];
export const WINDOWS = [['x', 6.2, -5], ['x', 6.2, 5.2], ['x', 6.2, 11.4], ['z', -7.7, 2.4], ['x', -6.2, 3.6], ['x', -6.2, 11], ['z', 14.7, -3.9]];
const R = Math.PI / 2, set = s => ({ set: s }), round = (x, z, turn, n = 4) => [['table_round', x, 0, z, turn, set('tavern')], ...Array.from({ length: n }, (_, i) => { const a = turn + i * R; return ['chair', x + Math.sin(a) * .92, 0, z + Math.cos(a) * .92, a + Math.PI, set('tavern')]; })];
// piece, x, height, z, turn, colors. Everything here is melted into one shape
export const INSIDE = [
  // the bar, with the keeper's side behind it
  ['bar', -5.4, 0, -2.8, 0, set('tavern')], ['bar', -3.4, 0, -2.8, 0, set('tavern')], ['bar_corner', -2, 0, -2.8, 0, set('tavern')], ['bar', -2, 0, -4.2, R, set('tavern')],
  ['bar_shelf', -6.2, 0, -5.7, 0, set('tavern')], ['keg_stand', -3.75, 0, -5.4, 0, set('tavern')],
  ...[-6, -4.9, -3.7, -2.6].map((x, i) => ['bar_stool', x, 0, -1.95 + (i === 2 ? .15 : 0), i * .7, set('tavern')]),
  ['mug_full', -4.9, 1.1, -2.62, .6], ['mug_empty', -3.8, 1.1, -2.9, 2.2], ['mug_tipped', -2.2, 1.1, -2.7, 1.1], ['candle', -5.9, 1.1, -2.85, 0],
  // two round tables, one of them just left
  ...round(-4.9, 3, .3), ...round(-1.6, 1.7, -.2, 3), ...round(4.4, 3.1, .5),
  ['candle', -4.9, .8, 3, 0], ['mug_full', -4.5, .8, 3.3, 1], ['fish_plate', -5.25, .8, 2.75, .4], ['stew', -4.75, .8, 2.5, 0], ['loaf', -1.75, .8, 1.5, .9], ['cheese', -1.25, .8, 1.95, 0], ['mug_empty', -1.95, .8, 2.05, 3], ['mug_tipped', -1.35, .8, 1.3, 2], ['candle', 4.4, .8, 3.1, 0], ['stew', 4.75, .8, 3.4, 0], ['mug_full', 4.05, .8, 2.8, 1.4], ['mug_empty', 4.8, .8, 2.75, 0],
  // the long table
  ['table_long', 3, 0, -4.2, 0, set('tavern')], ...[1.95, 3, 4.05].flatMap((x, i) => [['stool', x, 0, -5.1, i, set('tavern')], ['stool', x + .1, 0, -3.25, i * 2, set('tavern')]]),
  ['candle', 3, .8, -4.2, 0], ['loaf', 2.3, .8, -4.1, .3], ['fish_plate', 3.7, .8, -4.35, 0], ['stew', 1.95, .8, -4.45, 0], ['mug_full', 4.1, .8, -3.95, 2], ['mug_full', 2.75, .8, -3.95, 0],
  // the fire, with two good chairs
  ['fireplace', 6.98, 0, -.9, -R, set('tavern')], ['rug', 4.7, .015, -.9, 0, set('tavern')], ['armchair', 4.3, 0, -1.75, R - .3, set('tavern')], ['armchair', 4.3, 0, -.05, R + .3, set('tavern')],
  ['cupboard', 5.9, 0, 5.6, Math.PI, set('tavern')],
  // the store
  ['shop_counter', 12, 0, 3.4, -R, set('store')], ['shelf_full', 14.15, 0, 4.7, -R, set('store')], ['shelf', 14.15, 0, 2.3, -R, set('store')], ['display_table', 9.6, 0, .85, 0, set('store')], ['candle', 12, 1.1, 4.1, 0], ['loaf', 9.05, 1.0, .75, .2], ['cheese', 10.2, 1.0, .75, 0],
  // the guest room
  ['bed', 13.6, 0, -4.8, 0, set('home')], ['rug', 11.1, .015, -2.9, 0, set('home')], ['cupboard', 14.1, 0, -1.6, -R, set('home')], ['candle', 14.05, .93, -1.25, 0], ['chair', 9.2, 0, -.9, 2.7, set('home')],
];
// these open when somebody stands in front of them: piece, x, z, turn, colors
export const OPENS = [['chest', 10.6, -5.5, 0, 'home'], ['wardrobe', 11.4, -.65, Math.PI, 'home']];
// barrels and crates we had before (js/data/packVillage.js): piece, x, z, turn
export const LOOSE = [['barrel', -7, -.6, 0], ['barrel', -6.95, .35, 1], ['crate', -7, 5.4, .1], ['sack', 6.9, -5.6, 0], ['crate', 8.5, 5.4, .2], ['barrel', 14.1, .7, 0], ['sack', 9.4, 5.5, 1]];
export const HANGS = [[-3.4, 5.75, 1.6], [2.6, 5.75, -.9]];          // the chandeliers: where the top of their ropes is
export const FIRE = [6.85, .32, -.9], LAMPS = [{ at: [6.0, 1.2, -.9], color: '#ff9a4a', power: 26, far: 11, fire: true }, { at: [-1.2, 4.2, .8], color: '#ffc27a', power: 34, far: 15 }, { at: [11.2, 3.4, 1.2], color: '#ffcf94', power: 14, far: 9 }];
export const SPOT = { id: 'tavern', name: 'The test tavern', at: [TAVERN.at[0] + 1.5, TAVERN.at[1] + 10.5], look: 0 };
const [CX, CZ] = TAVERN.at; export const FOOT = ground(CX + 1.5, CZ + 6) + .05;
// HOUSES: the house for the camera, the dark outside and the rule about weapons (js/data/houses.js)
export const HOUSE = { id: 'tavern', at: TAVERN.at, foot: FOOT, x: [-7.7, 14.7], z: [-6.2, 6.2], high: TAVERN.high, walls: WALLS, doors: [{ wall: 1, from: .4, to: 2.6, high: DOOR_HIGH }], noWeapons: true };
// only here, to try the rule about weapons: standing at this spot he can start and end a pretend story fight (js/places/calm.js)
export const TRY_FIGHT = { x: -6.1, z: .2, start: 'Test: start a story fight', end: 'Test: end the story fight' };
// the ground under it is level, and runs out into the slope around it
export function settleTavern(land) {
  land.houses = [...(land.houses || []), HOUSE];
  const before = land.wild || ground, X = [CX - 9, CX + 16], Z = [CZ - 7.5, CZ + 9], off = (x, z) => Math.hypot(Math.max(0, X[0] - x, x - X[1]), Math.max(0, Z[0] - z, z - Z[1]));
  const gone = land.plants.filter(p => off(p.x, p.z) < 5); land.plants = land.plants.filter(p => !gone.includes(p)); land.solids = land.solids.filter(s => !gone.some(p => Math.hypot(p.x - s.x, p.z - s.z) < .8));
  land.wild = (x, z) => { const h = before(x, z), d = off(x, z); if (d >= 6) return h; const k = 1 - d / 6; return h + (FOOT - .05 - h) * k * k * (3 - 2 * k); };
  const S = land.solids, T = TAVERN.thick, put = (x, z, w, d, more = {}) => S.push({ x: CX + x, z: CZ + z, w, d, yaw: 0, kind: 'tavern', ...more });
  // a wall: the core is for the camera and for jumps, the wider slim one stops the feet before it (js/data/villageHomes.js homeWalls)
  for (const W of WALLS) { let a = W.from; for (const [from, to] of [...W.doors, [W.to, W.to]]) { const long = from - a; if (long > .1) for (const slim of [false, true]) { const lo = a - (slim ? a === W.from ? .4 : .05 : 0), hi = from + (slim ? from === W.to ? .4 : .05 : 0), mid = (lo + hi) / 2, l = hi - lo, t = T + (slim ? .8 : 0); put(...(W.along === 'x' ? [mid, W.at, l, t] : [W.at, mid, t, l]), { top: FOOT + TAVERN.high, slim }); } a = to; } }
  for (const [n, x, , z, yaw] of [...INSIDE, ...OPENS.map(([n, x, z, yaw]) => [n, x, 0, z, yaw])]) { const r = FURNITURE_ROOM[n]; if (r) put(x, z, r[0], r[1], { yaw, slim: true }); }
  for (const [n, x, z] of LOOSE) S.push({ x: CX + x, z: CZ + z, r: n === 'crate' ? .55 : .4, slim: true, kind: 'tavern' });
  land.roads = [...land.roads, { skin: 'path', w: 15.5, pts: [[CX - 8.5, CZ], [CX + 15.5, CZ]] }, { skin: 'path', w: 3, pts: [[CX + 1.5, CZ + 4], [CX + 1.5, CZ + 13]] }]; land.spots = [...land.spots, SPOT];
}
// For jumps (js/openCamera/jump.js `railed`): inside a room nobody flies over the furniture into a wall, and whoever lands badly is put back into the SAME room, never outside
const ROOMS = [['hall', -7.5, 7.5, -6, 6], ['guest', 7.9, 14.5, -6, -.2], ['store', 7.9, 14.5, .2, 6]];
export function roomsOf(base) { const before = base.railed; base.railed = (x, z) => { const u = x - CX, v = z - CZ; for (const [id, a, b, c, d] of ROOMS) if (u > a && u < b && v > c && v < d) return id; return before?.(x, z) || false; }; }
