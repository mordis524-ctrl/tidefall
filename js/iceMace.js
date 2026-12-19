// The Frost Troll's ice mace: a frozen haft with a jagged crystal head. Built in code so it can be recolored and resized.
// Local +Y runs from the bottom of the haft (0) to the top of the head. The grip is at y = GRIP.
import * as THREE from 'three';
import { toonOf, glowMat, outline } from './core.js';

export const GRIP = 0.42;   // where the hand holds it, measured from the bottom of the haft
export const LENGTH = 1.75; // total length, in the troll's own model units

export function buildIceMace({ ice = '#bfe9ff', deep = '#4aa8de', haft = '#56677d', glow = [.5, 1.7, 2.3] } = {}) {
  const g = new THREE.Group();
  const mat = (c, rough = .35) => toonOf(new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: .05 }));
  const iceM = mat(ice, .2), deepM = mat(deep, .3), haftM = mat(haft, .7), frostM = mat('#eef9ff', .5);

  // haft with frost wraps around the grip
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.062, .075, 1.25, 8), haftM);
  shaft.position.y = .625; g.add(shaft);
  for (const y of [.24, .34, .5, .6]) {
    const wrap = new THREE.Mesh(new THREE.TorusGeometry(.082, .022, 6, 12), frostM);
    wrap.rotation.x = Math.PI / 2; wrap.position.y = y; g.add(wrap);
  }
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(.1), deepM);
  pommel.scale.set(1, 1.2, 1); pommel.position.y = 0; g.add(pommel);

  // the head: a big faceted ice block, a collar, and spikes in every direction
  const head = new THREE.Group(); head.position.y = 1.25; g.add(head);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.16, .12, .12, 8), frostM);
  collar.position.y = -.02; head.add(collar);
  const block = new THREE.Mesh(new THREE.OctahedronGeometry(.3), iceM);
  block.scale.set(1.15, 1.2, 1.15); block.position.y = .3; head.add(block);
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(.17), glowMat(...glow));
  core.position.y = .3; head.add(core);
  const spikeGeo = new THREE.ConeGeometry(.11, .5, 5);
  const dirs = [
    [0, 1, 0, .78], [1, .25, 0, .5], [-1, .25, 0, .5], [0, .25, 1, .5], [0, .25, -1, .5],
    [.7, .8, .7, .42], [-.7, .8, -.7, .42], [.7, .8, -.7, .42], [-.7, .8, .7, .42]
  ];
  dirs.forEach(([x, y, z, len], i) => {
    const s = new THREE.Mesh(spikeGeo, i % 2 ? deepM : iceM);
    const d = new THREE.Vector3(x, y, z).normalize();
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    s.scale.set(1, len / .5, 1);
    s.position.copy(d).multiplyScalar(.34 + len * .22).add(new THREE.Vector3(0, .3, 0));
    head.add(s);
  });
  g.userData.core = core;
  outline(g, .02);
  return g;
}

// ---- holding the mace ----
// The troll's rig turns its hands every which way, so the mace is not simply glued to the hand's own axes.
// Each frame we pick where the head should point (in the troll's own space) and turn the mace to match.
const UP = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
const CARRY = V(0, .55, .85);
// Directions for the Attack clip (2.8 s): raise, hold overhead, slam into the ground in front, recover.
const ATTACK = [[0, CARRY], [.45, V(0, 1, .25)], [.85, V(0, .85, .55)], [1.1, V(0, -.15, 1)], [1.8, V(0, -.15, 1)], [2.3, CARRY], [2.8, CARRY]];
export function maceDirection(clipName, time) {
  if (clipName !== 'attack') return CARRY;
  for (let i = 1; i < ATTACK.length; i++) {
    if (time <= ATTACK[i][0]) {
      const [t0, a] = ATTACK[i - 1], [t1, b] = ATTACK[i], k = (time - t0) / (t1 - t0 || 1), s = k * k * (3 - 2 * k);
      return a.clone().lerp(b, s).normalize();
    }
  }
  return CARRY;
}
// body = the model's root group; size = how big the mace is in the model's own units (1.4 is a big club on this troll)
export function attachIceMace(body, size = 1.4, colors) {
  const bone = body.getObjectByName('mixamorigRightHand');
  if (!bone) return null;
  body.updateMatrixWorld(true);
  const mace = buildIceMace(colors);
  mace.position.y = -GRIP;
  const pivot = new THREE.Group();
  pivot.add(mace);
  const ps = body.getWorldScale(new THREE.Vector3()).x;
  const ws = bone.getWorldScale(new THREE.Vector3()).x / ps;
  pivot.scale.setScalar(size / ws);
  bone.add(pivot);
  return { pivot, bone, body, mace };
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), dv = new THREE.Vector3();
export function aimIceMace(att, dirInBody) {
  if (!att) return;
  att.body.updateMatrixWorld(true);
  att.body.getWorldQuaternion(qa);
  att.bone.getWorldQuaternion(qb).invert();
  dv.copy(dirInBody).applyQuaternion(qa).applyQuaternion(qb);
  att.pivot.quaternion.setFromUnitVectors(UP, dv);
  att.mace.userData.core.rotation.y += .02;
}
