import * as THREE from 'three';
import { animateTroll } from './trollMotion.js';
import { animateTyrant } from './fire/tyrantMotion.js';      // FIRE
import { animateFireBody } from './fire/fireMotion.js';      // FIRE
import { animateSculpt } from './boss/sculptMotion.js';   // NEW LOOKS
import { fistOf } from './weapons.js';
import { fistFor } from './data/grips.js';

// Local +Z follows the existing locked aim direction.
export function addBow(body, wood) {
  const bow = new THREE.Group();
  const limb = new THREE.Mesh(new THREE.TorusGeometry(.56, .045, 6, 20, Math.PI), wood);
  limb.rotation.x = Math.PI / 2;
  const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-.56, 0, 0), new THREE.Vector3(), new THREE.Vector3(.56, 0, 0)
  ]), new THREE.LineBasicMaterial({ color: 0xffedcd }));
  const bolt = new THREE.Mesh(new THREE.ConeGeometry(.065, .88, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .36, .16) }));
  bolt.rotation.x = Math.PI / 2;
  bow.add(limb, string, bolt);
  body.add(bow);
  return (draw, recoil, aiming) => {
    bow.position.set(-.28 + .28 * draw, 1.1, .38 + .35 * draw - .18 * recoil);
    bow.rotation.z = .95 * (1 - draw);
    string.geometry.attributes.position.setZ(1, -.52 * draw);
    string.geometry.attributes.position.needsUpdate = true;
    bolt.visible = aiming;
    bolt.position.z = .44 - .52 * draw;
  };
}

export function animateAttack(e, distance, jumping, time, dt) {
  const active = e.stun <= 0 && !jumping;
  const hit = active ? Math.min(1, e.swing * 5) ** 2 : 0;
  // Anticipate the first strike during approach and later strikes on cooldown.
  const approach = Math.max(0, distance - e.def.reach) / e.spd;
  const wind = active && !e.def.ranged && !hit
    ? THREE.MathUtils.smoothstep(.36 - Math.max(approach, e.atk), 0, .36) : 0;
  const draw = e.aim > 0 ? THREE.MathUtils.smoothstep(1 - e.aim, 0, .88) : 0;

  if (e.crab) {
    // Crimson Crab model: its run clip plays while it walks, fast and flailing while flipped.
    if (e.crabMdl && e.def.rig === 'clips') { animateClips(e, e.crabMdl, e.flip > 0 ? 0 : wind, e.flip > 0 ? 0 : hit, dt); return; }   // NEW LOOKS: his own clips
    if (e.crabMdl) { const r = e.crabMdl.run; if (r) r.timeScale = e.flip > 0 ? 2.4 : e.mv ? e.spd / 1.6 : 0; e.crabMdl.mixer.update(dt); }
    e.crab.rotation.x = .14 * hit - .1 * wind;
    e.crab.position.z = .24 * hit - .12 * wind;
    e.claws.forEach((claw, i) => {
      const open = e.flip > 0 ? .6 + .4 * Math.sin(time * 20) : wind;
      claw.rotation.y = (i ? 1 : -1) * (.55 * wind - .82 * hit);
      claw.rotation.x = -.55 * open;
      claw.position.z = .75 + .32 * hit;
      claw.userData.top.rotation.x = -.85 * open;
      claw.userData.top.position.y = .18 + .15 * open;
    });
    return;
  }
  if (e.arm) {
    e.arm.rotation.x = Math.sin(time * 6 + e.ph) * .2 - wind + 1.15 * hit + draw;
    return;
  }
  const model = e.mdl;
  if (!model) return;
  if (e.def.rig === 'puppet') { model.play?.(e, dt); return; }   // LAND: js/land/foes/
  if (e.def.rig === 'sculpt') { animateSculpt(e, distance, dt); return; }   // NEW LOOKS
  if (e.def.rig === 'troll') { animateTroll(e, dt); return; }
  if (e.def.rig === 'tyrant') { animateTyrant(e, dt); return; }                                   // FIRE
  if (e.def.rig === 'scuttle' || e.def.rig === 'float') { animateFireBody(e, wind, hit, dt, time); return; }   // FIRE
  if (e.def.rig === 'clips') { animateClips(e, model, wind, hit, dt); return; }
  const { body, mixer, run, arm, rest, bow } = model;
  // Restore the sampled pose before advancing even when the run clip is paused.
  if (arm) arm.quaternion.copy(rest);
  if (run) run.timeScale = e.mv ? e.spd / 3.2 : 0;
  mixer.update(dt);
  if (arm) {
    rest.copy(arm.quaternion);
    arm.rotateX(.83 * wind - .95 * hit + .42 * draw);
    arm.rotateZ(.51 * wind - .4 * hit);
  }
  if (bow) {
    bow(draw, hit, e.aim > 0);
    body.rotation.x = -.12 * draw - .22 * hit;
  } else {
    body.rotation.set(.32 * hit - .13 * wind, .56 * wind - .62 * hit, -.12 * wind);
    body.position.z = .27 * hit - .09 * wind;
  }
}

// Enemies whose model has its own clips (rig:'clips'): Idle when still, Running while moving, Attack when it swings.
function animateClips(e, model, wind, hit, dt) {
  const { acts, mixer } = model;
  if (model.now === undefined) { mixer.stopAllAction(); model.now = null; }
  // FIRE: a spawn taunt plays once first (e.hold keeps the enemy still meanwhile, js/main.js)
  if (e.def.tauntOnSpawn && acts.taunt && !model.taunted) { model.taunted = true; e.hold = Math.min(2.4, acts.taunt.getClip().duration / 1.6);
    acts.taunt.reset(); acts.taunt.setLoop(THREE.LoopOnce); acts.taunt.clampWhenFinished = true; acts.taunt.timeScale = 1.6; acts.taunt.play(); model.now = 'taunt'; }
  if (model.now === 'taunt' && e.hold > 0) { mixer.update(dt); holdGrip(e, model); return; }
  const aiming = e.def.ranged && e.aim > 0;   // FIRE: ranged enemies with a throw clip play it while they aim
  let want = e.flip > 0 && acts.flipped ? 'flipped' : (wind > 0 || hit > 0 || aiming) && acts.attack ? 'attack' : e.mv ? (acts.running ? 'running' : 'walking') : (acts.idle ? 'idle' : 'running');
  // NEW LOOKS: a swing or throw plays to its end when the enemy stands still, instead of stopping right after the hit
  if (e.def.finish && model.now === 'attack' && want !== 'attack' && !e.mv && e.stun <= 0 && acts.attack.isRunning()) want = 'attack';
  if (model.now !== want) {
    let next = acts[want]; const prev = model.now && acts[model.now];
    // FIRE: every Nth swing is the big ground slam instead (slamEvery on the enemy)
    if (want === 'attack' && acts.slam && e.def.slamEvery) { model.atkN = (model.atkN || 0) + 1; if (model.atkN % e.def.slamEvery === 0) next = acts.slam; }
    if (prev && prev !== next) prev.fadeOut(.15);
    if (next) {
      next.reset(); next.setLoop(want === 'attack' ? THREE.LoopOnce : THREE.LoopRepeat); next.clampWhenFinished = true; next.play();
      next.fadeIn(.15);
      // speed the attack up to fit the enemy's swing timing (ranged: the throw releases as the shot fires)
      if (want === 'attack') next.timeScale = aiming && e.def.releaseAt ? e.def.releaseAt / Math.max(.3, e.aim)
        : Math.max(1, next.getClip().duration / Math.max(.4, e.def.atkCd * .8));
    }
    model.now = want;
  }
  if (want === 'running' && acts.running) acts.running.timeScale = e.def.stride ? Math.min(1.7, Math.max(.75, e.spd / e.def.stride)) : e.spd / 3.6;
  if (want === 'idle' && e.def.idleSpeed) acts.idle.timeScale = e.def.idleSpeed;   // a slowed walk stands in for a missing Idle clip
  mixer.update(dt);
  holdGrip(e, model);
}
// FIRE: enemies holding a weapon (e.def.weapon) close their hand around it after the animation
function holdGrip(e, model) {
  if (!e.def.weapon) return;
  const f = model.fist ??= fistOf(model.body, 'Right');
  f?.apply(fistFor(e.def.weapon, e.def.model));
}
