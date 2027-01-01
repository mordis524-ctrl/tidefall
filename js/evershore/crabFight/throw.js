// MINNOW THROWS ROCKS (switch `rockCrab`, the owner, Jan 1, 2027: "so it's like she's trying to help"). Only her arm, her chest and the stone: kid.js says when, index.js what it does when it lands.
// Her clips have no throw, so her arm is led here: each part of it is pointed somewhere, seen from her (x = her left, y = up, z = ahead), on top of whatever clip plays. Numbers: KID.rock in js/data/rockCrab.js.
//   const t = createThrow({ scene, her });   t.start(spot => spot.set(x, y, z), landed)   t.before() before her.update, t.update(dt) after it   t.busy
import * as THREE from 'three';
import { toonOf } from '../../core.js';
import { KID } from '../../data/rockCrab.js';
const R = KID.rock, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// [share of the throw, upper arm, lower arm, the other upper arm, the other lower arm, chest turned (degrees, + = to her left), chest bent forward (degrees)]
const KEYS = [
  [0, [-.35, -.9, .1], [-.1, -.8, .5], [.35, -.9, .1], [.1, -.8, .5], 0, 0],
  [.14, [-.66, -.70, -.16], [-.30, .22, .93], [.40, -.55, .60], [.08, .0, .95], -12, -3],
  [.30, [-.86, .12, -.46], [-.10, .86, -.50], [.42, .05, .90], [.05, .30, .95], -26, -7],
  [.42, [-.84, .30, -.30], [-.16, .74, -.66], [.46, .05, .88], [.05, .30, .95], -28, -8],
  [.54, [-.46, .42, .78], [-.02, .46, .88], [.72, -.52, .36], [.30, -.70, .62], 14, 9],
  [.66, [.02, -.26, .96], [.36, -.58, .73], [.62, -.76, -.10], [.35, -.80, .45], 24, 15],
  [1, [-.35, -.9, .1], [-.1, -.8, .5], [.35, -.9, .1], [.1, -.8, .5], 0, 0],
];
const GO = .50;          // the stone leaves her hand here
export function createThrow({ scene, her }) {
  const stones = Array.from({ length: R.stones }, (_, n) => { const g = new THREE.IcosahedronGeometry(R.size, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .2 * Math.sin(p.getX(i) * 31 + n * 2) * Math.cos(p.getZ(i) * 27); p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * .85, p.getZ(i) * k); } g.computeVertexNormals(); const m = new THREE.Mesh(g, toonOf(new THREE.MeshStandardMaterial({ color: R.color, flatShading: true }))); m.castShadow = true; m.userData.painted = true; m.position.y = -60; scene.add(m); return { m, t: 0, long: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), aim: null, landed: null }; });
  const bones = {}, kept = new Map(), q = new THREE.Quaternion(), w = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3();
  const bone = n => bones[n] ??= her.body?.getObjectByName('mixamorig' + n) || her.body?.getObjectByName('mixamorig:' + n); let t = -1, hand = null, shot = null;
  const keep = o => { if (!kept.has(o)) kept.set(o, o.quaternion.clone()); };
  function turn(o, by) { keep(o); o.updateWorldMatrix(true, false); o.parent.getWorldQuaternion(w); o.quaternion.premultiply(w.clone().invert().multiply(by).multiply(w)); o.updateWorldMatrix(false, true); }          // by = a turn of the world
  function point(name, child, dir, k) { const o = bone(name), c = bone(child); if (!o || !c) return; o.getWorldPosition(a); c.getWorldPosition(b); b.sub(a).normalize(); d.set(...dir).normalize().applyAxisAngle(UP, her.root.rotation.y); turn(o, q.setFromUnitVectors(b, d).slerp(w.identity(), 1 - k).clone()); }
  const mix = (x, y, k) => x.map((v, i) => v + (y[i] - v) * k);
  function pose(k, much) {
    const i = Math.max(0, KEYS.findLastIndex(f => f[0] <= k)), A = KEYS[i], B = KEYS[i + 1] || A, u = A === B ? 0 : soft((k - A[0]) / (B[0] - A[0])), yaw = (A[5] + (B[5] - A[5]) * u) * Math.PI / 180 * much, lean = (A[6] + (B[6] - A[6]) * u) * Math.PI / 180 * much;
    SIDE.set(1, 0, 0).applyAxisAngle(UP, her.root.rotation.y); for (const n of ['Spine1', 'Spine2']) { const o = bone(n); if (o) turn(o, new THREE.Quaternion().setFromAxisAngle(UP, yaw / 2).multiply(new THREE.Quaternion().setFromAxisAngle(SIDE, lean / 2))); }
    point('RightArm', 'RightForeArm', mix(A[1], B[1], u), much); point('RightForeArm', 'RightHand', mix(A[2], B[2], u), much); point('LeftArm', 'LeftForeArm', mix(A[3], B[3], u), much * .8); point('LeftForeArm', 'LeftHand', mix(A[4], B[4], u), much * .8);
  }
  // the stone lies in her palm and her fingers close around it. Which side of the hand that is, her thumb says
  const palm = new THREE.Vector3(), across = new THREE.Vector3(), thumb = new THREE.Vector3();
  function grip(wrist, knuckle, k) {
    const i = bone('RightHandIndex1'), l = bone('RightHandPinky1'), th = bone('RightHandThumb3'); palm.set(0, 0, 0); if (!i || !l || !th) return; i.getWorldPosition(across); l.getWorldPosition(d); across.sub(d).normalize(); palm.subVectors(knuckle, wrist).cross(across).normalize(); th.getWorldPosition(thumb); thumb.sub(knuckle); const side = thumb.dot(palm) < 0 ? -1 : 1; palm.multiplyScalar(side);
    const curl = .75 * soft(k / .12) * soft((GO + .04 - k) / .05); for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const n of [1, 2]) { const o = bone('RightHand' + f + n); if (o) turn(o, new THREE.Quaternion().setFromAxisAngle(across, -side * curl)); }
  }
  return {
    warm: () => stones.map(s => { const m = s.m.clone(); m.position.y = -40; return m; }), get busy() { return t >= 0; }, get flying() { return stones.some(s => s.long); }, stones,
    start(aim, landed) { if (t >= 0) return false; const s = stones.find(s => !s.long); if (!s || !bone('RightHand')) return false; t = 0; hand = s; shot = { aim, landed }; return true; },
    stop() { t = -1; for (const s of stones) { s.long = 0; s.m.position.y = -60; } hand = null; },
    before() { for (const [o, v] of kept) o.quaternion.copy(v); kept.clear(); },          // a clip that stands still doesn't write its bones again: take back what was put on top
    update(dt) {
      if (t >= 0) {
        t += dt; const k = t / R.long; if (k >= 1) { t = -1; } else pose(k, soft(k / .16) * soft((1 - k) / .30));
        if (hand) {
          const h = bone('RightHand'), f = bone('RightHandMiddle1') || h; h.updateWorldMatrix(true, true); h.getWorldPosition(a); f.getWorldPosition(b); grip(a, b, k); hand.m.position.lerpVectors(a, b, .95).addScaledVector(palm, R.size * .9); hand.m.scale.setScalar(soft((k - .06) / .12) || .001);
          if (k >= GO || t < 0) { const s = hand; hand = null; s.from.copy(s.m.position); s.aim = shot.aim; s.landed = shot.landed; s.aim(s.to); s.t = 0; s.long = Math.max(R.least, Math.hypot(s.to.x - s.from.x, s.to.z - s.from.z) / R.speed); s.high = R.arc[0] + R.arc[1] * Math.hypot(s.to.x - s.from.x, s.to.z - s.from.z); return 'gone'; }
        }
      }
      for (const s of stones) if (s.long) { s.t += dt; const k = Math.min(1, s.t / s.long); s.aim(s.to); s.m.position.lerpVectors(s.from, s.to, k); s.m.position.y += 4 * s.high * k * (1 - k); s.m.rotation.x += dt * 11; s.m.rotation.z += dt * 7; if (k >= 1) { s.long = 0; s.m.position.y = -60; s.landed?.(s.to); } }
      return null;
    },
  };
}
