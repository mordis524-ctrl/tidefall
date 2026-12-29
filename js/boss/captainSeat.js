// THE CAPTAIN IN HIS CHAIR (switch `newKeep`): how he sits, and the chair that falls over when he gets up. Used by the one who only sits there before the fight, seen from the door and from the
// Lookout above (js/runs/deep/seat.js), and by his entrance (js/boss/acts/captainTable.js), so nobody sees where one becomes the other. Looks only.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { SEAT } from '../data/captainNew.js';   // NEWCAPTAIN: a chair, a pose and a cape of his own (js/boss/captainHost.js)
import { behind, drop, sits } from './captainHost.js';
import { candles } from './captainDress.js';

export const CHAIR = { mesh: null, solid: null, home: [8.1, 8], floor: 1, back: NEW.newCaptain ? SEAT.tip : 1.12, k: 0 };          // back = from the middle of the seat to the edge he tips it over
const axis = new THREE.Vector3(0, 0, 1), pivot = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion(), idq = new THREE.Quaternion();
// k: 0 = it stands, 1 = it lies on its back
export function tip(k) {
  CHAIR.k = k; const m = CHAIR.mesh; if (!m) return; const [x, z] = CHAIR.home; pivot.set(x + CHAIR.back, CHAIR.floor, z); m.quaternion.setFromAxisAngle(axis, -k * Math.PI / 2); m.position.copy(pivot).sub(pivot.clone().applyQuaternion(m.quaternion));
  if (CHAIR.solid) { CHAIR.solid.x = x + (k > .5 ? CHAIR.back + 1.15 : 0); CHAIR.solid.z = z; }
}
function aim(body, from, to, dx, dy, dz, k) {          // turn a limb so that it points along a direction in the world
  const f = body.getObjectByName(from), t = body.getObjectByName(to); if (!f || !t || k <= 0) return; f.updateWorldMatrix(true, true); f.getWorldPosition(a); t.getWorldPosition(b); b.sub(a).normalize(); a.set(dx, dy, dz).normalize(); q.setFromUnitVectors(b, a); if (k < 1) q.slerp(idq, 1 - k);
  f.parent.getWorldQuaternion(pq); f.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); f.updateMatrixWorld(true);
}
function lean(body, name, ax, ay, az, angle) { const o = body.getObjectByName(name); if (!o || !angle) return; q.setFromAxisAngle(a.set(ax, ay, az).normalize(), angle); o.parent.getWorldQuaternion(pq); o.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq)); o.updateMatrixWorld(true); }
const BONES = ['pelvis', 'chest', 'head', 'legL', 'shinL', 'legR', 'shinR', 'armL', 'foreL'];
export const LOW = NEW.newCaptain ? 0 : -.55;          // how much lower he is in his chair (e.lift)
// After the pose of this frame. k = 1 sits, 0 stands. yaw = which way he faces, t = seconds, look = turns his head to his right (radians), up = straightens his back
export function sit(e, k, yaw, t, look = 0, up = 0) {
  if (NEW.newCaptain) { if (k > 0) { sits(e, t, look); candles(e.mdl?.body, 1, true); } return; }
  const B = e.mdl?.body; if (!B || k <= 0 && !look) return; const s = Math.sin(yaw), c = Math.cos(yaw), out = (f, r, y) => [s * f - c * r, y, c * f + s * r];          // f = forward, r = to his right
  const mine = BONES.map(n => B.getObjectByName(n)).filter(Boolean); for (const o of mine) { const r = o.userData.seat ??= { raw: o.quaternion.clone(), out: null }; if (r.out && o.quaternion.equals(r.out)) o.quaternion.copy(r.raw); else r.raw.copy(o.quaternion); }          // the mixer writes a bone only when its clip moves it: without this he bends a little more every frame
  if (k > 0) {
    lean(B, 'pelvis', c, 0, -s, .05 * k); lean(B, 'chest', c, 0, -s, (.24 - .20 * up + .018 * Math.sin(t * 1.3)) * k);          // bent forward a little, he breathes
    for (const [S, r] of [['L', -1], ['R', 1]]) { aim(B, 'leg' + S, 'shin' + S, ...out(1, r * .42, -.10), k); aim(B, 'shin' + S, 'foot' + S, ...out(.10, r * .05, -1), k); }
    for (let i = 0; i < 6; i++) { const o = B.getObjectByName('coat' + i); if (o) o.scale.setScalar(1 - .42 * k); }          // the tails of his coat lie under him
    aim(B, 'armL', 'foreL', ...out(.62, -.62, -.72), k); aim(B, 'foreL', 'handL', ...out(1, .10, .02), k);          // the hand with the lantern on the table
  } else for (let i = 0; i < 6; i++) B.getObjectByName('coat' + i)?.scale.setScalar(1);
  if (k > 0 || look) { lean(B, 'head', c, 0, -s, (.16 - .16 * up) * k); lean(B, 'head', 0, 1, 0, -look); lean(B, 'chest', 0, 1, 0, -look * .28); }
  for (const o of mine) o.userData.seat.out = (o.userData.seat.out || new THREE.Quaternion()).copy(o.quaternion);
}
export function stand(e) { if (NEW.newCaptain) { drop(e); behind(e, 0); return; } for (const n of BONES) { const o = e.mdl?.body.getObjectByName(n), r = o?.userData.seat; if (r?.out && o.quaternion.equals(r.out)) o.quaternion.copy(r.raw); if (r) r.out = null; } for (let i = 0; i < 6; i++) e.mdl?.body.getObjectByName('coat' + i)?.scale.setScalar(1); }
