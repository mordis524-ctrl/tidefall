// WHAT GOES ON IN HALFSTORM'S CREATURES: a crab, a pelican, a boar, a thief, a log with teeth, a chained hound, and the rare pearl crab. Numbers: js/data/land/newvale/foes.js.
// The words (think, on, tick, off, breaks, last) are explained at the top of brains.js, and who calls what in foes.js. First land of the game: one clear trick each.
import { VALE_MOVES as V } from '../../data/land/newvale/foes.js';
const rnd = (a, b) => a + Math.random() * (b - a), S = Math.sin, C = Math.cos, at = f => f.e.g.position, aim = (p, T) => Math.atan2(T.x - p.x, T.z - p.z), slot = f => f.e.def.atkCd;
const open = (f, mul) => { f.e.exposed = 9; f.e.exposedMul = mul; }, shut = f => { f.e.exposed = 0; };
const SAND = ['#f2d9a4', '#e0bd84', '#fff0cc'], DIRT = ['#6b4a34', '#8f6a42', '#5fa04a'], WOOD = ['#5a3a28', '#8a5a3a', '#6f8a4a'], say = (W, f, id, o) => { if (W.far(f, W.P.x, W.P.z) < 18) W.sfx(id, o); };
// around him in a circle, always looking at him
function around(f, p, dt, T, W, R, share = .8) { const a = aim(T, p) + f.way * .5, x = T.x + S(a) * R, z = T.z + C(a) * R, was = f.face; const on = W.to(f, p, x, z, f.e.spd * share, dt); f.face = W.turn(was, aim(p, T), dt * 7); return on; }
const lane = (W, f, a, m, wind) => W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: m.len * f.big, width: m.wide * f.big, face: a.face, wind });
const dash = (f, p, L) => { p.x = f.a.x + S(f.a.face) * L; p.z = f.a.z + C(f.a.face) * L; };

// ================= PINCHER: goes sideways, then forward, claws first =================
const P1 = V.pincher;
const pincher = {
  breaks: ['wind'], birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.cd = rnd(.2, 1.4); },
  think(f, p, dt, T, d, W) {
    const N = P1.snip;
    if (f.state === 'walk') {
      if (f.cd < 0 && d < N.len * f.big + .1 && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      if (d < P1.side + .6 && f.cd > 0) { if ((f.sway = (f.sway ?? P1.sway) - dt) < 0) { f.sway = rnd(.8, 1.9); f.way *= -1; } return around(f, p, dt, T, W, P1.side); }
      return W.to(f, p, T.x, T.z, f.e.spd * 1.15, dt);
    }
    if (f.state === 'wind') { if (f.t > N.wind) W.go(f, 'snip', f.a); return false; }
    if (f.state === 'snip') { const k = Math.min(1, f.t / .18); dash(f, p, N.lunge * f.big * k * (2 - k)); if (f.t > .42) { f.cd = slot(f) * N.rest; W.go(f, 'walk'); } return false; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = P1.snip.wind; f.face = a.face; f.m = f.hit = lane(W, f, a, P1.snip, P1.snip.wind); say(W, f, 'cardTick', { pitch: .8, volume: .7 }); },
    snip(f, a, W) { f.long = .42; if (f.hit) W.strike(f, f.hit, P1.snip.hurt); say(W, f, 'block', { pitch: 1.5, volume: .55 }); W.bits.spray('dust', a.x + S(a.face) * 1.6, .2, a.z + C(a.face) * 1.6, 4, SAND, { speed: 2, up: 1.4, size: .4, life: .45, pull: 1 }); },
  },
  last(f, W, died) { if (died) W.bits.spray('dust', at(f).x, .2, at(f).z, 7, SAND, { speed: 2.4, up: 2, size: .45, life: .6, pull: 1 }); },
};

// ================= GULLET: keeps away, and spits what it has swallowed. The stone is slow: move =================
const G1 = V.gullet;
const gullet = {
  breaks: ['wind', 'peck'], birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.next = rnd(.5, 1.8); },
  think(f, p, dt, T, d, W) {
    f.next -= dt; const N = G1.spit;
    if (f.state === 'walk') {
      if (d < G1.peck.reach && f.cd < 0 && !T.jump) { W.go(f, 'peck'); return false; }
      if (f.next < 0 && d > N.from && d < N.to && W.start(f)) { f.next = rnd(...N.every); W.go(f, 'wind', { x: T.x, z: T.z }); return false; }
      if (d > N.to - 1.5) return W.to(f, p, T.x, T.z, f.e.spd, dt);
      if (d < G1.keep - 1.6) { const a = aim(T, p); const on = W.to(f, p, p.x + S(a) * 3, p.z + C(a) * 3, f.e.spd * .8, dt); f.face = W.turn(f.face, aim(p, T), dt * 14); return on; }
      f.face = W.turn(f.face, aim(p, T), dt * 6); return false;
    }
    if (f.state === 'wind') { f.face = W.turn(f.face, aim(p, T), dt * 7); if (f.t > N.wind) W.go(f, 'spit', { x: T.x, z: T.z, fx: p.x, fz: p.z }); return false; }
    if (f.state === 'spit') { if (f.t > .5) W.go(f, 'walk'); return false; }
    if (f.state === 'peck') { f.face = W.turn(f.face, aim(p, T), dt * 5); if (f.t > G1.peck.wind && !f.did) { f.did = true; if (d < G1.peck.reach + .4 && !T.jump) W.blow(f, T, G1.peck.hurt); f.cd = slot(f) * G1.peck.rest * .6; } if (f.t > G1.peck.wind + .3) W.go(f, 'walk'); return false; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = G1.spit.wind; say(W, f, 'telegraph', { pitch: 1.3, volume: .5 }); },
    spit(f, a, W) { f.long = .5; f.face = Math.atan2(a.x - a.fx, a.z - a.fz); const N = G1.spit; f.shots ??= []; f.shots.push({ a: { ...a, fx: a.fx + S(f.face) * .7, fz: a.fz + C(f.face) * .7 }, t: 0, m: W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: N.r * f.big, wind: N.fly }), o: W.stone?.() }); say(W, f, 'arrow', { pitch: .7 }); },
    peck(f, a, W) { f.did = false; f.long = G1.peck.wind + .3; },
  },
  tick(f, dt, W) {
    if (!f.shots?.length) return; const N = G1.spit;
    for (let i = f.shots.length - 1; i >= 0; i--) { const q = f.shots[i]; q.t += dt; const k = Math.min(1, q.t / N.fly), x = q.a.fx + (q.a.x - q.a.fx) * k, z = q.a.fz + (q.a.z - q.a.fz) * k; q.o?.at(x, 1.5 * (1 - k) + 2.6 * 4 * k * (1 - k) * .6 + .15, z, q.t * 9);
      if (k >= 1) { f.shots.splice(i, 1); q.o?.off(); W.strike(f, q.m, N.hurt); W.bits.spray('chip', q.a.x, .2, q.a.z, 8, ['#8a8296', '#b8b0c4', '#6a6078'], { speed: 3.2, up: 3.4, size: .13, life: .6 }); W.bits.spray('dust', q.a.x, .2, q.a.z, 4, SAND, { speed: 2, up: 1, size: .6, life: .5, pull: .8 }); say(W, f, 'block', { pitch: .6, volume: .6 }); } }
  },
  last(f, W, died) { for (const q of f.shots || []) q.o?.off(); f.shots = null; if (died) W.bits.spray('leaf', at(f).x, .9, at(f).z, 12, ['#ffffff', '#f0dcc8', '#e8a878'], { speed: 2.6, up: 3, size: .17, life: 1.2, pull: 2 }); },
};

// ================= RAMMER: paws the ground, runs in a straight line, and has a sore head if nobody was there =================
const R1 = V.rammer;
const rammer = {
  breaks: [], firm: f => f.state === 'charge', birth(f) { f.next = rnd(.6, 2); f.way = Math.random() < .5 ? 1 : -1; },
  think(f, p, dt, T, d, W) {
    f.next -= dt; const face = aim(p, T), off = Math.abs(Math.atan2(S(face - f.face), C(face - f.face)));
    if (f.state === 'walk') {
      if (f.next < 0 && d > R1.paw.from && d < R1.paw.to && off < .4 && !T.jump && W.start(f)) { f.next = rnd(...R1.paw.every); W.go(f, 'wind', { x: p.x, z: p.z, face }); return false; }
      if (d < R1.butt.reach) { f.face = W.turn(f.face, face, dt * 5); if (f.cd < 0 && off < .7 && !T.jump) W.go(f, 'butt'); return false; }
      return W.to(f, p, T.x, T.z, f.e.spd, dt, 5);
    }
    if (f.state === 'wind') { if (f.t > R1.paw.wind) { f.run = 0; f.slow = 0; f.px = p.x; f.pz = p.z; W.go(f, 'charge', { ...f.a, x: p.x, z: p.z }); } return false; }
    if (f.state === 'charge') {
      const N = R1.run, s = N.speed * Math.min(1, .3 + f.t * 3.5) * dt, got = Math.hypot(p.x - f.px, p.z - f.pz); f.slow = f.t > .25 && got < s * .35 ? f.slow + dt : 0; f.px = p.x; f.pz = p.z; f.run += s;
      if (f.run > N.len || f.slow > .1) { const missed = !f.got || f.slow > .1; f.cd = .7; W.go(f, missed ? 'dizzy' : 'walk', { hard: f.slow > .1 ? 1 : 0 }); return false; } f.face = f.a.face; p.x += S(f.face) * s; p.z += C(f.face) * s; return true;
    }
    if (f.state === 'butt') { if (f.t > R1.butt.wind && !f.did) { f.did = true; if (d < R1.butt.reach + .4 && off < 1 && !T.jump) W.blow(f, T, R1.butt.hurt); f.cd = slot(f) * R1.butt.rest * .7; } if (f.t > R1.butt.wind + .3) W.go(f, 'walk'); return false; }
    if (f.state === 'dizzy' && f.t > R1.dizzy.seconds) { f.cd = .4; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { f.long = R1.paw.wind; f.face = a.face; f.m = lane(W, f, a, { len: R1.run.len, wide: R1.run.wide }, R1.paw.wind); say(W, f, 'meadowPaw'); },
    charge(f, a, W) { f.long = 1; f.got = false; f.struck = new Set(); say(W, f, 'meadowRun', { pitch: 1.3 }); },
    butt(f) { f.did = false; f.long = R1.butt.wind + .3; },
    dizzy(f, a, W) { f.long = R1.dizzy.seconds; open(f, R1.dizzy.mul); if (a.hard) { W.shake(.18); say(W, f, 'meadowStomp', { pitch: 1.3 }); } },
  },
  off: { dizzy: shut },
  tick(f, dt, W) {
    if (f.state === 'wind' && (f.dig = (f.dig || 0) - dt) < 0) { f.dig = .26; const p = at(f); W.bits.spray('chip', p.x - S(f.face), .1, p.z - C(f.face), 4, DIRT, { speed: 2.6, up: 2.4, size: .12, life: .5 }); }
    if (f.state !== 'charge') return; const p = at(f), N = R1.run, m = { shape: 'circle', x: p.x + S(f.face) * .6, z: p.z + C(f.face) * .6, r: N.wide * .62 * f.big, face: f.face };
    if (!f.got && !W.st.jump && Math.hypot(W.P.x - m.x, W.P.z - m.z) < m.r + .3) { f.got = true; if (W.hurt(f, N.hurt)) W.shove(f.face, N.push); }
    for (const o of W.minions()) if (!f.struck.has(o) && Math.hypot(o.x - m.x, o.z - m.z) < m.r + .3) { f.struck.add(o); W.I.minions.hurt(o, Math.round(f.e.def.dmg * N.hurt), f.e); }
    if ((f.dust = (f.dust || 0) - dt) < 0) { f.dust = .07; W.bits.spray('dust', p.x, .15, p.z, 1, ['#d8c890', '#a8b070'], { speed: 1, up: .9, size: .6, life: .5, pull: .6 }); }
  },
};

// ================= SNATCHER: two quick cuts and away again, with some of your gold. It drops what it took =================
const S1 = V.snatcher;
const snatcher = {
  breaks: ['wind'], birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.cd = rnd(.1, 1); f.purse = 0; },
  think(f, p, dt, T, d, W) {
    const N = S1.slash;
    if (f.state === 'walk') {
      if (f.cd < 0 && d < N.reach && !T.jump && W.start(f)) { W.go(f, 'wind', { n: 0 }); return false; }
      if (f.cd > 0 && d < S1.side + 1.4) { if ((f.sway = (f.sway ?? 1) - dt) < 0) { f.sway = rnd(.7, 1.6); f.way *= -1; } return around(f, p, dt, T, W, S1.side, .75); }
      return W.to(f, p, T.x, T.z, f.e.spd * (d > 6 ? 1.15 : 1), dt, 10);
    }
    const n = f.a.n || 0;
    if (f.state === 'wind') { f.face = W.turn(f.face, aim(p, T), dt * 7); if (d > 1.35) { p.x += S(f.face) * 1.6 * dt; p.z += C(f.face) * 1.6 * dt; } if (f.t > f.long) { const hit = d < N.reach + .35 && !T.jump; W.go(f, 'slash', { n }); if (hit) { W.blow(f, T, N.hurt); if (T.hero && !W.st.dodge) this.steal(f, W); } } return false; }
    if (f.state === 'slash') { if (f.t > .26) W.go(f, n < 1 ? 'wind' : 'back', { n: n + 1 }); return false; }
    if (f.state === 'back') { const s = S1.back.speed * (1 - f.k * .7) * dt; f.face = W.turn(f.face, aim(p, T), dt * 9); p.x -= S(f.face) * s; p.z -= C(f.face) * s; if (f.t > S1.back.seconds) { f.cd = slot(f) * N.rest; W.go(f, 'walk'); } return true; }
    return false;
  },
  steal(f, W) { const has = W.env.gold?.() || 0, n = Math.min(has, S1.steals); if (!n || f.purse >= S1.steals * 3) return; W.env.gold(-n); f.purse += n; if (!f.told) { f.told = true; W.env.toast('It took ' + n + ' gold. Get it back!'); } },
  on: { wind(f, a, W) { f.long = a.n ? S1.slash.again : S1.slash.wind; }, slash(f, a, W) { f.long = .26; say(W, f, 'swing', { pitch: 1.25 }); }, back(f) { f.long = S1.back.seconds; } },
  last(f, W, died) { if (!died) { if (f.purse) W.env.gold(f.purse); return; } const p = at(f); if (f.purse) { W.env.gold(f.purse); W.env.toast('You got your ' + f.purse + ' gold back'); } W.bits.spray('chip', p.x, .8, p.z, 8, ['#ffd84a', '#e8a020', '#fff0a0'], { speed: 2.4, up: 3.4, size: .11, life: .8 }); },
};

// ================= ROTJAW: a fallen log beside the path. Its eyes blink. Too close, and the log opens =================
const J1 = V.rotjaw;
const rotjaw = {
  breaks: ['wind'], firm: f => f.state === 'lunge', birth(f, W) { f.cd = .1; f.first = true; },
  // while nobody is near it lies in the leaves (its camp says `hides`): a calm body in the pose of a log
  calm(f, dt, W) { f.e.calm.mood = 'hidden'; f.sink = J1.hidden.sink; f.first = true; if ((f.blink = (f.blink ?? 2) - dt) < 0) { f.blink = rnd(2.4, 4.5); const p = at(f), a = f.face; if (W.far(f, W.P.x, W.P.z) < 16) W.bits.spray('wisp', p.x + S(a) * .9, .5, p.z + C(a) * .9, 2, ['#ffe08a', '#fff6c8'], { speed: .15, up: .25, size: .09, life: .5, pull: 0 }); } },
  think(f, p, dt, T, d, W) {
    const N = J1.lunge;
    if (f.state === 'walk') {
      if (f.cd < 0 && d < (f.first ? 6 : N.from) * f.big && !T.jump && W.start(f)) { W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T), first: f.first ? 1 : 0 }); f.first = false; return false; }
      f.first = false; if (d < 2.2) { f.face = W.turn(f.face, aim(p, T), dt * 4); return false; } return W.to(f, p, T.x, T.z, f.e.spd, dt, 4.5);
    }
    if (f.state === 'wind') { if (f.t > f.long) { f.bit = false; W.go(f, 'lunge', f.a); } return false; }
    if (f.state === 'lunge') { const k = Math.min(1, f.t / N.fly); dash(f, p, N.len * .72 * f.big * k * (2 - k)); if (f.t > N.fly + .22) W.go(f, f.bit ? 'walk' : 'stuck'); return false; }
    if (f.t > J1.stuck.seconds) { f.cd = .5; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { f.long = a.first ? J1.lunge.first : J1.lunge.wind; f.face = a.face; f.m = f.hit = lane(W, f, a, J1.lunge, f.long); if (a.first) { const p = at(f); W.bits.spray('leaf', p.x, .4, p.z, 12, WOOD, { speed: 3, up: 3.2, size: .17, life: .9, pull: 5 }); say(W, f, 'meadowAngry', { pitch: .8 }); } },
    lunge(f, a, W) { f.long = J1.lunge.fly + .22; f.cd = slot(f) * J1.lunge.rest; if (f.hit && W.strike(f, f.hit, J1.lunge.hurt)) { f.bit = true; } say(W, f, 'block', { pitch: .55 }); },
    stuck(f, a, W) { f.long = J1.stuck.seconds; open(f, J1.stuck.mul); const p = at(f); W.bits.spray('chip', p.x + S(f.face), .15, p.z + C(f.face), 8, WOOD, { speed: 2.8, up: 3, size: .13, life: .6 }); },
  },
  off: { stuck: shut },
  last(f, W, died) { if (died) W.bits.spray('chip', at(f).x, .5, at(f).z, 12, WOOD, { speed: 3, up: 3.4, size: .18, life: .9 }); },
};

// ================= CUR: circles, leaps, bites twice. The one to be careful with =================
const C1 = V.cur;
const cur = {
  breaks: ['wind'], firm: f => f.state === 'leap', birth(f) { f.way = Math.random() < .5 ? 1 : -1; f.next = rnd(.4, 1.6); },
  think(f, p, dt, T, d, W) {
    f.next -= dt; const L = C1.leap, B = C1.bite;
    if (f.state === 'walk') {
      if (f.next < 0 && d > L.from && d < L.to && !T.jump && W.start(f)) { f.next = rnd(...L.every); W.go(f, 'wind', { x: T.x, z: T.z, fx: p.x, fz: p.z }); return false; }
      if (f.cd < 0 && d < B.reach && !T.jump && W.start(f)) { W.go(f, 'bite', { n: 0 }); return false; }
      if (f.cd > 0 && d < C1.circle + 1.5) { if ((f.sway = (f.sway ?? 1) - dt) < 0) { f.sway = rnd(1, 2.2); f.way *= -1; } return around(f, p, dt, T, W, C1.circle, .85); }
      return W.to(f, p, T.x, T.z, f.e.spd, dt, 7);
    }
    if (f.state === 'wind') { f.face = W.turn(f.face, aim(p, f.a), dt * 9); if (f.t > L.wind) W.go(f, 'leap', { ...f.a, fx: p.x, fz: p.z }); return false; }
    if (f.state === 'leap') { const k = Math.min(1, f.t / L.air); p.x = f.a.fx + (f.a.x - f.a.fx) * k * .9; p.z = f.a.fz + (f.a.z - f.a.fz) * k * .9; if (k >= 1) W.go(f, 'land', f.a); return false; }
    if (f.state === 'land') { if (f.t > .6) { f.cd = .45; W.go(f, 'walk'); } return false; }
    if (f.state === 'bite') { f.face = W.turn(f.face, aim(p, T), dt * 5); if (f.t > f.long * .62 && !f.did) { f.did = true; if (d < B.reach + .35 && !T.jump) W.blow(f, T, B.hurt); } if (f.t > f.long) { if (!f.a.n && d < B.reach + .8) W.go(f, 'bite', { n: 1 }); else { f.cd = slot(f) * B.rest; W.go(f, 'walk'); } } return false; }
    return false;
  },
  on: {
    wind(f, a, W) { f.long = C1.leap.wind; f.m = f.hit = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: C1.leap.r * f.big, wind: C1.leap.wind + C1.leap.air }); say(W, f, 'meadowAngry', { pitch: 1.35 }); },
    leap(f, a) { f.long = C1.leap.air; f.keep = f.hit; },
    land(f, a, W) { f.long = .6; if (f.keep) W.strike(f, f.keep, C1.leap.hurt); W.shake(.14); W.shocks.add(a.x, a.z, .4, C1.leap.r * f.big, .3, '#e8d0a0', .6); W.bits.spray('chip', a.x, .2, a.z, 8, DIRT, { speed: 3.4, up: 3, size: .13, life: .6 }); say(W, f, 'meadowStomp', { pitch: 1.5, volume: .6 }); },
    bite(f, a) { f.did = false; f.long = (a.n ? C1.bite.again : C1.bite.wind) / .62; },
  },
  tick(f) { f.e.lift = f.state === 'leap' ? S(f.k * Math.PI) * 1.25 : 0; },
};

// ================= PEARL PINCHER: rare, and gone in nine seconds. Digs itself in =================
const Q1 = V.pearl;
const pearl = {
  breaks: [], birth(f) { f.left = Q1.seconds; f.turnIn = 0; },
  think(f, p, dt, T, d, W) {
    if (f.state === 'dig') { if (f.t > Q1.dig) { f.away = true; f.e.dead = .001; } return false; }
    f.left -= dt; if (f.left < 0) { W.go(f, 'dig'); return false; }
    if ((f.turnIn -= dt) < 0) { f.turnIn = rnd(.35, .8); f.bend = rnd(-.9, .9); } const a = aim(T, p) + (d < 5 ? f.bend * .7 : f.bend), x = p.x, z = p.z, on = W.to(f, p, x + S(a) * 3, z + C(a) * 3, f.e.spd * (d < 7 ? 1 : .6), dt, 11);
    if (Math.hypot(x - (f.lx ?? 1e9), z - (f.lz ?? 1e9)) < f.e.spd * dt * .25) f.bend = -Math.sign(f.bend || 1) * 1.9; f.lx = x; f.lz = z; return on;
  },
  on: { dig(f, a, W) { f.long = Q1.dig; const p = at(f); W.bits.spray('dust', p.x, .2, p.z, 9, SAND, { speed: 2.4, up: 2, size: .5, life: .8, pull: 1 }); } },
  tick(f, dt, W) { if ((f.shine = (f.shine || 0) - dt) < 0) { f.shine = .22; const p = at(f); W.bits.spray('wisp', p.x + rnd(-.4, .4), rnd(.4, .9), p.z + rnd(-.4, .4), 1, ['#ffffff', '#ffe0f4', '#d8e8ff'], { speed: .3, up: .8, size: .10, life: .7, pull: 0 }); } },
  last(f, W, died) { if (f.away) W.env.toast('It dug itself in. Next time.'); else if (died) W.bits.spray('wisp', at(f).x, .6, at(f).z, 18, ['#ffffff', '#ffd8f0', '#c8e0ff'], { speed: 3, up: 3, size: .14, life: 1.1, pull: 2 }); },
};
export const VALE_BRAINS = { pincher, gullet, rammer, snatcher, rotjaw, cur, pearl };
