// THE HARPOON IN FLIGHT and the rope behind it. It is an object of its own: it flies, sticks in the sand and is pulled home. Made once behind the loading screen, for three throwers at a time.
//   const h = harpoons.take()      h.fly(from {x,y,z}, face)  h.at(x, z, height, dive)  h.rope(hand {x,y,z}, slack)  h.off()
// It lives at true heights like the land itself (js/land/lift.js), in a flat zone the ground is simply 0.
import * as THREE from 'three';
import { heightOn, onLand } from '../lift.js'; import { toonOf } from '../../core.js';
const SEG = 16, SIDE = 5;
export function createHarpoons(scene, source) {          // source = the harpooner's file: her harpoon is in it as a part called Harpoon
  let part = null; source.updateMatrixWorld(true); source.traverse(o => { if (o.isMesh && /^Harpoon$/.test(o.name)) part = o; }); if (!part) return null;
  const root = new THREE.Group(); root.name = 'harpoons'; if (!onLand(root)) scene.add(root);
  const g = part.geometry.clone().applyMatrix4(part.matrixWorld); g.computeBoundingBox(); const b = g.boundingBox, mid = b.getCenter(new THREE.Vector3()); g.translate(-mid.x, -(b.max.y - .1), -mid.z); g.rotateX(Math.PI / 2);          // its point at zero, looking along +z
  const mat = toonOf(part.material).clone(); if (part.material.map) mat.map = part.material.map; mat.shadowSide = THREE.DoubleSide; const line = new THREE.MeshLambertMaterial({ color: '#c99a5c' });
  const all = Array.from({ length: 3 }, () => {
    const o = new THREE.Mesh(g, mat), rg = new THREE.BufferGeometry(), P = new Float32Array((SEG + 1) * SIDE * 3), N = new Float32Array(P.length), I = []; o.castShadow = true; o.userData.painted = true; o.frustumCulled = false;
    for (let i = 0; i < SEG; i++) for (let j = 0; j < SIDE; j++) { const a = i * SIDE + j, c = i * SIDE + (j + 1) % SIDE; I.push(a, c, a + SIDE, c, c + SIDE, a + SIDE); }
    rg.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); rg.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); rg.setIndex(I); const r = new THREE.Mesh(rg, line); r.userData.painted = true; r.frustumCulled = false; root.add(o, r); o.position.y = r.position.y = -300;
    const e = new THREE.Vector3(), me = { busy: false, x: 0, z: 0, y: 0, face: 0, o, r,
      at(x, z, up, dive = 0) { me.x = x; me.z = z; me.y = heightOn(x, z) + up; o.position.set(x, me.y, z); o.rotation.set(dive, me.face, 0, 'YXZ'); r.position.y = 0; },
      rope(hand, slack) {          // from her hand to the harpoon's eye, hanging through when it is slack, lying on the sand where it touches it
        const back = 1.15, c = Math.cos(o.rotation.x), ex = me.x - Math.sin(me.face) * back * c, ez = me.z - Math.cos(me.face) * back * c, ey = me.y + Math.sin(o.rotation.x) * back;
        for (let i = 0; i <= SEG; i++) { const k = i / SEG, sag = slack * 4 * k * (1 - k), wob = slack * .35 * Math.sin(k * 9 + me.face); const x = hand.x + (ex - hand.x) * k + Math.cos(me.face) * wob, z = hand.z + (ez - hand.z) * k - Math.sin(me.face) * wob; let y = hand.y + (ey - hand.y) * k - sag; y = Math.max(y, heightOn(x, z) + .04);
          for (let j = 0; j < SIDE; j++) { const a = j / SIDE * 6.2832, n = (i * SIDE + j) * 3; e.set(Math.cos(me.face) * Math.cos(a), Math.sin(a), -Math.sin(me.face) * Math.cos(a)); P[n] = x + e.x * .034; P[n + 1] = y + e.y * .034; P[n + 2] = z + e.z * .034; N[n] = e.x; N[n + 1] = e.y; N[n + 2] = e.z; } }
        rg.attributes.position.needsUpdate = rg.attributes.normal.needsUpdate = true;
      },
      off() { me.busy = false; o.position.y = r.position.y = -300; } };
    return me;
  });
  return { root, take(face) { const h = all.find(h => !h.busy) || all[0]; h.busy = true; h.face = face; return h; }, clear() { for (const h of all) h.off(); }, meshes: all.flatMap(h => [h.o, h.r]) };
}
