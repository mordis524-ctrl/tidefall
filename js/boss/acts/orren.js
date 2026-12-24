// ORREN. Entrance: a clock that stopped stands in front of the gate, both hands on the floor, face down, no light in the cage. One tick. The
// key jerks round, and again, faster. A small sun catches in his cage, his face comes up in three ticks and finds you. Then he lifts off the
// floor, the hands meet at twelve over his head and fall open. Death: he runs down, every tick later than the last. He sinks, the cage falls
// open and the larks go home. It is quiet. Then, behind the gate, somebody puts out the lights, one by one. The gate does not move.
// Tools: `S` in js/boss/entrance.js. Seconds and metres; the clips are tools/atelier/orren/orren_dusk.py.
import { duskPlane, larks, set } from '../../fx/orrenPaint.js';
import { orrenSkin } from '../../fx/orrenSkin.js';
import { ORREN_PLACE as AT } from '../../data/duskGuardian.js';

const f = n => n / 30, HIT = f(96), KEY = [12, 24, 36, 46, 54, 60, 65, 69, 72].map(f), HOLD = .9;   // HOLD = how long nothing happens at all
const u = m => m.material.uniforms, one = v => ({ value: v });
// rings that run over the floor when the hands meet
const wave = S => { const m = S.add(duskPlane(26, 26, 'float r=length(p)/13., d=abs(r-e); a=(smoothstep(.05,.0,d)+smoothstep(.35,0.,e-r)*step(r,e)*.25)*(1.-e); c=mix(hot,pale,smoothstep(.05,0.,d));', { e: one(0) }, { order: 5, y: .2 })); m.visible = false; return m; };

export function enter(S) {
  const { THREE, smooth, ease, sat, first } = S, h = S.hero, from = [h.x - S.at.x, h.z - S.at.z], to = [-1.6, 7.6], ring = wave(S), T0 = first ? HOLD : HOLD + f(56), dust = new THREE.Color(.8, .6, .85), gold = new THREE.Color(1.5, .8, .3);
  const birds = S.add(larks(18, 'float w=seat.x*6.2832+go*(3.+seat.y*2.); float r=.6+go*(3.+3.*seat.z); at=vec3(sin(w)*r,3.4+seat.y*1.6+go*1.2,cos(w)*r); dir=vec3(cos(w),.1,-sin(w)); size=.8*up;', { go: one(0), up: one(0) }));
  let woke = false; S.cue(first ? 'asleep' : null, 0); S.put(0, 0, 0, 0); orrenSkin.force(first ? .10 : .6);
  return {
    camera: [
      [0, [2.6, .9, 11.2], [0, 3.5, 0]], [HOLD, [2.0, .95, 9.6], [0, 3.4, 0]], [HOLD + f(24), [1.3, 1.6, 6.9], [0, 3.3, .2]],
      [HOLD + f(40), [.6, 2.7, 5.1], [0, 4.3, .2]], [HOLD + f(58), [.4, 3.0, 5.0], [0, 4.6, .2]], [HOLD + f(76), [.9, 1.1, 9.4], [0, 3.9, 0]], [HOLD + HIT - .06, [1.4, .75, 10.2], [0, 4.7, 0]],
      [HOLD + HIT + .5, [.9, 1.1, 11.6], [0, 4.2, 0]], [HOLD + HIT + 2.2, [.2, 1.8, 12.4], [0, 3.6, 0]],
    ],
    events: [
      [.02, () => { if (first) S.play('arenaTint', 0, 0, { overrides: { color: [.035, .008, .10], strength: .50, fadeIn: .7, hold: HOLD + HIT - .75, fadeOut: .35 } }); }],
      ...KEY.map((t, i) => [HOLD + t, () => { S.sfx(i ? i % 2 ? 'orrenTock' : 'orrenTick' : 'orrenTock'); if (!i) S.shake(.05); }]),
      [HOLD + f(24), () => S.sfx('orrenKindle')], [HOLD + f(40), () => S.sfx('orrenTock')], [HOLD + f(52), () => { S.sfx('orrenTock'); S.shake(.08); }],
      [HOLD + f(66), () => { S.sfx('orrenRise'); for (const x of [-1.6, 0, 1.6]) S.burst(S.at.x + x, S.y0 + .2, S.at.z + .5, dust, 9); }],
      [HOLD + HIT, () => { S.sfx('orrenClash'); S.shake(.65); S.burst(S.at.x, S.y0 + 6.8, S.at.z, gold, 34); orrenSkin.flash(1); }],
    ],
    update(t) {
      const c = t - HOLD; if (!woke && t >= T0) { woke = true; S.cue('wake'); }
      // the light in the cage: off, a spark, off again, then it stays
      if (first) orrenSkin.force(c < f(24) ? .10 : c < f(30) ? .10 + .8 * (c - f(24)) / f(6) : c < f(38) ? .45 : c < HIT ? .5 + .75 * smooth((c - f(38)) / 1.4) : 1.35 - .35 * smooth((c - HIT) / .8)); else orrenSkin.force(c < HIT ? .6 + .7 * smooth((c - f(56)) / 1.1) : 1.3 - .3 * smooth((c - HIT) / .8));
      const e = sat((c - HIT) / 1.1); ring.visible = e > 0 && e < 1; u(ring).e.value = ease(e); u(ring).t.value = t; const go = sat((c - HIT + .1) / 1.6); set(birds, { t, go: ease(go), up: smooth((c - HIT + .1) / .25) * (1 - smooth((go - .7) / .3)) });
      S.light(first ? 1 - .74 * smooth(t / .5) * (1 - smooth((c - HIT + .1) / .5)) : 1);
      const g = ease(t / .8); h.x = S.at.x + from[0] + (to[0] - from[0]) * g; h.z = S.at.z + from[1] + (to[1] - from[1]) * g;
    },
    end() { S.put(0, 0, 0, 0); S.cue(null); orrenSkin.force(null); h.x = S.at.x + to[0]; h.z = S.at.z + to[1]; },
  };
}

export function die(S) {
  const { THREE, smooth, ease, sat, e } = S, yaw0 = Math.atan2(Math.sin(e.g.rotation.y), Math.cos(e.g.rotation.y)), D = f(84), OUT = f(190), QUIET = 6.9;   // D = he sits down, OUT = his light is gone, QUIET = the camera is at the gate
  const gate = [AT.gate[0] - S.at.x, AT.gate[1] - S.at.z], G = (x, y, z) => [gate[0] + x, y, gate[1] + z], ring = wave(S), dust = new THREE.Color(.8, .6, .85);
  // forty larks out of the cage, once around the court and up over the towers
  const flock = S.add(larks(40, 'float q=clamp(go*1.35-seat.x*.35,0.,1.), w=seat.y*6.2832+q*(5.+2.*seat.z); float r=.3+q*(4.5+4.*seat.z); at=vec3(sin(w)*r,2.2+q*q*(12.+5.*seat.w)+.3*sin(t*4.+seat.z*6.),cos(w)*r); dir=vec3(cos(w),.35+q*.5,-sin(w)); size=(.8+.5*seat.w)*smoothstep(0.,.04,q)*smoothstep(1.,.9,q);', { go: one(0) }));
  const once = {}; S.cue('undone'); e.stun = 0; { const h = S.hero, hx = h.x - S.at.x, hz = h.z - S.at.z; if (Math.hypot(hx, hz) < 4.2) { const k = Math.atan2(hx || 1, Math.max(.4, hz)); h.x = S.at.x + Math.sin(k) * 4.4; h.z = S.at.z + Math.cos(k) * 4.4; } }
  return {
    camera: [
      [0, [2.6, 1.4, 9.6], [0, 4, 0]], [.4, [3, 1.6, 11], [0, 3.8, 0]], [2.2, [2.2, 1.8, 9.8], [0, 3.2, 0]], [D, [1.6, 2.0, 8.8], [0, 2.7, 0]], [D + .9, [.9, 1.3, 10.4], [0, 4, 0]], [D + 2.4, [.4, 1.1, 11.6], [0, 6.2, -1]], [OUT - .5, [.4, 1.9, 9.4], [0, 2.8, 0]],
      [OUT + .35, [.3, 2.0, 8.8], [0, 2.4, 0]], [OUT + .36, G(1.6, 2.2, 10.6), G(0, 3.2, 0), 'cut'], [QUIET, G(.9, 2.4, 8.8), G(0, 4.4, 0)], [QUIET + 2.4, G(.3, 1.9, 8.4), G(0, 7.6, 0)], [QUIET + 3.6, G(0, 1.7, 7.6), G(0, 2.6, 0)],
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.5); }], [.25, () => S.sfx('orrenRundown')], [D, () => { S.sfx('orrenDown'); S.shake(.5); for (const x of [-1.8, 0, 1.8]) S.burst(S.at.x + x, S.y0 + .2, S.at.z + .6, dust, 12); }],
      [D + .28, () => S.sfx('orrenFree')], [OUT - .8, () => S.play('arenaTint', 0, 0, { overrides: { color: [.035, .008, .10], strength: .46, fadeIn: 1.2, hold: 4.4, fadeOut: .8 } })], [OUT + .1, () => { for (const y of [.6, 1.8, 3]) S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(.45, .25, .85), 16); S.play('vesperShards', 0, 0, { overrides: { count: 40, height: 3, spread: 4, lift: 4, duration: 1.2 } }); }], ...[0, 1, 2, 3].map(i => [QUIET + .35 + i * .5, () => { S.sfx('orrenCandle'); S.door?.lights?.(3 - i); }]), [QUIET + 2.9, () => { S.sfx('orrenKnock'); S.shake(.05); }],
    ],
    update(t) {
      e.mv = false; if (t > OUT + .1) e.g.visible = false;   // nothing is left of him but dusk
      S.put(0, 0, 0, yaw0 * (1 - smooth(t / 1.1))); orrenSkin.force(t < D ? 1.1 - .7 * smooth(t / D) : t < D + .5 ? .4 + 1.0 * smooth((t - D) / .35) : 1.4 * (1 - smooth((t - D - .5) / (OUT - D - .8))));
      const k = sat((t - D) / 1.2); ring.visible = k > 0 && k < 1; u(ring).e.value = ease(k); u(ring).t.value = t; set(flock, { t, go: sat((t - D - .2) / 3.4) }); S.light(1 - .45 * smooth((t - OUT + .6) / 1.2) * (1 - smooth((t - QUIET - 3.1) / .5)));
    },
    end() { orrenSkin.force(null); S.door?.lights?.(0); e.stun = 0; e.g.visible = false; },
  };
}
