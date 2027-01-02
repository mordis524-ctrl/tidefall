// WHAT GOES ON IN THE DROWNED CAPTAIN'S CREW. Numbers: js/data/raiders.js. The words (think, on, tick, off, breaks, last, W) are explained at the top of brains.js.
//   Table Boy   runs low circles around you, coils up, darts in with the fork, jumps back
//   Cook        gets in your way, his front is thick, and swings the cleaver once all the way around in front of him. Behind him, or after the swing, he is soft
//   Harpooner   stays back and throws. Then she has to pull the harpoon home by its rope: that is the moment to run at her
//   Hauler      slow. e.proof = a function: nothing hurts him, and it is told about every blow (js/game/combat.js).
//               Both fists over his head, then the ground jumps. Afterwards he needs a moment
// Two things any place may use:  e.orders = { to: [x, z], speed, pose, near, done, straight (not around things), firm (never gives up), wait } = he walks there and does nothing else (a story moves him), null = he fights again
//                                e.guards = { x, z } = a Cook stands between you and that spot            caughtBy(W, e, seconds) = a net fell on him
import { RAIDER_MOVES as V } from '../../data/raiders.js';
const rnd = (a, b) => a + Math.random() * (b - a), S = Math.sin, C = Math.cos, at = f => f.e.g.position, aim = (p, T) => Math.atan2(T.x - p.x, T.z - p.z), slot = f => f.e.def.atkCd, wrap = a => Math.atan2(S(a), C(a));
const open = (f, mul) => { f.e.exposed = 9; f.e.exposedMul = mul; }, shut = f => { f.e.exposed = 0; };
const SAND = ['#f2d9a4', '#e0bd84', '#fff0cc'], SEA = ['#bff4ff', '#7fd6e6', '#e8ffff'], say = (W, f, id, o) => { if (W.far(f, W.P.x, W.P.z) < 24) W.sfx(id, o); };
// around things that stand in the way: a place may say how (W.detour, js/land/newvale/raid/index.js)
const go = (W, f, p, x, z, s, dt, spin) => { const d = W.detour?.(p, x, z); return d ? W.to(f, p, d[0], d[1], s, dt, spin) : W.to(f, p, x, z, s, dt, spin); };
export function caughtBy(W, e, seconds) { const f = W.live.get(e); if (!f || e.dead) return false; W.go(f, 'caught', { s: seconds }); return true; }

// what all four have in common: orders come first, then a net, then the fight
const crew = K => ({
  ...K, breaks: [...(K.breaks || []), 'caught'].filter(s => s !== 'caught'), firm: f => f.state === 'caught' || !!f.e.orders || !!K.firm?.(f),
  think(f, p, dt, T, d, W) {
    if (f.state === 'caught') { if (f.t > f.long) { f.cd = .5; W.go(f, 'walk'); } return false; }
    const o = f.e.orders; if (o) {
      if (o.wait > 0) { o.wait -= dt; return K.think(f, p, dt, T, d, W); }          // first he finishes what he is doing
      o.age = (o.age || 0) + dt; const L = Math.hypot(o.to[0] - p.x, o.to[1] - p.z), pose = o.pose || 'wade'; if (f.state !== pose) W.go(f, pose);
      if (L < (o.near || .4) || o.until?.(d) || o.pose !== 'haul' && o.pose !== 'carry' && !o.firm && o.age > 16) { f.e.orders = null; W.go(f, 'walk'); f.cd = rnd(.2, .7); o.done?.(f); return false; }
      f.slowed = Math.max(0, (f.slowed || 0) - dt); if (f.e.hp < (f.hpWas ?? f.e.hp) - .5) f.slowed = o.stagger || 0; f.hpWas = f.e.hp; const s = (o.speed || 1) * (f.slowed > 0 ? .22 : 1); if (o.round) { const w = aim(p, { x: o.to[0], z: o.to[1] }), off = Math.abs(wrap(w - f.face)), q = s * dt * Math.max(.45, C(Math.min(1.2, off))); f.face = W.turn(f.face, w, dt * o.round); p.x += S(f.face) * q; p.z += C(f.face) * q; return true; }          // CARRY: with somebody in his arms he walks a bend, he doesn't spin on the spot
      return o.straight ? W.to(f, p, ...o.to, s, dt, 4) : go(W, f, p, ...o.to, s, dt, 4);
    }
    return K.think(f, p, dt, T, d, W);
  },
  on: { ...K.on, caught(f, a, W) { f.long = a.s || 3; open(f, V.caught.mul); say(W, f, 'latch', { pitch: .7 }); K.off?.any?.(f, W); }, wade(f) { f.long = 1; }, leave(f) { f.long = 1; }, haul(f) { f.long = 1; } },
  off: { ...K.off, caught: shut },
  last(f, W, died) { K.last?.(f, W, died); if (died) { const p = at(f), t = f.e.def.tall; W.bits.spray('chip', p.x, t * .5, p.z, 16, SEA, { speed: 3.4, up: 3.6, size: .15, life: .8, spread: .4 }); W.bits.spray('wisp', p.x, t * .6, p.z, 8, ['#8ffff0', '#d8fff8'], { speed: .7, up: 1.7, size: .13, life: 1.4, pull: -.4 }); } },          // the sea goes out of him, and something light goes up
});

// ================= TABLE BOY =================
const B = V.tableBoy;
const tableBoy = crew({
  breaks: ['wind'], birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.cd = rnd(.3, 1.8); f.sway = rnd(...B.sway); },
  think(f, p, dt, T, d, W) {
    const N = B.dart;
    if (f.state === 'walk') {
      if (f.cd < 0 && d < N.len * f.big - .2 && d > 1.2 && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      if (d < 1.5) { W.go(f, 'back'); return false; }
      if (d < B.circle + 1.8) {          // low and quick around him, sometimes the other way
        if ((f.sway -= dt) < 0) { f.sway = rnd(...B.sway); f.way *= -1; } const a = aim(T, p) + f.way * .62, R = B.circle, was = f.face, on = go(W, f, p, T.x + S(a) * R, T.z + C(a) * R, f.e.spd * .95, dt, 12); f.face = W.turn(was, aim(p, T) + f.way * .55, dt * 10); return on;
      }
      return go(W, f, p, T.x, T.z, f.e.spd * 1.1, dt, 10);
    }
    if (f.state === 'wind') { f.a.face = f.t < N.wind * .55 ? W.turn(f.a.face, aim(p, T), dt * 5) : f.a.face; f.face = f.a.face; if (f.m) point(f.m, p, f.a.face); if (f.t > N.wind) W.go(f, 'dart', { x: p.x, z: p.z, face: f.a.face }); return false; }
    if (f.state === 'dart') { const k = Math.min(1, f.t / N.fly), L = (N.len - .9) * f.big * k * (2 - k); f.face = f.a.face; p.x = f.a.x + S(f.face) * L; p.z = f.a.z + C(f.face) * L; if (f.t >= N.fly) W.go(f, 'hold', f.a); return false; }
    if (f.state === 'hold') { if (f.t > N.hold) W.go(f, 'back'); return false; }
    if (f.state === 'back') { const s = B.back.speed * (1 - f.k * .75) * dt; f.face = W.turn(f.face, aim(p, T), dt * 9); p.x -= S(f.face) * s; p.z -= C(f.face) * s; if (f.t > B.back.seconds) { f.cd = slot(f) * N.rest * rnd(.8, 1.3); f.way *= -1; W.go(f, 'walk'); } return true; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = B.dart.wind; f.face = a.face; f.m = f.hit = mark(f, W, B.dart.wind); say(W, f, 'cardTick', { pitch: .7, volume: .7 }); },
    dart(f, a, W) { f.long = B.dart.fly; if (f.hit) W.strike(f, f.hit, B.dart.hurt); say(W, f, 'swing', { pitch: 1.35 }); const p = at(f); W.bits.spray('dust', p.x, .15, p.z, 3, SAND, { speed: 1.6, up: 1, size: .4, life: .4, pull: 1 }); },
    hold(f) { f.long = B.dart.hold; }, back(f) { f.long = B.back.seconds; },
  },
});
// the warning turns with him while he still aims
function point(m, p, face) { m.x = p.x; m.z = p.z; m.face = face; m.mesh.rotation.y = face; m.mesh.position.x = p.x + S(face) * m.len / 2; m.mesh.position.z = p.z + C(face) * m.len / 2; }
const mark = (f, W, wind) => W.marks.add({ shape: 'lane', x: at(f).x, z: at(f).z, len: B.dart.len * f.big, width: B.dart.wide * f.big, face: f.a.face, wind });

// ================= COOK =================
const K = V.cook;
const cook = crew({
  breaks: [], firm: f => f.state === 'chop' || f.state === 'wind', birth(f) { f.cd = rnd(.5, 1.6); },
  think(f, p, dt, T, d, W) {
    const N = K.chop;
    if (f.state === 'walk') {
      if (f.cd < 0 && d < N.r * f.big * .86 && !T.jump && W.start(f)) { W.go(f, 'wind', { face: aim(p, T) }); return false; }
      const g = f.e.guards; if (g && Math.hypot(g.x - T.x, g.z - T.z) > 2.5) {          // in the way: a few steps in front of the hero, on the line to what he guards
        const a = aim(T, g), L = Math.min(2.4, Math.hypot(g.x - T.x, g.z - T.z) * .5), x = T.x + S(a) * L, z = T.z + C(a) * L, on = go(W, f, p, x, z, f.e.spd * 1.45, dt, 5); if (d < 5) f.face = W.turn(f.face, aim(p, T), dt * 5); return on;
      }
      if (d < K.stay) { f.face = W.turn(f.face, aim(p, T), dt * K.slow); return false; }
      return go(W, f, p, T.x, T.z, f.e.spd, dt, 3.2);
    }
    if (f.state === 'wind') { if (f.t > N.wind) W.go(f, 'chop', f.a); return false; }
    if (f.state === 'chop') { if (f.t > N.hold) W.go(f, 'done'); return false; }
    if (f.state === 'done') { if (f.t > .55) { f.cd = slot(f) * N.rest * .7; W.go(f, 'walk'); } return false; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = K.chop.wind; f.face = a.face; f.m = f.hit = W.marks.add({ shape: 'cone', x: at(f).x, z: at(f).z, r: K.chop.r * f.big, half: K.chop.half, face: a.face, wind: K.chop.wind }); say(W, f, 'unfinLift', { pitch: 1.3, volume: .5 }); },
    chop(f, a, W) { f.long = K.chop.hold; open(f, 1.35); if (f.hit) W.strike(f, f.hit, K.chop.hurt, { push: K.chop.push }); W.shake(.10); say(W, f, 'swing', { pitch: .62 }); const p = at(f); for (let i = -2; i <= 2; i++) { const q = a.face + i * .6; W.bits.spray('dust', p.x + S(q) * 2, .2, p.z + C(q) * 2, 2, SAND, { speed: 1.6, up: 1.1, size: .5, life: .45, pull: 1 }); } },
    done(f) { f.long = .55; },
  },
  off: { done: shut },
});

// ================= HARPOONER =================
const Q = V.harpooner; const HAND = { x: 0, y: 0, z: 0 };
function hand(f) { const b = f.B.hand, p = at(f); if (b) { b.getWorldPosition(f.v3 ??= new b.position.constructor()); HAND.x = f.v3.x; HAND.y = f.v3.y; HAND.z = f.v3.z; } else { HAND.x = p.x; HAND.y = 1.4; HAND.z = p.z; } return HAND; }
const harpooner = crew({
  breaks: ['wind', 'pull', 'jabUp'], birth(f) { f.next = rnd(.8, 2); f.way = Math.random() < .5 ? 1 : -1; f.B.show(true); },
  think(f, p, dt, T, d, W) {
    f.next -= dt; const N = Q.throw;
    if (f.state === 'walk') {
      if (f.next < 0 && d > N.from && d < N.len - 1 && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      if (f.cd < 0 && d < Q.jab.len - .3 && !T.jump && W.start(f)) { W.go(f, 'jabUp', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      if (d > N.len - 2.5) return go(W, f, p, T.x, T.z, f.e.spd, dt, 6);
      if (d < Q.keep - 2.5) { const a = aim(T, p), on = go(W, f, p, p.x + S(a) * 3, p.z + C(a) * 3, f.e.spd * .85, dt, 8); f.face = W.turn(f.face, aim(p, T), dt * 14); return on; }
      f.face = W.turn(f.face, aim(p, T), dt * 5); return false;
    }
    if (f.state === 'wind') { if (f.t < N.wind * .6) { const a = W.turn(f.a.face, aim(p, T), dt * 3.5); f.a.face = a; if (f.m) point(f.m, p, a); } f.face = f.a.face; if (f.t > N.wind) W.go(f, 'throw', { x: p.x, z: p.z, face: f.a.face }); return false; }
    if (f.state === 'throw') { if (f.t > f.long) W.go(f, 'pull', f.a); return false; }
    if (f.state === 'pull') { f.face = W.turn(f.face, f.a.face, dt * 8); if (f.t > Q.pull.seconds) { f.next = slot(f) * N.rest * rnd(.8, 1.2); f.cd = .4; W.go(f, 'walk'); } return false; }
    if (f.state === 'jabUp') { f.face = f.a.face; if (f.t > Q.jab.wind) W.go(f, 'jab', f.a); return false; }
    if (f.state === 'jab') { if (f.t > .42) { f.cd = slot(f) * Q.jab.rest * .5; f.next = Math.max(f.next, .5); W.go(f, 'walk'); } return false; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = Q.throw.wind; f.face = a.face; f.m = f.hit = lane(f, W, Q.throw, Q.throw.wind); say(W, f, 'telegraph', { pitch: .8, volume: .6 }); },
    throw(f, a, W) {          // it leaves her hand. Whoever stands in its way is hit when it gets there, not before
      const N = Q.throw; f.long = N.len / N.speed + .06; f.got = false; f.struck = new Set(); f.dist = 1; f.B.show(false); f.h = W.harpoons?.take(a.face); say(W, f, 'unfinThrow', { pitch: 1.2, volume: .7 }); },
    pull(f, a, W) { f.long = Q.pull.seconds; open(f, Q.pull.mul); const N = Q.throw, x = a.x + S(a.face) * N.len, z = a.z + C(a.face) * N.len; f.end = [x, z]; say(W, f, 'chainLift', { pitch: 1.3, volume: .5 }); W.bits.spray('dust', x, .15, z, 6, SAND, { speed: 2, up: 1.6, size: .5, life: .5, pull: 1 }); W.sfx('block', { pitch: .5, volume: .4 }); },
    jabUp(f, a, W) { f.long = Q.jab.wind; f.face = a.face; f.m = f.hit = lane(f, W, Q.jab, Q.jab.wind); },
    jab(f, a, W) { f.long = .42; if (f.hit) W.strike(f, f.hit, Q.jab.hurt, { push: 1.2 }); say(W, f, 'swing', { pitch: 1.1 }); },
  },
  off: { pull(f, W) { shut(f); home(f); }, any: home },
  tick(f, dt, W) {
    if (!f.h) return; const a = f.a, N = Q.throw, H = hand(f), base = f.e.g.position.y;
    if (f.state === 'throw') {
      const was = f.dist; f.dist = Math.min(N.len, 1 + f.t * N.speed); const k = f.dist / N.len, x = a.x + S(a.face) * f.dist, z = a.z + C(a.face) * f.dist; f.h.at(x, z, 1.75 * (1 - k * k) + .25, .06 + .42 * k * k); H.y += lift(W, f) - base; f.h.rope(H, .15 + .5 * (1 - k));
      const near = (o) => { const dx = o.x - a.x, dz = o.z - a.z, fw = dx * S(a.face) + dz * C(a.face), side = Math.abs(dx * C(a.face) - dz * S(a.face)); return side < N.wide / 2 * f.big + .3 && fw > was - .7 && fw < f.dist + .4; };
      if (!f.got && !W.st.jump && near(W.P)) { f.got = true; if (W.hurt(f, N.hurt)) { W.shove(a.face, 2.2); W.shake(.16); } } for (const o of W.minions()) if (!f.struck.has(o) && near(o)) { f.struck.add(o); W.I.minions.hurt(o, Math.round(f.e.def.dmg * N.hurt), f.e); }
    } else if (f.state === 'pull') {          // it comes back in tugs, one for each hand
      const k = Math.min(1, f.t / Q.pull.seconds), u = k * 5, e = (Math.floor(u) + Math.min(1, (u % 1) * 2.2)) / 5, p = at(f), q = 1 - Math.min(1, e), x = p.x + (f.end[0] - p.x) * q + S(a.face) * .9 * (1 - q), z = p.z + (f.end[1] - p.z) * q + C(a.face) * .9 * (1 - q); f.h.at(x, z, .16 + 1.0 * Math.max(0, e - .8) / .2, q > .97 ? .42 : .05); H.y += lift(W, f) - base; f.h.rope(H, (u % 1) > .45 ? .5 : .08);
      const n = Math.floor(u); if (n !== f.tug) { f.tug = n; say(W, f, 'creak', { pitch: 1.3, volume: .35 }); W.bits.spray('dust', x, .1, z, 2, SAND, { speed: .8, up: .8, size: .35, life: .4, pull: 1 }); }
    } else home(f);
  },
  last(f) { home(f); },
});
const lane = (f, W, N, wind) => W.marks.add({ shape: 'lane', x: at(f).x, z: at(f).z, len: N.len, width: N.wide * f.big, face: f.a.face, wind }), lift = (W, f) => W.height?.(at(f).x, at(f).z) || 0;
function home(f) { if (f.h) { f.h.off(); f.h = null; } f.B.show(true); }

// ================= HAULER =================
const H1 = V.hauler;
const hauler = crew({
  breaks: [], firm: f => f.state !== 'spent', birth(f) { f.cd = rnd(.6, 1.4); },
  think(f, p, dt, T, d, W) {
    const N = H1.slam;
    if (f.state === 'walk') {
      const L = Math.abs(wrap(aim(p, T) - f.face)); if (f.cd < 0 && d < H1.reach && L < .5 && !T.jump && W.start(f)) { W.go(f, 'wind', { face: aim(p, T) }); return false; }
      if (d < 1.9) { f.face = W.turn(f.face, aim(p, T), dt * 2.2); return false; } return go(W, f, p, T.x, T.z, f.e.spd * (d > 9 ? 1.5 : 1), dt, 2.6);
    }
    if (f.state === 'wind') { if (f.t > N.wind) W.go(f, 'slam', f.a); return false; }
    if (f.state === 'slam') { if (f.t > .22) W.go(f, 'spent'); return false; }
    if (f.state === 'spent') { if (f.t > H1.spent.seconds) W.go(f, 'up'); return false; }
    if (f.state === 'up') { if (f.t > .4) { f.cd = slot(f) * N.rest * .6; W.go(f, 'walk'); } return false; }
    if (f.state === 'letgo' && f.t > 1.1) shut(f);          // he stands still until she is on her feet, but isn't open that long
    if (f.state === 'grab' || f.state === 'lift' || f.state === 'roar' || f.state === 'take' || f.state === 'letgo') { if (f.t > f.long && !f.a.stay) W.go(f, 'walk'); return false; } return false;
  },
  on: {
    wind(f, a, W) { f.long = H1.slam.wind; f.face = a.face; const p = at(f); f.m = f.hit = W.marks.add({ shape: 'circle', x: p.x + S(a.face) * H1.slam.at, z: p.z + C(a.face) * H1.slam.at, r: H1.slam.r * Math.sqrt(f.big), wind: H1.slam.wind }); say(W, f, 'clubLift', { pitch: .85, volume: .8 }); },
    slam(f, a, W) { f.long = .22; const m = f.hit || { x: at(f).x + S(f.face) * H1.slam.at, z: at(f).z + C(f.face) * H1.slam.at, r: H1.slam.r }; if (f.hit) W.strike(f, f.hit, H1.slam.hurt, { push: H1.slam.push }); W.shake(.42); W.shocks.add(m.x, m.z, .5, m.r * 1.35, .42, '#ffe6b4', .8); W.bits.spray('dust', m.x, .2, m.z, 14, SAND, { speed: 4.2, up: 2.6, size: .9, life: .7, pull: 1 }); W.bits.spray('chip', m.x, .2, m.z, 12, SAND, { speed: 4.6, up: 5, size: .16, life: .8 }); say(W, f, 'giantStep', { volume: 1 }); say(W, f, 'clubSlam', { volume: .9 }); f.e.onSlam?.(m); },
    spent(f) { f.long = H1.spent.seconds; open(f, H1.spent.mul); }, up(f) { f.long = .4; }, grab(f, a) { f.long = a.s || 1.38; }, lift(f, a) { f.long = a.s || .5; },
    roar(f, a, W) { f.long = a.s || 3.9; say(W, f, 'crabHeave', { pitch: .62, volume: .9 }); }, take(f, a) { f.long = a.s || 2.9; }, carry(f) { f.long = 1; }, letgo(f, a) { f.long = a.s || 1.9; open(f, V.caught.mul); },
  },
  off: { spent: shut, letgo: shut },
  tick(f, dt, W) { if (!(f.v > .1)) return; if ((f.foot = (f.foot || 0) - dt * Math.max(.5, f.v)) < 0) { f.foot = .52; const p = at(f), d = W.far(f, W.P.x, W.P.z); if (d < 16) { W.shake(.05 * (1 - d / 16)); W.bits.spray('dust', p.x, .1, p.z, 2, SAND, { speed: .9, up: .7, size: .5, life: .45, pull: .8 }); W.sfx('giantStep', { volume: .28 * (1 - d / 18), pitch: 1.5 }); } } },
});
export const RAIDER_BRAINS = { tableBoy, cook, harpooner, hauler };
