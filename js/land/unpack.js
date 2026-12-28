// A shape out of a packed model file, ready to be moved and bent: packed files keep small whole numbers, and a matrix applied to those squashes everything into a box.
//   unpack(mesh) = its geometry in plain meters, where the file puts it
import * as THREE from 'three';
export function unpack(o) {
  const g = o.geometry, out = new THREE.BufferGeometry(); if (g.index) out.setIndex(g.index.clone());
  for (const [n, a] of Object.entries(g.attributes)) { if (/skin/i.test(n)) continue; const F = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) F[i * a.itemSize + k] = a.getComponent(i, k); out.setAttribute(n, new THREE.BufferAttribute(F, a.itemSize)); }
  out.applyMatrix4(o.matrixWorld); return out;
}
