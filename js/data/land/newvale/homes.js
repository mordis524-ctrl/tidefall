// The village homes (js/data/villageHomes.js) in the new Bellwake Vale, switch `villageHomes`, off. Pure data.
//   STREET: eight homes on the flat field in front of the village gate, only to walk around them. A TEST PLACE: the real village becomes a zone of its own.
//   COVEHOMES: the same homes as rooftops in the shut cove behind the gate, in place of the cottages (HOUSES in village.js).
// js/zones/newBellwake.js calls `settle(land)` before the ground is worked out, js/land/newvale/homes.js draws them.
import { HOMES, homeWalls, onHome } from '../../villageHomes.js';
import { houseWalls, inHouse } from '../../../packs/houseWalls.js'; import { ground } from './shape.js';
// home, x, z, turned (radians, 0 = the door looks south to the sea), smoke
export const STREET = [
  ['sailor', -169.5, 139.5, .95], ['fisher', -161, 132, .3, 1], ['tall', -150.5, 130.5, .06], ['lodger', -140, 130.5, -.05], ['weaver', -126.5, 134.2, -.35, 1],
  ['stone', -117.5, 141, -1.15, 1], ['widow', -115.5, 151, -1.5], ['netmaker', -132, 149.5, -1.5],
];
// a sculpted house on the same street (HOUSES in js/data/packVillage.js): name, x, z, turned
export const KILN = ['kiln', -160, 148.5, 1.15];
// piece of js/packs/village.js, x, z, turned (degrees)
export const STREETTHINGS = [['bench', -155.4, 135.4, 10], ['barrel', -146.85, 131.2, 0], ['barrel', -146.8, 132.2, 50], ['crate', -131.6, 137.6, 20], ['sack', -130.9, 138.5, 0], ['handcart', -141.5, 143, 115], ['crate_fish', -136.6, 145, 10], ['rope_coil', -137.4, 146.4, 0], ['bucket', -164.4, 137.4, 0], ['bench', -120.4, 147, 280]];
const ROUND = { barrel: .42, crate: .55, sack: .35, crate_fish: .5 }, LONG = { bench: [1.7, .5], handcart: [1.5, 2.4] };          // how much room they take. Flat things (rope, bucket) don't stop anybody
export const COVEHOMES = [
  ['netmaker', -233, 147.2, 0], ['weaver', -224.6, 145.2, 1], ['tall', -216.6, 146.4], ['fisher', -209, 150.4, 1], ['sailor', -206, 158.8], ['stone', -206.2, 167.2, 1], ['widow', -239, 154.4],
];
export const SPOT = { id: 'homes', name: 'The village homes', at: [-146, 150], look: 0 };
const LANE = [{ skin: 'path', w: 4, pts: [[-146, 158], [-147, 150], [-149, 142.5], [-157, 139], [-164, 141]] }, { skin: 'path', w: 3.4, pts: [[-149, 142.5], [-140, 138.5], [-131, 140], [-124, 144], [-120.5, 151]] }];
// every home of the street gets a level place, a little bigger than itself, that runs out into the slope around it
const PADS = STREET.map(([h, x, z, yaw]) => ({ h, x, z, yaw, c: Math.cos(yaw), s: Math.sin(yaw), y: (ground(x, z) + ground(x + 3.4 * Math.sin(yaw), z + 3.4 * Math.cos(yaw))) / 2, side: HOMES[h].extras.includes('shed') ? 5.3 : 3.2 }));
{ const [h, x, z, yaw] = KILN; PADS.push({ h, x, z, yaw, c: Math.cos(yaw), s: Math.sin(yaw), y: (ground(x, z) + ground(x + 3.4 * Math.sin(yaw), z + 3.4 * Math.cos(yaw))) / 2, side: 3.9 }); }
function padded(x, z) {
  let h = ground(x, z); if (x < -180 || x > -106 || z < 118 || z > 160) return h;
  for (const p of PADS) { const dx = x - p.x, dz = z - p.z, u = dx * p.c - dz * p.s, v = dx * p.s + dz * p.c, d = Math.hypot(Math.max(0, u - p.side, -3.2 - u), Math.max(0, v - 4, -2.8 - v)), k = Math.min(1, Math.max(0, (3.6 - d) / 2.8)); if (k > 0) h += (p.y - h) * k * k * (3 - 2 * k); }
  return h;
}
export const footOf = i => PADS[i].y + .03, kilnFoot = () => footOf(STREET.length);
export function settle(land) {
  const on = (x, z, m) => STREET.some(([h, a, b, yaw]) => onHome(h, [a, b], yaw, x, z, m)) || inHouse(KILN[0], [KILN[1], KILN[2]], KILN[3], x, z, m), field = (x, z) => x > -170 && x < -112 && z > 124 && z < 156;
  const gone = land.plants.filter(p => on(p.x, p.z, 5) || field(p.x, p.z)); land.plants = land.plants.filter(p => !gone.includes(p));
  land.solids = land.solids.filter(s => !gone.some(p => Math.hypot(p.x - s.x, p.z - s.z) < .8));          // the trunks of trees that aren't there
  STREET.forEach(([h, x, z, yaw], i) => { for (const w of homeWalls(h, [x, z], yaw)) land.solids.push({ ...w, top: footOf(i) + w.high, kind: 'home' }); });
  for (const w of houseWalls(KILN[0], [KILN[1], KILN[2]], KILN[3])) land.solids.push({ ...w, top: kilnFoot() + w.high, kind: 'home' });
  for (const [n, x, z, deg] of STREETTHINGS) { if (ROUND[n]) land.solids.push({ x, z, r: ROUND[n], slim: true, kind: 'thing' }); if (LONG[n]) land.solids.push({ x, z, w: LONG[n][0], d: LONG[n][1], yaw: deg * Math.PI / 180, slim: true, kind: 'thing' }); }          // slim = the camera looks over them
  land.wild = padded;
  land.roads = [...land.roads, ...LANE]; land.spots = [...land.spots, SPOT];
}
