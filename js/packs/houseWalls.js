// What nobody walks through at a sculpted house, turned and moved to where it stands. Pure. For land.solids (before bakeHeights) or H.block(id, boxes).
import { HOUSES } from '../data/packVillage.js';
export function houseWalls(name, [x, z], yaw = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return HOUSES[name].walls.map(b => ({ ...b, x: x + b.x * c + b.z * s, z: z - b.x * s + b.z * c, w: b.w, d: b.d, yaw: b.yaw + yaw }));
}
// is this point on the house's own ground (nothing grows there)
export const inHouse = (name, [x, z], yaw, px, pz, more = .4) => { const c = Math.cos(yaw), s = Math.sin(yaw), u = (px - x) * c - (pz - z) * s, v = (px - x) * s + (pz - z) * c, [w, , d] = HOUSES[name].size; return Math.abs(u) < w / 2 + more && Math.abs(v) < d / 2 + more; };
