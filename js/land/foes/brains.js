// WHAT GOES ON IN THEM: one brain and one trick for each creature of the Redmoon Coast. Numbers: js/data/land/redmoonFoes.js. Who calls what: foes.js.
//   think(f, p, dt, T, d, W)  the host only: where it walks (p) and which state comes next. T = who it goes for, d = how far away. True while it walks
//   on[state](f, a, W)        both browsers, when a state starts: warnings, sounds, and the blow against the hero of that browser
//   tick(f, dt, W)            both browsers, every frame      off[state] when a state ends      signs[x] something besides its state
//   nudge(f, what, W)         the host: something a hero did to it      last(f, W, died)      breaks = states that a stun ends      firm(f) = no stun shows
import * as THREE from 'three';
import { MOVES, FITS } from '../../data/land/redmoonFoes.js';
const rnd = (a, b) => a + Math.random() * (b - a), S = Math.sin, C = Math.cos, at = f => f.e.g.position, aim = (p, T) => Math.atan2(T.x - p.x, T.z - p.z);
const lane = (f, a, M, W, extra) => { f.long = M.wind; f.face = a.face; f.m = W.marks.add({ shape: 'lane', x: a.x, z: a.z, len: M.len * f.big, width: M.wide * f.big, face: a.face, wind: M.wind, ...extra }); f.hit = f.m; };
const slot = f => f.e.def.atkCd;                                            // Frenzied elites have a shorter one

// ================= 1. SOUR GRAPES: hurry, bump, jump. Beaten, they burst =================
const GR = MOVES.sourGrapes;
const sourGrapes = {
  breaks: ['wind', 'bump'],
  birth(f) { f.next = rnd(1.5, 5); f.side = Math.random() * 6.28; },
  think(f, p, dt, T, d, W) {
    f.next -= dt;
    if (f.state === 'walk') {
      if (f.next < 0 && d > GR.jump.from && d < GR.jump.to && !T.jump && W.start(f)) { f.next = rnd(...GR.jump.every); W.go(f, 'wind', { x: T.x, z: T.z }); return false; }
      if (d < GR.bump.reach) { f.face = W.turn(f.face, aim(p, T), dt * 9); if (f.cd < 0 && !T.jump) W.go(f, 'bump'); return false; }
      const a = d > 2.5 ? S(W.clock * 1.7 + f.side) * .55 : 0, u = aim(p, T) + a; return W.to(f, p, p.x + S(u) * d, p.z + C(u) * d, f.e.spd, dt);      // never in a straight line, there are always several of them
    }
    if (f.state === 'bump') { if (f.t > GR.bump.wind && !f.did) { f.did = true; if (d < GR.bump.reach + .45 && !T.jump) W.blow(f, T); f.cd = slot(f) * GR.bump.rest / 1.2; } if (f.t > GR.bump.wind + .22) W.go(f, 'walk'); return false; }
    if (f.state === 'wind') { f.face = W.turn(f.face, Math.atan2(f.a.x - p.x, f.a.z - p.z), dt * 12); if (f.t > GR.jump.wind) W.go(f, 'jump', { x: f.a.x, z: f.a.z, x0: p.x, z0: p.z }); return false; }
    if (f.state === 'jump') { const k = Math.min(1, f.t / GR.jump.air), a = f.a; p.x = a.x0 + (a.x - a.x0) * k; p.z = a.z0 + (a.z - a.z0) * k; if (k >= 1) W.go(f, 'land', { x: a.x, z: a.z }); return false; }
    if (f.t > .4) { f.cd = .5; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { f.long = GR.jump.wind; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: GR.jump.r * f.big, wind: GR.jump.wind + GR.jump.air }); f.hit = f.m; W.sfx('cardTick'); },
    jump(f, a, W) { f.long = GR.jump.air; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: GR.jump.r * f.big, wind: GR.jump.air }); W.sfx('jump'); },
    bump(f) { f.did = false; f.long = GR.bump.wind; },
    land(f, a, W) { if (f.hit) W.strike(f, f.hit, GR.jump.hurt); W.bits.spray('dust', a.x, .2, a.z, 5, ['#cbb0d8', '#a58ab8'], { speed: 2.2, up: 1, size: .5, life: .5, pull: 1 }); W.sfx('land'); },
  },
  tick(f) { f.e.lift = f.state === 'jump' ? S(Math.min(1, f.t / GR.jump.air) * Math.PI) * 1.5 : 0; },
  last(f, W, died) { f.e.lift = 0; if (!died) return; const p = at(f); W.left.burst(p.x, p.z, GR.juice, Math.min(1.5, f.big)); W.sfx('poof'); },
};

// ================= 2. THE STRAW BOSS: he points, the birds do the work =================
const SB = MOVES.strawBoss, FLY = SB.birds.out + SB.birds.back;
const flock = t => t < SB.birds.out ? S(t / SB.birds.out * Math.PI / 2) : t < FLY ? C((t - SB.birds.out) / SB.birds.back * Math.PI / 2) : 0;      // how far along the line they are, 0 to 1
function bait(f, W) {                                                       // on the way back the birds can be hit like any enemy. This one is only here, never sent to the friend
  const g = new THREE.Group(); W.scene.add(g); const def = { name: 'Three birds', hp: 1e6, size: 1.1, dmg: 0, xp: 0, spd: [0, 0], atkCd: 9, reach: 0, kbMul: 0, ownMoves: true, steady: true, tier: 'normal', level: f.e.def.level, yields: () => true };
  const e = { type: 'strawBirds', soulOf: '', def, g, fg: { scale: { x: 1 }, position: { y: 1 } }, bw: 0, hp: 1e6, max: 1e6, spd: 0, atk: 9, stun: 0, kb: new THREE.Vector3(), dead: 0, spawn: 1, ph: 0, aim: 0, flip: 0, pooled: false, told: true, story: true };
  e.valeThink = p => { p.x = f.fly.x; p.z = f.fly.z; e.kb.set(0, 0, 0); return false; }; g.position.set(f.fly.x, 0, f.fly.z); W.enemies.push(e); return e;
}
function callBack(f, W) { const y = f.fly; if (!y) return; f.fly = null; for (const b of y.birds) W.left.give('bird', b); if (y.bait) { const i = W.enemies.indexOf(y.bait); if (i >= 0) W.enemies.splice(i, 1); y.bait.dead = 1; y.bait.g.removeFromParent(); if (W.st.target === y.bait) W.st.target = f.e; } }
const soft = (f, s) => { f.e.exposed = s; f.e.exposedMul = SB.birds.mul; };
const strawBoss = {
  breaks: ['wind'],
  birth(f) { f.birds = true; },
  think(f, p, dt, T, d, W) {
    if (f.state === 'walk') {
      if (f.cd < 0 && d < f.e.def.range + .5 && !T.jump && W.start(f)) { const q = aim(p, T); W.go(f, 'wind', { x: p.x, z: p.z, face: q }); return false; }
      if (d > f.e.def.range - 1) return W.to(f, p, T.x, T.z, f.e.spd, dt); if (d < 4) { W.to(f, p, T.x, T.z, 0, dt); return W.to({ face: 0 }, p, T.x, T.z, -f.e.spd * .7, dt); }
      const u = aim(p, T) + 1.57; W.to(f, p, T.x, T.z, 0, dt); f.way = S(W.clock * .5 + f.ph) > 0 ? 1 : -1; p.x += S(u) * f.way * f.e.spd * .35 * dt; p.z += C(u) * f.way * f.e.spd * .35 * dt; return true;
    }
    if (f.state === 'wind') { if (f.t > SB.point.wind) W.go(f, 'out', { x: p.x, z: p.z, face: f.a.face }); return false; }
    if (f.state === 'out') { if (f.t > FLY) { f.cd = slot(f) - .4; W.go(f, 'walk'); } return false; }
    if (f.t > SB.down) { f.cd = 1; W.go(f, 'walk'); } return false;
  },
  on: {
    walk(f) { f.birds = true; f.e.exposed = 0; },
    wind(f, a, W) { lane(f, a, SB.point, W); W.sfx('swing'); },
    out(f, a, W) { f.long = FLY; f.birds = false; soft(f, FLY); f.fly = { x: a.x, z: a.z, face: a.face, len: SB.point.len * f.big, birds: [0, 1, 2].map(() => W.left.take('bird')), hit: new Set(), leg: 0 }; W.sfx('dodge'); },
    floored(f, a, W) { f.birds = false; f.long = SB.down; soft(f, SB.down); W.sfx('boneCrumble'); W.bits.spray('leaf', at(f).x, .8, at(f).z, 12, ['#e8b04a', '#c98a2a', '#f4d47a'], { speed: 2.6, up: 3, size: .2, life: 1, pull: 5 }); },
  },
  off: { out(f, W) { callBack(f, W); } },
  tick(f, dt, W) {
    const y = f.fly; if (f.state !== 'out' || !y) return; const k = flock(f.t), back = f.t > SB.birds.out, leg = back ? 1 : 0, s = S(y.face), c = C(y.face); if (leg !== y.leg) { y.leg = leg; y.hit.clear(); }
    y.x = y.x0 = f.a.x + s * k * y.len; y.z = f.a.z + c * k * y.len;
    y.birds.forEach((b, i) => { const w = (i - 1) * .52 * f.big, q = (i === 1 ? .45 : 0) * (back ? -1 : 1); b.root.position.set(y.x + c * w + s * q, 1.05 + S(f.t * 9 + i) * .10 + (1 - Math.min(1, k * 4)) * .6, y.z - s * w + c * q); b.root.rotation.set(0, y.face + (back ? Math.PI : 0), 0); b.root.scale.setScalar(f.big * 1.15); b.fly(f.t * 30 + i * 2); });
    const near = (x, z) => Math.hypot(x - y.x, z - y.z) < SB.birds.hit * f.big;
    if (!y.hit.has('hero') && !W.st.jump && near(W.P.x, W.P.z)) { y.hit.add('hero'); W.hurt(f, SB.birds.hurt); }
    for (const m of W.minions()) if (!y.hit.has(m) && near(m.x, m.z)) { y.hit.add(m); W.I.minions.hurt(m, f.e.def.dmg, f.e); }
    if (back && f.t < FLY - .08) { y.bait ??= bait(f, W); if (y.bait.hp < y.bait.max) { y.bait.hp = y.bait.max; W.left.scatter(y.x, y.z, 1.2, 2); W.sfx('dodge'); callBack(f, W); W.nudge(f, 'birds'); } }
  },
  nudge(f, what, W) { if (what === 'birds' && f.state === 'out') W.go(f, 'floored'); },
  last(f, W, died) { callBack(f, W); if (died) { W.left.scatter(at(f).x, at(f).z, 2); W.sfx('boneCrumble'); } },
};

// ================= 3. DOWNSPOUT: three jets, and then it needs water =================
const DS = MOVES.downspout;
const fill = (f, n) => { f.shots = n; f.full = n / DS.shots; const D = f.e.def; f.stone ??= D.frontArmor; D.frontArmor = n > 0 ? f.stone : 0; };
const jetMat = new THREE.MeshBasicMaterial({ color: '#7dffd6', transparent: true, opacity: .75, depthWrite: false, toneMapped: false }), foamMat = new THREE.MeshBasicMaterial({ color: '#eafff8', transparent: true, opacity: .9, depthWrite: false, toneMapped: false });
const jetGeo = new THREE.CylinderGeometry(1, .55, 1, 10, 6, true).rotateX(Math.PI / 2).translate(0, 0, .5);
const downspout = {
  breaks: ['wind'],
  birth(f) { fill(f, DS.shots); },
  think(f, p, dt, T, d, W) {
    if (f.state === 'walk') {
      if (f.shots <= 0) { W.go(f, 'cough'); return false; }
      if (f.cd < 0 && d < DS.jet.from * f.big && !T.jump && W.start(f)) { const q = aim(p, T); if (Math.abs(Math.atan2(S(q - f.face), C(q - f.face))) < .5) { W.go(f, 'wind', { x: p.x, z: p.z, face: q }); return false; } }
      return W.to(f, p, T.x, T.z, d > 2.6 ? f.e.spd : 0, dt, 3.2);             // it turns slowly: get behind it
    }
    if (f.state === 'wind') { if (f.t > DS.jet.wind) W.go(f, 'spit', { x: f.a.x, z: f.a.z, face: f.a.face, n: f.shots - 1 }); return false; }
    if (f.state === 'spit') { if (f.t > DS.jet.long) { f.cd = DS.jet.rest; W.go(f, f.shots > 0 ? 'walk' : 'cough'); } return false; }
    if (f.state === 'cough') { if (f.t > DS.cough) { const w = W.water(p.x, p.z); f.goal = w && Math.hypot(w[0] - p.x, w[1] - p.z) < DS.water ? w : null; f.dry = 0; W.go(f, f.goal ? 'seek' : 'drink', { long: f.goal ? 0 : DS.dryDrink }); } return false; }
    if (f.state === 'seek') {                                                  // stand between it and the brook, and it doesn't get by
      f.dry += dt; const [x, z] = f.goal, q = Math.atan2(x - p.x, z - p.z), left = Math.hypot(x - p.x, z - p.z), e = aim(p, T), blocked = d < 1.7 * f.big && C(e - q) > .45;
      if (left < 1.1) { W.go(f, 'drink', { long: DS.drink }); return false; } if (f.dry > DS.giveUp) { W.go(f, 'drink', { long: DS.dryDrink }); return false; }
      if (blocked) { f.face = W.turn(f.face, q, dt * 3); return false; } return W.to(f, p, x, z, f.e.spd * 1.15, dt, 4);
    }
    if (f.t > f.long) { f.cd = .8; W.go(f, 'walk', { n: DS.shots }); } return false;
  },
  on: {
    walk(f, a) { if (a.n) fill(f, a.n); },
    wind(f, a, W) { lane(f, a, DS.jet, W); W.sfx('telegraph'); },
    spit(f, a, W) {
      f.long = DS.jet.long; if (f.hit) W.strike(f, f.hit, DS.jet.hurt, { push: DS.jet.push }); fill(f, a.n); W.sfx('wave'); const s = S(a.face), c = C(a.face), L = DS.jet.len * f.big;
      const j = f.jet = new THREE.Group(); for (const [m, r] of [[jetMat, .5], [foamMat, .24]]) { const o = new THREE.Mesh(jetGeo, m); o.scale.set(r * f.big, r * f.big, L); o.userData.painted = true; o.renderOrder = 4; j.add(o); } j.position.set(a.x + s * .9, .95 * f.big, a.z + c * .9); j.rotation.y = a.face; W.scene.add(j);
      for (let i = 0; i < 5; i++) W.bits.spray('drop', a.x + s * L * (.2 + i * .2), .7, a.z + c * L * (.2 + i * .2), 5, ['#8dffdc', '#dffff4', '#36cfa4'], { speed: 2.5, up: 3.5, size: .2, life: .6, dir: [s * 5, c * 5] }); W.shocks.add(a.x + s * L, a.z + c * L, .3, 1.7, .4, '#9dffe2');
    },
    cough(f, a, W) { f.long = DS.cough; fill(f, 0); W.sfx('poof'); },
    seek(f) { fill(f, 0); }, drink(f, a) { f.long = a.long; fill(f, 0); },
  },
  off: { spit(f) { f.jet?.removeFromParent(); f.jet = null; } },
  calm(f, dt) { if (f.shots < DS.shots) fill(f, DS.shots); },
  tick(f, dt, W) {
    if (f.jet) { const k = f.t / DS.jet.long; f.jet.children.forEach((o, i) => { const r = [.5, .24][i] * f.big * Math.min(1, k * 7) * (1 - k * k * .8); o.scale.x = o.scale.y = Math.max(.01, r * (1 + .12 * S(f.t * 70 + i))); }); }
    if (f.state === 'drink') f.full = Math.min(1, f.t / f.long); f.pose = f.state;
    if ((f.state === 'cough' || f.state === 'seek') && (f.dust = (f.dust || 0) - dt) < 0) { f.dust = f.state === 'cough' ? .3 : .8; const p = at(f), q = f.e.g.rotation.y; W.bits.spray('dust', p.x + S(q) * 1.1, .9, p.z + C(q) * 1.1, 3, ['#b8b0c4', '#8f879e'], { speed: 1, up: 1, size: .5, life: .8, pull: .5, dir: [S(q) * 2, C(q) * 2] }); if (f.state === 'cough') W.sfx('block'); }
  },
  last(f, W, died) { f.jet?.removeFromParent(); if (died) { const p = at(f); W.sfx('slam'); W.shake(.15); W.bits.spray('drop', p.x, .6, p.z, 14, ['#8dffdc', '#36cfa4'], { speed: 2, up: 2.5, size: .18, life: .9 }); } },
};

// ================= 4. THE STRAY GATE: it swings open. Go through it =================
const SG = MOVES.strayGate;
const strayGate = {
  breaks: ['wind'],
  think(f, p, dt, T, d, W) {
    if (f.state === 'walk') {
      if (d < SG.slam.from * f.big) { f.face = W.turn(f.face, aim(p, T), dt * 9); if (f.cd < 0 && !T.jump && W.start(f)) W.go(f, 'wind', { x: p.x, z: p.z, face: aim(p, T) }); return false; }
      const near = d < 6 && f.cd > 0 ? .55 : 1; return W.to(f, p, T.x, T.z, f.e.spd * near, dt);
    }
    if (f.state === 'wind') { if (f.t > SG.slam.wind) W.go(f, 'slam', f.a); return false; }
    if (f.state === 'slam') { if (f.t > .55) { f.cd = slot(f) * SG.slam.rest / 1.1; W.go(f, 'walk'); } return false; }
    if (f.t > SG.bolted) { f.cd = .7; W.go(f, 'walk'); } return false;
  },
  on: {
    wind(f, a, W) { lane(f, a, SG.slam, W); f.front = null; W.sfx('door_open'); },
    slam(f, a, W) { if (f.hit) W.strike(f, f.hit, SG.slam.hurt, { stop: SG.slam.stop }); const s = S(a.face), c = C(a.face); W.sfx('gateShut'); W.shake(.18); W.bits.spray('chip', a.x + s * 1.2, .5, a.z + c * 1.2, 7, ['#ff7a4a', '#ffd0a0', '#8a84a8'], { speed: 4, up: 3, size: .10, life: .5 }); W.shocks.add(a.x + s * 1.2, a.z + c * 1.2, .4, 2 * f.big, .3, '#ffb48a', .6); },
    bolted(f, a, W) { f.long = SG.bolted; W.sfx('gateShut'); W.sfx('freeHits'); const p = at(f); W.bits.spray('chip', p.x, 1, p.z, 8, ['#ff7a4a', '#ffd0a0'], { speed: 3, up: 3, size: .09, life: .5 }); },
  },
  tick(f, dt, W) {                                                           // did the hero of this browser just walk or dodge between the posts?
    if (f.state !== 'wind') return; const p = at(f), dx = W.P.x - p.x, dz = W.P.z - p.z, s = S(f.a.face), c = C(f.a.face), ahead = dx * s + dz * c, side = dx * c - dz * s, was = f.front; f.front = ahead;
    if (was != null && was > 0 !== ahead > 0 && Math.abs(side) < SG.door * f.big && !W.st.jump && !W.st.dead) W.nudge(f, 'through');
    if ((f.creak = (f.creak || 0) - dt) < 0) { f.creak = .3; W.sfx('turn'); }
  },
  nudge(f, what, W) { if (what === 'through' && f.state === 'wind') W.go(f, 'bolted'); },
  last(f, W, died) { if (died) W.sfx('gateShut'); },
};

// ================= 5. STACK: seven stones. Every seventh of its health costs it one =================
const SK = MOVES.stack;
const drop = (f, W) => { for (const o of f.loose || []) { const b = o.b; if (b) W.left.toss([o.x, o.z], [o.x, o.z], { b, h: 0, long: .5, y1: -.7, spin: 0 }); } f.loose = []; if (f.ball) { W.left.give('stone', f.ball.b); f.ball = null; } };
const stack = {
  breaks: ['reach', 'lean'], firm: f => f.state === 'fallen' || f.state === 'pile',
  birth(f) { f.stones = SK.stones; f.loose = []; f.back = 0; f.ids = 0; f.away = false; },
  calm(f, dt, W) { if (f.loose.length || f.ball) drop(f, W); f.away = false; f.back = 0; f.stones = Math.max(f.stones, Math.ceil(f.e.hp / f.e.max * SK.stones)); },
  think(f, p, dt, T, d, W) {
    const e = f.e, want = Math.max(1, Math.ceil(e.hp / e.max * SK.stones));
    if (f.stones > want && !f.away) { const a = Math.random() * 6.28, r = rnd(1.7, 2.6) * Math.min(1.3, f.big); W.sign(f, 'lose', { n: f.stones - 1, x: p.x + S(a) * r, z: p.z + C(a) * r, id: ++f.ids }); }
    // a loose stone with nobody near it hops home, and brings its share of health along
    if (f.back < SK.loose.most) for (const o of f.loose) { if (o.home) continue; o.t = (o.t || 0) + dt; if (o.t < SK.loose.after) continue; const guard = [W.P, W.coop.on && W.coop.friend?.at, ...W.minions()].some(q => q && Math.hypot(q.x - o.x, q.z - o.z) < SK.loose.near); if (guard) { o.t = SK.loose.after - .8; continue; } f.back++; W.sign(f, 'home', { id: o.id }); break; }
    const spd = e.spd * (1 + (SK.stones - f.stones) * SK.faster);
    if (f.state === 'walk') {
      f.face = f.face ?? 0; if (f.cd < 0 && !T.jump && W.start(f)) { if (d < SK.fall.r * f.big - .3) { W.go(f, 'lean', { x: p.x, z: p.z }); return false; } if (d > SK.roll.from && d < SK.roll.len && f.stones > 2) { W.go(f, 'reach', { x: p.x, z: p.z, face: aim(p, T) }); return false; } }
      return W.to(f, p, T.x, T.z, d > 1.7 * f.big ? spd : 0, dt, 4);
    }
    if (f.state === 'reach') { if (f.t > SK.roll.wind) W.go(f, 'roll', f.a); return false; }
    if (f.state === 'roll') { if (!f.ball && !f.away && f.t > .3) { f.cd = SK.roll.rest * slot(f) / 2; W.go(f, 'walk'); } return f.t > .5 && d > 2 ? W.to(f, p, T.x, T.z, spd * .6, dt, 4) : false; }
    if (f.state === 'lean') { if (f.t > SK.fall.wind) W.go(f, 'fallen', f.a); return false; }
    if (f.state === 'fallen') { if (f.t > SK.fall.lie) W.go(f, 'pile'); return false; }
    if (f.t > SK.fall.pile) { f.cd = SK.fall.rest * slot(f) / 2; W.go(f, 'walk'); } return false;
  },
  on: {
    reach(f, a, W) { lane(f, a, SK.roll, W); W.sfx('giantStep'); },
    roll(f, a, W) { f.away = true; const b = W.left.take('stone'); b.root.scale.setScalar(1.15 * f.big); f.ball = { b, d: 0, x: a.x, z: a.z, hit: new Set() }; W.sfx('boneRise'); },
    lean(f, a, W) { f.long = SK.fall.wind; f.m = W.marks.add({ shape: 'circle', x: a.x, z: a.z, r: SK.fall.r * f.big, wind: SK.fall.wind }); f.hit = f.m; W.sfx('giantStep'); },
    fallen(f, a, W) { f.long = SK.fall.lie; if (f.hit) W.strike(f, f.hit, SK.fall.hurt); W.sfx('slam'); W.shake(.45); W.shocks.add(a.x, a.z, .6, SK.fall.r * f.big, .45, '#ff8a5a'); W.bits.spray('chip', a.x, .4, a.z, 14, ['#4a4066', '#7a6c98', '#ff6a3a'], { speed: 5, up: 4.5, size: .16, life: .8 }); W.bits.spray('dust', a.x, .3, a.z, 9, ['#8f86a4', '#b8aec8'], { speed: 3.6, up: 1.4, size: .8, life: .9, pull: .8, spread: 1.6 }); },
    pile(f, a, W) { f.long = SK.fall.pile; W.sfx('boneRise'); },
  },
  signs: {
    lose(f, a, W) { f.stones = a.n; const p = at(f), o = { id: a.id, x: a.x, z: a.z, t: 0, b: null }; f.loose.push(o); W.sfx('block'); W.bits.spray('chip', p.x, 1.4, p.z, 6, ['#4a4066', '#7a6c98', '#ff6a3a'], { speed: 3, up: 3, size: .13, life: .6 }); W.left.toss([p.x, p.z], [a.x, a.z], { y0: .3 * a.n, done: b => { if (!f.loose.includes(o)) return false; o.b = b; W.sfx('land'); return true; } }); },
    home(f, a, W) { const o = f.loose.find(q => q.id === a.id); if (!o) return; o.home = true; f.loose.splice(f.loose.indexOf(o), 1); const p = at(f), top = .33 * f.stones, fly = W.left.toss([o.x, o.z], [p.x, p.z], { b: o.b || undefined, y1: top, long: SK.loose.hop, h: 1.4, spin: -5, done: () => { if (f.e.dead || f.e.calm || f.gone) return false; f.stones = Math.min(SK.stones, f.stones + 1); if (W.host()) f.e.hp = Math.min(f.e.max, f.e.hp + f.e.max / SK.stones); W.sfx('boneRise'); return false; } }); f.homing = fly; W.sfx('jump'); },
  },
  tick(f, dt, W) {
    if (f.homing && f.homing.t < f.homing.long) { const p = at(f); f.homing.to = [p.x, p.z]; } else f.homing = null;
    const q = f.ball; if (!q) return; const L = SK.roll.len * f.big, s = S(f.a.face), c = C(f.a.face);
    if (!q.home) {
      q.d += SK.roll.speed * dt; q.x = f.a.x + s * q.d; q.z = f.a.z + c * q.d; const k = Math.min(1, q.d / 1.6); q.b.root.position.set(q.x, (1 - k) * 2.2 * f.big, q.z); q.b.root.rotation.y = f.a.face; q.b.man.position.y = .27; q.b.man.children.forEach(o => { o.position.y = -.27; }); q.b.man.rotation.x = q.d / .28;
      if ((q.dust = (q.dust || 0) - dt) < 0) { q.dust = .07; W.bits.spray('dust', q.x, .15, q.z, 1, ['#8f86a4'], { speed: .6, up: .8, size: .5, life: .5, pull: .5 }); }
      const near = (x, z) => Math.hypot(x - q.x, z - q.z) < .85 * f.big; if (!q.hit.has(1) && !W.st.jump && near(W.P.x, W.P.z)) { q.hit.add(1); if (W.hurt(f, SK.roll.hurt)) W.shove(f.a.face, 1); } for (const m of W.minions()) if (!q.hit.has(m) && near(m.x, m.z)) { q.hit.add(m); W.I.minions.hurt(m, Math.round(f.e.def.dmg * SK.roll.hurt), f.e); }
      if (q.d >= L) { q.home = true; q.t = 0; q.b.man.position.y = 0; q.b.man.children.forEach(o => { o.position.y = 0; }); }
    } else { q.t += dt; const wait = .35, k = Math.max(0, Math.min(1, (q.t - wait) / .8)), p = at(f), h = f.B.tall(f.stones - 1) * f.big; q.b.root.position.set(q.x + (p.x - q.x) * k, h * k + S(k * Math.PI) * 1.6, q.z + (p.z - q.z) * k); q.b.man.rotation.x = -k * 6; if (k >= 1) { W.left.give('stone', q.b); f.ball = null; f.away = false; W.sfx('block'); } }
  },
  last(f, W, died) { f.gone = true; if (f.ball) { const b = f.ball.b; b.man.position.y = 0; b.man.children.forEach(o => { o.position.y = 0; }); } drop(f, W); if (died) { W.sfx('boneCrumble'); W.shake(.25); W.bits.spray('dust', at(f).x, .4, at(f).z, 10, ['#8f86a4', '#b8aec8'], { speed: 3, up: 1.4, size: .8, life: 1, pull: .8, spread: 1 }); } },
};

// ================= 6. THE GOOD COAT: whoever wears it takes a third less =================
const GC = MOVES.goodCoat;
const undress = (f, W) => { const o = f.on; f.on = null; if (o) { if (o.coat === f.e) { delete o.takes; delete o.coat; } } if (f.was3) { f.B.root.scale.set(...f.was3); f.was3 = null; } };
const goodCoat = {
  breaks: ['wind'],
  think(f, p, dt, T, d, W) {
    const e = f.e, wears = o => !o.dead && !o.calm && o !== e && o.def.puppet && o.type !== 'goodCoat' && !o.coat && o.spawn >= 1, q = f.on?.g.position;
    if (f.state === 'worn') {
      const o = f.on; if (!o || o.dead || o.calm) { W.go(f, 'floor'); return false; } if (o.kb.length() > GC.push * (o.def.kbMul ?? 1)) { W.go(f, 'floor'); return false; }
      p.x = q.x; p.z = q.z; e.kb.set(0, 0, 0); f.face = o.g.rotation.y; return !!o.mv;
    }
    if (f.state === 'floor') { if (f.t > GC.down) { f.cd = 1; W.go(f, 'walk'); } return false; }
    if (f.state === 'wind') { const o = f.a.on; if (!o || o.dead || o.coat) { W.go(f, 'walk'); return false; } W.to(f, p, o.g.position.x, o.g.position.z, W.far(f, o.g.position.x, o.g.position.z) > .9 ? e.spd * .8 : 0, dt); if (f.t > GC.wear.wind) { if (W.far(f, o.g.position.x, o.g.position.z) < 3.4 * (o.def.size || 1)) W.go(f, 'worn', { on: o }); else W.go(f, 'walk'); } return false; }
    let best = null, most = 0; for (const o of W.enemies) if (wears(o)) { const l = W.far(f, o.g.position.x, o.g.position.z); if (l < GC.wear.look && o.hp / (1 + l * .05) > most) { most = o.hp / (1 + l * .05); best = o; } }
    if (best) { const b = best.g.position, l = Math.hypot(b.x - p.x, b.z - p.z); if (l < GC.wear.near * Math.max(1, best.def.size || 1) && f.cd < 0) { W.go(f, 'wind', { on: best }); return false; } return W.to(f, p, b.x, b.z, l > 1.2 ? e.spd : 0, dt); }
    const u = aim(p, T) + 2.6 + S(W.clock * .4 + f.ph) * .4; W.to(f, p, T.x, T.z, 0, dt); if (d > 6.5) return W.to(f, p, T.x, T.z, e.spd * .8, dt); if (d < 4.5) { p.x += S(u) * e.spd * .7 * dt; p.z += C(u) * e.spd * .7 * dt; return true; } return false;      // nobody left to be of use to: it keeps away from you, and flaps
  },
  on: {
    wind(f, a, W) { f.long = GC.wear.wind; if (a.on) f.m = W.marks.add({ shape: 'circle', color: '#4a8cff', edge: '#cfe4ff', x: a.on.g.position.x, z: a.on.g.position.z, r: 1.15 * Math.max(1, a.on.def.size || 1), wind: GC.wear.wind, move: () => [a.on.g.position.x, a.on.g.position.z] }); W.sfx('swing'); },
    worn(f, a, W) { const o = a.on; f.on = o; if (!o) return; o.takes = GC.takes; o.coat = f.e; const r = f.B.root.scale; f.was3 = [r.x, r.y, r.z]; const k = (o.def.size || 1) / (o.type in FITS ? { sourGrapes: .95, strawBoss: 1, downspout: 1.5, strayGate: 1.2, stack: 1.7 }[o.type] : 1); W.fits(f.B.root, [k, k, k], FITS[o.type] || FITS.other); W.sfx('pickup'); W.bits.spray('wisp', o.g.position.x, 1.2, o.g.position.z, 10, ['#6aa8ff', '#cfe4ff'], { speed: 2, up: 2.5, size: .14, life: .8, pull: 1 }); },
    floor(f, a, W) { f.long = GC.down; W.sfx('poof'); const p = at(f); W.bits.spray('dust', p.x, .3, p.z, 5, ['#6a7a9a', '#4a4a6a'], { speed: 2, up: 1, size: .6, life: .6, pull: .8 }); },
  },
  off: { worn(f, W) { undress(f, W); } },
  tick(f, dt, W) {
    const o = f.on, e = f.e, bar = f.state !== 'worn'; if (e.fg.visible !== bar) for (const c of e.g.children) if (c.isSprite) c.visible = bar; if (f.state !== 'worn' || !o) return;
    e.spawn = .999; if (W.st.target === e) W.st.target = o.dead ? null : o; const p = o.g.position; e.g.position.x = p.x; e.g.position.z = p.z; e.g.rotation.y = o.g.rotation.y; e.lift = o.lift || 0;      // while it's worn nobody can hit it: you hit whoever's in it
    if (W.st.dodge && !f.told2 && Math.hypot(W.P.x - p.x, W.P.z - p.z) < GC.touch * Math.max(1, o.def.size || 1)) { f.told2 = true; W.nudge(f, 'slip'); } else if (!W.st.dodge) f.told2 = false;
  },
  nudge(f, what, W) { if (what === 'slip' && f.state === 'worn') W.go(f, 'floor'); },
  last(f, W) { undress(f, W); },
};
export const BRAINS = { sourGrapes, strawBoss, downspout, strayGate, stack, goodCoat };
