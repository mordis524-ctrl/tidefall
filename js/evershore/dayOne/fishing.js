// DAY ONE, THE FISHING as a film (switch `threeDays`, only with ?film=long: the owner compares it with the short one in index.js): he casts, waits, something pulls, he fights it out of the sea, is proud of it, and a crab takes it out of his hands. No words.
// What he does: assets/films/fishing.json, made by tools/films/fishing.py. Everything here goes by the same seconds: cameras, line and float, water, the crab, the sounds.
// Places are seen from him: x = to his left, y = up from his feet, z = out to sea (`at`). Notes: docs/FILMS.md
import * as T from 'three';
import { createFilmBody } from '../../films/filmBody.js'; 
const S = Math.sin, C = Math.cos, soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, NAME = 'fishing';
const CAST = 1.37, LANDS = 2.25, BITE = 5.72, OUT = 8.62, FREE = 8.98, CAUGHT = 9.84, TAKEN = 13.44, END = 15.15;
const CRAB = { from: 12.45, jump: 13.16, land: 13.88, start: [3.9, 2.3], off: [1.25, 1.2], down: [-1.55, .55] };
// [until, from, to, looks at, and at the end]
const SHOTS = [
  [2.45, [1.25, 1.45, -2.9], [1.0, 1.40, -2.6], [-.10, 1.55, 1.5], [.05, 1.40, 3]],
  [5.15, [.72, 1.50, 1.45], [.58, 1.52, 1.18], [-.02, 1.50, .10]],
  [5.90, 'float', [.95, .42, -1.5], [.75, .32, -1.15], [0, .06, .3]],
  [8.50, [-1.75, 1.0, 2.15], [-1.45, .95, 1.85], [.02, 1.18, .38]],
  [9.34, [1.30, 1.05, -2.4], [1.20, .95, -2.2], [.1, 1.55, 3.0], [.05, 1.95, 2.4]],
  [11.72, [.60, 1.42, 2.45], [.28, 1.48, 1.62], [0, 1.36, .40], [0, 1.38, .38]],
  [12.78, [-.45, 1.02, 1.95], [-.38, 1.0, 1.7], [0, 1.66, .25]],
  [14.40, [.45, 1.20, 3.5], [.30, 1.20, 3.1], [-.05, 1.02, .35], [-.15, 1.05, .1]],
  [END, [-1.15, 1.50, .42], [-.95, 1.50, .33], [-.08, 1.50, -.02]],
];
export function createFishing(D) {
  const { player, heroModel, film, stuff, sfx, lift } = D, P = player.position, body = createFilmBody({ player, heroModel }), F = [24.2, 58.4], H = [27.2, 68.5]/* his place and the float's: both belong to this movement */, yaw = Math.atan2(H[0] - F[0], H[1] - F[1]), far = Math.hypot(H[0] - F[0], H[1] - F[1]);
  const q = new T.Quaternion(), turn = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), yaw), v = new T.Vector3(), tip = new T.Vector3(), float = new T.Vector3(), flew = new T.Vector3(), speed = new T.Vector3(), r = []; let now = -1, told = new Set(), crab = null, y0 = 0, sea = 0, clock = 0, flat = 0; const had = new T.Vector3(), hadQ = new T.Quaternion();
  const at = (x, y, z) => [F[0] + x * C(yaw) + z * S(yaw), y0 + y, F[1] - x * S(yaw) + z * C(yaw)], once = (k, t, f) => { if (now >= t && !told.has(k)) { told.add(k); f(); } };
  const wet = (x, z, n, k = 1) => D.spray('drop', x, sea - y0 + .12, z, n, ['#ffffff', '#d9fbff', '#8fe4ee'], { speed: 1.9 * k, up: 3.6 * k, size: .075 + .03 * k, life: .75, pull: 7 });
  // the crab on its way: in from his left, up at the fish, down on his other side and away
  function steal(dt) {
    if (now < CRAB.from) return; if (!crab) { const s = at(CRAB.start[0], 0, CRAB.start[1]); crab = D.make(s[0], s[2]); flat = crab.g.position.y; } const g = crab.g.position, go = (x, z) => { const w = at(x, 0, z), dx = w[0] - g.x, dz = w[2] - g.z; if (Math.hypot(dx, dz) > .001) D.turn(crab, Math.atan2(dx, dz)); g.x = w[0]; g.z = w[2]; }; crab.mv = true; crab.hop = 0;
    if (now < CRAB.jump) { const k = (now - CRAB.from) / (CRAB.jump - CRAB.from), e = k * (.55 + .45 * k); go(mix(CRAB.start[0], CRAB.off[0], e), mix(CRAB.start[1], CRAB.off[1], e)); }
    else if (now < CRAB.land) { const k = (now - CRAB.jump) / (CRAB.land - CRAB.jump); go(mix(CRAB.off[0], CRAB.down[0], k), mix(CRAB.off[1], CRAB.down[1], k)); crab.hop = 4 * 1.10 * k * (1 - k); }
    else { const u = now - CRAB.land, d = 5.0 * u; go(CRAB.down[0] - d * .88, CRAB.down[1] - d * .30 - u * u * .8); } void dt;
  }
  function line(dt) {
    clock += dt; stuff.tipAt(tip); const [hx, , hz] = at(0, 0, far);
    if (now < CAST) { if (!told.has('hang')) { told.add('hang'); float.copy(tip); float.y -= .55; speed.set(0, 0, 0); } const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n; for (let i = 0; i < n; i++) { speed.y -= 9.8 * h; speed.multiplyScalar(1 - 1.4 * h); const o = v.copy(float); float.addScaledVector(speed, h); const w = flew.subVectors(float, tip).normalize().multiplyScalar(.55).add(tip); float.copy(w); speed.subVectors(float, o).divideScalar(h || 1e-3).clampLength(0, 16); } stuff.cast(float.toArray(), 0, true, tip); flew.copy(float); return; }
    if (now < LANDS) { const k = (now - CAST) / (LANDS - CAST); float.set(mix(flew.x, hx, k), mix(flew.y, sea, k) + 4 * 1.5 * k * (1 - k), mix(flew.z, hz, k)); stuff.cast(float.toArray(), .25 + .5 * k, true, tip); return; }
    if (now < FREE) {
      const nib = Math.max(0, 1 - Math.abs(now - 5.34) / .09) * .07 + Math.max(0, 1 - Math.abs(now - 5.55) / .08) * .10, u = now - BITE, run = u > 0 ? soft(u / .25) : 0, side = u > 0 ? S(u * 2.6) * 1.15 * soft(u / .6) : 0, near = u > 0 ? -1.0 * soft(u / 2.8) : 0, w = at(side, 0, far + near); float.set(w[0], sea + .03 * S(clock * 2.6) + .012 * S(clock * 5.3) - nib - run * .34, w[2]);
      if (now >= OUT) { float.copy(stuff.fish.position); float.y += lift.heroY - P.y; } stuff.cast(float.toArray(), u > 0 ? .02 : .62 + .05 * S(clock * 1.3), true, tip); stuff.float.visible = now < BITE + .22; return;
    }
    stuff.cast(null);
  }
  function water() {
    const b = float; once('swish', .98, () => sfx('swing', { volume: .55, pitch: 1.25 })); once('fly', CAST, () => sfx('swing', { volume: .35, pitch: 1.9 })); once('plop', LANDS, () => { wet(b.x, b.z, 7, .55); sfx('wave', { volume: .35, pitch: 2.1 }); }); once('nib1', 5.32, () => { wet(b.x, b.z, 2, .4); sfx('cardTick', { volume: .35, pitch: 1.5 }); }); once('nib2', 5.53, () => { wet(b.x, b.z, 3, .45); sfx('cardTick', { volume: .45, pitch: 1.35 }); });
    once('bite', BITE, () => { wet(b.x, b.z, 16, .9); sfx('wave', { volume: .7, pitch: 1.5 }); }); for (const t of [6.25, 6.62, 7.0, 7.3, 7.6, 7.95, 8.24]) once('w' + t, t, () => { wet(b.x, b.z, 7, .8); sfx('wave', { volume: .35, pitch: 1.8 }); }); for (const t of [6.55, 7.5, 8.15]) once('p' + t, t, () => sfx('swing', { volume: .28, pitch: .7 }));
    once('out', OUT, () => { const w = at(.35, 0, 9.6); wet(w[0], w[2], 30, 1.5); sfx('seaPull', { volume: .6, pitch: 1.3 }); sfx('swing', { volume: .6, pitch: .9 }); }); once('drop', 9.62, () => { const w = at(-1.3, 0, .1); D.spray('dust', w[0], .1, w[2], 7, ['#f2d9a4', '#e0bd84'], { speed: 1.4, up: 1.2, size: .3, life: .5, pull: 1 }); sfx('cardTick', { volume: .5, pitch: .6 }); });
    once('catch', CAUGHT, () => { sfx('itemNew|pickup'); const w = at(0, 0, .7); D.spray('drop', w[0], 1.2, w[2], 12, ['#ffffff', '#d9fbff', '#8fe4ee'], { speed: 1.5, up: 1.6, size: .045, life: .6, pull: 6 }); }); once('up', 11.84, () => { sfx('itemNew|pickup', { pitch: 1.25, volume: .7 }); const w = at(0, 0, .3); D.spray('wisp', w[0], 2.1, w[2], 12, ['#fff3c4', '#ffd36b', '#ffffff'], { speed: 1.9, up: 1.6, size: .08, life: .8, pull: 2 }); });
    once('comes', CRAB.from + .15, () => sfx('cardTick', { pitch: .8 })); once('leaps', CRAB.jump, () => { sfx('swing', { pitch: 1.4, volume: .6 }); const g = crab.g.position; D.spray('dust', g.x, .1, g.z, 8, ['#f2d9a4', '#e0bd84'], { speed: 2, up: 1.8, size: .35, life: .55, pull: 1 }); }); once('takes', TAKEN, () => { sfx('hurt', { volume: .5, pitch: 1.6 }); sfx('swing', { pitch: 1.7 }); }); once('lands', CRAB.land, () => { const g = crab.g.position; D.spray('dust', g.x, .1, g.z, 10, ['#f2d9a4', '#e0bd84'], { speed: 2.4, up: 1.8, size: .4, life: .6, pull: 1 }); sfx('cardTick', { pitch: .6, volume: .7 }); });
  }
  // after his bones have their place for this picture
  function frame(dt) {
    if (now < 0 || !body.on) return; player.rotation.y = yaw; body.at(now); player.updateMatrixWorld(true); const up = lift.heroY - P.y; if (body.track('rod', r)) { stuff.held.position.set(r[0], r[1], r[2]).applyMatrix4(player.matrixWorld); stuff.held.position.y += up; stuff.held.quaternion.copy(turn).multiply(q.set(r[3], r[4], r[5], r[6])); } if (body.track('pull', r)) stuff.bend(r[0]);
    if (crab) { crab.g.position.y = flat + crab.hop; const k = now < CRAB.jump || now > CRAB.land ? 0 : (now - CRAB.jump) / (CRAB.land - CRAB.jump); crab.g.rotation.x = k ? -.55 * C(k * Math.PI) : 0; }          // while it is staged nobody else lifts it
    const f = stuff.fish; f.visible = now >= OUT; if (now < TAKEN) { if (body.track('fish', r)) { f.position.set(r[0], r[1], r[2]).applyMatrix4(player.matrixWorld); f.quaternion.copy(turn).multiply(q.set(r[3], r[4], r[5], r[6])); } if (now > CAUGHT && now < TAKEN) f.rotateY(.10 * S(now * 21) * Math.exp(-(now - CAUGHT) * .9)); had.copy(f.position); hadQ.copy(f.quaternion); } else if (crab) { D.carry(crab); const k = soft((now - TAKEN) / .14); f.position.lerpVectors(had, v.copy(f.position), k); f.quaternion.copy(q.copy(hadQ).slerp(f.quaternion, k)); }
    line(dt); water();
  }
  return {
    body, frame, get now() { return now; }, ready: () => body.nobody || body.ready(NAME),
    play(done) {
      y0 = D.ground(...F); sea = D.water() + .02; told = new Set(); crab = null; D.put(...F); player.rotation.y = yaw; if (!body.begin(NAME)) { done(null); return false; } stuff.lift(true); stuff.fish.scale.setScalar(1.7); let begun = 0; now = 0;
      film.play(SHOTS.map(([until, ...L]) => { let [from, to, a, b] = L; if (from === 'float') [from, to, a] = L.slice(1).map(p => [p[0], p[1] + sea - y0, p[2] + far]), b = a; const s0 = begun, shake = s0 > 5.8 && s0 < 8; begun = until; const shot = { s: until - s0, hero: true, from: at(...from), to: at(...to), at: at(...a), atTo: at(...(b || a)), run(t, k, dt) { now = s0 + t; steal(dt); if (shake) { const e = Math.max(0, 1 - Math.abs(now - 6.0) / .3) * .05; shot.atTo = at(a[0] + e * S(now * 47), a[1] + e * S(now * 61), a[2]); } } }; return shot; }), () => { now = -1; body.end(); if (crab) { crab.hop = 0; crab.g.position.y = flat; crab.g.rotation.x = 0; } stuff.lift(false); stuff.bend(0); stuff.cast(null); player.rotation.y = yaw - 1.9; done(crab); });
      return true;
    },
  };
}
