// THE DROWNED CAPTAIN. Entrance: the sea pulls back off the stones, one hand slams on the wall, he climbs over it, lands and salutes.
// Far off, a cannon answers. Death: he plants himself, salutes one last time, the cannons answer, and the sea takes him back.
// His lantern floats on for a moment, then it goes out.   Tools: `S` in js/boss/entrance.js. Times in seconds, places in metres.
import { sheet, pool } from './water.js';

const WALL = { x: 6.2, z: -5 };   // where he comes over: from his own spot in the yard (the north wall, between the gate and the banner)
const SEA = [.45, 1.5, 1.35];

export function enter(S) {
  const { THREE, sat, smooth, ease } = S, col = c => new THREE.Color(...c), W = WALL, floor = S.y0 + .05;
  const sea = S.first ? sheet(S, 15, 11) : null; if (sea) sea.m.position.set(S.at.x + W.x - 1.4, floor, S.at.z + W.z + .5);
  const spot = [2.7, .9], yaw = Math.atan2(-S.at.x - spot[0] + .4, 12);
  const splash = (x, z, n = 26, y = .4) => S.burst(S.at.x + x, S.y0 + y, S.at.z + z, col(SEA), n);
  const muzzle = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ color: col([2.4, 1.5, .6]), map: S.glow, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  muzzle.position.set(S.at.x + W.x + 7, S.y0 + 8, S.at.z - 26); muzzle.scale.set(16, 11, 1); let boom = -1, rest = null;
  const cannon = () => { S.sfx('farCannon'); boom = 0; S.shake(.06); };
  if (!S.first) S.cue('salute');
  return {
    camera: [
      [0, [2.9, 1.9, 3.9], [5.6, .9, -5]],
      [.85, [5, 3.7, .1], [6.8, 3.9, -5]],
      [1.5, [5, 3.75, -.3], [6.9, 4.2, -5]],
      [1.95, [2.7, 1.2, 2.9], [6.3, 4.6, -5]],
      [2.3, [2.1, 1.15, 4.6], [5.5, 4.9, -4.2]],
      [2.6, [1.2, 1.3, 7.6], [2.9, 2.5, .5]],
      [3.05, [1.1, 1.25, 8.1], [2.8, 2.35, .9]],
      [4.6, [1.35, 1.35, 7.3], [2.75, 2.3, .9]],
    ],
    events: [
      [.05, () => S.sfx('seaPull')],
      [.98, () => { S.sfx('handSlam'); S.shake(.34); splash(W.x + .9, W.z + .5, 22, 4.2); S.burst(S.at.x + W.x + .8, S.y0 + 4.2, S.at.z + W.z + .3, new THREE.Color(1.1, 1, .9), 14); }],
      [1.5, () => { S.sfx('climb'); S.cue('yank'); }],
      [1.98, () => { S.cue(null); S.sfx('land'); S.shake(.16); splash(W.x, W.z, 24, 3.4); }],
      [2.6, () => { S.sfx('slam', { big: true, echo: .4, volume: .9 }); S.shake(.5); splash(...spot, 44); S.ring(S.at.x + spot[0], S.at.z + spot[1], .6, 5.5, new THREE.Color(.5, 1.3, 1.2), .6, S.y0 + .12); }],
      [2.78, () => S.cue('salute')],
      [3.75, cannon],
    ],
    update(t, dt) {
      if (sea) { sea.front = .98 * (1 - smooth(t / 1.15)); sea.tick(t * 1.6); }
      // hidden behind the wall, up onto it, a moment against the sky, then down into the yard
      const top = 3.45;
      if (t < 1.5) S.put(W.x, W.z - 1.45, -4.4 + 3.1 * ease((t - .72) / .26) + (t > .98 ? .05 * Math.sin(t * 40) * sat((1.3 - t) * 4) : 0), 0);
      else if (t < 1.98) { const k = smooth((t - 1.55) / .43); S.put(W.x, W.z - 1.45 + 1.35 * k, t < 1.8 ? -1.3 + 2.2 * (t - 1.5) / .3 : .9 + (top - .9) * smooth((t - 1.8) / .18), 0); }
      else if (t < 2.2) S.put(W.x, W.z - .1, top - .12 * Math.sin(sat((t - 1.98) / .22) * Math.PI), yaw * .4);
      else if (t < 2.6) { const k = (t - 2.2) / .4; S.put(W.x + (spot[0] - W.x) * k, W.z - .1 + (spot[1] - W.z + .1) * k, top * (1 - k * k) + .9 * k * (1 - k) * 2, yaw * (.4 + .6 * k)); }
      else S.put(spot[0], spot[1], -.35 * Math.max(0, 1 - (t - 2.6) / .16), yaw);
      if (boom >= 0) { boom += dt; muzzle.material.opacity = (S.still() ? .25 : .85) * Math.max(0, 1 - boom / .5) ** 1.5; }
    },
    // after the clip of this frame: the hand on the wall, both arms while he pulls himself up
    after(t) {
      // his arm is too short to reach the top from down there. Nobody sees behind the wall, so it is longer until he pulls himself up
      const h = S.bone('handL'), long = t < 1.98 ? 1 + 3 * sat((t - .66) / .1) * (1 - sat((t - 1.5) / .3)) : 1; if (h) { rest ??= h.position.clone(); h.position.copy(rest).multiplyScalar(long); }
      const lamp = S.held('lantern'); if (lamp) lamp.visible = t > 1.72;
      if (t > .7 && t < 2) { const k = sat((t - .7) / .2) * sat((2 - t) / .25), up = sat((t - 1.76) / .2); S.aim('armL', 'foreL', .12, 1 - 1.6 * up, .3, k); S.aim('foreL', 'handL', .04, .92 - 1.9 * up, .5 + .5 * up, k); S.aim('armR', 'foreR', -.3, .5 - 1.2 * up, .4, k * up); S.turn('handL', 1, 0, 0, 1.35 * k * sat((t - .92) / .05) * (1 - up)); }
      if (t > 2.15 && t < 2.75) { const k = sat((t - 2.15) / .1) * sat((2.75 - t) / .15); S.aim('armL', 'foreL', .9, .75, -.1, k); S.aim('armR', 'foreR', -.9, .75, -.1, k); S.aim('legL', 'shinL', .25, -.6, .8, k * .8); S.aim('shinL', 'footL', .1, -1, -.5, k * .8); }
    },
    end() { const lamp = S.held('lantern'), h = S.bone('handL'); if (lamp) lamp.visible = true; if (h && rest) h.position.copy(rest); S.put(spot[0], spot[1], 0, yaw); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, sat, smooth, ease, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c];
  const cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const P = pool(S, 4.6); P.m.position.set(S.at.x, S.y0 + .06, S.at.z);
  const lantern = S.held('lantern'), mine = lantern?.clone(true), from = new THREE.Vector3(), glow = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ color: new THREE.Color(1.7, 1.15, .42), map: S.glow, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  let float = false, boomN = 0; glow.scale.setScalar(3.4);
  const drops = () => S.burst(S.at.x, S.y0 + .4, S.at.z, new THREE.Color(...SEA), 34);
  const cannon = () => { S.sfx('farCannon', { volume: 1 - boomN++ * .15 }); S.shake(.07); };
  return {
    camera: [
      [0, ...cam(2.6, 1.7, 7.4, 0, 2.6, 0)], [1.4, ...cam(1.9, 1.5, 6.2, 0, 2.9, 0)],
      [3, ...cam(1.5, 1.6, 5.9, 0, 2.6, 0)], [4.1, ...cam(1.1, 1.75, 5.6, .5, .8, .9)], [5.2, ...cam(.9, 1.5, 5, .6, .55, 1)],
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.4); drops(); S.cue(null); e.stun = .95; }],
      [1, () => { e.stun = 0; S.cue('salute'); }],
      [1.75, cannon], [2.15, cannon], [2.55, cannon],
      [2.7, () => { S.sfx('seaTake'); }],
      [3.1, () => { if (!mine) return; float = true; lantern.getWorldPosition(from); mine.quaternion.copy(lantern.getWorldQuaternion(new THREE.Quaternion())); mine.scale.copy(lantern.getWorldScale(new THREE.Vector3())); mine.position.copy(from); lantern.visible = false; mine.userData.borrowed = true; S.add(mine); }],
      [3.95, () => { drops(); S.shake(.18); }],
      [4.75, () => S.sfx('lampOut')],
    ],
    update(t, dt) {
      e.stun = Math.max(0, e.stun - dt); P.tick(t); P.size = ease((t - .9) / 1.8) * (1 - .75 * smooth((t - 4.1) / 1)); P.alpha = 1 - smooth((t - 4.5) / .7);
      const k = sat((t - 2.8) / 1.25); S.put(0, 0, -6.2 * k * k, yaw + .25 * Math.sin(k * 2));
      if (float) {
        const u = sat((t - 3.1) / .85), [x, z] = at(1.1, 1.5); mine.position.set(from.x + (S.at.x + x - from.x) * u, Math.max(S.y0 + .55 + .07 * Math.sin(t * 5), from.y - 5 * u * u * 1.2), from.z + (S.at.z + z - from.z) * u); mine.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), .22 * Math.sin(t * 3)), Math.min(1, dt * 5));
        glow.position.copy(mine.position); const out = sat((t - 4.62) / .3); glow.material.opacity = (.8 + .2 * Math.sin(t * 23)) * (1 - out) * u; if (out >= 1) { mine.traverse(o => { if (o.isMesh && o.material.name === 'glow_lamp') o.visible = false; }); mine.position.y -= 1.4 * sat((t - 4.9) / .3); }
      }
    },
    end() { if (lantern) lantern.visible = true; e.g.visible = false; e.lift = 0; },
  };
}
