// WHOSE TURN: a mark on the ground under the hero a boss goes for while two play (js/coop/aggro.js). When he turns to the other one it
// slides over, so both see it coming: one gets ready, the other has free hits. The same plain paint as the friend's ring: nothing new to build.
import * as THREE from 'three';
import { COOP } from '../data/coop.js';

export function createTurnMark({ scene, groundY }) {
  const M = COOP.turnMark, pos = [], idx = [], tri = (...p) => { const n = pos.length / 3; for (const [x, z] of p) pos.push(x, 0, z); idx.push(n, n + 2, n + 1, n, n + 1, n + 2); };
  const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  for (let i = 0; i < 4; i++) {   // four arcs with a tooth between them that points at the hero
    const a0 = i * Math.PI / 2 + .3, a1 = (i + 1) * Math.PI / 2 - .3, n = 9, mid = i * Math.PI / 2;
    for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n, b = a0 + (a1 - a0) * (k + 1) / n; tri(at(M.r, a), at(M.r + M.wide, a), at(M.r + M.wide, b)); tri(at(M.r, a), at(M.r + M.wide, b), at(M.r, b)); }
    tri(at(M.r - M.tooth, mid), at(M.r + M.wide * 1.6, mid - .17), at(M.r + M.wide * 1.6, mid + .17));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: M.color, transparent: true, opacity: 0, depthWrite: false }));
  mesh.name = 'turnMark'; mesh.userData.keep = true; mesh.renderOrder = 1; mesh.visible = false; scene.add(mesh);
  let who = null, from = null, k = 1, t = 0, up = 0; const here = { x: 0, z: 0 };
  return {
    get who() { return who; }, get seen() { return mesh.visible; }, mesh,
    // on = the boss goes for somebody; mine = for this browser's own hero; x, z = where that hero stands
    update(dt, on, mine, x, z) {
      up = Math.max(0, Math.min(1, up + (on ? dt : -dt) * 4)); mesh.visible = up > 0; if (!up) { who = null; return; }
      t += dt;
      if (on) { if (who !== mine) { from = who === null ? null : { ...here }; who = mine; k = from ? 0 : 1; }
        k = Math.min(1, k + dt / M.slide); const s = k * k * (3 - 2 * k); here.x = from ? from.x + (x - from.x) * s : x; here.z = from ? from.z + (z - from.z) * s : z; }
      const fresh = 1 - k; mesh.position.set(here.x, groundY(here.x, here.z) + .07, here.z); mesh.rotation.y = t * M.spin;
      mesh.scale.setScalar(1 + fresh * .5 + Math.sin(t * 5) * .03); mesh.material.opacity = up * (M.opacity + fresh * (1 - M.opacity));
    },
  };
}
