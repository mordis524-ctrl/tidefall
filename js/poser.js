// POSER: lays a POSES table (js/data/poses.js) on top of a model's animation every frame.
//   const p = createPoser(modelRoot, () => POSES.hero);
//   p.before();   // at the start of the frame: puts back what the last frame's corrections changed
//   ...animation, look-at, fist...
//   p.after();    // at the end of the frame: remembers the bones, then turns them by the table
// Turns are around the model root's own axes (x = side, y = up, z = forward), whatever each bone's axes are.
import * as THREE from 'three';

const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
const qR = new THREE.Quaternion(), qB = new THREE.Quaternion(), qT = new THREE.Quaternion(), v = new THREE.Vector3();

export function createPoser(root, table) {
  const touched = new Map();   // bone -> its quaternion before the correction
  const bones = new Map(); root.traverse(o => { if (o.isBone) bones.set(o.name, o); });
  return {
    bones,
    before() { for (const [b, q] of touched) b.quaternion.copy(q); touched.clear(); },
    after() {
      const t = table(); if (!t) return;
      root.updateWorldMatrix(true, false); root.getWorldQuaternion(qR);
      for (const [name, deg] of Object.entries(t)) {
        const b = bones.get(name); if (!b || !deg || deg.every(n => !n)) continue;
        touched.set(b, b.quaternion.clone());
        b.updateWorldMatrix(true, false);
        for (let i = 0; i < 3; i++) {
          if (!deg[i]) continue;
          b.getWorldQuaternion(qB);
          v.copy(AX[i]).applyQuaternion(qR).applyQuaternion(qB.invert());   // the model's axis, in the bone's own space
          b.quaternion.multiply(qT.setFromAxisAngle(v.normalize(), deg[i] * Math.PI / 180));
          b.updateWorldMatrix(false, false);
        }
      }
    },
  };
}
