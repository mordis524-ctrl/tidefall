// WEAPONS: the "glue spot" rule.
// 1. Every weapon model gets a grip point found automatically: its long axis is the blade or shaft, the widest
//    slice near one end is the crossguard (or axe head / mace head), and the grip sits on the handle just past it.
// 2. Every hero hand gets a palm point found from its finger bones (between the wrist and the knuckles), and
//    the direction a held handle runs through a closed fist (from the little finger toward the index finger).
// 3. The weapon's grip is glued to the palm, blade pointing out of the thumb side of the fist.
// A weapon can override the automatic grip with grip: [x, y, z] and dir: [x, y, z] in its own units.
import * as THREE from 'three';
import { gltfLoader } from './models.js';
import { toonOf, outline } from './core.js';

export const WEAPONS = {
  oathblade: { name: 'Emerald Oathblade', url: 'assets/models/oathblade.glb', length: 1.2, glow: 0x262626 },
};

const protos = {};   // id -> Promise of { obj (grip at origin, blade along +Y), length }

export function findGrip(root) {
  const pts = []; root.updateMatrixWorld(true); const v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).clone()); });
  const box = new THREE.Box3().setFromPoints(pts), size = box.getSize(new THREE.Vector3());
  const ax = size.x >= size.y && size.x >= size.z ? 'x' : size.y >= size.z ? 'y' : 'z', others = ['x', 'y', 'z'].filter(a => a !== ax);
  const lo = box.min[ax], len = size[ax], N = 24, mn = [], mx = [];
  for (let i = 0; i < N; i++) { mn.push([1e9, 1e9]); mx.push([-1e9, -1e9]); }
  for (const q of pts) { const b = Math.min(N - 1, Math.floor((q[ax] - lo) / len * N)); for (let k = 0; k < 2; k++) { mn[b][k] = Math.min(mn[b][k], q[others[k]]); mx[b][k] = Math.max(mx[b][k], q[others[k]]); } }
  const w = mn.map((m, i) => Math.max(0, mx[i][0] - m[0]) + Math.max(0, mx[i][1] - m[1]));
  let bi = 0; for (let i = 0; i < N; i++) if ((i < N * .4 || i >= N * .6) && w[i] > w[bi]) bi = i;
  const hiltLow = bi < N / 2, guardPos = lo + (bi + .5) / N * len, endPos = hiltLow ? lo : lo + len;
  const grip = box.getCenter(new THREE.Vector3()); grip[ax] = guardPos + (endPos - guardPos) * .45;
  const dir = new THREE.Vector3(); dir[ax] = hiltLow ? 1 : -1;
  return { grip, dir, length: len };
}

function loadProto(id) {
  if (protos[id]) return protos[id];
  const def = WEAPONS[id];
  protos[id] = gltfLoader.loadAsync(def.url).then(g => {
    const m = g.scene;
    m.traverse(o => {
      if (!o.isMesh) return;
      if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
      o.material = toonOf(o.material); if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set(def.glow ?? 0x262626); }
      o.castShadow = true;
    });
    const G = findGrip(m);
    const grip = def.grip ? new THREE.Vector3(...def.grip) : G.grip, dir = def.dir ? new THREE.Vector3(...def.dir).normalize() : G.dir;
    // normalize: grip at the origin, blade along +Y, 1 unit long
    const inner = new THREE.Group(); inner.add(m); m.position.sub(grip);
    const norm = new THREE.Group(); norm.add(inner);
    inner.quaternion.setFromUnitVectors(dir, new THREE.Vector3(0, 1, 0));
    norm.scale.setScalar(1 / G.length);
    outline(norm, .012);
    return { obj: norm, length: def.length };
  });
  return protos[id];
}

// Where a closed fist holds a handle, in the hand bone's own space: { palm, through }.
// palm = 55% of the way from the wrist to the middle knuckle; through = little-finger knuckle toward index knuckle.
function handFrame(hand, side) {
  const get = n => hand.getObjectByName('mixamorig' + side + 'Hand' + n);
  const mid = get('Middle1'), idx = get('Index1'), pinky = get('Pinky1');
  const palm = new THREE.Vector3(), through = new THREE.Vector3(1, 0, 0);
  if (mid) palm.copy(mid.position).multiplyScalar(.55);
  if (idx && pinky) through.copy(idx.position).sub(pinky.position).normalize();
  return { palm, through };
}

// Glue a weapon into a hero's hand. root = the model group (its scale doesn't matter), side = 'Right' or 'Left'.
// Returns the pivot (or null while the weapon is still loading; it appears as soon as it loads).
export function equipWeapon(root, id, side = 'Right') {
  const hand = root.getObjectByName('mixamorig' + side + 'Hand'); if (!hand || !WEAPONS[id]) return null;
  const pivot = new THREE.Group(); pivot.userData.weapon = id; hand.add(pivot);
  loadProto(id).then(({ obj, length }) => {
    if (!pivot.parent) return;   // hero changed while loading
    root.updateMatrixWorld(true);
    const rootScale = root.getWorldScale(new THREE.Vector3()).x, handScale = hand.getWorldScale(new THREE.Vector3()).x / rootScale;
    const { palm, through } = handFrame(hand, side);
    pivot.position.copy(palm);
    pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), through);
    pivot.scale.setScalar(length / handScale);
    pivot.add(obj.clone(true));
  }).catch(err => console.warn('Weapon failed to load:', id, err));
  return pivot;
}
