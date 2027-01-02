// DAY ONE, how the two crabs think (switch `threeDays`). Loaded by js/land/foes/foes.js like every creature's brain. Numbers: js/data/dayOne/crabs.js
//   clawCrab   walks up, lifts its big claw high, slams it down where he stood, and is stuck in the sand for a while: that is when a blow counts in full
//   fishThief  runs along f.route = [[x, z], ...] with the fish, a little faster than he is when he comes close. At the end of it, it stops by itself (f.there) and waits. Nobody can hurt it
import * as THREE from 'three';
import { CLAW, FLEE } from '../../data/dayOne/crabs.js';
const S = Math.sin, C = Math.cos, SAND = ['#f2d9a4', '#e0bd84', '#fff0cc'], soft = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), p = new THREE.Quaternion(), r = new THREE.Quaternion();
// The claw: its bone is turned in the body's own space after the clip has moved it. The clip doesn't write a bone again that stands still, so what was added comes off first
function arm(f) {
  const man = f.B.man, B = ['Crusher', 'Nipper'].map(n => ({ o: man.getObjectByName(n), base: null, mine: new THREE.Quaternion() })), body = man.getObjectByName('Body'); let up = 0, low = 0, tug = 0, beat = 0;
  const bend = (b, a) => { if (!b.o) return; if (b.base && b.o.quaternion.equals(b.mine)) b.o.quaternion.copy(b.base); (b.base ??= new THREE.Quaternion()).copy(b.o.quaternion); p.identity(); for (let o = b.o.parent; o && o !== man; o = o.parent) p.premultiply(o.quaternion); q.setFromAxisAngle(X, a); b.o.quaternion.premultiply(r.copy(p).invert().multiply(q).multiply(p)); b.mine.copy(b.o.quaternion); };
  f.shape = dt => { const s = f.state, k = f.k, want = s === 'lift' ? soft(k * 1.5) : 0, down = s === 'slam' || s === 'stuck' ? 1 : 0; up += (want - up) * Math.min(1, dt * (s === 'slam' ? 40 : 9)); low += (down - low) * Math.min(1, dt * (down ? 34 : 6));
    const pull = s === 'stuck' ? Math.max(0, S(f.t * 13)) * .16 * (k > .25 ? 1 : 0) : 0, shake = s === 'lift' && k > .6 ? S(f.t * 46) * .05 : 0; bend(B[0], -1.75 * up + .62 * low - pull + shake); bend(B[1], -.35 * up);
    if (body) { man.rotation.x += -.20 * up + .24 * low - pull * .5; man.position.y += .06 * up - .05 * low; tug += ((s === 'stuck' ? 1 : 0) - tug) * Math.min(1, dt * 9); if (tug > .01) man.rotation.z += S(beat += dt * 13) * .05 * tug; } };
}
const aim = (a, b) => Math.atan2(b.x - a.x, b.z - a.z), at = f => f.e.g.position;
const shield = (f, on) => { if (!f.e.def) return; const A = CLAW[f.kind].armor; f.e.def.frontArmor = on && A < 1 ? A : undefined; };
const fight = (f, P, dt, T, d, W) => {
  const N = CLAW[f.kind];
  if (f.state === 'walk') { if (f.cd < 0 && d < N.near && W.start(f)) { W.go(f, 'lift', { x: P.x, z: P.z, face: aim(P, T) }); return false; } if (d < N.near * .72) { f.face = W.turn(f.face, aim(P, T), dt * 6); return false; } return W.to(f, P, T.x, T.z, f.e.spd * (d > 7 ? 1.5 : 1), dt); }
  if (f.state === 'lift') { if (f.t < N.lift * .72) { f.face = W.turn(f.face, aim(P, T), dt * 3.2); f.a.face = f.face; if (f.m && !f.m.gone) { f.m.x = P.x + S(f.face) * N.ahead; f.m.z = P.z + C(f.face) * N.ahead; f.m.mesh?.position.set(f.m.x, f.m.mesh.position.y, f.m.z); } } if (f.t > N.lift) W.go(f, 'slam', { x: P.x, z: P.z, face: f.face }); return false; }
  if (f.state === 'slam') { if (f.t > N.slam) W.go(f, 'stuck', f.a); return false; }
  if (f.state === 'stuck') { if (f.t > N.stuck) { f.cd = N.rest; W.go(f, 'walk'); } return false; }
  return false;
};
const on = {
  lift(f, a, W) { const N = CLAW[f.kind]; f.long = N.lift; f.face = a.face; f.m = f.hit = W.marks.add({ shape: 'circle', x: a.x + S(a.face) * N.ahead, z: a.z + C(a.face) * N.ahead, r: N.r, wind: N.lift + N.slam * .5 }); W.sfx('clawLift|cardTick', { pitch: f.kind === 'fishThief' ? 1.4 : 1, volume: .8 }); shield(f, true); },
  slam(f, a, W) { f.long = CLAW[f.kind].slam; },
  stuck(f, a, W) { const N = CLAW[f.kind], x = a.x + S(a.face) * N.ahead, z = a.z + C(a.face) * N.ahead, big = f.kind === 'clawCrab'; f.long = N.stuck; shield(f, false); W.strike(f, { shape: 'circle', x, z, r: N.r }, 1, { pad: 0 }); W.sfx('crabThud|slam', { pitch: big ? 1 : 1.5, volume: big ? .9 : .6 }); W.shake(big ? .22 : .08); W.bits.spray('dust', x, .2, z, big ? 14 : 7, SAND, { speed: 3.4, up: 2.6, size: big ? .7 : .4, life: .7, pull: 1, spread: .5 }); },
  walk(f) { shield(f, true); }, flee() {},
};
export const DAY_BRAINS = {
  clawCrab: { breaks: [], firm: () => true, birth(f) { f.cd = .8; arm(f); shield(f, true); }, think: fight, on },
  fishThief: { breaks: [], firm: f => f.state === 'flee', birth(f) { f.cd = .5; arm(f); }, on,
    think(f, P, dt, T, d, W) {
      if (f.state !== 'flee') return fight(f, P, dt, T, d, W); const R = f.route || []; f.run = (f.run || 0) + dt; let g = R[f.leg ||= 0];
      if (g && Math.hypot(g[0] - P.x, g[1] - P.z) < 1) g = R[++f.leg]; if (f.e.hp < f.e.max) f.e.hp = f.e.max; if (!g) { f.there = true; return false; }
      const v = d > FLEE.far[0] ? FLEE.far[1] : f.run > FLEE.tired ? FLEE.slow : d < FLEE.near[0] ? FLEE.near[1] : FLEE.run; if ((f.puff = (f.puff || 0) - dt) < 0) { f.puff = .16; W.bits.spray('dust', P.x, .1, P.z, 1, SAND, { speed: 1, up: .9, size: .35, life: .45, pull: .8 }); }
      return W.to(f, P, g[0], g[1], v, dt, 9);
    } },
};
