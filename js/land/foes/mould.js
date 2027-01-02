// ONE MAN'S ARMS, SET BY HAND for a moment of a story: a throw, a pull at a rope. It bends his bones after his clip has moved them, so no new clip is needed.
//   const m = createMould(man)      m.reach(side, [x, y, z], bend, k)  side 1 | -1: his hand goes toward that point (meters in his own space: x his left, y up, z in front), bend = where the elbow points
//   m.lean(x, y, k) his back: x forward, y turned (radians)      m.back() before the next clip: every bone is given back as the clip left it
// Used by the Hauler when he pulls Tess off the wall (js/land/newvale/raid/catch.js). Bones: Spine, Arm±1, Fore±1, Hand±1, as in tools/atelier/raiders/.
import * as THREE from 'three';
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), to = new THREE.Vector3(), el = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
export function createMould(man) {
  const bone = {}, kept = new Map(); man.traverse(o => { if (o.isBone) bone[o.name] = o; }); const ok = ['Spine', 'Arm1', 'Fore1', 'Hand1', 'Arm-1', 'Fore-1', 'Hand-1'].every(n => bone[n]);
  const spot = (o, v) => man.worldToLocal(o.getWorldPosition(v)), keep = o => { if (!kept.has(o)) kept.set(o, o.quaternion.clone()); };
  // how the bone's parent is turned, seen from the man
  const above = o => { qa.identity(); for (let p = o.parent; p && p !== man; p = p.parent) qa.premultiply(p.quaternion); return qa; };
  function turn(o, q) { keep(o); above(o); o.quaternion.premultiply(qa.clone().invert().multiply(q).multiply(qa)); o.updateMatrixWorld(true); }
  function aim(o, child, dir, k) { spot(o, a); spot(child, b).sub(a).normalize(); qb.setFromUnitVectors(b, c.copy(dir).normalize()); if (k < 1) qb.slerp(new THREE.Quaternion(), 1 - k); turn(o, qb.clone()); }
  return {
    ok, back() { for (const [o, q] of kept) o.quaternion.copy(q); kept.clear(); },
    lean(x, y, k = 1) { if (!ok) return; man.updateMatrixWorld(true); for (const [n, part] of bone.Spine2 && bone.Spine1 ? [['Spine', .4], ['Spine1', .35], ['Spine2', .25]] : [['Spine', 1]]) { turn(bone[n], qb.setFromAxisAngle(Y, y * k * part).clone()); turn(bone[n], qb.setFromAxisAngle(X, x * k * part).clone()); } },          // HAULERBACK: a back of three bones bends bit by bit
    reach(side, p, bend, k = 1) {
      if (!ok || k <= 0) return; const A = bone['Arm' + side], F = bone['Fore' + side], H = bone['Hand' + side]; man.updateMatrixWorld(true); spot(A, a); const u = spot(F, b).distanceTo(a), v = spot(H, c).distanceTo(b), at = a.clone(); to.fromArray(p).sub(at); const L = Math.min(to.length(), (u + v) * .985); to.normalize();
      const s = Math.min(1, Math.max(-1, (u * u + L * L - v * v) / (2 * u * L))), side2 = el.fromArray(bend); side2.addScaledVector(to, -side2.dot(to)).normalize(); const up = to.clone().multiplyScalar(s).addScaledVector(side2, Math.sqrt(1 - s * s)), end = to.clone().multiplyScalar(L).add(at); aim(A, F, up, k); aim(F, H, end.sub(spot(F, new THREE.Vector3())), k);
    },
  };
}
