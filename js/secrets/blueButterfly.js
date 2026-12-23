// THE BLUE BUTTERFLY (Dec 20, owner): a secret. A glowing blue butterfly that always lives somewhere quiet in town and,
// now and then, shows up in a combat zone. It flutters about its spot, rests on the ground with slow wingbeats, startles
// and flies off when the hero comes close or clicks it, and in combat zones drifts away after a while.
// It DOES NOTHING yet: clicking it only startles it and calls hooks.touched() (empty for now). The secret behind it is
// still to be decided by the owner, so nothing here is saved and no UI mentions it.
//   const bf = createBlueButterfly({ scene, groundY, walkable, zone, isTown, hooks });
//   bf.update(dt, heroPos)   bf.hitAt(clientX, clientY, camera)  (true = the click was on it)   bf.remove()
import { raise } from '../land/lift.js';
import * as THREE from 'three';
import { makeButterfly } from '../fx/butterflyLook.js';

export const BUTTERFLY = {
  zoneChance: 1 / 6,        // chance it is somewhere in a combat zone when you arrive
  stayZoneSeconds: [45, 80],// in combat zones it drifts away after this long
  wanderM: 3.2,             // how far it roams around its spot
  startleM: 2.4,            // the hero this close makes it fly off
  clickPx: 30,              // a click this close to it on screen counts as a click on it
};
const R = (a, b) => a + Math.random() * (b - a);

// Where it lives: in town, by the back-left blossom tree (a quiet corner few people walk to); in a combat zone, near a
// random flower, crystal or tree away from where you arrive. Returns [x, z] or null.
function homeFor(zone, isTown, walkable) {
  const P = zone.pieces || [];
  const pick = types => P.filter(p => types.includes(p.type) && Number.isFinite(p.x) && Number.isFinite(p.z));
  if (isTown) {
    const trees = pick(['blossomTree']).filter(p => p.x < 0).sort((a, b) => a.z - b.z);
    const t = trees[0]; if (t) for (let k = 0; k < 12; k++) { const a = k * .52, d = 2.4 + k * .15, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; if (walkable(x, z)) return [x, z]; }
  }
  const [sx, sz] = zone.playerStart || [0, 0];
  const spots = pick(['blossomTree', 'glowFlora', 'crystalCluster', 'grassAndFlowers', 'keepGlow', 'townFlowerBed']).filter(p => Math.hypot(p.x - sx, p.z - sz) > 8);
  for (let k = 0; k < 30; k++) {
    const p = spots.length ? spots[Math.floor(Math.random() * spots.length)] : { x: R(-12, 12), z: R(-12, 12) };
    const x = p.x + R(-2.5, 2.5), z = p.z + R(-2.5, 2.5);
    if (walkable(x, z) && Math.hypot(x - sx, z - sz) > 6) return [x, z];
  }
  return null;
}

export function createBlueButterfly({ scene, groundY, walkable, zone, isTown, hooks = {} }) {
  const here = isTown || (zone.kind === 'combat' && Math.random() < BUTTERFLY.zoneChance) || new URLSearchParams(location.search).has('butterfly');
  const home = here ? homeFor(zone, isTown, walkable) : null;
  if (!home) return { update() {}, hitAt: () => false, remove() {}, get here() { return false; } };

  const b = makeButterfly({ size: .68 });
  const pos = new THREE.Vector3(home[0], groundY(home[0], home[1]) + 1.4, home[1]), vel = new THREE.Vector3();
  b.root.position.copy(pos); scene.add(b.root);
  let gone = false, state = 'fly', timer = R(2, 4), target = new THREE.Vector3(), life = isTown ? Infinity : R(...BUTTERFLY.stayZoneSeconds), fade = 1, t = 0;
  const pickTarget = (perch = false) => {
    for (let k = 0; k < 8; k++) {
      const a = R(0, 6.283), d = R(.6, BUTTERFLY.wanderM), x = home[0] + Math.cos(a) * d, z = home[1] + Math.sin(a) * d;
      if (!walkable(x, z)) continue;
      target.set(x, groundY(x, z) + (perch ? .32 : R(.9, 2.2)), z); return;
    }
    target.set(home[0], groundY(home[0], home[1]) + 1.2, home[1]);
  };
  pickTarget();
  const tmp = new THREE.Vector3(), scr = new THREE.Vector3();
  function startle(away) {
    state = 'flee'; timer = R(2.2, 3.2);
    const a = away ? Math.atan2(pos.z - away.z, pos.x - away.x) + R(-.6, .6) : R(0, 6.283);
    target.set(pos.x + Math.cos(a) * 5, pos.y + R(1.5, 2.6), pos.z + Math.sin(a) * 5);
  }
  return {
    get here() { return true; }, get pos() { return pos; },   // pos: for automated checks
    update(dt, hero) {
      if (gone) return;
      t += dt;
      if (hero && state !== 'flee' && state !== 'leave' && Math.hypot(hero.x - pos.x, hero.z - pos.z) < BUTTERFLY.startleM) startle(hero);
      if ((life -= dt) <= 0 && state !== 'leave') { state = 'leave'; target.set(pos.x + R(-4, 4), pos.y + 9, pos.z - 6); }
      timer -= dt;
      let flap = 9, open = .3, speed = 1.3;
      if (state === 'rest') {
        flap = 0; open = .55 + .35 * Math.max(0, Math.sin(t * 1.4));   // resting: wings slowly open and close
        if (timer <= 0) { state = 'fly'; pickTarget(); timer = R(3, 6); }
      } else {
        if (state === 'flee') { speed = 3.2; flap = 13; if (timer <= 0) { state = 'fly'; pickTarget(); timer = R(3, 6); } }
        if (state === 'leave') { speed = 2; flap = 11; fade -= dt * .25; if (fade <= 0) { gone = true; b.dispose(); return; } }
        tmp.copy(target).sub(pos); const d = tmp.length();
        if (state === 'fly' && (d < .25 || timer <= 0)) {
          if (Math.random() < .35) { state = 'perch'; pickTarget(true); }
          else { pickTarget(); timer = R(3, 6); }
        }
        if (state === 'perch' && d < .12) { state = 'rest'; timer = R(3, 7); vel.set(0, 0, 0); }
        // flutter: steer toward the target with a little random jitter and an up-down bob on every wingbeat
        tmp.normalize().multiplyScalar(speed);
        vel.lerp(tmp, 1 - Math.exp(-dt * 2.5));
        pos.addScaledVector(vel, dt);
        pos.y += Math.sin(t * flap * 6.283) * .004 + Math.sin(t * 1.7) * dt * .25;
        if (state === 'perch' && d < .5) open = .6;
      }
      b.root.position.copy(pos);
      if (vel.lengthSq() > .01) { const yaw = Math.atan2(-vel.x, -vel.z); let dy = yaw - b.root.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); b.root.rotation.y += dy * Math.min(1, dt * 6); }
      b.root.rotation.z = Math.sin(t * 2.1) * .12; b.root.scale.setScalar(Math.max(.01, fade));
      b.update(dt, { flap, open });
    },
    // A click: true when it lands on the butterfly (then it startles; the secret hook gets called).
    hitAt(cx, cy, camera) {
      if (gone || !b.root.parent) return false;
      scr.copy(pos); scr.y += raise(pos.x, pos.z); /* LAND: hills */ scr.project(camera); if (scr.z > 1) return false;
      const x = (scr.x + 1) / 2 * innerWidth, y = (1 - scr.y) / 2 * innerHeight;
      if (Math.hypot(x - cx, y - cy) > BUTTERFLY.clickPx) return false;
      startle(null); hooks.touched?.();
      return true;
    },
    remove() { if (!gone) { gone = true; b.dispose(); } },
  };
}
