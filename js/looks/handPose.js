// EMPTY HANDS: puts a finger pose (js/data/handPoses.js) onto any body with our usual skeleton. tools/films/hands.py does the same sums: keep the two alike.
// Every joint is counted from a flat, straight hand, not from how a body's fingers happen to lie at rest, so one pose looks the same on everybody.
//   const hands = handsOf(body); hands.Left.apply(handPose('relaxed'));   every frame, after the animation
import * as THREE from 'three';
import { TIP } from '../data/handPoses.js';
import { usualName } from '../data/boneNames.js';          // heroes and villagers name their bones differently

const FOUR = ['Index', 'Middle', 'Ring', 'Pinky'], RAD = Math.PI / 180, V = (...a) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion();
const NEXT = { Index: 1, Middle: 0, Ring: -1, Pinky: -2 };          // places from the middle finger: how often `spread` counts
const sub = (a, b) => a.clone().sub(b), cross = (a, b) => V().crossVectors(a, b).normalize();

export function handsOf(root) {
  let skin = null; root.traverse(o => { if (!skin && o.isSkinnedMesh && o.skeleton.bones.some(b => /HandIndex3$/.test(usualName(b.name)))) skin = o; }); if (!skin) return null;
  const Left = handOf(skin, 'Left'), Right = handOf(skin, 'Right'); return Left && Right ? { Left, Right } : null;
}
function handOf(skin, side) {
  const { bones, boneInverses } = skin.skeleton, H = side + 'Hand', num = {}; bones.forEach((b, i) => { num[usualName(b.name)] = i; }); if ([...FOUR, 'Thumb'].some(f => [1, 2, 3].some(j => num[H + f + j] === undefined))) return null;
  const P = {}, R = {}, m = new THREE.Matrix4();          // where every bone is at rest, and how it is turned: from the skin itself, so it doesn't matter what the body is doing now
  for (const n in num) { m.copy(boneInverses[num[n]]).invert(); m.decompose(P[n] = V(), R[n] = Q(), V()); }
  const along = sub(P[H + 'Middle1'], P[H]).normalize(), across = sub(P[H + 'Index1'], P[H + 'Pinky1']).normalize(), palm = cross(along, across); if (side === 'Right') palm.negate();
  const flatAcross = across.clone().addScaledVector(along, -across.dot(along)).normalize(), up = cross(along, flatAcross);          // turning around `up` goes toward the index finger
  const tipOf = (f, a, b) => {          // the far end of the skin on the last joint
    const g = skin.geometry.attributes, me = num[H + f + 3], way = sub(b, a).normalize(), v = V(), far = [];
    for (let i = 0; i < g.position.count; i++) { let most = 0; for (let k = 1; k < 4; k++) if (g.skinWeight.getComponent(i, k) > g.skinWeight.getComponent(i, most)) most = k; if (g.skinIndex.getComponent(i, most) === me) { v.fromBufferAttribute(g.position, i).applyMatrix4(skin.bindMatrix); far.push([v.clone().sub(b).dot(way), v.clone()]); } }
    if (far.length < 5) return b.clone().addScaledVector(way, .02); far.sort((x, y) => x[0] - y[0]); const end = far.slice(Math.floor(far.length * .85)); return end.reduce((s, x) => s.add(x[1]), V()).divideScalar(end.length);
  };
  const local = (n, axis) => axis.clone().applyQuaternion(R[n].clone().invert()), joints = [];
  const add = (f, j, data) => { const n = H + f + j, parent = j > 1 ? H + f + (j - 1) : H; joints.push({ b: bones[num[n]], f, j, rest: R[parent].clone().invert().multiply(R[n]), ...data }); };
  const yaws = {}, chains = {};
  for (const f of FOUR) {
    const p = [1, 2, 3].map(j => P[H + f + j]), d = [sub(p[1], p[0]).normalize(), sub(p[2], p[1]).normalize(), sub(tipOf(f, p[1], p[2]), p[2]).normalize()], flat = d[0].clone().addScaledVector(palm, -d[0].dot(palm)).normalize(), hinge = cross(flat, palm);
    const bent = (a, b) => Math.atan2(V().crossVectors(a, b).dot(hinge), a.dot(b)); yaws[f] = Math.atan2(flat.dot(flatAcross), flat.dot(along)); chains[f] = { hinge, own: [bent(flat, d[0]), bent(d[0], d[1]), bent(d[1], d[2])] };
  }
  for (const f of FOUR) for (let j = 1; j <= 3; j++) add(f, j, { hinge: local(H + f + j, chains[f].hinge), own: chains[f].own[j - 1], side: j === 1 ? local(H + f + 1, up) : null, yaw: yaws[f] - yaws.Middle });
  for (let j = 1; j <= 3; j++) {
    const n = H + 'Thumb' + j, d = j < 3 ? sub(P[H + 'Thumb' + (j + 1)], P[n]).normalize() : sub(tipOf('Thumb', P[H + 'Thumb2'], P[n]), P[n]).normalize(), fold = palm.clone().addScaledVector(across, -1.5).normalize();
    add('Thumb', j, { hinge: local(n, cross(d, fold)), own: 0, side: j === 1 ? local(n, up) : null });
  }
  const a = Q(), b = Q();
  return { side, hand: bones[num[H]], joints: joints.map(J => J.b), apply(pose) {
    for (const J of joints) {
      const t = J.f === 'Thumb' ? pose.Thumb[J.j - 1] : J.j === 3 ? pose[J.f][1] * TIP : pose[J.f][J.j - 1]; J.b.quaternion.copy(J.rest);
      if (J.side) J.b.quaternion.multiply(b.setFromAxisAngle(J.side, J.f === 'Thumb' ? -pose.across * RAD : NEXT[J.f] * pose.spread * RAD - J.yaw));
      J.b.quaternion.multiply(a.setFromAxisAngle(J.hinge, t * RAD - J.own));
    }
  } };
}
