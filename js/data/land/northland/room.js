// NOLAN'S ROOM in the broken lighthouse (switch `lightRoom`, off; docs/NORTHLAND.md, "The room"). Pure. ChatGPT's model, drawn by js/land/northland/room.js.
// It lies under the platform with the lamp, so two floors share the same spot of the land. That is what caves do (js/land/tunnels.js): `under` = he is in the room.
import { withTunnels } from '../../../land/tunnels.js';
import { boxDist } from '../../../land/heights.js';
import { LIGHT } from './shape.js';
export const ROOM = { r: 3.72, high: 3.6, up: .05, door: { x: -.02, half: .95, from: 2.9, to: 5.3 } };          // meters, from the middle of the tower. up = its floor over the tower's foot. half: wider than the drawn door (.65), because nobody's middle comes closer to a wall than .55
// what stands in the way of his feet: round things and boxes (yaw as in three.js), seen from the middle of the room
const D = Math.PI / 180, SKIN = .22;
export const THINGS = [
  { x: 0, z: -2.85, w: 2.6, d: 1.3 }, { x: 1.95, z: -2.85, w: 1.5, d: .5, yaw: -37.6 * D }, { x: -1.95, z: -2.85, w: 1.5, d: .5, yaw: 37.6 * D },          // the bed, the two shelves at the height of his chest
  { x: -2.56, z: -1.16, w: .75, d: 1.95, yaw: -24.7 * D }, { x: 2.29, z: -1.17, r: .62 }, { x: 1.6, z: -1.79, r: .27 }, { x: 2.41, z: -.17, r: .3 },          // workbench, table, two stools
  { x: 2.6, z: 1.15, w: 1, d: 2.5, yaw: -23.6 * D }, { x: 1.48, z: 1.65, r: .24 }, { x: 1.34, z: 2.67, w: 1.15, d: .65, yaw: 24.3 * D },          // hammock, plant, sea chest
  { x: -2.75, z: 1.15, w: 1.05, d: 1.15, yaw: 18 * D }, { x: -2.25, z: 2, r: .42 }, { x: -1.05, z: 2.87, r: .28 }, { x: -.48, z: -1.93, r: .3 }, { x: .52, z: -1.8, r: .3 },          // stove, firewood, boots and broom, the two cushions
];
// meters to the nearest wall or thing at a spot of the room. Below 0 = not in the room. null = nowhere near it
export function roomAt(u, v) {
  const r = Math.hypot(u, v), q = ROOM.door, way = v > q.from && v < q.to ? q.half - Math.abs(u - q.x) : -9; if (r > ROOM.r + .6 && (way < 0 || v > 4.9 && way < .55)) return null;
  let c = Math.max(ROOM.r - r, way); if (c > 0) for (const t of THINGS) c = Math.min(c, (t.r ? Math.hypot(u - t.x, v - t.z) - t.r : boxDist(u, v, t)) + SKIN); return c;
}
// the house for the camera, the dark outside and the rule about weapons (js/data/houses.js). Four quarters of the round wall
const W = 3.98, Q = 2.9;
export const HOUSE = { id: 'lighthouse', name: 'Home', at: LIGHT, turn: 0, foot: 0, round: W, around: 2.7, x: [-W, W], z: [-W, W], high: ROOM.high, noWeapons: true, daylight: ['#f4dfb4', '#cfe3ea'],
  walls: [{ along: 'x', from: -Q, to: Q, at: -W }, { along: 'x', from: -Q, to: Q, at: W }, { along: 'z', from: -Q, to: Q, at: -W }, { along: 'z', from: -Q, to: Q, at: W }], doors: [{ wall: 1, from: -.65, to: .65, high: 2.5 }] };
export const SPOT = { id: 'room', name: 'Nolan’s room', at: [LIGHT[0], LIGHT[1] + 1.5], look: 0, under: true };
export function withRoom(bare, land, me) {
  const floor = bare.foot + ROOM.up, cave = { id: 'lighthouse' }, more = (x, z, q) => { const c = roomAt(x - LIGHT[0], z - LIGHT[1]); if (c === null) return null; q.room = c; q.floor = floor; q.roof = floor + ROOM.high; q.half = 1; q.cave = cave; return q; }; more.box = [LIGHT[0] - 5.5, LIGHT[1] - 5.5, LIGHT[0] + 5.5, LIGHT[1] + 5.5];
  const H = withTunnels(bare, [], more), inn = () => !!me.hero?.under, room = (x, z) => H.tunnels.at(x, z)?.room ?? -9;
  HOUSE.foot = floor; HOUSE.here = inn; land.houses = [HOUSE]; land.spots = [...land.spots, SPOT];
  // jumps ask these without saying which floor they mean: the hero's own
  const { clearAt, railed } = H; H.clearAt = (x, z) => inn() && room(x, z) > -1 ? room(x, z) - .55 : clearAt(x, z); H.railed = (x, z) => inn() ? room(x, z) > 0 && Math.hypot(x - LIGHT[0], z - LIGHT[1]) < W ? 'room' : false : railed(x, z); return H;
}
