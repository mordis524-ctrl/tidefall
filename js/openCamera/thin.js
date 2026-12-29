// OPEN CAMERA, SPEED (switch `lightLand`): the windmill and the rim of the land, which used to be drawn in every picture, wherever he looked.
//   the windmill   its wheel and its vines were never left out, not even behind his back, and threw their shadow from 150 m away: they know now how big they are.
//                  From FAR meters on they are drawn with shorter lists of triangles (assets/models/light/mill.bin, made by tools/open/mill-light.mjs): the corners
//                  are the same, so nothing pops. Nobody sees it: what is left out is smaller than one dot from there
//   the rim        one shape as long as the whole land becomes pieces of CELL meters, and only those in the picture are drawn
import * as THREE from 'three';
import { lightBody } from '../kit/lightBody.js';

const FAR = 80, CELL = 44;
export function createThin(O, root) {
  let mill = null, light = null, on = false, tries = 0; const cut = new WeakSet(), S = new THREE.Vector3();
  const ball = (o, x, y, z, r) => { const s = new THREE.Sphere(new THREE.Vector3(x, y, z), r); if (o.isInstancedMesh) o.boundingSphere = s; else o.geometry.boundingSphere = s; o.frustumCulled = true; };
  function meet(m) {
    let wheel = 0; m.traverse(o => { if (/^mill:(Frame|Sail)$/.test(o.name)) { const g = o.geometry; g.computeBoundingSphere(); wheel = Math.max(wheel, g.boundingSphere.center.length() + g.boundingSphere.radius); } }); if (!wheel) return false;
    // around the hub: whatever the wheel does, it stays in this ball (1.12: the sails swell in the wind)
    m.traverse(o => { if (o.isInstancedMesh && o.geometry.boundingSphere !== null && o.count === 8) ball(o, 0, 0, 0, wheel * 1.12); if (o.name === 'mill:rope') { o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere, r = b.radius * 1.35 + 2.5; for (const q of [o, ...o.children]) if (q.isMesh) ball(q, b.center.x, b.center.y - 1.2, b.center.z, r); } });
    light = lightBody(m, 'mill', true); mill = m; return true;
  }
  // one long shape into pieces. Every piece has corners of its own, so each can say where it is
  function carve(o) {
    cut.add(o); const g = o.geometry, A = g.attributes.position, index = g.index ? g.index.array : null, n = index ? index.length : A.count, cells = new Map(); if (o.isInstancedMesh || n < 3000 || o.children.length) return;
    for (let t = 0; t < n; t += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = index ? index[t + k] : t + k; x += A.getX(v); z += A.getZ(v); } const key = Math.floor(x / 3 / CELL) + ',' + Math.floor(z / 3 / CELL); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(t); }
    if (cells.size < 3) return;
    for (const list of cells.values()) {
      const seen = new Map(), from = [], idx = []; for (const t of list) for (let k = 0; k < 3; k++) { const v = index ? index[t + k] : t + k; let i = seen.get(v); if (i === undefined) { seen.set(v, i = from.length); from.push(v); } idx.push(i); }
      const q = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(g.attributes)) { const w = a.itemSize, B = new a.array.constructor(from.length * w); for (let i = 0; i < from.length; i++) for (let k = 0; k < w; k++) B[i * w + k] = a.array[from[i] * w + k]; q.setAttribute(name, new THREE.BufferAttribute(B, w, a.normalized)); } q.setIndex(idx); q.computeBoundingSphere(); q.computeBoundingBox();
      const m = new THREE.Mesh(q, o.material); m.name = o.name; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.userData = o.userData; m.customDepthMaterial = o.customDepthMaterial; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.matrixAutoUpdate = o.matrixAutoUpdate; m.updateMatrix(); cut.add(m); o.parent.add(m);
    } o.removeFromParent(); g.dispose();
  }
  return {
    get far() { return on; }, get mill() { return mill; },
    frame(cam, all) {
      if (!mill && tries < 4000 && tries++ % 15 === 0) {          /* SPEED: looking through the whole land by name takes half a ms, and most lands have no mill */ const m = root.getObjectByName('windmill'); if (m) meet(m); }
      if (all) for (const o of [...root.children]) if (o.isMesh && (o.name === 'lip' || o.name === 'fords') && !cut.has(o) && o.visible) carve(o);
      if (light) { const d = S.setFromMatrixPosition(mill.matrixWorld).distanceTo(cam.position); if (on ? d < FAR - 4 : d > FAR) light(on = !on); else if (!on) light(false); }
    },
  };
}
