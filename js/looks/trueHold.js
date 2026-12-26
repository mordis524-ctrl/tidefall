// HUMAN HANDS ON A HEAVY WEAPON (switch `trueHold`, the owner, Dec 26: "no broken wrists", big weapons not through the ground). Looks only: no rule of the game reads this.
//   const hold = createTrueHold(body, edge, ground);      edge = where the sharp side points in his right hand while the new swings lead with it (solar_true.json); ground(x, z) = its height
//   hold.wrist('Right')                  no hand bends further than a real one. The right one before the left takes the handle, the left one only while it is free
//   hold.lift(dt)                        the arm lifts a weapon that would go into the ground, whatever its shape
//   hold.edge(dt, turn, flip, on)        the handle turns in the fists: degrees and half turns of the swing that plays, on = one plays
// js/openCamera/body.js calls them after everything else has moved him, and puts his bones back before the next picture.
import * as THREE from 'three';
import { HOLD as N } from '../data/trueHold.js';

const v = () => new THREE.Vector3(), RAD = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const soft = (x, most) => { const a = Math.abs(x), k = most * N.wrist.from; return a <= k ? x : Math.sign(x) * (k + (most - k) * Math.tanh((a - k) / (most - k))); };

export function createTrueHold(body, sharp, ground) {
  const bone = n => body.getObjectByName('mixamorig' + n), arm = bone('RightArm'), hand = { Right: bone('RightHand'), Left: bone('LeftHand') }, ref = v().fromArray(sharp), axes = {};
  for (const s in hand) { const i = bone(s + 'HandIndex1'), k = bone(s + 'HandPinky1'); if (!hand[s] || !i || !k) return null; const H = i.position.clone().add(k.position).normalize(), L = i.position.clone().sub(k.position); L.addScaledVector(H, -L.dot(H)).normalize(); axes[s] = { H, L, N: v().crossVectors(H, L) }; }          // toward the fingers, toward the index finger, out of the hand
  const f = v(), g = v(), p = v(), low = v(), at = v(), axis = v(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), e = v(); let held = null, on = 0, turned = 0, half = 0, up = 0;
  // his whole arm turns about the shoulder, so that `to` comes up: the wrist stays as it is
  function raise(to, turn) {
    arm.getWorldPosition(e); axis.set(e.z - to.z, 0, to.x - e.x).normalize(); if (!axis.lengthSq()) return;
    arm.parent.getWorldQuaternion(q1); arm.getWorldQuaternion(q2).premultiply(q3.setFromAxisAngle(axis, turn)); arm.quaternion.copy(q1.invert().multiply(q2)); arm.updateWorldMatrix(false, true);
  }
  // the weapon in his hand: its corners, and how far its edge is from where the swings want it
  function weapon() {
    const pivot = hand.Right.children.find(c => c.userData.weapon && c.children.length); if (!pivot) return null; if (held?.pivot === pivot) return held;
    const adj = pivot.children[0], pts = [], cells = new Map(), inv = new THREE.Matrix4(), m = new THREE.Matrix4(); pivot.updateWorldMatrix(true, true); inv.copy(adj.matrixWorld).invert();
    adj.traverse(o => { const a = o.isMesh && !o.userData.ol && !o.material?.isShaderMaterial && o.geometry.attributes.position; if (!a) return; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < a.count; i++) pts.push(v().fromBufferAttribute(a, i).applyMatrix4(m)); }); if (!pts.length) return null;
    // of twelve slices along it, the farthest point to eight sides: enough to find its lowest corner in any position
    let y0 = Infinity, y1 = -Infinity; for (const a of pts) { y0 = Math.min(y0, a.y); y1 = Math.max(y1, a.y); } for (const a of pts) { const s = Math.min(11, Math.floor((a.y - y0) / (y1 - y0 + 1e-6) * 12)); for (let w = 0; w < 8; w++) { const d = a.x * Math.cos(w * Math.PI / 4) + a.z * Math.sin(w * Math.PI / 4) + (s === 11 ? a.y : 0), c = cells.get(s * 8 + w); if (!c || d > c.d) cells.set(s * 8 + w, { d, a }); } }
    // seen from the hand: the side of the blade at the knuckles is the one that leads
    const back = adj.quaternion.clone(), own = back.clone().premultiply(pivot.quaternion), blade = UP.clone().applyQuaternion(own), x = v().set(1, 0, 0).applyQuaternion(own), w = ref.clone().addScaledVector(blade, -ref.dot(blade)).normalize(); if (x.dot(w) < 0) x.negate();
    return held = { pivot, adj, back, top: y1, pts: [...new Set([...cells.values()].map(c => c.a))], off: Math.atan2(f.crossVectors(x, w).dot(blade), x.dot(w)), one: N.oneSided.includes(pivot.userData.weapon) };
  }
  return {
    wrist(side) {
      const h = hand[side], A = axes[side]; h.updateWorldMatrix(true, false); h.getWorldPosition(p); h.parent.getWorldPosition(f); f.subVectors(p, f).normalize().applyQuaternion(h.getWorldQuaternion(q1).invert());          // his forearm, seen from the hand
      const W = N.wrist, s = Math.atan2(f.dot(A.L), f.dot(A.H)) / RAD, b = Math.asin(clamp(f.dot(A.N), -1, 1)) / RAD, s2 = soft(s, s > 0 ? W.little : W.thumb), b2 = soft(b, W.fold); if (Math.abs(s - s2) + Math.abs(b - b2) < .05) return;
      g.copy(A.H).multiplyScalar(Math.cos(s2 * RAD)).addScaledVector(A.L, Math.sin(s2 * RAD)).multiplyScalar(Math.cos(b2 * RAD)).addScaledVector(A.N, Math.sin(b2 * RAD)); h.quaternion.multiply(q1.setFromUnitVectors(g, f)); h.updateWorldMatrix(false, true);
    },
    lift(dt) {
      const w = weapon(); if (!w || !arm) return 0; let all = Math.max(0, up - N.ground.ease * RAD * dt); arm.updateWorldMatrix(true, true); if (all > 1e-3) raise(low.set(0, w.top, 0).applyMatrix4(w.adj.matrixWorld), all); else all = 0;          // up at once, down again softly
      for (let i = 0; i < N.ground.tries; i++) {
        let deep = 0; hand.Right.getWorldPosition(at); const g0 = ground(at.x, at.z), feet = body.getWorldPosition(f).y; let any = false;
        for (const a of w.pts) { p.copy(a).applyMatrix4(w.adj.matrixWorld); if (p.y > g0 + .9 && p.y > at.y) continue; const h = ground(p.x, p.z), d = (h - N.ground.sink - p.y) * clamp((N.ground.wall - (h - feet)) / .5, 0, 1); if (d > deep) { deep = d; low.copy(p); any = true; } } if (!any || deep < .002) break;
        arm.getWorldPosition(e); const reach = Math.hypot(low.x - e.x, low.z - e.z), turn = Math.min(N.ground.give * RAD - all, deep / Math.max(.35, reach)); if (turn <= 1e-4) break; all += turn; raise(low, turn);
      }
      up = all; return all / RAD;
    },
    edge(dt, turn = 0, flip = 0, swinging = false) {
      const w = weapon(); if (!w) return; on = clamp(on + (swinging ? dt / N.in : -dt / N.out), 0, 1); if (swinging) { turned = turn; half = w.one ? flip : 0; } const k = on * on * (3 - 2 * on);
      w.adj.quaternion.copy(w.back); if (k > 0) { w.adj.quaternion.multiply(q1.setFromAxisAngle(UP, k * (turned * RAD + w.off - half * Math.PI))); } w.adj.updateMatrixWorld(true);
    },
    get weapon() { return held; },
    gone() { if (held) held.adj.quaternion.copy(held.back); held = null; },
  };
}
