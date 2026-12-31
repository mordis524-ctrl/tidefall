// HOIST, the two houses one walks into: Patty's tavern on the market step and Marge's store on the quay. Pure data. Drawn by js/house/room.js, which any land may use.
// A ROOM { id, at, turn, foot, x, z (inside measures), high, thick, walls, windows, inside, opens, loose, hangs, fire, lamps, beams, rise, roof (color), wall (color) }, front = +z. Pieces: js/data/furniture.js
import { place, TAVERN_AT, STORE_AT } from './town.js';
import { NEW } from '../../newLooks.js';
import { FURNITURE_ROOM } from '../../furniture.js';
const R = Math.PI / 2, set = s => ({ set: s }), T = set('tavern'), S = set('store');
const round = (x, z, turn, n = 4, skip = []) => [['table_round', x, 0, z, turn, T], ...Array.from({ length: n }, (_, i) => i).filter(i => !skip.includes(i)).map(i => { const a = turn + i * R; return ['chair', x + Math.sin(a) * .92, 0, z + Math.cos(a) * .92, a + Math.PI, T]; })];
const box = (x0, x1, z0, z1, door, more = []) => [
  { along: 'x', from: x0, to: x1, at: z0, doors: [] }, { along: 'x', from: x0, to: x1, at: z1, doors: [door] },
  { along: 'z', from: z0 + .2, to: z1 - .2, at: x0, doors: [] }, { along: 'z', from: z0 + .2, to: z1 - .2, at: x1, doors: [] }, ...more];
export const DOOR = 2.8;
{ /* where they stand comes from the plan of the town */ }
const t = place(TAVERN_AT.deg, TAVERN_AT.r), s = place(STORE_AT.deg, STORE_AT.r);
export const TAVERN = {
  id: 'pattys', name: 'Patty’s', at: t.at, turn: t.yaw, foot: TAVERN_AT.y + .05, x: [-8, 8], z: [-5, 5], high: 6.4, thick: .4, rise: 3, roof: '#6d4a58', wall: '#c0a078', trim: '#b5473c', beams: [-5, 0, 5],
  walls: box(-8.2, 8.2, -5.2, 5.2, [-1.1, 1.1]), windows: [['x', 5.2, -4.6], ['x', 5.2, 4.6], ['x', 5.2, 6.9], ['z', -8.2, 1.4], ['z', 8.2, 2.6]],
  inside: [
    ['bar', -6.1, 0, -2.3, 0, T], ['bar', -4.1, 0, -2.3, 0, T], ['bar_corner', -2.7, 0, -2.3, 0, T], ['bar', -2.7, 0, -3.7, R, T], ['bar_shelf', -6.6, 0, -4.65, 0, T], ['keg_stand', -4.3, 0, -4.4, 0, T],
    ...[-6.6, -5.4, -4.2].map((x, i) => ['bar_stool', x, 0, -1.45, i * .7, T]), ['mug_full', -5.6, 1.1, -2.12, .6], ['mug_empty', -4.5, 1.1, -2.4, 2.2], ['mug_tipped', -2.9, 1.1, -2.2, 1.1], ['candle', -6.7, 1.1, -2.35, 0],
    ...round(-5.4, 2.6, .3), ['candle', -5.4, .8, 2.6, 0], ['mug_full', -5, .8, 2.9, 1], ['fish_plate', -5.75, .8, 2.35, .4], ['loaf', -5.3, .8, 2.15, 0],
    ['table_long', 2.9, 0, 1.2, 0, T], ...[1.8, 2.9, 4].flatMap((x, i) => [['stool', x, 0, .3, i, T], ['stool', x + .1, 0, 2.12, i * 2, T]]), ['candle', 2.9, .8, 1.2, 0], ['loaf', 2.2, .8, 1.3, .3], ['fish_plate', 3.6, .8, 1.05, 0], ['stew', 1.85, .8, .95, 0], ['mug_full', 4, .8, 1.45, 2], ['mug_full', 2.65, .8, 1.5, 0], ['cheese', 3.3, .8, 1.45, 0],
    ...round(5.9, 3.6, -.2, 4, [0]), ['mug_empty', 5.6, .8, 3.8, 3], ['stew', 6.2, .8, 3.4, 0], ...(NEW.tessSword ? [['chair', 5.72, 0, 4.42, Math.PI - .2, T], ['stew', 5.79, .8, 4.03, .8], ['loaf', 6.12, .8, 4.02, .4]] : []) /* Hank's chair, with a plate in front of it */,
    ['fireplace', 7.45, 0, -.9, -R, T], ['rug', 5.3, .015, -.9, 0, T], ['armchair', 5.2, 0, -1.9, R - .5, T],
  ],
  opens: [], loose: [['barrel', -7.4, .1, 0], ['crate', -7.3, 4.4, .1], ['barrel', 7.4, 4.5, 0]], hangs: [[-3.2, 5.6, .9], [3.1, 5.6, .9]],
  fire: [7.32, .32, -.9], lamps: [{ at: [6.4, 1.2, -.9], color: '#ff9a4a', power: 26, far: 11, fire: true }, { at: [-.4, 4.1, .8], color: '#ffc27a', power: 36, far: 15 }],
  stage: { x: 3.4, z: -3.9, w: 5, d: 1.8, h: .35 }, rope: { x: -.4, z: -4.86, w: 2.6, h: 3.3 },          // where the musicians stand, and the wall with the story ropes (js/land/hoist/ropeWall.js)
};
export const STORE = {
  id: 'marges', name: 'Marge’s', at: s.at, turn: s.yaw, foot: STORE_AT.y + .05, x: [-3.7, 3.7], z: [-2.7, 2.7], high: 5, thick: .4, rise: 2.2, roof: '#35706d', wall: '#d2b88e', trim: '#3d7f86', beams: [-1.6, 1.6],
  walls: box(-3.9, 3.9, -2.9, 2.9, [-2.4, -.4]), windows: [['x', 2.9, 1.8], ['z', 3.9, 0]],
  inside: [['shop_counter', 1.5, 0, -.9, 0, S], ['shelf_full', -.4, 0, -2.4, 0, S], ['shelf_full', 1.8, 0, -2.4, 0, S], ['shelf', -3.4, 0, -.9, R, S], ['display_table', 2.3, 0, 1.6, 0, S], ['candle', 2.2, 1.1, -.9, 0], ['loaf', 1.8, 1, 1.5, .2], ['cheese', 2.8, 1, 1.6, 0], ['rug', -1.3, .015, .9, 0, S]],
  opens: [], loose: [['barrel', -3.2, 1.9, 0], ['sack', 3.2, -.2, 0], ['crate', -3.1, -2.2, .3], ['rope_coil', .4, 2.2, 0]], hangs: [], fire: null, lamps: [{ at: [.4, 3.4, .2], color: '#ffcf94', power: 18, far: 10 }],
};
export const ROOMS = [TAVERN, STORE];
export const spin = (h, x, z) => { const c = Math.cos(h.turn), n = Math.sin(h.turn); return [h.at[0] + x * c + z * n, h.at[1] - x * n + z * c]; };          // a spot of the room -> a spot of the land
// for land.houses (js/data/houses.js)
export const houseOf = r => ({ id: r.id, name: r.name, at: r.at, turn: r.turn, foot: r.foot, x: [r.walls[0].from, r.walls[0].to], z: [r.walls[0].at, r.walls[1].at], high: r.high, walls: r.walls, doors: r.walls.flatMap((w, i) => w.doors.map(([from, to]) => ({ wall: i, from, to, high: DOOR }))), daylight: ['#dca45e', '#8f7086'] /* what one sees through the open door: warm evening, not a white square */, noWeapons: true });
// what stops the feet, the jump and the camera: a wall is a core with a top and a wider slim one around it (js/data/villageHomes.js homeWalls)
export function roomSolids(r) {
  const out = [], put = (x, z, w, d, more = {}) => { const [X, Z] = spin(r, x, z); out.push({ x: X, z: Z, w, d, yaw: r.turn, kind: 'room', ...more }); };
  for (const W of r.walls) { let a = W.from; for (const [from, to] of [...W.doors, [W.to, W.to]]) { const long = from - a; if (long > .1) for (const slim of [false, true]) { const lo = a - (slim ? a === W.from ? .4 : .05 : 0), hi = from + (slim ? from === W.to ? .4 : .05 : 0), mid = (lo + hi) / 2, l = hi - lo, k = r.thick + (slim ? .8 : 0); put(...(W.along === 'x' ? [mid, W.at, l, k] : [W.at, mid, k, l]), { top: r.foot + r.high, slim }); } a = to; } }
  for (const [n, x, , z, yaw] of r.inside) { const q = FURNITURE_ROOM[n]; if (q) { const [X, Z] = spin(r, x, z); out.push({ x: X, z: Z, w: q[0], d: q[1], yaw: r.turn + yaw, slim: true, kind: 'room' }); } }
  for (const [n, x, z] of r.loose) { const [X, Z] = spin(r, x, z); if (n !== 'rope_coil') out.push({ x: X, z: Z, r: n === 'crate' ? .55 : .4, slim: true, kind: 'room' }); }
  if (r.stage) put(r.stage.x, r.stage.z, r.stage.w, r.stage.d, { slim: true });
  return out;
}
// js/openCamera/jump.js: whoever lands badly in a room is put back into the same room
export const railed = (x, z) => { for (const r of ROOMS) { const c = Math.cos(r.turn), n = Math.sin(r.turn), dx = x - r.at[0], dz = z - r.at[1], u = dx * c - dz * n, v = dx * n + dz * c; if (u > r.x[0] && u < r.x[1] && v > r.z[0] && v < r.z[1]) return r.id; } return false; };
