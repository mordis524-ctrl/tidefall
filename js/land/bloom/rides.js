// SEED RIDES, the one trick of this land: a seed as big as a tent stands on a high place and tugs at its root. Click it: he walks over, holds on, and the wind
// carries him across. Walking past or right through one never takes him along (the owner, Dec 25: it grabbed him at the entrance before he had seen anything). Where from and where to: RIDES in js/data/land/bloomFinds.js. It grows back a moment later. Nothing can hurt you up there.
import * as THREE from 'three';
import { pot, ramp } from './flora.js';
import { glow } from './kit.js';
import { note, puff } from './sounds.js';
import { FLORA as F } from '../../data/land/bloomColors.js';

const S = Math.sin, C = Math.cos, ease = k => k * k * (3 - 2 * k);
export function createRides({ land, H, root, env, M }) {
  const b = pot(), a = pot(); a.tube([[0, 0, 0], [.05, 1.6, 0], [0, 3.3, 0]], .055, .045, 8, 6, (t, q) => ramp(F.stalk, .5 + .4 * t)); a.tube([[0, -.55, 0], [0, -.2, 0], [0, .1, 0]], .05, .20, 5, 8, (t, q) => ramp(['#7a3a1c', '#c87a34', '#f0b860'], .2 + t * .6 + .15 * C(q * 3)), .15);
  for (let i = 0; i < 26; i++) { const q = i * 2.39996, u = Math.sqrt((i + .5) / 26), x = C(q) * u * 1.45, z = S(q) * u * 1.45; b.card(x, 3.55 + .55 * (1 - u * u), z, 1.45, x * .55, 1, z * .55, q, ramp(F.white, .62 + .35 * (1 - u)), i % 2); }
  const cap = b.done(), stem = a.done(), one = new THREE.Matrix4(), seeds = land.rides.map(r => {
    const g = new THREE.Group(), top = new THREE.InstancedMesh(cap, M.cards, 1), low = new THREE.Mesh(stem, M.stone), l = glow('#fff0b0', 4, { strength: .3 }); top.setMatrixAt(0, one); top.frustumCulled = false; top.userData.painted = low.userData.painted = low.castShadow = true; l.position.y = 3.6; g.add(top, low, l); g.position.set(r.from[0], H.groundAt(...r.from) + .35, r.from[1]); g.name = 'seed:' + r.id; root.add(g); return { r, g, k: 1 };
  });
  let on = null, t0 = 0, told = false, want = null, late = 0; const P = env.player, foot = new THREE.Vector3(), crown = new THREE.Vector3();
  function end() { on.g.position.set(on.r.from[0], H.groundAt(...on.r.from) + .35, on.r.from[1]); on.k = -1.2; on = null; env.lift.air = null; env.st.frozen = 0; env.st.invuln = .6; }
  return {
    get busy() { return !!on; }, seeds, M: null,
    // a click on the stem or the head of a seed. Every other click means he has changed his mind
    clickAt(p, e) {
      want = null; if (on || env.st.dead) return false; const cam = env.camera, w = innerWidth, h = innerHeight; let best = null, bd = 1;
      for (const s of seeds) { if (s.k < .6 || Math.hypot(s.r.from[0] - P.position.x, s.r.from[1] - P.position.z) > 34) continue; const y = s.g.position.y - env.lift.base;
        foot.set(s.r.from[0], y + .2, s.r.from[1]); crown.set(s.r.from[0], y + 3.7, s.r.from[1]); const far = crown.distanceTo(cam.position), wide = 1.7 / far * h / 2 / Math.tan(cam.fov * Math.PI / 360); foot.project(cam); crown.project(cam); if (crown.z > 1) continue;
        const ax = (foot.x + 1) * w / 2, ay = (1 - foot.y) * h / 2, bx = (crown.x + 1) * w / 2 - ax, by = (1 - crown.y) * h / 2 - ay, k = Math.min(1, Math.max(0, ((e.clientX - ax) * bx + (e.clientY - ay) * by) / (bx * bx + by * by))), d = Math.hypot(e.clientX - ax - bx * k, e.clientY - ay - by * k) / (wide * (.35 + .65 * k)); if (d < bd) { bd = d; best = s; } }
      if (!best) return false; want = best; late = 12; env.walkTo(...best.r.from); return true;
    },
    update(dt, t, p) {
      if (want && ((late -= dt) <= 0 || env.st.dead)) want = null;
      for (const s of seeds) { if (s === on) continue; s.k = Math.min(1, s.k + dt * .5); s.g.visible = s.k > 0; s.g.scale.setScalar(Math.max(.01, ease(Math.max(0, s.k)))); s.g.rotation.set(.07 * S(t * 1.1 + s.r.from[0]), t * .12, .10 * S(t * .9 + s.r.from[1])); s.g.position.y = H.groundAt(...s.r.from) + .35 + .14 * S(t * 1.6);
        const d = Math.hypot(p.x - s.r.from[0], p.z - s.r.from[1]); if (d < 5 && !told) { told = true; env.toast('A seed as big as a tent, and it pulls. Click it to hold on.'); }
        if (d < 1.25 && want === s && s.k >= 1 && !on && !env.st.dead && !env.st.jump && !env.st.dodge) { on = s; t0 = 0; want = null; puff({ dur: 1.8, peak: .26, from: 260, to: 1200 }); [392, 494, 587, 784].forEach((n, i) => note(n, { delay: i * .13, dur: 1.6, peak: .10 })); } }
      if (!on) return; const { r } = on, [ax, az] = r.from, [bx, bz] = r.to, y0 = H.groundAt(ax, az), y1 = H.groundAt(bx, bz); t0 += dt; const k = Math.min(1, t0 / r.seconds), e = ease(k) * .75 + k * .25, x = ax + (bx - ax) * e + S(k * Math.PI * 3) * 1.2 * S(k * Math.PI), z = az + (bz - az) * e, line = y0 + (y1 - y0) * e;
      let y = line + r.high * S(k * Math.PI) ** .8; y = Math.max(y, H.groundAt(x, z) + Math.min(3, 12 * Math.min(k, 1 - k))); p.x = x; p.z = z; env.st.frozen = .2; env.st.target = null; env.st.invuln = Math.max(env.st.invuln || 0, 11); env.lift.air = y; P.rotation.y = Math.atan2(bx - ax, bz - az) + .3 * S(t0); on.g.position.set(x, y + .9, z); on.g.rotation.set(.12 * S(t0 * 2), .3 * S(t0), .14 * S(t0 * 1.6)); on.g.scale.setScalar(1.12);
      if (k >= 1) { puff({ dur: .5, peak: .16, from: 700, to: 200 }); p.x = bx; p.z = bz; end(); }
    },
    frameScale(zoom) { return on ? (1 + .75 * Math.sin(Math.min(1, t0 / on.r.seconds) * Math.PI)) : 1; }, lookout: () => on ? 3 * Math.sin(Math.min(1, t0 / on.r.seconds) * Math.PI) : 0,
    reset() { if (on) end(); want = null; },
  };
}
