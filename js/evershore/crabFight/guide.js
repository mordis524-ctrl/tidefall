// THE BLUE BUTTERFLY SHOWS THE WAY (switch `rockCrab`, the owner, Jan 1, 2027: players have to see where to go). It flies ahead to the next spot, waits there, and goes on as soon as he comes. It is never farther ahead than one can see,
// and when he has lost sight of it, it comes around in front of him and sets off again. Numbers: GUIDE in js/data/rockCrab.js.
//   guide.update(dt, [x, z] | null, { fight: is somebody at him }, camera)      null = it has done its work and flies up and away
import * as THREE from 'three';
import { makeButterfly } from '../../fx/butterflyLook.js'; import { sparkTrail } from '../../opening/trail.js'; import { raise } from '../../land/lift.js';
import { GUIDE as N } from '../../data/rockCrab.js';
const S = Math.sin;
export function createGuide({ scene, player }) {
  const b = makeButterfly({ size: N.size, glow: N.glow }), trail = sparkTrail(scene, 60), P = player.position, p = b.root.position, v = new THREE.Vector3(), to = new THREE.Vector3(), eye = new THREE.Vector3(), d = new THREE.Vector3(); b.root.name = 'crabGuide'; b.root.userData.painted = true; b.root.traverse(o => { o.frustumCulled = false; o.userData.painted = true; if (o.isMesh) o.material.forceSinglePass = true; }); scene.add(b.root); p.set(0, -60, 0);
  const halo = b.root.children.find(o => o.isSprite); halo.scale.multiplyScalar(N.halo); halo.material.depthTest = false; halo.renderOrder = 6;          // its glow is seen through a hill or a tree, the butterfly itself isn't
  let t = 0, here = false, lost = 0, back = 0;
  return {
    root: b.root, warm() { const c = b.root.clone(); c.position.y = -40; return [c]; }, get here() { return here; }, hide() { here = false; p.y = -60; trail.update(0, null, false); },
    update(dt, goal, { fight = false } = {}, camera) {
      t += dt; if (!goal) { if (here) { v.y += dt * 9; v.multiplyScalar(1 - Math.min(1, dt)); p.addScaledVector(v, dt); b.update(dt, { flap: 12 }); if (p.y > 16) this.hide(); } trail.update(dt, p, here); return; }
      if (!here) { here = true; p.set(P.x + 1, 2.6, P.z + 1); v.set(0, 0, 0); lost = back = 0; }
      const dx = goal[0] - P.x, dz = goal[1] - P.z, far = Math.hypot(dx, dz) || 1, k = Math.min(far, N.ahead); to.set(P.x + dx / far * k, N.up, P.z + dz / far * k);
      // can he see it? If not for a while, it comes around in front of him first
      eye.set(p.x, p.y + raise(p.x, p.z), p.z).project(camera); const seen = eye.z < 1 && Math.abs(eye.x) < .86 && Math.abs(eye.y) < .9; lost = seen || fight ? 0 : lost + dt; if (lost > N.lost) { lost = 0; back = N.back; }
      if ((back -= dt) > 0) { camera.getWorldDirection(d); const l = Math.hypot(d.x, d.z) || 1; to.set(P.x + d.x / l * 3.4, 2.1, P.z + d.z / l * 3.4); }
      to.x += S(t * 1.1) * .45 + S(t * 2.7) * .16; to.z += Math.cos(t * .9) * .45; to.y += S(t * 2.1) * .22;
      d.copy(to).sub(p).multiplyScalar(2.6); const top = N.speed; if (d.length() > top) d.setLength(top); v.lerp(d, 1 - Math.exp(-dt * 4.5)); p.addScaledVector(v, dt); if (p.distanceTo(P) > 40) { p.set(P.x + 1, 2.6, P.z + 1); v.set(0, 0, 0); }
      const fast = Math.hypot(v.x, v.z), yaw = fast > .6 ? Math.atan2(-v.x, -v.z) : b.root.rotation.y; b.root.rotation.y += Math.atan2(S(yaw - b.root.rotation.y), Math.cos(yaw - b.root.rotation.y)) * Math.min(1, dt * 6); b.root.rotation.order = 'YXZ'; b.root.rotation.x = N.tip; b.update(dt, { flap: 6 + Math.min(6, fast) }); trail.update(dt, p, fast > 1.2);
    },
  };
}
