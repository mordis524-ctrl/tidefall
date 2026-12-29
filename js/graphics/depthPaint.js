// SPEED (Dec 29): three.js paints all shadows with one single paint, and that paint has to be made ready anew every time a body with bones follows a stone, or a forest follows a body: up to ten times in every picture.
// Bodies with bones and things in crowds get a shadow paint each that stays ready. The same shader, the same shadow. Whatever has holes in its picture (alphaTest) keeps three's own way.
import * as THREE from 'three';
const make = () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), bones = make(), crowd = make(), tinted = make();
const plain = m => m && !Array.isArray(m) && !(m.alphaTest > 0) && !m.alphaMap && !m.displacementMap && !m.clippingPlanes?.length && !m.transparent;
let wait = 0; const done = new WeakSet();
export function depthPaint(scene, dt) {          // looks around every second and a half: new enemies come all the time
  if ((wait -= dt) > 0) return; wait = 1.5;
  scene.traverse(o => { if (!o.isMesh || !o.castShadow || done.has(o)) return; done.add(o); if (o.customDepthMaterial || o.morphTargetInfluences || !plain(o.material)) return; if (o.isSkinnedMesh) o.customDepthMaterial = bones; else if (o.isInstancedMesh) o.customDepthMaterial = o.instanceColor ? tinted : crowd; });
}
