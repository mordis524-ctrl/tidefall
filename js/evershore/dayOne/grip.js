// HANDS THAT HOLD SOMETHING (day one): a hand goes to a place, turned the way the thing asks for, and its fingers close around it. The arm follows, its elbow stays on the side it is on.
//   const g = createGrip(body);   g.hold('Right' | 'Left', () => ({ at: Vector3 (the middle of what is held, heights as his feet count them), axis: Vector3 (the thing's own direction, toward the thumb), palm: Vector3 (from the palm to the thing), fingers: a pose of js/data/handPoses.js's kind, ROUND if left out }) | null, speed)
//   g.before() before his clips move, g.after(dt) when everything else has moved him (js/evershore/dayOne/figure.js too)      g.point(side, out) = the middle of his closed hand, g.axis(side, out) = along it toward the thumb
import * as T from 'three';
import { handsOf } from '../../looks/handPose.js';
const SIDES = ['Left', 'Right'], V = () => new T.Vector3(), Q = () => new T.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// around a pole, a stick or a line as thick as a thumb
export const ROUND = { Index: [66, 84], Middle: [70, 86], Ring: [72, 86], Pinky: [74, 84], spread: 0, Thumb: [20, 34, 30], across: 34 };
// one hand lies in the other
export const FOLDED = { Index: [22, 20], Middle: [24, 22], Ring: [26, 24], Pinky: [28, 24], spread: 1, Thumb: [2, 8, 8], across: 2 };
export function createGrip(body) {
  const bone = {}; body.traverse(o => { if (o.isBone) bone[o.name.replace(/^mixamorig:?/, '')] = o; }); const hands = handsOf(body); if (!hands || !bone.RightArm) return null;
  const a = V(), b = V(), c = V(), d = V(), e = V(), n = V(), q = Q(), q2 = Q(), inv = Q(), m = new T.Matrix4(), m2 = new T.Matrix4(), at = (k, out) => out.setFromMatrixPosition(bone[k].matrixWorld);
  const arms = Object.fromEntries(SIDES.map(s => [s, { s, w: 0, want: null, speed: 7, last: null, was: new Map(), list: [s + 'Arm', s + 'ForeArm', s + 'Hand', ...['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].flatMap(f => [1, 2, 3].map(j => s + 'Hand' + f + j))], on: false }]));
  const spin = (o, r) => { o.parent.getWorldQuaternion(q2); o.quaternion.premultiply(inv.copy(q2).invert().multiply(r).multiply(q2)); o.updateMatrixWorld(true); };
  // the hand's own frame as it is now: across (toward the thumb), palm (out of the palm)
  function frame(s, out) { const H = s + 'Hand'; at(H + 'Middle1', a).sub(at(H, b)).normalize(); at(H + 'Index1', c).sub(at(H + 'Pinky1', d)).normalize(); n.crossVectors(a, c).normalize(); if (s === 'Right') n.negate(); c.addScaledVector(n, -c.dot(n)).normalize(); return out.makeBasis(c.clone(), n.clone(), e.crossVectors(c, n)); }
  const middle = (s, out) => { const H = s + 'Hand'; frame(s, m2); at(H + 'Middle1', out).multiplyScalar(.5).addScaledVector(at(H + 'Ring1', b), .5); at(H, b); out.lerp(b, .10); return out.addScaledVector(d.setFromMatrixColumn(m2, 1), .032); };
  function reach(s, to) {
    const one = bone[s + 'Arm'], two = bone[s + 'ForeArm'], end = bone[s + 'Hand']; at(s + 'Arm', a); at(s + 'ForeArm', b); at(s + 'Hand', c); const l1 = a.distanceTo(b), l2 = b.distanceTo(c), far = clamp(a.distanceTo(to), Math.abs(l1 - l2) + .01, (l1 + l2) * .995), now = a.distanceTo(c), open = x => Math.acos(clamp((l1 * l1 + l2 * l2 - x * x) / (2 * l1 * l2), -1, 1));
    d.subVectors(a, b).cross(e.subVectors(c, b)); if (d.lengthSq() < 1e-8) d.set(s === 'Left' ? -1 : 1, 0, 0); d.normalize(); spin(two, q.setFromAxisAngle(d, open(far) - open(now))); at(s + 'Hand', c); spin(one, q.setFromUnitVectors(d.subVectors(c, a).normalize(), e.subVectors(to, a).normalize())); void end;
    // the elbow hangs: the arm is turned around the line from shoulder to hand until it points down and out
    at(s + 'Arm', a); at(s + 'ForeArm', b); at(s + 'Hand', c); const line = c.clone().sub(a).normalize(), down = V().set(0, -1, 0).applyQuaternion(body.getWorldQuaternion(q2)).add(V().set(s === 'Left' ? .45 : -.45, 0, -.25).applyQuaternion(q2)), x = b.clone().sub(a), y = down; x.addScaledVector(line, -x.dot(line)); y.addScaledVector(line, -y.dot(line)); if (x.lengthSq() > 1e-5 && y.lengthSq() > 1e-5) spin(one, q.setFromUnitVectors(x.normalize(), y.normalize()));
  }
  return {
    bone, hold(s, f, speed = 7) { const A = arms[s]; A.want = f; A.speed = speed; }, drop(s = null, speed = 7) { for (const k of s ? [s] : SIDES) { arms[k].want = null; arms[k].speed = speed; } }, off() { for (const k of SIDES) { arms[k].want = arms[k].last = null; arms[k].w = 0; } }, weight: s => arms[s].w,
    point: middle, axis(s, out) { frame(s, m2); return out.setFromMatrixColumn(m2, 0); }, snap() { for (const k of SIDES) arms[k].w = arms[k].want ? 1 : 0; },
    before() { for (const k of SIDES) { const A = arms[k]; if (A.on) for (const [o, was] of A.was) o.quaternion.copy(was); A.on = false; } },          // a clip doesn't write a bone again that stands still
    after(dt) {
      for (const s of SIDES) {
        const A = arms[s]; if (A.want) A.last = A.want; A.w = clamp(A.w + (A.want ? 1 : -1) * dt * A.speed * .5, 0, 1); if (!A.w || !A.last) continue; const goal = A.last(); if (!goal) continue; A.on = true; for (const k of A.list) { const o = bone[k]; if (o) { let w = A.was.get(o); if (!w) A.was.set(o, w = Q()); w.copy(o.quaternion); } }
        body.updateMatrixWorld(true); hands[s].apply(goal.fingers || ROUND); bone[s + 'Hand'].updateMatrixWorld(true);
        // turn the hand, see how far its middle is from its wrist then, and bring the wrist there. Twice, because the arm turns the hand along
        const y = goal.palm.clone().normalize(), x = goal.axis.clone().addScaledVector(y, -goal.axis.dot(y)).normalize(), want = Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V().crossVectors(x, y)));
        for (let i = 0; i < 3; i++) { frame(s, m); q.setFromRotationMatrix(m).invert().premultiply(want); spin(bone[s + 'Hand'], q.clone()); middle(s, a); const off = a.clone().sub(at(s + 'Hand', b)); reach(s, goal.at.clone().sub(off)); }
        frame(s, m); q.setFromRotationMatrix(m).invert().premultiply(want); spin(bone[s + 'Hand'], q.clone());
        if (A.w < 1) { const k = A.w * A.w * (3 - 2 * A.w); for (const [o, was] of A.was) o.quaternion.copy(q.copy(was).slerp(o.quaternion, k)); body.updateMatrixWorld(true); }
      }
    },
  };
}
