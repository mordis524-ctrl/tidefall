// HIS FREE ARM WITH A SMALL WEAPON (switch `oneHand`, the owner, Dec 26: elbow bent, fist closed, near the chest or hip, pulls back a little against each swing, comes
// back to the same spot, never hangs loose). It has ONE place, seen from his chest, so it is steady in every move he has: standing, running, swings, abilities.
//   const free = createFreeArm(body);      free.take(dt, on, { t, hit, big, stride })      after everything else has moved him; js/openCamera/body.js puts his bones back before the next picture
//   t, hit = seconds of the swing that plays and its blow (null = none), stride = -1..1, his right foot is ahead = 1. Looks only: no rule of the game reads this. Numbers: js/data/oneHand.js
import * as THREE from 'three';
import { fistOf } from '../weapons.js';
import { ONE as N } from '../data/oneHand.js';

const v = a => new THREE.Vector3(...(a || [])), quat = () => new THREE.Quaternion(), soft = k => k * k * (3 - 2 * k), clamp = k => Math.min(1, Math.max(0, k));
export function createFreeArm(body) {
  const bone = n => body.getObjectByName('mixamorig' + n), B = Object.fromEntries(['Spine2', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'LeftHandIndex1', 'LeftHandPinky1'].map(n => [n, bone(n)])); let skel = null;
  body.traverse(o => { if (!skel && o.isSkinnedMesh && o.skeleton.bones.includes(B.LeftHand)) skel = o.skeleton; }); if (!skel || Object.values(B).some(b => !b)) return null;
  // how he was built: place and turn of each bone, and its opposite turn
  const P = {}, Q = {}, I = {}; for (const n in B) { const i = skel.bones.indexOf(B[n]); if (i < 0) return null; skel.boneInverses[i].clone().invert().decompose(P[n] = v(), Q[n] = quat(), v()); I[n] = Q[n].clone().invert(); }
  const upper = P.LeftForeArm.clone().sub(P.LeftArm), lower = P.LeftHand.clone().sub(P.LeftForeArm), l1 = upper.length(), l2 = lower.length(); upper.normalize(); lower.normalize();
  const frame = (a, b, m = new THREE.Matrix4()) => { const x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x)).normalize(); return quat().setFromRotationMatrix(m.makeBasis(x, y, x.clone().cross(y))); };
  const along = P.LeftHandIndex1.clone().add(P.LeftHandPinky1).multiplyScalar(.5).sub(P.LeftHand), back = frame(along, P.LeftHandIndex1.clone().sub(P.LeftHandPinky1)).invert().multiply(Q.LeftHand);
  const fist = fistOf(body, 'Left'), fingers = []; B.LeftHand.traverse(o => { if (o !== B.LeftHand && o.isBone) fingers.push([o, quat()]); });
  const at = v(), way = v(), goal = v(), qa = quat(), qb = quat(), qc = quat(), chest = quat(), a = v(), e = v(), u = v(), o = v(), w = v(); let k = 0, first = true;
  const turned = b => b.getWorldQuaternion(quat()), W = 2 * Math.PI * N.spring.beats;
  // against the blade: a little ahead while it goes back, then pulled in with the cut, then home
  function pull(out, t, hit, big) {
    out.set(...N.spot); if (t == null) return; const b = N.beat, s = t - hit, more = big ? N.big : 1, wind = s < b.wind ? soft(clamp((s + hit) / (hit + b.wind))) : 1 - soft(clamp((s - b.wind) / (b.pull - b.wind))), draw = s < b.stay ? soft(clamp((s - b.wind) / (b.pull - b.wind))) : 1 - soft(clamp((s - b.stay) / (b.home - b.stay)));
    out.addScaledVector(a.set(...N.wind), wind * more).addScaledVector(a.set(...N.pull), draw * more);
  }
  const lay = (b, q, m) => { b.parent.getWorldQuaternion(qa).invert(); qa.multiply(q); if (m < 1) b.quaternion.slerp(qa, m); else b.quaternion.copy(qa); b.updateWorldMatrix(false, false); };
  return {
    get on() { return k; }, reset() { k = 0; first = true; },
    take(dt, on, { t = null, hit = 0, big = false, stride = 0 } = {}) {
      k = clamp(k + (on ? dt / N.in : -dt / N.out)); if (!(k > 0)) { first = true; return; } const m = soft(k);
      pull(goal, t, hit, big); if (first) { at.copy(goal); way.set(0, 0, 0); first = false; }
      for (let left = Math.min(dt, .1); left > 1e-6;) { const h = Math.min(left, 1 / 120); way.addScaledVector(goal, W * W * h).addScaledVector(at, -W * W * h).multiplyScalar(1 / (1 + 2 * N.spring.loose * W * h)); at.addScaledVector(way, h); left -= h; }
      B.LeftHand.updateWorldMatrix(true, false); chest.copy(turned(B.Spine2)).multiply(I.Spine2); B.LeftArm.getWorldPosition(a); const size = B.LeftForeArm.getWorldPosition(e).distanceTo(a) / l1, L1 = l1 * size, L2 = l2 * size;
      goal.copy(at); goal.z += stride * N.step; goal.multiplyScalar(size).applyQuaternion(chest); const d = Math.max(Math.abs(L1 - L2) * 1.1, Math.min(goal.length(), (L1 + L2) * .985)); u.copy(goal).normalize();
      o.set(...N.elbow).applyQuaternion(chest); o.addScaledVector(u, -o.dot(u)).normalize(); const x = (L1 * L1 - L2 * L2 + d * d) / (2 * d); e.copy(u).multiplyScalar(x).addScaledVector(o, Math.sqrt(Math.max(0, L1 * L1 - x * x))); w.copy(u).multiplyScalar(d).sub(e).normalize(); e.normalize();          // e = way of the upper arm, w = way of the forearm
      const base = turned(B.LeftShoulder).multiply(I.LeftShoulder), r1 = quat().setFromUnitVectors(o.copy(upper).applyQuaternion(base), e).multiply(base), r2 = quat().setFromUnitVectors(o.copy(lower).applyQuaternion(r1), w).multiply(r1);
      const hand = frame(w, o.set(...N.thumb).applyQuaternion(chest)).multiply(back); qb.copy(hand).multiply(I.LeftHand).multiply(qc.copy(r2).invert()); let tw = 2 * Math.atan2(qb.x * w.x + qb.y * w.y + qb.z * w.z, qb.w); tw = Math.atan2(Math.sin(tw), Math.cos(tw));
      const q1 = r1.multiply(Q.LeftArm), q2 = quat().setFromAxisAngle(w, tw * .6).multiply(r2).multiply(Q.LeftForeArm); lay(B.LeftArm, q1, m); lay(B.LeftForeArm, q2, m); lay(B.LeftHand, hand, m);          // the skin of the forearm takes part of the turn
      for (const [b, was] of fingers) was.copy(b.quaternion); fist?.apply(N.fist); if (m < 1) for (const [b, was] of fingers) b.quaternion.copy(qa.copy(was).slerp(b.quaternion, m)); B.LeftHand.updateWorldMatrix(false, true);
    },
    // for the checks: where the fist is, seen from his chest (meters from the shoulder), and how far the elbow is bent (180 = straight)
    measure() { body.updateMatrixWorld(true); const A = B.LeftArm.getWorldPosition(v()), E = B.LeftForeArm.getWorldPosition(v()), H = B.LeftHand.getWorldPosition(v()), c = turned(B.Spine2).multiply(I.Spine2).invert(); return { at: H.clone().sub(A).applyQuaternion(c).toArray(), elbow: A.clone().sub(E).angleTo(H.clone().sub(E)) * 180 / Math.PI }; },
  };
}
