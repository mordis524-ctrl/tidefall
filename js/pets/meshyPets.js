// Loads the Meshy pet models and animates them.
//   const pet = await createMeshyPet('raven');   // pet.root: add to the scene; +Z is forward
//   pet.update(dt, moving);                       // every frame
//   pet.dispose();
// Walkers (fox, Reef Prince, Diamond Digger) play the model's own Walking and Idle clips and blend between them.
// Flyers (Atlas Owl, Raven) have a skeleton but no clips, so the code flaps the wings, bobs the body while hovering
// and leans forward when moving.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { toonOf, outlineSkinned } from '../core.js';
import { MESHY_PETS } from '../data/meshyPets.js';

const loader = new GLTFLoader();
const defs = new Map();   // id -> promise of the prepared model (loaded once, cloned for each pet)

function prepare(id) {
  const def = MESHY_PETS[id];
  if (!def) throw new RangeError('Unknown Meshy pet ' + id);
  if (!defs.has(id)) {
    defs.set(id, loader.loadAsync(def.file).then(g => {
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        o.material = toonOf(o.material);
        if (o.material.map) { o.material.emissiveMap = o.material.map; o.material.emissive.set(def.glow); }
        o.castShadow = true; o.frustumCulled = false; o.raycast = () => {};
      });
      const box = new THREE.Box3().setFromObject(g.scene);
      const scale = def.height / (box.max.y - box.min.y);
      return { scene: g.scene, clips: g.animations, scale, lift: -box.min.y * scale };
    }));
  }
  return defs.get(id).then(p => ({ def, ...p }));
}

const AXIS = new THREE.Vector3(0, 0, 1);
const qA = new THREE.Quaternion(), qP = new THREE.Quaternion(), qI = new THREE.Quaternion(), qW = new THREE.Quaternion();

export async function createMeshyPet(id) {
  const { def, scene, clips, scale, lift } = await prepare(id);
  const inst = SkeletonUtils.clone(scene);
  const holder = new THREE.Group();          // turns the model so it faces +Z and sits on the ground
  holder.rotation.y = def.yaw; holder.scale.setScalar(scale); holder.position.y = lift;
  holder.add(inst);
  const body = new THREE.Group(); body.add(holder);   // hover bob and lean go here
  const root = new THREE.Group(); root.add(body);
  outlineSkinned(inst);

  let t = 0, mixer = null, walk = null, idle = null, wasMoving = null, flap = 0;
  const chains = [];
  if (def.kind === 'walker') {
    mixer = new THREE.AnimationMixer(inst);
    const find = n => clips.find(c => c.name.toLowerCase() === n);
    walk = mixer.clipAction(find('walking')); idle = mixer.clipAction(find('idle'));
    idle.play();
  } else {
    inst.updateMatrixWorld(true);
    for (const [side, names] of Object.entries(def.wings)) {
      const bones = names.map(n => inst.getObjectByName(n)).filter(Boolean);
      chains.push({ sign: side === 'left' ? 1 : -1, bones, rest: bones.map(b => b.quaternion.clone()) });
    }
  }

  // Turn a bone about the pet's forward axis, whatever the bone's own axes are (Meshy bones are not axis-aligned).
  function turn(bone, rest, angle) {
    bone.parent.updateWorldMatrix(true, false);
    bone.parent.getWorldQuaternion(qP);
    inst.getWorldQuaternion(qI);
    qW.copy(qI).invert().multiply(qP);                    // parent orientation in the model's own space
    qA.setFromAxisAngle(AXIS, angle);
    bone.quaternion.copy(qW).invert().multiply(qA).multiply(qW).multiply(rest);
  }

  function update(dt, moving) {
    t += dt;
    if (mixer) {
      if (moving !== wasMoving) {
        const [from, to] = moving ? [idle, walk] : [walk, idle];
        to.reset().play(); to.crossFadeFrom(from, .2, false);
        wasMoving = moving;
      }
      mixer.update(dt);
      return;
    }
    // Flyers: flap faster and wider while travelling, slow and gentle while hovering.
    flap += dt * (moving ? 11 : 4.2);
    const amp = moving ? .6 : .3;
    body.position.y = def.hover + .07 * Math.sin(t * 2.1) + (moving ? .04 * Math.sin(flap * 2) : 0);
    body.rotation.x += ((moving ? .16 : 0) - body.rotation.x) * Math.min(1, dt * 6);
    // Positive angle lowers the wings. Outer bones follow a little behind the shoulder, so the wing bends.
    for (const c of chains) {
      c.bones.forEach((b, i) => {
        const up = amp * Math.sin(flap - i * .7) * [1, .6, .35][i];
        turn(b, c.rest[i], c.sign * (.12 - up));
      });
    }
  }
  function dispose() {
    root.traverse(o => { if (o.isMesh && o.userData.ol) o.geometry.dispose(); });
    root.removeFromParent();
  }
  return { root, update, dispose, def };
}
