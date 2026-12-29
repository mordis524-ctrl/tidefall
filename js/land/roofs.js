// ROOFS ONE CAN STAND ON (the owner, Dec 28: "you clip through the roof instead of standing on it"), for any land whose houses stand still. Drawing gives the shape once, behind the loading screen; asking is pure.
//   const roofs = createRoofs(H, land); roofs.learn(root, mesh); roofs.close(); H.roofs = roofs
//   roofs.at(x, z)            height of the roof over this spot, or null
//   roofs.solid(x, y, z)      does a roof or the house below it stand in a body whose feet are at y?      js/openCamera/jump.js asks both
import * as THREE from 'three';
import { boxDist } from './heights.js';
const S = .2, LOW = 2, STEP = .3, TALL = 1.75, FLAT = .22;          // cell · a roof is at least this high over the ground · he steps up this much · his height · how level it has to look up
export function createRoofs(H, land, { low = LOW } = {}) {          // low = also tops this low over the ground: rocks and logs (CLEANFALLS)
  const cells = new Map(), under = new Map() /* the lowest boards over a spot: the eaves, or the floor of the first story */, key = (i, j) => i * 8192 + j, id = (x, z) => key(Math.floor((x - H.x0) / S), Math.floor((z - H.z0) / S)), core = new Set(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), M = new THREE.Matrix4();
  for (const s of land.solids) if (!s.slim && s.w && s.top !== undefined) { const r = Math.hypot(s.w, s.d) / 2; for (let x = s.x - r; x <= s.x + r; x += S) for (let z = s.z - r; z <= s.z + r; z += S) if (boxDist(x, z, s) < .05) core.add(id(x, z)); }          // the walls of the houses: below the roof there is no way in here
  const me = {
    get size() { return cells.size; },
    learn(root, o) {
      o.updateWorldMatrix(true, false); root.updateWorldMatrix(true, false); M.copy(root.matrixWorld).invert().multiply(o.matrixWorld); const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count;
      for (let t = 0; t < n; t += 3) { [a, b, c].forEach((v, k) => v.fromBufferAttribute(P, I ? I.getX(t + k) : t + k).applyMatrix4(M)); const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z, ny = uz * vx - ux * vz, l = Math.hypot(uy * vz - uz * vy, ny, ux * vy - uy * vx); if (l < 1e-7 || Math.abs(ny) / l < FLAT) continue;
        const D = ux * vz - vx * uz, i0 = Math.floor((Math.min(a.x, b.x, c.x) - H.x0) / S), i1 = Math.floor((Math.max(a.x, b.x, c.x) - H.x0) / S), j0 = Math.floor((Math.min(a.z, b.z, c.z) - H.z0) / S), j1 = Math.floor((Math.max(a.z, b.z, c.z) - H.z0) / S);
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const x = H.x0 + (i + .5) * S, z = H.z0 + (j + .5) * S, p = ((x - a.x) * vz - vx * (z - a.z)) / D, q = (ux * (z - a.z) - (x - a.x) * uz) / D; if (p < -.02 || q < -.02 || p + q > 1.02) continue; const y = a.y + uy * p + vy * q, k = key(i, j), was = cells.get(k); if (y < H.groundAt(x, z) + low) continue; if (was === undefined || y > was) cells.set(k, y); const l = under.get(k); if (l === undefined || y < l) under.set(k, y); } }
    },
    // small holes between two boards are closed
    close() { const add = []; for (const [k] of cells) for (const d of [1, -1, 8192, -8192]) { const g = k + d; if (cells.has(g)) continue; const o = cells.get(g + d); if (o !== undefined) add.push([g, (cells.get(k) + o) / 2]); } for (const [k, y] of add) { cells.set(k, y); under.set(k, y - .3); } },
    at(x, z) { return cells.get(id(x, z)) ?? null; }, wall: (x, z) => core.has(id(x, z)), above: (x, y, z) => { const k = id(x, z); return !core.has(k) && under.get(k) > y + 1; },
    solid(x, y, z) { const t = cells.get(id(x, z)); if (t === undefined || y >= t - STEP) return false; return core.has(id(x, z)) || y + TALL > under.get(id(x, z)); },
  };
  return me;
}
export const ROOFSTEP = STEP;
