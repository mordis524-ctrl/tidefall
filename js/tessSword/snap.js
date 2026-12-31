// THE MOMENT HIS SWORD BREAKS (switch `tessSword`): the front half of the blade flies off, turning, and stays in the sand. js/land/newvale/raid/index.js calls it on the last blow against the Hauler.
//   const snap = createSnap({ root, H, sfx, bits }); snap.go(hand, way) hand = a THREE.Vector3 on the drawn land; snap.update(dt)
import * as THREE from 'three';
import { SNAP } from '../data/tessSword.js';
export function createSnap({ root, H, sfx, bits }) {
  const L = SNAP.long, w = .078, g = new THREE.BufferGeometry(), P = [], tri = (...v) => { for (const p of v) P.push(...p); };          // a flat blade with a point at one end and a jagged break at the other
  const top = [[-w, 0], [-w * .2, -.07], [w * .3, .02], [w, -.05], [w, L * .72], [0, L], [-w, L * .72]], d = .012, F = top.map(([x, y]) => [x, y, d]), B = top.map(([x, y]) => [x, y, -d]);
  for (let i = 1; i < top.length - 1; i++) { tri(F[0], F[i], F[i + 1]); tri(B[0], B[i + 1], B[i]); } for (let i = 0; i < top.length; i++) { const j = (i + 1) % top.length; tri(F[j], F[i], B[i]); tri(F[j], B[i], B[j]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.translate(0, -L * .5, 0); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: SNAP.steel, emissive: SNAP.shine, side: THREE.DoubleSide })); m.castShadow = true; m.frustumCulled = false; m.userData.painted = true; m.name = 'brokenBlade'; m.position.y = -70; root.add(m); const v = new THREE.Vector3(); let on = false, t = 0, way = 0;
  return {
    go(hand, yaw) { on = true; t = 0; way = yaw; m.position.copy(hand); const a = yaw + SNAP.side; v.set(Math.sin(a) * SNAP.out, SNAP.up, Math.cos(a) * SNAP.out); sfx('blockNew|block', { pitch: 1.25, volume: 1 }); sfx('shatter', { volume: .9 }); bits?.spray('chip', hand.x, hand.y, hand.z, 16, SNAP.chips, { speed: 6.5, up: 4.5, size: .12, life: .6 }); },
    update(dt) { if (!on) return; t += dt; v.y -= 12 * dt; m.position.addScaledVector(v, dt); m.rotation.set(t * 13, way, t * 5); const y = H.groundAt(m.position.x, m.position.z); if (v.y < 0 && m.position.y < y + L * .42) { on = false; m.position.y = y + L * .34; m.rotation.set(2.75, way + .5, .32); sfx('land', { pitch: 1.6, volume: .5 }); } },
  };
}
