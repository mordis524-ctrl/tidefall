// WHEN SOMEBODY HIT THEM: the fights of Bellwake's peaceful creatures. Numbers: WANDER_MOVES in js/data/wanderers.js. The words (think, on, tick, off,
// breaks) are explained at the top of brains.js, who calls what in foes.js. Until a hero hits one, none of this runs (js/peace/peace.js).
import { WANDER_MOVES } from '../../data/wanderers.js';
const S = Math.sin, C = Math.cos, rnd = (a, b) => a + Math.random() * (b - a), at = f => f.e.g.position, aim = (p, T) => Math.atan2(T.x - p.x, T.z - p.z), slot = f => f.e.def.atkCd;
const open = (f, mul) => { f.e.exposed = 9; f.e.exposedMul = mul; }, shut = f => { f.e.exposed = 0; };
const DIRT = ['#6b4a34', '#8f6a42', '#5fa04a'], PETALS = ['#ff9cc0', '#ffd0dc', '#fff0d0'];

// ================= MEADOWBACK: slow to turn, slow to get angry, and then very hard to stop. Even for himself =================
const M = WANDER_MOVES.meadowback;
const meadowback = {
  breaks: [], firm: f => f.state === 'charge' || f.state === 'stomp',
  birth(f) { f.nextStomp = rnd(1.5, 3); f.nextRun = rnd(.6, 2); },
  think(f, p, dt, T, d, W) {
    f.nextStomp -= dt; f.nextRun -= dt; const face = aim(p, T), off = Math.abs(Math.atan2(S(face - f.face), C(face - f.face)));
    if (f.state === 'walk') {
      if (T.jump) return false; const R = M.charge;
      if (f.nextRun < 0 && d > R.from && d < R.to && off < .35 && W.start(f)) { f.nextRun = rnd(...R.every); W.go(f, 'paw', { x: p.x, z: p.z, face }); return false; }
      if (f.nextStomp < 0 && d < M.stomp.from && W.start(f)) { f.nextStomp = rnd(...M.stomp.every); W.go(f, 'rear', { x: p.x + S(f.face) * M.stomp.out, z: p.z + C(f.face) * M.stomp.out }); return false; }
      if (d < M.butt.reach && off < .7) { if (f.cd < 0) W.go(f, 'butt'); f.face = W.turn(f.face, face, dt * 2.2); return false; }
      f.face = W.turn(f.face, face, dt * 2.4); if (off > 1.2) return false; return d > M.butt.reach * .8 && W.to(f, p, p.x + S(f.face) * d, p.z + C(f.face) * d, f.e.spd, dt, 0);
    }
    if (f.state === 'butt') { if (f.t > M.butt.wind * .55 && !f.did) { f.did = true; if (d < M.butt.reach + .4 && off < 1 && !T.jump) W.blow(f, T, M.butt.hurt); f.cd = slot(f) * M.butt.rest; } if (f.t > M.butt.wind) W.go(f, 'walk'); return false; }
    if (f.state === 'rear') { if (f.t > M.stomp.wind) W.go(f, 'stomp', f.a); return false; }
    if (f.state === 'stomp') { if (f.t > M.stomp.lie) { f.cd = .5; W.go(f, 'walk'); } return false; }
    if (f.state === 'paw') { f.face = W.turn(f.face, f.a.face, dt * 6); if (f.t > M.charge.wind) { f.run = 0; f.slow = 0; f.px = p.x; f.pz = p.z; W.go(f, 'charge', { ...f.a, x: p.x, z: p.z }); } return false; }
    if (f.state === 'charge') {
      const R = M.charge, s = R.speed * Math.min(1, .35 + f.t * 3) * dt, got = Math.hypot(p.x - f.px, p.z - f.pz); f.slow = f.t > .25 && got < s * .35 ? f.slow + dt : 0; f.px = p.x; f.pz = p.z; f.run += s;
      if (f.run > R.len || f.slow > .12) { W.go(f, 'puffed', { hard: f.slow > .12 ? 1 : 0 }); return false; } f.face = f.a.face; p.x += S(f.face) * s; p.z += C(f.face) * s; return true;
    }
    if (f.t > M.puffed.seconds) { f.cd = .6; W.go(f, 'walk'); } return false;
  },
  on: {
    butt(f) { f.did = false; f.long = M.butt.wind; },
    rear(f, a, W) { f.long = M.stomp.wind; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: M.stomp.r * f.big, wind: M.stomp.wind }); f.hit = f.m; W.sfx('meadowAngry'); },
    stomp(f, a, W) { f.long = M.stomp.lie; if (f.hit) W.strike(f, f.hit, M.stomp.hurt, { push: M.stomp.push }); W.sfx('meadowStomp'); W.shake(.38); W.shocks.add(a.x, a.z, .6, M.stomp.r * f.big, .4, '#e8d08a', .7); W.bits.spray('chip', a.x, .3, a.z, 13, DIRT, { speed: 5, up: 4.4, size: .15, life: .8 }); shed(f, W, 7); },
    paw(f, a, W) { const R = M.charge; f.long = R.wind; f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: (R.len + 1) * Math.min(1.2, f.big), width: R.wide * f.big, face: a.face, wind: R.wind }); W.sfx('meadowPaw'); },
    charge(f, a, W) { f.struck = new Set(); f.long = 1; W.sfx('meadowRun'); },
    puffed(f, a, W) { f.long = M.puffed.seconds; open(f, M.puffed.mul); W.sfx('meadowPuff'); if (a.hard) { W.shake(.3); W.sfx('meadowStomp'); } shed(f, W, 9); },
  },
  off: { puffed: shut },
  tick(f, dt, W) {
    if (f.state === 'paw' && (f.kick = (f.kick || 0) - dt) < 0) { f.kick = .45; const p = at(f); W.bits.spray('chip', p.x - S(f.face) * .4, .15, p.z - C(f.face) * .4, 4, DIRT, { speed: 3, up: 2.4, size: .11, life: .5 }); }
    if (f.state !== 'charge') return; const p = at(f), R = M.charge, hx = p.x + S(f.face) * 1.2, hz = p.z + C(f.face) * 1.2, r = R.wide * .5 * f.big + .25;
    if ((f.dust = (f.dust || 0) - dt) < 0) { f.dust = .07; W.bits.spray('dust', p.x, .3, p.z, 2, ['#d8c08a', '#c8d890'], { speed: 1.6, up: 1, size: .8, life: .7, pull: .6 }); W.shake(.07); }
    const hit = (x, z) => Math.hypot(x - hx, z - hz) < r || Math.hypot(x - p.x, z - p.z) < r;
    if (!f.struck.has('me') && !W.st.jump && hit(W.P.x, W.P.z)) { f.struck.add('me'); if (W.hurt(f, R.hurt)) W.shove(Math.atan2(W.P.x - p.x, W.P.z - p.z), R.push); }
    for (const m of W.minions()) if (!f.struck.has(m) && hit(m.x, m.z)) { f.struck.add(m); W.I.minions.hurt(m, Math.round(f.e.def.dmg * R.hurt), f.e); }
  },
  last(f, W, died) { if (!died) return; shed(f, W, 26); W.sfx('meadowLow'); },
};
// petals off his little tree
function shed(f, W, n) { const p = at(f); W.bits.spray('leaf', p.x - S(f.face) * .4, 2.7, p.z - C(f.face) * .4, n, PETALS, { speed: 1.9, up: 1.6, size: .15, life: 1.5, pull: 2.2 }); }

// ================= TIPTOE: one after another, like everything they do. After the last one nobody knows whose turn it is =================
const T_ = WANDER_MOVES.tiptoe;
const order = f => f.e.herd?.foes ? f.e.herd.foes.filter(e => !e.dead && !e.peace) : [f.e];
const tiptoe = {
  breaks: ['wind'],
  birth(f) { f.side = Math.random() < .5 ? -1 : 1; },
  think(f, p, dt, T, d, W) {
    const N = T_.peck, H = f.e.herd ||= { foes: [f.e] }, line = order(f), i = line.indexOf(f.e); if (H.round === undefined) { H.round = 0; H.pause = .5; } if (!i && f.state !== 'dizzy') H.pause -= dt;
    if (H.daze && f.dazed !== H.daze && f.state === 'walk') { f.dazed = H.daze; W.go(f, 'dizzy'); return false; }
    if (f.state === 'walk') {
      f.face = W.turn(f.face, aim(p, T), dt * 9); if (H.round >= line.length) H.round = 0;
      if (H.round === i && H.pause < 0 && !T.jump) { if (d < N.len * f.big) { if (W.start(f)) W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; } return W.to(f, p, T.x, T.z, f.e.spd * 1.25, dt, 9); }   // his turn: he runs up
      const u = Math.atan2(p.x - T.x, p.z - T.z) + f.side * .16, r = T_.ring + .5 * (i % 2), x = T.x + S(u) * r, z = T.z + C(u) * r; if (Math.hypot(x - p.x, z - p.z) < .25) return false; const g = f.face, m = W.to(f, p, x, z, f.e.spd * .8, dt, 0); f.face = g; return m;   // the others walk around him and wait
    }
    if (f.state === 'wind') { if (f.t > N.wind) W.go(f, 'peck', f.a); return false; }
    if (f.state === 'peck') { const k = Math.min(1, f.t / N.fly); p.x = f.a.x + S(f.a.face) * k * .75; p.z = f.a.z + C(f.a.face) * k * .75; if (f.t > N.fly + .14) { W.go(f, 'fly'); H.round++; H.pause = T_.gap; if (H.round >= line.length) { H.round = 0; H.pause = T_.dizzy.seconds + .7; H.daze = (H.daze || 0) + 1; } } return false; }
    if (f.state === 'fly') { p.x -= S(f.face) * 4.2 * dt; p.z -= C(f.face) * 4.2 * dt; if (f.t > N.back) W.go(f, 'walk'); return false; }
    if (f.t > T_.dizzy.seconds) W.go(f, 'walk'); return false;
  },
  on: {
    wind(f, a, W) { const N = T_.peck; f.long = N.wind; f.face = a.face; f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: N.len * f.big, width: N.wide * f.big, face: a.face, wind: N.wind }); f.hit = f.m; W.sfx('tipWind'); },
    peck(f, a, W) { f.long = T_.peck.fly; if (f.hit) W.strike(f, f.hit, T_.peck.hurt); W.sfx('tipPeck'); const s = a.face; W.bits.spray('chip', a.x + S(s) * 2, .2, a.z + C(s) * 2, 4, DIRT, { speed: 2.4, up: 2.6, size: .10, life: .45 }); },
    fly(f, a, W) { f.long = T_.peck.back; W.sfx('tipFlap'); },
    dizzy(f, a, W) { f.long = T_.dizzy.seconds; open(f, T_.dizzy.mul); W.sfx('tipLost'); },
  },
  off: { dizzy: shut },
  last(f, W, died) { if (!died) return; const p = at(f); W.bits.spray('leaf', p.x, 1.4, p.z, 12, ['#46bcb4', '#9ce4cc', '#fff6e6'], { speed: 2.6, up: 2.4, size: .13, life: 1, pull: 3 }); W.sfx('tipAlarm'); },
};
export const WANDER_BRAINS = { meadowback, tiptoe };
