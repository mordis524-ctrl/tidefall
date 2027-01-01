// WHO IS UNDER THE MOUSE in photo mode: an enemy, or a spot on the ground.
//   size(body)                 { low, high, r } of a body, out of its bones (or its shape, if it has none)
//   pick({ ray, list, floor })   the nearest of `list` ([{ e, x, y, z, high, r }], true heights) the ray goes through, unless the ground is in front of him
import * as THREE from 'three';
const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), on = new THREE.Vector3(), box = new THREE.Box3();
export function size(root) {
  root.updateWorldMatrix(true, true); let low = 1e9, high = -1e9, r = 0, n = 0; const e = root.matrixWorld.elements, x = e[12], y = e[13], z = e[14], far = []; root.traverse(o => { if (!o.isBone) return; o.getWorldPosition(v); n++; low = Math.min(low, v.y - y); high = Math.max(high, v.y - y); far.push(Math.hypot(v.x - x, v.z - z)); });
  if (n > 3) { far.sort((p, q) => p - q); r = far[Math.floor(far.length * .8)]; return { low: 0, high: Math.max(.6, high * 1.12 + .1), r: Math.max(.35, r * 1.1 + .15) }; }          // a tail or a sword that sticks out doesn't make him wider
  box.makeEmpty(); root.traverse(o => { if (o.isMesh && o.visible && !o.isSprite && o.geometry) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); const q = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); if (q.max.y - q.min.y < 30) box.union(q); } });
  if (box.isEmpty()) return { low: 0, high: 1.8, r: .6 }; return { low: 0, high: Math.max(.6, box.max.y - y), r: Math.max(.35, Math.min(6, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) * .42)) };
}
export function pick({ ray, list, floor, tight = false }) {          // tight = clicks on the ground count too, so one has to hit his body and not only beside it
  const slack = tight ? 0 : .012, part = tight ? .8 : 1;
  let best = null, near = 1e9; for (const o of list) {
    const r = Math.min(o.r, o.high * .5), d2 = ray.distanceSqToSegment(a.set(o.x, o.y + Math.min(r, o.high * .4), o.z), b.set(o.x, o.y + Math.max(o.high - r, o.high * .6), o.z), on), t = on.distanceTo(ray.origin);
    if (Math.sqrt(d2) < o.r * part + t * slack && t < near) { near = t; best = o; }
  }
  return best && !(floor && floor.distanceTo(ray.origin) < near - (tight ? best.r * .5 : best.r + 1.2)) ? best : null;
}
