// SITTING DOWN with the recorded motion (docs/MOTIONS.md), for a body with our usual skeleton, on a seat of any height: Nolan on the benches of Hoist (js/town/benches.js), Nell on her rowboat (js/soulDemo/soulBody.js).
//   const sit = createSit(body, await sitClips('nolan'));          once, behind the loading screen
//   sit.pose('SitDown' | 'SitIdle' | 'StandUp', second, { k, high, only })          after the body's own clips, every picture
//       k = how much of it (0..1, for going softly in and out)      high = how high the seat is, meters over the ground he stands on      only = name => true for the bones that may move
//   sit.long[clip] = seconds      sit.ahead = how far in front of the place he sits on he stands
// The motion was recorded on a low seat. On a higher one his hips go up, his feet stay on the ground, and his hands go with his thighs.
import * as THREE from 'three';
import { handsOf } from './handPose.js';
import { handAt } from '../data/handPoses.js';

const files = new Map(), NAMES = ['SitDown', 'SitIdle', 'StandUp'], SIDES = ['Left', 'Right'], V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const HEAD = 55 * Math.PI / 180;          // nobody turns his head farther than this from his chest (docs/MOTIONS.md)
export const sitClips = who => files.get(who) || files.set(who, import('../models.js').then(m => m.gltfLoader.loadAsync(`assets/films/motions/${who}.glb`)).then(g => g.animations.filter(c => NAMES.includes(c.name)))).get(who);

export function createSit(body, clips) {
  const bones = {}; let skin = null; body.traverse(o => { if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o; if (o.isSkinnedMesh && (!skin || skin.userData.ol && !o.userData.ol)) skin = o; });
  const moves = {}, long = {}; for (const c of clips) { long[c.name] = c.duration; moves[c.name] = c.tracks.map(t => { const p = THREE.PropertyBinding.parseTrackName(t.name), n = p.nodeName.replace(/^mixamorig:?/, ''); return bones[n] && !n.startsWith('x_') ? { n, b: bones[n], at: p.propertyName === 'position', track: t.createInterpolant() } : null; }).filter(Boolean); }
  const hands = handsOf(body), up = V(), a = V(), b = V(), c = V(), d = V(), e = V(), q = Q(), q2 = Q(), turn = Q(), inv = Q(), m = new THREE.Matrix4();
  const first = (clip, n, t) => { const x = moves[clip].find(x => x.n === n && x.at); return V().fromArray(x.track.evaluate(t)); };
  const calm = {}; for (const n of ['Neck', 'Head']) calm[n] = Q().fromArray(moves.SitIdle.find(x => x.n === n && !x.at).track.evaluate(0));
  // how high the hips are, standing and sitting, and how far apart the two places are: all from the clips themselves, in meters over the ground
  const inv4 = new THREE.Matrix4(), hipsAt = p => p.clone().applyMatrix4(m.copy(bones.Hips.parent.matrixWorld).premultiply(inv4.copy(body.matrixWorld).invert())); body.updateMatrixWorld(true);
  const stands = hipsAt(first('SitDown', 'Hips', 0)), sits = hipsAt(first('SitIdle', 'Hips', 0)), under = seatOf();
  // where the seat of the recording was: the lowest skin under his hips while he sits
  function seatOf() {
    const keep = Object.values(bones).map(o => [o, o.quaternion.clone(), o.position.clone()]); let low = 9; for (const x of moves.SitIdle) x.b[x.at ? 'position' : 'quaternion'].fromArray(x.track.evaluate(0)); body.updateMatrixWorld(true); skin.skeleton.update(); inv4.copy(body.matrixWorld).invert(); const h = bones.Hips.getWorldPosition(V()).applyMatrix4(inv4), v = V(), N = skin.geometry.attributes.position.count;
    for (let i = 0; i < N; i += 2) { skin.getVertexPosition(i, v).applyMatrix4(skin.matrixWorld).applyMatrix4(inv4); if (Math.abs(v.x - h.x) < .16 && v.z > h.z - .12 && v.z < h.z + .10 && v.y > h.y - .2) low = Math.min(low, v.y); }
    for (const [o, r, p] of keep) { o.quaternion.copy(r); o.position.copy(p); } body.updateMatrixWorld(true); return low + .012;
  }
  const at = (o, out) => out.setFromMatrixPosition(o.matrixWorld);
  const spin = (o, r) => { o.parent.getWorldQuaternion(q2); o.quaternion.premultiply(inv.copy(q2).invert().multiply(r).multiply(q2)); o.updateMatrixWorld(true); };          // a turn given in the world
  const hold = (o, r) => { o.quaternion.copy(o.parent.getWorldQuaternion(q2).invert().multiply(r)); o.updateMatrixWorld(true); };
  // two bones and what hangs on them: the end goes to `to`, the middle joint stays on the side it is on
  function reach(one, two, end, to) {
    at(one, a); at(two, b); at(end, c); const l1 = a.distanceTo(b), l2 = b.distanceTo(c), far = clamp(a.distanceTo(to), Math.abs(l1 - l2) + .001, (l1 + l2) * .999), now = a.distanceTo(c);
    const open = x => Math.acos(clamp((l1 * l1 + l2 * l2 - x * x) / (2 * l1 * l2), -1, 1)); d.subVectors(a, b).cross(e.subVectors(c, b)).normalize(); spin(two, turn.setFromAxisAngle(d, open(far) - open(now)));
    at(end, c); spin(one, turn.setFromUnitVectors(d.subVectors(c, a).normalize(), e.subVectors(to, a).normalize()));
  }
  const keepQ = {}, foot = SIDES.map(() => ({ p: V(), r: Q() })), thigh = SIDES.map(() => new THREE.Matrix4()), hand = SIDES.map(() => ({ p: V(), r: Q() })), goal = V(), hipsWas = V(), pole = Q();
  return {
    long, bones, under, ahead: stands.z - sits.z, tall: stands.y, sits,
    pose(name, t, { k = 1, high = under, only = null, arms = SIDES } = {}) {
      if (k <= 0) return; const mine = x => !only || only(x), list = moves[name]; t = clamp(t, 0, long[name] - 1e-4);
      for (const n in bones) (keepQ[n] ??= Q()).copy(bones[n].quaternion); hipsWas.copy(bones.Hips.position);
      for (const x of list) { if (x.at) x.b.position.fromArray(x.track.evaluate(t)); else if (mine(x.n)) x.b.quaternion.fromArray(x.track.evaluate(t)); }
      // his head never turns farther from his chest than his jaw can follow
      if (mine('Head')) { const turned = calm.Neck.angleTo(bones.Neck.quaternion) + calm.Head.angleTo(bones.Head.quaternion), f = Math.min(1, HEAD / Math.max(.001, turned)); for (const n of ['Neck', 'Head']) bones[n].quaternion.copy(q.copy(calm[n]).slerp(bones[n].quaternion, f)); }
      for (const s of SIDES) if (hands && arms.includes(s) && mine(s + 'Hand')) hands[s].apply(handAt(name, s, t));
      body.updateMatrixWorld(true); const lift = high - under;
      if (Math.abs(lift) > .004) {          // another seat than the recorded one: the more he sits, the more of it
        const size = body.getWorldScale(up).y; hipsAtNow(goal); const s = clamp((stands.y - goal.y) / (stands.y - sits.y), 0, 1), h = lift * s * s * (3 - 2 * s);
        SIDES.forEach((S, i) => { at(bones[S + 'Foot'], foot[i].p); bones[S + 'Foot'].getWorldQuaternion(foot[i].r); thigh[i].copy(bones[S + 'UpLeg'].matrixWorld).invert(); at(bones[S + 'Hand'], hand[i].p); bones[S + 'Hand'].getWorldQuaternion(hand[i].r); });
        up.set(0, h * size, 0); bones.Hips.parent.worldToLocal(goal.copy(at(bones.Hips, goal)).add(up)); bones.Hips.position.copy(goal); body.updateMatrixWorld(true);
        SIDES.forEach((S, i) => { reach(bones[S + 'UpLeg'], bones[S + 'Leg'], bones[S + 'Foot'], foot[i].p); hold(bones[S + 'Foot'], foot[i].r); });
        SIDES.forEach((S, i) => { if (!arms.includes(S) || !mine(S + 'Arm')) return; m.multiplyMatrices(bones[S + 'UpLeg'].matrixWorld, thigh[i]); goal.copy(hand[i].p).applyMatrix4(m); hand[i].p.y += h * size; goal.lerpVectors(hand[i].p, goal, s * s); pole.setFromRotationMatrix(m).multiply(hand[i].r); hand[i].r.slerp(pole, s * s); reach(bones[S + 'Arm'], bones[S + 'ForeArm'], bones[S + 'Hand'], goal); hold(bones[S + 'Hand'], hand[i].r); });
      }
      if (k < 1) { for (const n in bones) bones[n].quaternion.copy(q.copy(keepQ[n]).slerp(bones[n].quaternion, k)); bones.Hips.position.lerpVectors(hipsWas, goal.copy(bones.Hips.position), k); body.updateMatrixWorld(true); }
    },
  };
  function hipsAtNow(out) { return at(bones.Hips, out).applyMatrix4(inv4.copy(body.matrixWorld).invert()); }
}
