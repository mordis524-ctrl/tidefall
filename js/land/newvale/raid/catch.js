// THE CATCH, a scene of CATCH.seconds: the drowned can't climb, so the Hauler swings a hooked rope over his head, throws it up at Tess, it goes tight, she fights it, and he yanks her off the wall (the owner, Dec 29: "he needs to shoot a rope at her").
// Places TAKE and times CATCH: js/data/land/newvale/raid.js. The rope: tow.js. His arms: js/land/foes/mould.js.
//   const film = createCatch({...})      film.step(taker, tess, t, was, dt, tessTo) every frame, true when it is over      film.land = where she lies then
import * as THREE from 'three';
import { createMould } from '../../foes/mould.js';
import { CARRY, CATCH, TAKE, fromGate } from '../../../data/land/newvale/raid.js';
import { lookFrom } from './stage.js';
const S = Math.sin, C = Math.cos, ease = (t, a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k, mix3 = (p, q, k) => p.map((v, i) => mix(v, q[i], k));
// carry = js/land/newvale/raid/carry.js, or null: then it ends with her on the rope, as before. With it he walks up to her and lifts her into his arms (`pick`)
export function createCatch({ env, H, W, stage, tow, rec, carry = null }) {
  const { sfx } = env, Q = carry ? { ...CATCH, seconds: CARRY.seconds } : CATCH, from = new THREE.Vector3(), to = new THREE.Vector3(); let k0 = 0, y0 = 0;
  const [sx, sz] = fromGate(...TAKE.stand), [ex, ez] = fromGate(...TAKE.edge), [lx, lz] = fromGate(...(carry ? CARRY : TAKE).land), [nx, nz] = fromGate(...TAKE.throw), off = Math.atan2(nx - lx, nz - lz);          // off = away from the wall
  // his arms and his back at time t. The hand with the rope is the one he drags her with later (side -1)
  function arms(f, t) {
    const m = f.mould, up = ease(t, .1, .5), w = turnAt(t), over = [-.55 + .28 * S(w), 3.55, .15 + .28 * C(w)], back = [-.75, 3.35, -.75], out = [-.35, 2.75, 1.45], grip = [-.25, 2.15 + .1 * S(t * 23), 1.25], near = [.12, 1.95 + .1 * S(t * 23 + 1), .95], hip = [-.75, 1.15, -.45], hip2 = [-.25, 1.05, .15];
    let hand = mix3([-.9, 1.5, .5], over, up), other = [.75, 1.9, .85], k2 = up * .8, lean = -.05 * up, turn = 0; const a = ease(t, Q.throw - .28, Q.throw - .08), b = ease(t, Q.throw - .06, Q.throw + .12), c = ease(t, Q.on - .15, Q.on + .3), y = ease(t, Q.yank - .28, Q.yank), z = ease(t, Q.yank, Q.yank + .22), e = carry ? ease(t, CARRY.drop, CARRY.drop + .5) : ease(t, Q.seconds - .7, Q.seconds);
    hand = mix3(hand, back, a); turn += -.45 * a; lean += -.16 * a; hand = mix3(hand, out, b); turn += .95 * b; lean += .42 * b; hand = mix3(hand, grip, c); other = mix3(other, near, c); k2 = mix(k2, 1, c); turn += -.5 * c; lean += -.34 * c;
    for (const j of Q.tugs) { const q = ease(t, j - .12, j + .06) * (1 - ease(t, j + .12, j + .5)); hand[2] -= .55 * q; other[2] -= .5 * q; lean -= .2 * q; }
    hand = mix3(hand, [-.25, 2.35, 1.6], y); other = mix3(other, [.12, 2.1, 1.35], y); lean += .3 * y; hand = mix3(hand, hip, z); other = mix3(other, hip2, z); turn += -.75 * z; lean += -.62 * z; const live = 1 - e; m.lean(lean * live, turn * live); m.reach(-1, hand, [-1, -.5, -.3], live); m.reach(1, other, [1, -.6, -.2], k2 * live);
  }
  const turnAt = t => 5.5 * t + 3.2 * t * t;          // faster and faster
  // ---- he drops the rope, walks up to her and lifts her. He stands so that she lies right before his boots, and looks at the wall
  const sx1 = lx + S(off) * CARRY.before, sz1 = lz + C(off) * CARRY.before, wall = off + Math.PI;
  function pick(f, p, t, was) {
    const at = s => was < s && t >= s; if (at(CARRY.drop)) { f.shape = null; f.mould?.back(); tow.drop(); sfx('land', { pitch: 1.5, volume: .3 }); } if (at(Q.down - .04)) carry.lies(sx1, sz1, wall);
    const u = ease(t, ...CARRY.walk), a = backTo(CARRY.walk[0]); p.x = mix(a[0], sx1, u); p.z = mix(a[1], sz1, u); if (at(CARRY.walk[0])) W.go(f, 'walk'); if (at(CARRY.take)) { W.go(f, 'take', { s: CARRY.lift }); carry.held(f.e); } if (at(CARRY.take + 1.1)) { sfx('creak', { pitch: .6, volume: .6 }); W.bits.spray('dust', lx, .15, lz, 6, ['#f2d9a4', '#e0bd84'], { speed: 1.2, up: .7, size: .5, life: .6, pull: 1 }); } if (at(CARRY.take + 2.35)) sfx('latch', { pitch: .5, volume: .5 });
  }
  const backTo = t => { const s = carry ? .25 * ease(t, Q.on + .2, Q.yank - .3) + (CARRY.back - .25) * ease(t, Q.yank - .05, Q.yank + .45) : .45 * ease(t, Q.on + .2, Q.yank - .3) + 1.0 * ease(t, Q.yank - .05, Q.yank + .45); return [nx + S(off) * s, nz + C(off) * s]; };
  return {
    step(taker, a, t, was, dt, tessTo) {
      const e = taker.e, p = e.g.position, f = rec(e), r = a.m.root, at = s => was < s && t >= s; if (was < .02) { y0 = H.groundAt(lx, lz); W.marks.clear(); if (f) { f.mould ??= createMould(f.B.man); f.shape = f.mould.ok ? () => arms(f, k0) : null; } tessTo('up'); a.m.pose('watch'); } k0 = t;
      const [x, z] = backTo(t); if (t < .3) { p.x = mix(p.x, x, Math.min(1, dt * 9)); p.z = mix(p.z, z, Math.min(1, dt * 9)); } else { p.x = x; p.z = z; } p.y = 0;
      if (carry && f) pick(f, p, t, was);
      const want = carry && t > CARRY.walk[0] ? wall : !carry && t > Q.seconds - .8 ? Math.atan2(fromWay[0] - p.x, fromWay[1] - p.z) : Math.atan2(r.position.x - p.x, r.position.z - p.z), d = Math.atan2(S(want - e.face), C(want - e.face)); e.face += Math.max(-dt * 5, Math.min(dt * 5, d)); e.g.rotation.y = e.face; if (f) f.face = e.face; const step = t > Q.on + .2 && t < Q.yank + .5 ? 'wade' : 'stand'; if (f && f.state !== step && !(carry && t >= CARRY.walk[0])) W.go(f, step);
      // ---- the rope
      if (t < Q.throw) { if (t > .15) tow.swing(e, turnAt(t), .25 + .95 * ease(t, .15, .8)); for (let i = 1; i < 5; i++) if (at(tick[i])) sfx('swing', { pitch: .55 + .09 * i, volume: .28 + .08 * i }); }
      else if (t < Q.on) { if (at(Q.throw)) { from.copy(tow.hand(e)); from.x += S(e.face) * .8; from.y += .3; from.z += C(e.face) * .8; sfx('unfinThrow', { pitch: .95, volume: .9 }); } to.copy(tow.waist()); tow.fly(e, from, to, (t - Q.throw) / (Q.on - Q.throw), .9); }
      else if (carry && t >= CARRY.drop); else { const tight = Math.max(ease(t, Q.on + .1, Q.on + .4) * .8, ...Q.tugs.map(j => ease(t, j - .1, j) * (1 - .25 * ease(t, j + .2, j + .5))), ease(t, Q.yank - .1, Q.yank)) * (1 - .55 * ease(t, Q.down - .1, Q.down + .15) * (1 - ease(t, Q.down + .5, Q.seconds))); tow.hold(e, tight); }
      // ---- Tess
      if (at(Q.throw - .35)) a.m.pose('heave'); if (!carry || t < Q.down - .04) r.rotation.y = Math.atan2(p.x - r.position.x, p.z - r.position.z);
      if (at(Q.on)) { a.m.pose('pulled'); sfx('latch', { pitch: .75, volume: .9 }); W.bits.spray('chip', to.x, to.y - H.groundAt(to.x, to.z), to.z, 5, ['#c99a5c', '#f0d29a'], { speed: 2, up: 1.4, size: .1, life: .5 }); }
      if (t < Q.yank + .06) { let s = 0, lean = -.32 * ease(t, Q.on + .1, Q.on + .5); Q.tugs.forEach((j, i) => { s += ease(t, j - .02, j + .2) / Q.tugs.length; lean += .5 * ease(t, j - .02, j + .12) * (1 - ease(t, j + .15, j + .5)); if (at(j)) { sfx('creak', { pitch: .75 + .15 * i, volume: .8 }); env.shake(.12); W.bits.spray('dust', r.position.x, a.y - H.groundAt(r.position.x, r.position.z), r.position.z, 3, ['#e8dcc4', '#c4b294'], { speed: 1.4, up: .8, size: .4, life: .5, pull: 1 }); } }); r.position.set(mix(sx, ex, s), a.y, mix(sz, ez, s)); a.m.body.rotation.x = lean; }
      else if (!carry || t < Q.down - .04) { if (was < Q.yank + .06) { a.m.pose('tumble'); sfx('chainThrow', { pitch: .85, volume: .9 }); env.shake(.3); } const k = Math.min(1, (t - Q.yank - .06) / (Q.down - Q.yank - .06)), y1 = H.groundAt(lx, lz); r.position.set(mix(ex, lx, k), mix(a.y, y1, k * k) + 3.2 * k * (1 - k), mix(ez, lz, k)); a.m.body.rotation.x = k < 1 ? 1.15 * S(k * Math.PI * .72) : mix(a.m.body.rotation.x, -.42, Math.min(1, dt * 6)); }
      if (at(Q.down)) { a.m.pose('pulled'); W.bits.spray('dust', lx, .2, lz, 14, ['#f2d9a4', '#e0bd84'], { speed: 3.2, up: 1.8, size: .7, life: .7, pull: 1 }); sfx('land', { volume: .8 }); env.shake(.22); }
      // ---- the camera, three pictures: both of them from the side, then close to her while she fights the rope, then from the side again when he yanks
      if (carry && t > Q.down + .35) { const g = ease(t, CARRY.take, CARRY.take + 2.4), c = [CARRY.land[0] - 4.1 + .3 * g, CARRY.land[1] - 1.5 - .6 * g], m = [CARRY.land[0] - .1, CARRY.land[1] + .5]; stage.look(lookFrom(fromGate(...c), y0 + 1.35 + .25 * g, fromGate(...m), y0 + .75 + .75 * g), ease(t, Q.seconds - .6, Q.seconds)); return t >= Q.seconds; }          // the fourth picture: low and close from her side, so one sees his arms go under her
      const close = t > Q.on + .3 && t < Q.yank - .22, u = ease(t, Q.yank, Q.down + .1), eye = close ? [-9.3 - .25 * t, 4.0, 11.1] : mix3([.2, 13.2, 5.0], [-1.2, 12.2, 4.6], t < 2.5 ? ease(t, 0, 2.2) : u), see = close ? [-13.2, .5, 10.25] : mix3([-11.0, 5.2, 7.1], [-10.6, 7.0, 5.2], t < 2.5 ? 0 : u); stage.look(lookFrom(fromGate(eye[0], eye[1]), eye[2], fromGate(see[0], see[1]), see[2]), ease(t, Q.seconds - .6, Q.seconds));
      return t >= Q.seconds;
    },
    stop(taker) { const f = taker?.e && rec(taker.e); if (f) f.shape = null; },
  };
}
const fromWay = TAKE.way[0], tick = [0, .35, .72, 1.02, 1.27];
