// BOTH HANDS ON ONE HANDLE, for a body that holds its weapon in the right hand only (the owner, Dec 25: "two hands for everything"). The moves bring the left hand
// close (tools/blender-heroes/rig/solar_two.py), this puts it exactly on the handle of whatever weapon he holds, however the springs move his arms.
//   const both = createBothHands(body);      both.take(k)      after everything else has moved him. k = 0 his arm is free .. 1 the hand is on the handle
// How far apart the hands are comes from the weapon's own length and handle (`spread`), so a new weapon needs nothing. Looks only: no rule of the game reads this.
import * as THREE from 'three';
import { WEAPONS, fistOf } from '../weapons.js';
import { TWO, twoFist } from '../data/twoHands.js';
import { loadTwoHands, handScale } from './twoHands.js';

const v = () => new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion(), scale = v();
// meters between the middles of the two fists: down to the end of the handle, but never so close that the fingers run into each other, and never wide apart
export const HANDS = { fist: .088, end: .045, most: .20 };
export function spread(id) { const w = WEAPONS[id], own = TWO.items[id]?.left; if (own) return own; if (!w?.grip) return .11; return Math.max(HANDS.fist, Math.min(HANDS.most, (w.grip[1] + .5) * w.length - HANDS.end)); }

export function createBothHands(body) {
  const bone = n => body.getObjectByName('mixamorig' + n), arm = bone('LeftArm'), fore = bone('LeftForeArm'), hand = bone('LeftHand'), right = bone('RightHand'), fist = fistOf(body, 'Left'), key = body.userData.modelKey, shape = twoFist(key);
  let at = null; loadTwoHands(key).then(f => { at = f.hands; }).catch(e => console.warn('both hands:', key, e.message));          // where a handle runs through each of his fists
  const fingers = []; hand?.traverse(o => { if (o !== hand && o.isBone) fingers.push([o, new THREE.Quaternion()]); });
  const setWorld = (b, q) => { b.parent.getWorldQuaternion(q4); b.quaternion.copy(q4.invert().multiply(q)); b.updateWorldMatrix(false, false); };
  const aim = (b, from, to, k) => { q1.setFromUnitVectors(from.normalize(), to.normalize()); q2.identity().slerp(q1, k); b.getWorldQuaternion(q3); setWorld(b, q3.premultiply(q2)); };
  // the handle: a place in the right fist and the way down to its end
  function handle() {
    const pivot = right?.children.find(c => c.userData.weapon && c.children.length); if (!pivot) return null; right.updateWorldMatrix(true, false); pivot.updateWorldMatrix(false, true);
    const adj = pivot.children[0], m = right.getWorldScale(scale).x / handScale(right, body), down = v().set(0, -1, 0).applyQuaternion(adj.getWorldQuaternion(q1)), place = adj.getWorldPosition(v()); place.addScaledVector(down, pivot.getWorldPosition(v()).sub(place).dot(down)); return { place, down, m, id: pivot.userData.weapon };
  }
  function goal(H, slant = 0, most = 1) {
    const L = at.Left, to = H.place.clone().addScaledVector(H.down, Math.min(most, spread(H.id)) * H.m); hand.updateWorldMatrix(true, false);
    const thru = v().set(...L.thru).applyQuaternion(hand.getWorldQuaternion(q1)).negate(), turn = new THREE.Quaternion().setFromUnitVectors(thru, H.down), an = 2 * Math.acos(Math.min(1, Math.abs(turn.w))); if (slant) turn.slerp(new THREE.Quaternion(), an > 1e-3 ? Math.min(1, slant / an) : 1); const want = turn.multiply(q1); return { to, want, wrist: to.clone().sub(v().set(...L.at).multiplyScalar(H.m).applyQuaternion(want)) };
  }
  return {
    get ready() { return !!at && !!arm && !!fore && !!hand; },
    // slant: the handle may lie this far slanted in his left fist (radians), as people hold a sword. 0 = straight through it. most: the fists are never further apart than this (meters)
    take(k, slant = 0, most = 1) {
      if (!(k > .001) || !at || !arm || !fore || !hand) return; const H = handle(); if (!H) return;
      for (const [b, was] of fingers) was.copy(b.quaternion); fist?.apply(shape); if (k < 1) for (const [b, was] of fingers) b.quaternion.copy(q1.copy(was).slerp(b.quaternion, k));          // the fingers close as the hand arrives
      const { want, wrist } = goal(H, slant, most), a = arm.getWorldPosition(v()), e = fore.getWorldPosition(v()), h = hand.getWorldPosition(v()), l1 = a.distanceTo(e), l2 = e.distanceTo(h);
      const to = wrist.clone().sub(a), d = Math.max(Math.abs(l1 - l2) * 1.05, Math.min(to.length(), (l1 + l2) * .998)), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); to.normalize();
      const out = e.clone().sub(a); out.addScaledVector(to, -out.dot(to)).normalize(); const elbow = a.clone().addScaledVector(to, x).addScaledVector(out, y), end = a.clone().addScaledVector(to, d);
      aim(arm, e.clone().sub(a), elbow.sub(a), k); const e2 = fore.getWorldPosition(v()); hand.updateWorldMatrix(true, false); aim(fore, hand.getWorldPosition(v()).sub(e2), end.sub(e2), k);
      hand.updateWorldMatrix(true, false); hand.getWorldQuaternion(q1); setWorld(hand, q1.slerp(want, k));
    },
    // for the checks: how far the left fist is from its place on the handle (meters), the angle between them, and how far the elbow is bent (180 = straight)
    measure() {
      if (!at) return null; const H = handle(); if (!H) return null; body.updateMatrixWorld(true); const { to } = goal(H), me = v().set(...at.Left.at).multiplyScalar(1 / handScale(hand, body)).applyMatrix4(hand.matrixWorld), thru = v().set(...at.Left.thru).applyQuaternion(hand.getWorldQuaternion(q1)).negate();
      const a = arm.getWorldPosition(v()), e = fore.getWorldPosition(v()), h = hand.getWorldPosition(v()); return { off: me.distanceTo(to) / H.m, turned: H.down.angleTo(thru) * 180 / Math.PI, elbow: a.sub(e).angleTo(h.sub(e)) * 180 / Math.PI, apart: spread(H.id) };
    },
  };
}
