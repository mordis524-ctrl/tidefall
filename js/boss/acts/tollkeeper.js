// THE TOLLKEEPER. Entrance: an old bell lies on the wet stones. The crack in it lights up. Then the bell rises, because it is his head: he
// climbs up out of the water, swings the clapper and strikes himself. Death: on one knee he rings for himself one last time, the bell
// breaks along its crack, the light that lived in it floats up and goes out, and the water takes him home.
// Everything seen is his real body and his real club.   Tools: `S` in js/boss/entrance.js. Times in seconds, places in metres.
import { pool } from './water.js';
import { tollSkin as skin } from '../../fx/tollSkin.js';

const SEA = [.45, 1.4, 1.3], DEEP = 3.35;   // DEEP = how far under the floor he stands while only the bell shows
// the light inside the bell: a small soft star with a halo, made of three sprites
function soul(S) {
  const T = S.THREE, mk = (c, blending) => S.add(new T.Sprite(new T.SpriteMaterial({ color: new T.Color(...c), map: S.glow, transparent: true, opacity: 0, depthWrite: false, blending, toneMapped: false }))), halo = mk([.01, .50, .52], T.NormalBlending), core = mk([.30, 1.0, .92], T.NormalBlending), heart = mk([.5, .6, .55], T.AdditiveBlending); halo.renderOrder = 7; core.renderOrder = 8; heart.renderOrder = 9;   // painted over the sky, not added to it: adding to a pale sky gives plain white
  return { set(p, size, a) { for (const m of [halo, core, heart]) m.position.copy(p); halo.scale.setScalar(size * 2.5); core.scale.setScalar(size * 1.15); heart.scale.setScalar(size * .42); halo.material.opacity = a * .85; core.material.opacity = a; heart.material.opacity = a; } };
}
// water that runs off him while he rises: thin streaks that stretch as they fall
function streams(S, n = 130) {
  const T = S.THREE, m = S.add(new T.InstancedMesh(new T.SphereGeometry(.026, 5, 4), new T.MeshBasicMaterial({ color: new T.Color(.10, .62, .66), transparent: true, opacity: .8, depthWrite: false }), n)), q = new T.Object3D(); m.frustumCulled = false;
  return t0 => t => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = .34 + (i % 11) * .085, u = ((t * 1.45 + i * .37) % 1), on = t > t0 && t < t0 + 2.1 ? 1 - Math.max(0, t - t0 - 1.4) / .7 : 0; q.position.set(S.at.x + Math.sin(a) * r, S.y0 + Math.max(0, S.e.lift + 4.9 - (i % 9) * .48 - 4.4 * u * u), S.at.z + Math.cos(a) * r); q.scale.setScalar(on * (.6 + (i % 4) * .3) * (q.position.y > S.y0 + .02 ? 1 : 0)); q.scale.y *= 3 + 7 * u; q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; };
}

export function enter(S) {
  // the camera stays between him and the hero, however big the room is
  const { THREE, sat, smooth, ease } = S, yaw = S.toHero(), far = Math.max(6.5, Math.hypot(S.hero.x - S.at.x, S.hero.z - S.at.z) - .8), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c];
  const cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, Math.min(out, far)), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const P = pool(S, 5.2), wet = streams(S)(1.05); P.m.position.set(S.at.x, S.y0 + .06, S.at.z); if (S.first) S.cue('rise', 3.28); else S.cue('riseLate');
  const splash = (n, y = .3) => S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...SEA), n);
  return {
    camera: [
      [0, ...cam(1.9, .75, 3.7, .1, .62, 0)], [1.0, ...cam(1.0, .62, 2.9, 0, .72, 0)],
      [1.12, ...cam(1.05, .66, 3.1, 0, .85, 0)], [2.3, ...cam(2.1, 1.25, 8.4, 0, 3.0, 0)],
      [2.9, ...cam(1.6, 1.4, 9.0, -.35, 3.2, 0)], [3.28, ...cam(1.35, 1.5, 8.7, -.35, 3.3, 0)],
      [3.45, ...cam(1.35, 1.5, 9.2, -.35, 3.15, 0)], [5.4, ...cam(.7, 1.5, 9.8, -.35, 3.15, 0)],
    ],
    events: [
      [.1, () => S.sfx('bellDraw')], [1.02, () => { S.sfx('bellGrip'); S.shake(.18); splash(26); }], [1.5, () => splash(30, .6)], [2.0, () => { S.sfx('chainLift'); splash(20, 1); }],
      [2.72, () => S.sfx('clubLift')],
      [3.28, () => { S.sfx('tollBell'); S.shake(.55); splash(50, .4); S.play('tollRing', 0, 0); S.play('tollWave', 0, 0, { overrides: { from: 1, radius: 13, duration: 1.7 } }); }],
    ],
    update(t, dt) {
      P.tick(t); P.size = S.first ? ease((t + .5) / 1.2) * (1 - .4 * smooth((t - 3.5) / 1.6)) : .5; P.alpha = 1 - smooth((t - 4.4) / .9); wet(t); S.light(.62 + .38 * smooth((t - 3.2) / 1.2));
      const up = smooth((t - 1.02) / 1.38); S.put(0, 0, -DEEP * (1 - up) + (t > 1.02 && t < 2.4 ? .03 * Math.sin(t * 31) * (1 - up) : 0), yaw);
      // dark, then the crack wakes, then the blaze, then the blow
      skin.force(t < 1 ? .02 + .55 * smooth((t - .28) / .62) : t < 2.7 ? .57 - .15 * smooth((t - 1) / .8) : t < 3.28 ? .42 + .88 * ((t - 2.7) / .58) ** 2 : S.still() ? .9 : 1.3 - .75 * smooth((t - 3.5) / 1.5) + .1 * Math.sin(t * 36) * sat((4.4 - t) * 1.2));
    },
    end() { skin.force(null); S.put(0, 0, 0, yaw); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, sat, smooth, ease, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c];
  const cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const P = pool(S, 5), light = soul(S), from = new THREE.Vector3(), here = new THREE.Vector3(); P.m.position.set(S.at.x, S.y0 + .16, S.at.z);   /* over the floor's painted pictures, which cover the lowest 10 cm of anything that stands in them */ let free = false, deep = 2.2; const neck = new THREE.Vector3(); S.cue('fall', 2.42);
  const splash = n => S.burst(S.at.x, S.y0 + .4, S.at.z, new THREE.Color(...SEA), n);
  const inBell = () => { const b = S.bone('head'); if (!b) return here.set(S.at.x, S.y0 + 3.6, S.at.z); b.getWorldPosition(here); here.y += .75; return here; };
  return {
    camera: [
      [0, ...cam(2.6, 1.7, 8.2, 0, 2.8, 0)], [.9, ...cam(1.7, 1.7, 7.4, 0, 2.5, 0)], [2.3, ...cam(.5, 1.9, 6.4, -.3, 3.0, 0)], [2.42, ...cam(.45, 1.9, 6.2, -.3, 3.05, 0)],
      [3.3, ...cam(.3, 2.9, 5.6, 0, 3.0, 0)], [4.2, ...cam(-.2, 3.0, 6.4, 0, 3.6, 0)], [4.65, ...cam(-.1, 2.5, 6.0, 0, 2.9, 0)],
      [5.4, ...cam(.75, .80, 3.5, 0, .62, 0)], [6, ...cam(1.0, .66, 3.05, 0, .58, 0)],   // the last picture is the first one again: an old bell in the water, only broken now
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.35); splash(24); }], [.72, () => { S.sfx('land'); S.shake(.3); splash(34); }], [1.25, () => S.sfx('bellDraw')],
      [2.42, () => { S.sfx('tollBell'); S.shake(.6); S.play('tollRing', 0, 0, { level: 2, overrides: { height: 3.7 } }); }],
      [3.02, () => { S.sfx('bellSplit'); S.shake(.45); S.burst(S.at.x, S.y0 + 4, S.at.z, new THREE.Color(.95, .75, .4), 26); S.burst(S.at.x, S.y0 + 4, S.at.z, new THREE.Color(...SEA), 30); free = true; }],
      [4.6, () => S.sfx('seaTake')], [5.1, () => S.sfx('lampOut')],
    ],
    update(t, dt) {
      P.tick(t); P.size = ease((t - .4) / 1.6); P.alpha = 1; S.light(1 - .38 * smooth((t - 1) / 1.2) * (1 - .5 * smooth((t - 5.2) / .8)));
      skin.force(t < 1.2 ? .3 : t < 2.42 ? .3 + 1.0 * ((t - 1.2) / 1.22) ** 2 : t < 3.02 ? 1.3 : 1.3 * (1 - smooth((t - 3.1) / 1.5)));
      // he goes down until only the two halves of the bell look out of the water
      if (t < 4.45) { const b = S.bone('head'); if (b) { b.getWorldPosition(neck); deep = Math.max(1, neck.y - S.y0 + .30); } } S.put(0, 0, -deep * smooth((t - 4.45) / .95), yaw);
      if (!free) { light.set(inBell(), 1, 0); from.copy(here); }
      else { const u = t - 3.02, out = 1 - smooth((t - 5) / .55); from.lerp(inBell(), u < .5 ? 1 : 0); const rise = 1.05 * smooth((u - .35) / 1.5); here.set(from.x + .16 * Math.sin(u * 2.4) * sat(u), from.y + rise + .06 * Math.sin(u * 5), from.z); light.set(here, (.75 + .1 * Math.sin(u * 7)) * (1 - .5 * (1 - out)), ease(u / .25) * out); }
    },
    end() { skin.force(null); e.g.visible = false; e.lift = 0; },
  };
}
