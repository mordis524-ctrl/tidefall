// IDLE ARMS: lowers a hero model's upper arms toward the hips while it idles. Meshy's Idle_4 keeps the arms half
// raised (it reads like an A pose); this turns each upper arm around the body's forward axis, after the animation,
// so the clip's own sway and head turns stay. Set per model in js/models.js: idleArms: { down: degrees, min: degrees, spread: degrees }
// (min = how close to hanging straight down an arm may get; spread = turn the arms that many degrees out from the
// body, so the hands and a big weapon don't sink into the hips and legs).
// weight 0..1 = how much the idle shows right now (fades out as the hero runs, swings or casts).
import * as THREE from 'three';
import { MODELS } from '../models.js';

const fwd = new THREE.Vector3(), right = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), axis = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0), MIN_DEG = 12;   // default: never closer than 12 deg to straight down (clear of the hips)
const pq = new THREE.Quaternion(), rq = new THREE.Quaternion(), rootQ = new THREE.Quaternion();

export function idleArms(body, weight) {
  const cfg = MODELS[body?.userData?.modelKey]?.idleArms, deg = cfg?.down, MIN = THREE.MathUtils.degToRad(cfg?.min ?? MIN_DEG);
  if ((!deg && !cfg?.spread) || weight <= .001) return;
  const bones = body.userData.idleArmBones ??= ['Left', 'Right'].map(s => {
    let arm = null, fore = null;
    body.traverse(o => { if (o.isBone && !arm && new RegExp(s + 'Arm$').test(o.name)) arm = o; if (o.isBone && !fore && new RegExp(s + 'ForeArm$').test(o.name)) fore = o; });
    return arm && fore ? { arm, fore } : null;
  }).filter(Boolean);
  body.updateMatrixWorld(true);
  body.getWorldQuaternion(rootQ); fwd.set(0, 0, 1).applyQuaternion(rootQ); right.set(1, 0, 0).applyQuaternion(rootQ);
  body.getWorldPosition(c);
  const want = THREE.MathUtils.degToRad(deg || 0) * Math.min(1, weight);
  const spread = THREE.MathUtils.degToRad(cfg.spread || 0) * Math.min(1, weight);
  for (const { arm, fore } of bones) {
    arm.getWorldPosition(a); fore.getWorldPosition(b); b.sub(a);              // shoulder -> elbow
    const side = Math.sign(right.dot(a.clone().sub(c))) || 1;                 // which side of the body this arm is on
    axis.crossVectors(fwd, right.clone().multiplyScalar(side));
    const s = axis.y > 0 ? -1 : 1;                                            // the turn that swings an outstretched arm down
    // how far the elbow is out from hanging straight down, sideways only (the clip's forward/back swing is left alone)
    const out = Math.atan2(Math.max(0, side * b.dot(right)), Math.max(1e-4, b.dot(DOWN)));
    // lower a raised arm (down), or push a hanging arm out (spread) so it and the weapon clear the hips and legs
    const ang = Math.min(want, Math.max(0, out - MIN)) - spread;
    if (Math.abs(ang) <= 1e-4) continue;
    rq.setFromAxisAngle(fwd, s * ang);
    arm.parent.getWorldQuaternion(pq);
    arm.quaternion.premultiply(pq.clone().invert().multiply(rq).multiply(pq)); // world turn, written in the parent's space
  }
  body.updateMatrixWorld(true);
}
