// WHAT GOES ON IN THEM: one brain and one trick for each creature of the windy flower hills. Numbers: js/data/land/bloomFoes.js. The words
// (think, on, tick, off, nudge, last, breaks) are explained at the top of brains.js, and who calls what in foes.js.
import { BLOOM_MOVES } from '../../data/land/bloomFoes.js';
import { status } from '../../status/store.js';
import { bloomSfx as snd } from '../../audio/bloomSounds.js';
const rnd = (a, b) => a + Math.random() * (b - a), S = Math.sin, C = Math.cos, at = f => f.e.g.position, aim = (p, T) => Math.atan2(T.x - p.x, T.z - p.z), slot = f => f.e.def.atkCd;
const open = (f, mul) => { f.e.exposed = 9; f.e.exposedMul = mul; }, shut = f => { f.e.exposed = 0; };          // free hits: exactly as long as the state lasts
const touch = (m, W) => W.minions().some(o => W.inside(m, o.x, o.z, .2));

// ================= 1. BLOWBALL: he holds his breath, and then he has nothing left to hide behind =================
const BB = BLOOM_MOVES.blowball;
const blowball = {
  breaks: ['wind', 'bump'],
  birth(f) { f.next = rnd(.1, 1.3); f.side = Math.random() * 6.28; },
  think(f, p, dt, T, d, W) {
    f.next -= dt; const B = BB.breath;
    if (f.state === 'walk') {
      if (f.next < 0 && d < B.from * f.big && !T.jump && W.start(f)) { f.next = rnd(...B.every); W.go(f, 'wind', { x: p.x, z: p.z }); return false; }
      if (d < BB.bump.reach) { f.face = W.turn(f.face, aim(p, T), dt * 9); if (f.cd < 0 && !T.jump) W.go(f, 'bump'); return false; }
      const a = d > 2.5 ? S(W.clock * 1.5 + f.side) * .5 : 0, u = aim(p, T) + a; return W.to(f, p, p.x + S(u) * d, p.z + C(u) * d, f.e.spd, dt);
    }
    if (f.state === 'bump') { const wind = Math.max(BB.bump.wind, f.long) /* BLOWS: longer with the camera behind the hero */; if (f.t > wind && !f.did) { f.did = true; if (d < BB.bump.reach + .45 && !T.jump) W.blow(f, T); f.cd = slot(f) * BB.bump.rest / 1.2; } if (f.t > wind + .22) W.go(f, 'walk'); return false; }
    if (f.state === 'wind') { f.face = W.turn(f.face, aim(p, T), dt * 3); if (f.t > B.wind) W.go(f, 'blow', { x: p.x, z: p.z }); return false; }
    if (f.state === 'blow') { if (f.t > B.blow) W.go(f, 'bald'); return false; }
    if (f.state === 'bald') {                                                  // away from you, in a zigzag, looking back
      if (f.t > BB.bald.seconds) { W.go(f, 'grow'); return false; } if (d > 9) return false;
      const u = aim(p, T) + Math.PI + S(f.t * 2.6 + f.side) * .75; return W.to(f, p, p.x + S(u) * 3, p.z + C(u) * 3, f.e.spd * BB.bald.run, dt, 12);
    }
    if (f.t > BB.grow) { f.cd = .4; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { f.long = BB.breath.wind; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: BB.breath.r * f.big, wind: BB.breath.wind + BB.breath.blow }); snd('ballIn'); },
    // the ring of seeds runs outward, and the warning fills up along with it
    blow(f, a, W) { const B = BB.breath, R = B.r * f.big; f.long = B.blow; f.hurt1 = false; f.hits = new Set(); f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: R, wind: B.blow }); W.seeds?.ring(a.x, a.z, R, B.blow, Math.round(30 * Math.min(1.5, f.big)), 1.05 * f.big); W.shocks.add(a.x, a.z, .5, R, B.blow, '#fff3cf', .7); snd('ballOut'); },
    bald(f) { f.long = BB.bald.seconds; open(f, BB.bald.mul); snd('ballBald'); },
    grow(f, a, W) { f.long = BB.grow; const p = at(f); W.bits.spray('wisp', p.x, 1.1, p.z, 6, ['#fff6d8', '#ffd76a'], { speed: 1.2, up: 1.6, size: .10, life: .6, pull: 1 }); snd('ballGrow'); },
    bump(f) { f.did = false; f.long = BB.bump.wind; snd('ballBump'); },
  },
  off: { bald: shut },
  tick(f, dt, W) {
    if (f.state === 'bald' && (f.loose = (f.loose || 0) - dt) < 0) { f.loose = .5; const p = at(f); W.seeds?.puff(p.x, 1.1, p.z, 1, .6); }
    if (f.state !== 'blow') return; const R = BB.breath.r * f.big, r = .5 + (R - .5) * f.k, was = f.k ? f.r0 ?? 0 : 0; f.r0 = f.k >= 1 ? 0 : r;
    const swept = (x, z) => { const l = Math.hypot(x - f.a.x, z - f.a.z); return l < r + .25 && l > was - .9 && l < R + .2; };
    if (!f.hurt1 && !W.st.jump && swept(W.P.x, W.P.z)) { f.hurt1 = true; W.hurt(f, BB.breath.hurt); }
    for (const m of W.minions()) if (!f.hits.has(m) && swept(m.x, m.z)) { f.hits.add(m); W.I.minions.hurt(m, Math.round(f.e.def.dmg * BB.breath.hurt), f.e); }
  },
  last(f, W, died) { if (!died) return; const p = at(f); if (f.state !== 'bald') W.seeds?.puff(p.x, 1.2, p.z, 16, 2.6); W.bits.spray('leaf', p.x, .5, p.z, 5, ['#93cc52', '#4aa04e', '#ff9a3c'], { speed: 2.4, up: 3, size: .16, life: .8, pull: 7 }); snd('ballBump'); },
};

// ================= 2. TWO-LIPS: one long bite. If it bites the ground, it has to let go of the ground first =================
const TL = BLOOM_MOVES.twolip;
const twolip = {
  breaks: ['wind'],
  birth(f) { f.cd = rnd(0, .6); },
  think(f, p, dt, T, d, W) {
    const N = TL.snap;
    if (f.state === 'walk') {
      if (d < N.from * f.big) { f.face = W.turn(f.face, aim(p, T), dt * 9); if (f.cd < 0 && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; } return d > 2.4 ? W.to(f, p, T.x, T.z, f.e.spd * .5, dt) : false; }
      return W.to(f, p, T.x, T.z, f.e.spd * (f.cd > 0 && d < 7 ? .6 : 1), dt);
    }
    if (f.state === 'wind') { if (f.t > N.wind) { f.bit = false; W.go(f, 'snap', f.a); } return false; }
    if (f.state === 'snap') {
      const k = Math.min(1, f.t / N.fly), L = (f.bit ? Math.min(N.len * f.big * .8, Math.max(.6, f.far ?? 9)) : N.len * f.big * .82) * (k * (2 - k)); p.x = f.a.x + S(f.a.face) * L; p.z = f.a.z + C(f.a.face) * L;
      if (f.t > N.fly + .05) W.go(f, f.bit ? 'back' : 'stuck'); return false;
    }
    if (f.state === 'back') { const s = -3.4 * dt; p.x += S(f.face) * s; p.z += C(f.face) * s; if (f.t > TL.back) { f.cd = slot(f) * N.rest; W.go(f, 'walk'); } return false; }
    if (f.t > TL.stuck.seconds) { f.cd = .6; W.go(f, 'walk', { pop: 1 }); } return false;
  },
  on: {
    walk(f, a) { if (a.pop) snd('lipsPop'); },
    wind(f, a, W) { const N = TL.snap; f.long = N.wind; f.face = a.face; f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: N.len * f.big, width: N.wide * f.big, face: a.face, wind: N.wind }); f.hit = f.m; snd('springDown'); },
    snap(f, a, W) {
      f.long = TL.snap.fly; snd('springOut'); if (!f.hit) return; const near = touch(f.hit, W), hit = W.strike(f, f.hit, TL.snap.hurt); f.far = Math.hypot(W.P.x - a.x, W.P.z - a.z) - .9; if (hit || near) W.nudge(f, 'bit');
    },
    back(f) { f.long = TL.back; snd('lipsShut'); },
    stuck(f, a, W) { f.long = TL.stuck.seconds; open(f, TL.stuck.mul); snd('lipsStuck'); W.shake(.06); const p = at(f), s = f.a.face ?? f.face, x = p.x, z = p.z; W.bits.spray('chip', x, .2, z, 8, ['#8a5a3a', '#b98a4a', '#6fae4a'], { speed: 3, up: 3.6, size: .12, life: .6 }); W.bits.spray('leaf', x, .3, z, 6, ['#ff6238', '#ff9e46', '#93cc52'], { speed: 2.6, up: 3, size: .15, life: .8, pull: 6 }); },
  },
  off: { stuck: shut },
  tick(f, dt, W) {
    if (f.state === 'stuck' && (f.tug = (f.tug || 0) - dt) < 0) { f.tug = .42; snd('lipsTug'); const p = at(f); W.bits.spray('chip', p.x, .15, p.z, 2, ['#8a5a3a', '#6fae4a'], { speed: 1.6, up: 2.2, size: .09, life: .4 }); }
    if (f.state === 'walk' && f.v > .3 && (f.hop = (f.hop || rnd(.1, .4)) - dt) < 0) { f.hop = .75; if (W.far(f, W.P.x, W.P.z) < 12) snd('springHop'); }
  },
  nudge(f, what, W) { if (what !== 'bit') return; f.bit = true; if (f.state === 'stuck' && f.t < .5) W.go(f, 'back'); },      // the friend was the one it got: his word comes a moment later
  last(f, W, died) { if (!died) return; const p = at(f); W.bits.spray('leaf', p.x, 1, p.z, 12, ['#ff4f4a', '#ff9e46', '#e2343c', '#ffe08c'], { speed: 3, up: 3.4, size: .20, life: 1.1, pull: 4 }); snd('springDown'); },
};

// ================= 3. THE LOOSE KITE: circles, dives, and has a very long tail =================
const LK = BLOOM_MOVES.looseKite;
const looseKite = {
  breaks: ['wind'],
  birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.cd = rnd(.4, 1.4); },
  think(f, p, dt, T, d, W) {
    const D = LK.dive;
    if (f.state === 'walk') {
      if (f.cd < 0 && d > 2 && d < D.len * f.big * .72 && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      if (d > LK.circle + 2.5) return W.to(f, p, T.x, T.z, f.e.spd * 1.25, dt);
      const now = aim(T, p) + f.way * .55, R = LK.circle, x = T.x + S(now) * R, z = T.z + C(now) * R, was = f.face; W.to(f, p, x, z, f.e.spd * 1.2, dt); f.face = W.turn(was, aim(p, T), dt * 5); return true;      // around you, and always looking at you
    }
    if (f.state === 'wind') { if (f.t > D.wind) { f.caught = false; W.go(f, 'dive', f.a); } return false; }
    if (f.state === 'dive') { const L = Math.min(D.len * f.big - .5, f.t * D.speed); p.x = f.a.x + S(f.a.face) * L; p.z = f.a.z + C(f.a.face) * L; if (L >= D.len * f.big - .5) W.go(f, f.caught ? 'rise' : 'tangled'); return false; }
    if (f.state === 'rise') { if (f.t > LK.rise) { f.cd = D.every; f.way *= -1; W.go(f, 'walk'); } return false; }
    if (f.t > LK.tangled.seconds) { f.cd = D.every * .7; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { const D = LK.dive; f.long = D.wind; f.face = a.face; f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: D.len * f.big, width: D.wide * f.big, face: a.face, wind: D.wind }); snd('kiteRear'); },
    dive(f, a, W) { const D = LK.dive; f.long = D.len * f.big / D.speed; f.hits = new Set(); f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: D.len * f.big, width: D.wide * f.big, face: a.face, wind: f.long }); snd('kiteDive'); },
    rise(f) { f.long = LK.rise; snd('kiteFlap'); },
    tangled(f, a, W) { f.long = LK.tangled.seconds; open(f, LK.tangled.mul); snd('kiteCaught'); const p = at(f); W.bits.spray('leaf', p.x, .3, p.z, 9, ['#ff6cae', '#6aa8ff', '#f8d85a', '#93cc52'], { speed: 3, up: 3, size: .15, life: .9, pull: 5 }); W.bits.spray('dust', p.x, .2, p.z, 4, ['#fff0c8', '#e8d890'], { speed: 2.4, up: 1, size: .7, life: .6, pull: .8 }); },
  },
  off: { tangled: shut },
  tick(f, dt, W) {
    if ((f.flap = (f.flap ?? rnd(.2, 1)) - dt) < 0) { f.flap = f.state === 'tangled' ? .35 : rnd(.7, 1.3); if (W.far(f, W.P.x, W.P.z) < 11) snd('kiteFlap'); }
    if (f.state !== 'dive') return; const D = LK.dive, l = Math.min(D.len * f.big - .4, f.t * D.speed), x = f.a.x + S(f.a.face) * l, z = f.a.z + C(f.a.face) * l, near = q => Math.hypot(q.x - x, q.z - z) < D.near * f.big;
    if ((f.wake = (f.wake || 0) - dt) < 0) { f.wake = .05; W.bits.spray('dust', x, .8, z, 1, ['#ffffff'], { speed: .4, up: .4, size: .5, life: .35, pull: 0 }); }
    if (!f.hits.has(1) && !W.st.jump && near(W.P)) { f.hits.add(1); if (W.hurt(f, D.hurt)) W.nudge(f, 'caught'); }
    for (const m of W.minions()) if (!f.hits.has(m) && near(m)) { f.hits.add(m); W.nudge(f, 'caught'); W.I.minions.hurt(m, Math.round(f.e.def.dmg * D.hurt), f.e); }
  },
  nudge(f, what, W) { if (what !== 'caught') return; f.caught = true; if (f.state === 'tangled' && f.t < .5) W.go(f, 'rise'); },
  last(f, W, died) { if (died) snd('windOff'); },
};

// ================= 4. HAYMAKER: one, two, and then the one he is named after. Don't play with fire near him. Or do =================
const HM = BLOOM_MOVES.haymaker, EMBERS = ['#ffd84a', '#ff9a2a', '#ff4a1c'], CHAFF = ['#ffe07e', '#efbe4e', '#cf8c38', '#fff6c4'];
const hot = f => f.lit > 0, mul = f => hot(f) ? HM.fire.hurt : 1, quick = f => hot(f) ? 1 / HM.fire.faster : 1;
const fist = (f, side, W) => { const s = S(f.face), c = C(f.face), o = HM.one.out * f.big, q = side * .55 * f.big; return { x: at(f).x + s * o + c * q, z: at(f).z + c * o - s * q }; };
const ready = (f, a, M, W) => { f.long = a.w || M.wind; f.face = a.face; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: HM.one.r * f.big, wind: f.long }); f.hit = f.m; snd('hayCreak'); };
const land = (f, a, M, W) => { f.long = .28; if (f.hit) W.strike(f, f.hit, M.hurt * mul(f)); snd('hayFist'); W.shake(.16); W.shocks.add(a.x, a.z, .3, HM.one.r * 1.15 * f.big, .32, hot(f) ? '#ffb04a' : '#ffe9b0', .7); W.bits.spray('leaf', a.x, .3, a.z, 7, CHAFF, { speed: 3.4, up: 3.2, size: .15, life: .8, pull: 6 }); if (hot(f)) W.bits.spray('wisp', a.x, .4, a.z, 8, EMBERS, { speed: 3.4, up: 3.4, size: .13, life: .6, pull: 2 }); };
const haymaker = {
  breaks: ['one', 'two', 'wind'], fire: true,
  birth(f) { f.lit = 0; f.cd = .2; f.face ??= 0; },
  calm(f) { f.lit = 0; },
  think(f, p, dt, T, d, W) {
    const e = f.e, H = HM.hay; if (hot(f) && (f.burn = (f.burn ?? HM.fire.tick) - dt) < 0) { f.burn += HM.fire.tick; W.I.damageEnemy(e, Math.max(1, Math.round(e.max * HM.fire.share)), null, 0, 0, true, null, 'none', 'burn'); if (e.dead) return false; }
    if (f.state === 'walk') {
      const lined = Math.abs(Math.atan2(S(aim(p, T) - f.face), C(aim(p, T) - f.face))) < .5;
      if (f.cd < 0 && lined && !T.jump && W.start(f) && d < HM.one.from * f.big) { f.face = aim(p, T); const q = fist(f, 1, W); W.go(f, 'one', { ...q, face: f.face, w: HM.one.wind * quick(f) }); return false; }
      return W.to(f, p, T.x, T.z, d > 1.9 * f.big ? e.spd * (hot(f) ? HM.fire.faster : 1) : 0, dt, 3.6);
    }
    if (f.state === 'one') { if (f.t > f.long) W.go(f, 'hit1', f.a); return false; }
    if (f.state === 'hit1') { if (f.t > f.long) { f.face = W.turn(f.face, aim(p, T), .7); const q = fist(f, -1, W); W.go(f, 'two', { ...q, face: f.face, w: HM.two.wind * quick(f) }); } return W.to(f, p, T.x, T.z, d > 1.5 * f.big ? 1.6 : 0, dt, 3); }
    if (f.state === 'two') { if (f.t > f.long) W.go(f, 'hit2', f.a); return false; }
    if (f.state === 'hit2') { if (f.t > f.long + .1) { if (d < (H.r + 1.2) * f.big) { const q = W.turn(f.face, aim(p, T), 1.2); W.go(f, 'wind', { x: p.x, z: p.z, face: q, w: H.wind * quick(f) }); } else { f.cd = slot(f) * HM.rest / 2; W.go(f, 'walk'); } } return false; }
    if (f.state === 'wind') { if (f.t > f.long) W.go(f, 'swing', f.a); return false; }
    if (f.state === 'swing') { if (f.t > H.swing) W.go(f, 'spent'); return false; }
    if (f.t > HM.spent.seconds) { f.cd = slot(f) * HM.rest / 2; W.go(f, 'walk'); } return false;
  },
  on: {
    one(f, a, W) { ready(f, a, HM.one, W); }, two(f, a, W) { ready(f, a, HM.two, W); }, hit1(f, a, W) { land(f, a, HM.one, W); }, hit2(f, a, W) { land(f, a, HM.two, W); },
    wind(f, a, W) { const H = HM.hay; f.long = a.w || H.wind; f.face = a.face; f.m = W.marks.add({ shape: 'cone', x: a.x, z: a.z, r: H.r * f.big, half: H.half, face: a.face, wind: f.long }); f.hit = f.m; snd('hayCreak'); W.sfx('telegraph'); },
    swing(f, a, W) {
      const H = HM.hay, R = H.r * f.big; f.long = H.swing; if (f.hit) W.strike(f, f.hit, H.hurt * mul(f), { push: H.push }); snd('haySwing'); W.shake(.35); f.sweep = 0;
    },
    spent(f) { f.long = HM.spent.seconds; open(f, HM.spent.mul); snd('hayStep'); },
  },
  off: { spent: shut },
  signs: { lit(f, a, W) { f.lit = a.s; f.burn = HM.fire.tick; f.cool = 0; status.set(f.e, 'burn', { seconds: a.s, hurt: Math.max(1, Math.round(f.e.max * HM.fire.share)), every: HM.fire.tick, from: 'Dry hay' }); snd('hayFire'); const p = at(f); W.bits.spray('wisp', p.x, 1.2, p.z, 18, EMBERS, { speed: 3, up: 4.5, size: .16, life: .9, pull: 1.5, spread: .8 }); W.shocks.add(p.x, p.z, .5, 2.4 * f.big, .4, '#ffb04a', .8); } },
  tick(f, dt, W) {
    f.e.ablaze ??= () => { if (!(f.lit > 0) && !f.e.dead && !f.e.calm && !((f.asked || 0) > W.clock)) { f.asked = W.clock + .5; W.nudge(f, 'fire'); } }; f.lit = Math.max(0, f.lit - dt);      // fire reached him: whoever lit it tells the host (js/game/combat.js, systems.js)
    const p = at(f), s = f.e.g.rotation.y;
    if (hot(f) && (f.spark = (f.spark || 0) - dt) < 0) { f.spark = .11; for (const d of [1, -1]) W.bits.spray('wisp', p.x + (C(s) * d * 1.25 + S(s) * .5) * f.big, .8 * f.big, p.z + (-S(s) * d * 1.25 + C(s) * .5) * f.big, 1, EMBERS, { speed: .7, up: 2.6, size: .13, life: .7, pull: -1, spread: .3 }); }
    if (f.state === 'walk' && f.v > .2 && (f.stepT = (f.stepT ?? .5) - dt) < 0) { f.stepT = .71; if (W.far(f, W.P.x, W.P.z) < 13) snd('hayStep'); W.bits.spray('leaf', p.x, .3, p.z, 1, CHAFF, { speed: 1, up: 1.4, size: .12, life: .8, pull: 3 }); }
    if (f.state === 'swing') while (f.sweep < f.k && f.sweep < 1) {                 // chaff along the arc, from his right to his left
      const a = f.a.face + HM.hay.half * (-1 + 2 * f.sweep) , r = HM.hay.r * .8 * f.big; f.sweep += .12; W.bits.spray('leaf', f.a.x + S(a) * r, .7, f.a.z + C(a) * r, 3, CHAFF, { speed: 2, up: 2.6, size: .16, life: .8, pull: 5, dir: [C(a) * 3, -S(a) * 3] }); W.bits.spray('dust', f.a.x + S(a) * r, .3, f.a.z + C(a) * r, 1, ['#fff0c0', '#e8cf8a'], { speed: 1.5, up: .8, size: .9, life: .6, pull: .6 }); if (hot(f)) W.bits.spray('wisp', f.a.x + S(a) * r, .8, f.a.z + C(a) * r, 3, EMBERS, { speed: 1.6, up: 2.4, size: .15, life: .7, pull: 1 });
    }
  },
  nudge(f, what, W) { if (what === 'fire' && !(f.lit > 0) && !f.e.calm) W.sign(f, 'lit', { s: HM.fire.seconds }); },
  last(f, W, died) { delete f.e.ablaze; if (!died) return; const p = at(f); snd('hayFall'); W.shake(.2); W.bits.spray('leaf', p.x, 1.2, p.z, 26, CHAFF, { speed: 4, up: 4.5, size: .18, life: 1.3, pull: 5, spread: .9 }); W.bits.spray('dust', p.x, .4, p.z, 8, ['#fff0c0', '#e8cf8a'], { speed: 2.8, up: 1.2, size: .9, life: .9, pull: .7, spread: 1 }); },
};
export const BLOOM_BRAINS = { blowball, twolip, looseKite, haymaker };
