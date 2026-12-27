// SHARED MOVES: one set of moves for every hero. The master is the Warrior (heroSolar). His moves are fitted to a hero's own body when that body is put on,
// in the browser, so there are no copies: a move that is mended once is mended for everybody the next time the page loads.
//   const fit = createFit(MODELS[key].scene);      the body as it rests, never the one that is being animated
//   fit.clip(names, clip)   -> the same clip for this body      fit.edge(v)   -> a direction in the master's right hand, in this one's
// How: every bone turns in the world as the master's does, from its own resting pose. An arm or a leg points the same way as his, whatever pose the body was made in,
// so the blade goes where his goes. Lengths stay the body's own. Then he is set on the ground again: his lower foot is as high as the master's, for his size.
// No page and no drawing in here (checked by tools/heroes/shared-moves.mjs).
import * as THREE from 'three';
import { REST } from './masterRest.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), NEXT = { Arm: 'ForeArm', ForeArm: 'Hand', UpLeg: 'Leg', Leg: 'Foot' }, FEET = ['LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'];
const PARENT = { Spine: 'Hips', Spine1: 'Spine', Spine2: 'Spine1', Neck: 'Spine2', Head: 'Neck' }; for (const s of ['Left', 'Right']) Object.assign(PARENT, { [s + 'Shoulder']: 'Spine2', [s + 'Arm']: s + 'Shoulder', [s + 'ForeArm']: s + 'Arm', [s + 'Hand']: s + 'ForeArm', [s + 'UpLeg']: 'Hips', [s + 'Leg']: s + 'UpLeg', [s + 'Foot']: s + 'Leg', [s + 'ToeBase']: s + 'Foot' });
const master = {}; for (const k in REST) master[k] = { p: V().fromArray(REST[k]), q: Q().fromArray(REST[k], 3) };

// how a fist lies: along the fingers, across them toward the index finger, and out of the palm
function palm(b, side) { const m = b[side + 'Hand'].p, i = b[side + 'HandIndex1'].p, l = b[side + 'HandPinky1'].p, x = i.clone().add(l).multiplyScalar(.5).sub(m).normalize(), y = i.clone().sub(l); y.addScaledVector(x, -y.dot(x)).normalize(); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); }

export function createFit(scene) {
  scene.updateWorldMatrix(true, true); const mine = {}, root = scene.getWorldQuaternion(Q()).invert(), one = V(), fix = {}, names = Object.keys(PARENT).concat('Hips');
  for (const k in REST) { const b = scene.getObjectByName('mixamorig' + k); if (!b) throw Error('no bone ' + k); mine[k] = { p: scene.worldToLocal(b.getWorldPosition(V())), q: b.getWorldQuaternion(Q()).premultiply(root) }; }
  const hipsUp = scene.getObjectByName('mixamorigHips').parent.getWorldQuaternion(Q()).premultiply(root).invert();
  for (const n of names) {          // what turns this body's resting bone onto the master's
    const [, side, part] = /^(Left|Right)?(.+)$/.exec(n); fix[n] = Q(); if (!side) continue;
    if (NEXT[part]) { const to = side + NEXT[part]; fix[n].setFromUnitVectors(mine[to].p.clone().sub(mine[n].p).normalize(), master[to].p.clone().sub(master[n].p).normalize()); }
    else if (part === 'Hand') fix[n].copy(palm(master, side)).multiply(palm(mine, side).invert());
  }
  // world turn = the master's now * his rest back * fix * this body's rest: only the last part changes from clip to clip
  const after = {}; for (const n of names) after[n] = master[n].q.clone().invert().multiply(fix[n]).multiply(mine[n].q);
  const legs = b => b.LeftLeg.p.distanceTo(b.LeftUpLeg.p) + b.LeftFoot.p.distanceTo(b.LeftLeg.p), size = legs(mine) / legs(master);
  const bone = (b, n) => b[n].p.clone().sub(b[PARENT[n]].p).applyQuaternion(b[PARENT[n]].q.clone().invert()), arm = b => Object.fromEntries(Object.keys(PARENT).map(n => [n, bone(b, n)])), his = arm(master), own = arm(mine);
  const order = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', ...['Left', 'Right'].flatMap(s => ['Shoulder', 'Arm', 'ForeArm', 'Hand', 'UpLeg', 'Leg', 'Foot', 'ToeBase'].map(x => s + x))];
  const low = (at, rest) => Math.min(...FEET.map(f => at[f].y - rest[f].p.y));
  function clip(list, c) {
    const B = list.length, q = new Float32Array(c.q.length), hips = new Float32Array(c.hips.length), W = {}, M = {}, P = {}, R = {}, at = Object.fromEntries(list.map((n, i) => [n, i])); for (const n of order) { W[n] = Q(); M[n] = Q(); P[n] = V(); R[n] = V(); if (!(n in at)) throw Error('no track ' + n); }
    const l = Q(), was = Q();
    for (let f = 0; f < c.n; f++) {
      for (const n of order) {
        const i = (f * B + at[n]) * 4, up = PARENT[n]; l.fromArray(c.q, i).normalize(); up ? W[n].copy(W[up]).multiply(l) : W[n].copy(l); M[n].copy(W[n]).multiply(after[n]);
        if (up) { P[n].copy(his[n]).applyQuaternion(W[up]).add(P[up]); R[n].copy(own[n]).applyQuaternion(M[up]).add(R[up]); l.copy(M[up]).invert().multiply(M[n]); }
        else { P[n].fromArray(c.hips, f * 3); R[n].copy(P[n]).sub(master.Hips.p).multiplyScalar(size); R[n].y += master.Hips.p.y * size; R[n].x += mine.Hips.p.x; R[n].z += mine.Hips.p.z; l.copy(hipsUp).multiply(M[n]); }
        if (f && was.fromArray(q, i - B * 4).dot(l) < 0) l.set(-l.x, -l.y, -l.z, -l.w); l.toArray(q, i);
      }
      const lift = low(P, master) * size - low(R, mine); one.copy(R.Hips); one.y += lift; one.applyQuaternion(hipsUp).toArray(hips, f * 3);
    }
    return { ...c, q, hips };
  }
  const hand = Q().copy(mine.RightHand.q).invert().multiply(fix.RightHand.clone().invert()).multiply(master.RightHand.q);
  return { size, clip, edge: v => V().fromArray(v).applyQuaternion(hand).toArray() };
}
