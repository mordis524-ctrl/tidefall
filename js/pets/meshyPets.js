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
import { toonOf, camera } from '../core.js';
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

// Pet outline: thinner than the heroes', thinner again when the camera is far, and a dark tint instead of black.
// (The shared outline is one fixed pixel width at every distance, which swallows a small pet's details.)
function petOutline(inst, line) {
  const uniform = { value: .002 };
  const mat = new THREE.MeshBasicMaterial({ color: line, side: THREE.BackSide });
  mat.onBeforeCompile = sh => {
    sh.uniforms.olW = uniform;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW;').replace('#include <project_vertex>', `#include <project_vertex>
  vec4 olN=projectionMatrix*vec4(normalize(normalMatrix*objectNormal),0.0);
  if(dot(olN.xy,olN.xy)>1e-8) gl_Position.xy+=normalize(olN.xy)*olW*gl_Position.w;`);
  };
  const list = [];
  inst.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) list.push(o); });
  for (const m of list) {
    const o = m.clone(); o.material = mat; o.userData.ol = true; o.castShadow = false; o.raycast = () => {};
    o.frustumCulled = false; o.bind(m.skeleton, m.bindMatrix); m.parent.add(o);
  }
  return uniform;
}
const OL_NEAR = .0022, OL_REF = 16, OL_MIN = .0006, OL_MAX = .003;

const AXIS = new THREE.Vector3(0, 0, 1), UP = new THREE.Vector3(0, 1, 0), SIDE = new THREE.Vector3(1, 0, 0);
const qA = new THREE.Quaternion(), qP = new THREE.Quaternion(), qI = new THREE.Quaternion(), qW = new THREE.Quaternion();

export async function createMeshyPet(id) {
  const { def, scene, clips, scale, lift } = await prepare(id);
  const inst = SkeletonUtils.clone(scene);
  const holder = new THREE.Group();          // turns the model so it faces +Z and sits on the ground
  holder.rotation.y = def.yaw; holder.scale.setScalar(scale); holder.position.y = lift;
  holder.add(inst);
  const body = new THREE.Group(); body.add(holder);   // hover bob and lean go here
  const root = new THREE.Group(); root.add(body);
  const olW = petOutline(inst, def.line || '#2a1a22');

  let t = 0, mixer = null, walk = null, idle = null, wasMoving = null, flap = 0;
  const phase = Math.random() * 6.28;              // so two pets of one kind do not move in step
  const find = n => inst.getObjectByName(n);
  const headBones = (def.head || []).map(find).filter(Boolean);
  const tailBones = (def.tail || []).map(find).filter(Boolean);
  const chains = [];
  if (def.kind === 'walker') {
    mixer = new THREE.AnimationMixer(inst);
    const clip = n => clips.find(c => c.name.toLowerCase() === n);
    walk = mixer.clipAction(clip('walking')); idle = mixer.clipAction(clip('idle'));
    idle.play();
  } else {
    inst.updateMatrixWorld(true);
    for (const [side, names] of Object.entries(def.wings)) {
      const bones = names.map(n => inst.getObjectByName(n)).filter(Boolean);
      chains.push({ sign: side === 'left' ? 1 : -1, bones, rest: bones.map(b => b.quaternion.clone()) });
    }
  }

  // Turn a bone about the pet's forward axis, whatever the bone's own axes are (Meshy bones are not axis-aligned).
  function turn(bone, rest, angle, axis = AXIS) {
    bone.parent.updateWorldMatrix(true, false);
    bone.parent.getWorldQuaternion(qP);
    inst.getWorldQuaternion(qI);
    qW.copy(qI).invert().multiply(qP);                    // parent orientation in the model's own space
    qA.setFromAxisAngle(axis, angle);
    bone.quaternion.copy(qW).invert().multiply(qA).multiply(qW).multiply(rest);
  }

  // Small extra movement on top of the pose: the head looks around and nods, the tail sways.
  // `moving` shrinks the look-around and adds a step nod. Bones are turned about the pet's own up and side axes.
  const lifeBones = [...headBones, ...tailBones], clean = lifeBones.map(b => b.quaternion.clone());
  function unlife() { lifeBones.forEach((b, i) => b.quaternion.copy(clean[i])); }   // undo last frame's sway before the pose is rebuilt
  function life(moving) {
    lifeBones.forEach((b, i) => clean[i].copy(b.quaternion));
    if (headBones.length) {
      const look = moving ? .05 * Math.sin(t * 5 + phase) : .2 * Math.sin(t * .9 + phase) + .08 * Math.sin(t * 2.3 + phase * 2);
      const nod = moving ? .06 * Math.sin(t * 9 + phase) : .05 * Math.sin(t * 1.4 + phase);
      const fix = def.headYaw || 0, wSum = headBones.reduce((a, _, i) => a + (i + 1) / headBones.length, 0);
      headBones.forEach((b, i) => {
        const w = (i + 1) / headBones.length;          // the head moves more than the neck
        const base = b.quaternion.clone();
        // headYaw straightens a head the animation bakes turned to one side (spread over neck and head).
        turn(b, base, look * w * .6 + fix * w / wSum, UP);
        turn(b, b.quaternion.clone(), nod * w * .6, SIDE);
      });
    }
    tailBones.forEach((b, i) => {
      const w = [.5, .8, 1, 1][i] ?? 1;
      turn(b, b.quaternion.clone(), w * (moving ? .3 : .22) * Math.sin(t * (moving ? 7 : 2.2) - i * .7 + phase), UP);
    });
  }

  function update(dt, moving) {
    t += dt;
    unlife();
    olW.value = Math.min(OL_MAX, Math.max(OL_MIN, OL_NEAR * OL_REF / Math.max(2, camera.position.distanceTo(root.position))));
    if (mixer) {
      if (moving !== wasMoving) {
        const [from, to] = moving ? [idle, walk] : [walk, idle];
        to.reset().play(); to.crossFadeFrom(from, .2, false);
        wasMoving = moving;
      }
      mixer.update(dt);
      life(moving);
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
    life(moving);
  }
  function dispose() {
    root.traverse(o => { if (o.isMesh && o.userData.ol) o.geometry.dispose(); });
    root.removeFromParent();
  }
  return { root, update, dispose, def };
}
