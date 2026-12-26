// CLOCKMANE (level 17): a lion as big as a barn whose mane is a dandelion. Numbers: js/data/land/bloomGiants.js. Shared rules: giantKit.js.
//   asleep   sits on his hill with his face in the sun, like any other flower. Walk up to him, or hit him
//   phase 1  the gold mane.   Q Swat (paws, left, right)   W Pounce (he wiggles first)   E Big Breath (walk around it)   Roar (rings, jump them)   Tail (for who stays behind him)
//   phase 2  the white mane: it counts. Twelve tufts leave it, one by one, and land where you are. The last one comes down soft, and then he strikes
//            THE HOUR: everything on the hill is hit, except beside the last seed. After it he lies flat, out of breath
//   phase 3  bald. He feels for his hair, and is furious: three pounces in a row, and he runs you over
import * as T from 'three';
import { createGiant } from './giantKit.js';
import { NEW } from '../data/newLooks.js';
import { NEAR_FOES } from '../data/nearFoes.js';
import { bloomSfx } from '../audio/bloomGiantSounds.js';
import { createTufts, createDial, warmPaints } from '../fx/bloomGiantFx.js';

const HIDE = .0015;
export function createClockmane(env, spec, e, mdl, info) {
  const G = createGiant(env, spec, e, mdl, info), { clips, marks, bits, shocks } = G, S = spec, C = info.clips, hero = env.player.position, L = S.look, W = S.words, ph = a => Array.isArray(a) ? a[Math.min(G.phase, a.length) - 1] : a;
  const kitSfx = G.sfx; G.sfx = (n, i) => n.startsWith('giant') ? kitSfx(n, i) : n !== 'none' && bloomSfx(n, i);
  const bone = n => mdl.body.getObjectByName(n), petals = [], tufts = []; for (let h = 1; h <= 12; h++) { petals.push(bone('petal' + h)); tufts.push(bone('tuft' + h)); }
  const seeds = createTufts(env.scene, S.at), dial = createDial(env.scene, L.dial); dial.at(S.at[0], S.at[1]);
  let mane = 'gold', count = 0, nextTuft = 0, down = false, purr = 1, step = 0, turnOf = 0, owed = null, struck = false, rushing = false, seedAt = null, nap = -1, loose = 1;
  const gold = Array(12).fill(1), white = Array(12).fill(0), goldTo = Array(12).fill(1), whiteTo = Array(12).fill(0);
  const setMane = (kind, now) => { mane = kind; for (let i = 0; i < 12; i++) { goldTo[i] = kind === 'gold' ? 1 : 0; whiteTo[i] = kind === 'white' ? 1 : 0; if (now) { gold[i] = goldTo[i]; white[i] = whiteTo[i]; } } };
  setMane('gold', true); e.tufts = null;                              // e.tufts: how many have left (the health bar shows them, js/data/bossBarsBloom.js)

  const flecks = (x, z, a) => { if (mane === 'gold') bits.spray('leaf', x, 2.6, z, 2, L.petal, { size: .3, speed: 2.4, up: 3, pull: 2.4, drag: 1, life: 1.2 }); else if (mane === 'white') bits.spray('wisp', x, 2.8, z, 2, L.seed, { size: .16, speed: 1.6, up: 2, pull: .5, drag: 1, life: 1.2 }); bits.spray('dust', x, 1.8, z, 1, L.dust, { size: .7, speed: 1, up: .8, pull: .3, drag: 1.6, grow: 1, life: .6 }); };
  for (const [id, P] of [['front', S.front], ['back', S.back]]) G.part(id, { size: P.size, height: P.height, at: () => G.at(0, down ? P.ahead * 1.1 : P.ahead), mul: () => down ? S.tired.mul : e.exposed > 0 ? loose : 1, hit: () => { G.sfx('lionHit'); const [x, z] = G.at(0, P.ahead), a = Math.atan2(hero.x - x, hero.z - z); flecks(x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.5); } });

  // ---- moving ----
  const settle = function* (s, turn = 1) { clips.play('idle', { keep: true, fade: .25 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn * turn)); };
  const aim = function* (most = .5, speed = 2.2) { let k = 0; while (k < most && Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .06) { k += G.dt; G.turn(G.toHero(), S.turn * speed); yield; } };
  const steps = (rate, every) => { step -= G.dt * rate; if (step < 0) { step = every; G.sfx('lionStep'); if (G.far() < 14) G.shake(.05); } };
  const stroll = function* (seconds, near) { let t = 0; const angry = G.phase === 3; while (t < seconds && G.far() > near) { t += G.dt; G.turn(G.toHero(), S.turn * (angry ? 1.5 : 1)); if (angry) { clips.play('run', { keep: true, rate: .74, fade: .2 }); G.go(6.4 * (G.far() > near + 2 ? 1 : .6)); steps(1, .22); } else { const r = [1, 1.12][G.phase - 1] || 1; clips.play('walk', { keep: true, rate: r * S.pace / 2.04, fade: .25 }); G.go(S.pace * r); steps(r, .34); } yield; } };
  const dust = (x, z, r, n = 12) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; bits.spray('dust', x + Math.sin(a) * r * .5, .3, z + Math.cos(a) * r * .5, 1, L.dust, { size: 1, speed: 1, up: 1.3, pull: .5, drag: 1.8, grow: 1.3, life: .9, dir: [Math.sin(a) * 4, Math.cos(a) * 4] }); } bits.spray('leaf', x, .2, z, n >> 1, L.grass, { size: .28, speed: 4, up: 5, pull: 6, drag: .8, spread: r * .4, life: 1 }); };

  const winded = function* () { clips.play('idle', { keep: true, fade: .3, rate: 1.6 }); G.open(S.winded.seconds, S.winded.mul); loose = S.winded.mul; yield* G.wait(S.winded.seconds, () => { if (Math.random() < .2) { const [x, z] = G.at(0, 3); bits.spray('wisp', x, 2.4, z, 1, ['#ffd070', '#fff0b0'], { size: .2, speed: 1, up: 1.6, pull: -.6, spread: 1.2, life: .8 }); } }); loose = 1; e.exposed = 0; };   // he missed: free hits for a moment

  // ---- Q: Swat ----
  function* swipes() {
    const Q = S.swipe, n = ph(Q.chain), slow = G.soft('Q'); G.toast(W.swipe); yield* aim(); let left = G.local(hero.x, hero.z)[0] > 0;
    for (let i = 0; i < n; i++) {
      const name = left ? 'swipe_l' : 'swipe_r', wind = ph(Q.wind) * slow * (i ? .94 : 1), face = G.face, s = Math.sin(face), c = Math.cos(face), go = Math.max(0, Math.min(Q.step, G.far() - 4.2)), x0 = G.pos.x, z0 = G.pos.z, x1 = x0 + s * go, z1 = z0 + c * go; clips.play(name, { rate: C[name].hit / wind, fade: i ? .12 : .18 }); const way = left ? -1 : 1;
      G.warn({ shape: 'cone', x: x1, z: z1, r: Q.r, half: Q.half, face, wind, share: Q.share, push: Q.push, land: m => { G.sfx('lionSwipe'); G.shake(.26); for (let q = 0; q < 12; q++) { const a = face + (q / 11 - .5) * 2 * Q.half, x = m.x + Math.sin(a) * Q.r * .74, z = m.z + Math.cos(a) * Q.r * .74; bits.spray('dust', x, .4, z, 1, L.dust, { size: .9, speed: 1.2, up: 1.4, pull: .5, drag: 1.7, grow: 1.2, life: .8, dir: [Math.cos(a) * 6 * way, -Math.sin(a) * 6 * way] }); bits.spray('leaf', x, .2, z, 2, L.grass, { size: .3, speed: 2, up: 4, pull: 5, drag: .8, life: .9, dir: [Math.cos(a) * 4 * way, -Math.sin(a) * 4 * way] }); } } });
      let t = 0; while (t < wind) { t += G.dt; const k = Math.min(1, t / (wind * .95)), q = k * k * k, nx = x0 + (x1 - x0) * q, nz = z0 + (z1 - z0) * q; if (env.canStand(nx, nz)) { G.pos.x = nx; G.pos.z = nz; } yield; }
      yield* G.wait(Q.gap); left = !left; if (i < n - 1) yield* G.wait(.22, () => G.turn(G.toHero(), S.turn * 2.6));
    }
    yield* G.wait(.4); yield* settle([1.25, 1.1, .7][G.phase - 1]);
  }
  // ---- W: Pounce ----
  function* pounce() {
    const P = S.pounce, n = ph(P.times); let missed = true; G.cd.pounce = ph(P.every); G.toast(W.pounce);
    for (let i = 0; i < n; i++) {
      const wind = ph(P.wind) * G.soft('W') * (i ? .82 : 1), rate = C.pounce.hit / wind, lift = 34 / 30 / rate; clips.play('pounce', { rate, fade: .16 }); G.sfx('lionCrouch'); const m = G.warn({ shape: 'circle', x: hero.x, z: hero.z, r: P.r, wind, share: P.share, push: P.push, land: k => { G.sfx('lionLand'); G.shake(.5); shocks.add(k.x, k.z, 1, P.r * 1.6, .5, '#fff3cf', .9); dust(k.x, k.z, P.r, 16); } });
      let t = 0, x0 = G.pos.x, z0 = G.pos.z, flew = false; const hp = env.st.hp; m.move = k => { if (k.age < wind * ph(P.lock)) { const d = Math.hypot(hero.x - S.at[0], hero.z - S.at[1]); if (d < S.field && env.canStand(hero.x, hero.z)) return [hero.x, hero.z]; } return [k.x, k.z]; };
      while (t < wind) { t += G.dt; if (t < lift) { const to = Math.atan2(m.x - G.pos.x, m.z - G.pos.z); G.turn(to, S.turn * 3); x0 = G.pos.x; z0 = G.pos.z; } else { if (!flew) { flew = true; G.sfx('lionLeap'); dust(x0, z0, 2, 8); } const k = Math.min(1, (t - lift) / (wind - lift)), s = Math.sin(G.face), c = Math.cos(G.face), tx = m.x - s * 1.6, tz = m.z - c * 1.6; G.pos.x = x0 + (tx - x0) * k; G.pos.z = z0 + (tz - z0) * k; G.moving = .1; } yield; }
      if (!env.canStand(G.pos.x, G.pos.z)) { let k = 0; while (k < 1 && !env.canStand(G.pos.x, G.pos.z)) { k += .05; G.pos.x += (x0 - G.pos.x) * k; G.pos.z += (z0 - G.pos.z) * k; } }
      yield* G.wait(i < n - 1 ? .28 : .3); missed = env.st.hp >= hp - 1;
    }
    if (missed) yield* winded(); yield* settle([.7, .6, .5][G.phase - 1]);
  }
  // ---- Tail: only for who stays behind him ----
  function* tail() {
    const A = S.tail, wind = ph(A.wind) * G.soft('T'); G.cd.tail = A.every; G.toast(W.tail); clips.play('tail', { rate: C.tail.hit / wind, fade: .15 }); const back = G.face + Math.PI;
    G.warn({ shape: 'cone', x: G.pos.x, z: G.pos.z, r: A.r, half: A.half, face: back, wind, share: A.share, push: A.push, jump: true, land: m => { G.sfx('lionTail'); G.shake(.22); for (let q = 0; q < 12; q++) { const a = back + (q / 11 - .5) * 2 * A.half; bits.spray('leaf', m.x + Math.sin(a) * A.r * .72, .3, m.z + Math.cos(a) * A.r * .72, 2, [...L.grass, L.petal[0]], { size: .3, speed: 2, up: 3.4, pull: 5, drag: .8, life: .9, dir: [Math.cos(a) * 5, -Math.sin(a) * 5] }); } } });
    yield* G.wait(wind + .45); yield* settle(.7);
  }
  // ---- E: Big Breath ----
  function* gust() {
    const B = S.gust, wind = B.wind * G.soft('E'); G.cd.gust = ph(B.every); G.toast(W.gust); yield* aim(.4); clips.play('gust', { rate: C.gust.hit / wind, fade: .2 }); G.sfx('lionBreath');
    G.warn({ shape: 'cone', x: G.pos.x, z: G.pos.z, r: B.r, half: B.half, face: G.face, wind, stay: B.seconds, flee: true, move: m => { m.mesh.rotation.y = G.face; m.face = G.face; return [G.pos.x, G.pos.z]; } });
    yield* G.wait(wind, k => { if (k < .7) G.turn(G.toHero(), S.turn * .7); if (Math.random() < .5) { const a = G.face + (Math.random() - .5) * 1.2, d = 5 + Math.random() * 6; bits.spray('wisp', G.pos.x + Math.sin(a) * d, 1 + Math.random() * 2, G.pos.z + Math.cos(a) * d, 1, L.seed, { size: .12, speed: .2, up: .6, pull: 0, life: .5, dir: [-Math.sin(a) * 11, -Math.cos(a) * 11] }); } });
    clips.rate(1); let t = 0, tick = 0; while (t < B.seconds) { t += G.dt; tick -= G.dt; G.turn(G.toHero(), ph(B.turn)); G.sfx('lionBlow'); const s = Math.sin(G.face), c = Math.cos(G.face), m = { shape: 'cone', x: G.pos.x, z: G.pos.z, r: B.r, half: B.half, face: G.face }, mouth = G.bone('sock_mouth');
      if (Math.random() < G.dt * 60) { const a = G.face + (Math.random() - .5) * 2 * B.half * .8, v = 15 + Math.random() * 5; bits.spray(mane === 'gold' ? 'leaf' : 'wisp', mouth.x, 1.8, mouth.z, 1, mane === 'gold' ? L.petal : L.seed, { size: mane === 'gold' ? .36 : .22, speed: .6, up: .8, pull: 1.4, life: .75, spread: .5, dir: [Math.sin(a) * v, Math.cos(a) * v] }); bits.spray('dust', mouth.x + s * 2, .7, mouth.z + c * 2, 1, L.dust, { size: 1, speed: .8, up: .6, pull: .1, drag: .5, grow: 1.6, life: .8, spread: .6, dir: [Math.sin(a) * v * .8, Math.cos(a) * v * .8] }); }
      if (G.inside(m, hero.x, hero.z) && !env.st.jump) { if (tick <= 0) { tick = B.tick; G.hurt(B.share, [G.pos.x, G.pos.z], 0); } if (!env.st.dodge) G.push(s, c, B.push * 5 * G.dt); } yield; }
    yield* G.wait(.5); yield* settle(1.1);
  }
  // ---- Roar: rings that run out over the ground ----
  function* roar() {
    const R = S.roar, wind = ph(R.wind) * G.soft('R'), gap = ph(R.gap); G.cd.roar = ph(R.every); G.toast(W.roar); clips.play('roar', { rate: C.roar.hit / wind, fade: .18 });
    R.bands.forEach(([a, b], i) => G.warn({ shape: 'ring', x: G.pos.x, z: G.pos.z, inner: a, r: b, wind: wind + gap * i, share: R.share, jump: true, push: 2, sound: i ? 'none' : 'giantWarn', land: m => { if (!i) G.sfx('lionRoar'); G.shake(.24); shocks.add(m.x, m.z, a, b, .32, '#fff3cf', .95); for (let q = 0; q < 18; q++) { const w = q / 18 * 6.283; bits.spray('dust', m.x + Math.sin(w) * (a + b) / 2, .3, m.z + Math.cos(w) * (a + b) / 2, 1, L.dust, { size: .9, speed: .6, up: 1.2, pull: .6, drag: 1.6, grow: 1.2, life: .6, dir: [Math.sin(w) * 5, Math.cos(w) * 5] }); } } }));
    yield* G.wait(wind); clips.rate(1); yield* G.wait(gap * 2 + .5); yield* settle(.8);
  }
  // ---- Stampede (bald) ----
  function* dash() {
    const D = S.dash; let ran = true; G.cd.dash = D.every; G.toast(W.dash);
    for (let i = 0; i < D.times; i++) {
      yield* aim(.5, 3.4); const face = G.face, s = Math.sin(face), c = Math.cos(face), x = G.pos.x, z = G.pos.z, wind = D.wind * G.soft('D') * (i ? .85 : 1); let long = D.len; for (let d = 2; d <= D.len; d++) if (!env.canStand(x + s * d, z + c * d) || Math.hypot(x + s * d - S.at[0], z + c * d - S.at[1]) > S.field) { long = Math.max(5, d - 1); break; }
      clips.play('pounce', { rate: 1.15 / wind, fade: .15 }); G.sfx('lionCrouch'); G.warn({ shape: 'lane', x, z, len: long, width: D.width, face, wind, stay: long / D.speed * .8 }); yield* G.wait(wind); clips.play('run', { rate: 1.6, fade: .08 }); G.sfx('lionLeap'); let gone = 0, hit = false, puff = 0;
      while (gone < long - 1.5) { const d = D.speed * G.dt; gone += d; G.pos.x = x + s * gone; G.pos.z = z + c * gone; G.moving = .1; steps(1, .13); const [a, b] = G.local(hero.x, hero.z); if (!hit && !env.st.jump && Math.abs(a) < D.width / 2 + .2 && b > -2.4 && b < 2.8 && G.hurt(D.share, [G.pos.x, G.pos.z], D.push)) { hit = true; G.shake(.4); G.sfx('lionLand'); } puff -= d; if (puff < 0) { puff = 1.3; bits.spray('dust', G.pos.x, .3, G.pos.z, 3, L.dust, { size: 1, speed: 1.6, up: 1.4, pull: .4, drag: 2, grow: 1.4, life: .8, spread: 1 }); bits.spray('leaf', G.pos.x, .3, G.pos.z, 2, L.grass, { size: .3, speed: 3, up: 4, pull: 5, drag: .8, life: .9, spread: 1 }); } yield; }
      clips.play('idle', { fade: .25 }); ran &&= !hit; yield* G.wait(.35, () => G.turn(G.toHero(), S.turn * 2));
    }
    if (ran) yield* winded(); yield* settle(.6);
  }

  // ---- the count: a clock of its own, whatever else he is doing ----
  function tuftLeaves() {
    count++; e.tufts = count; const h = count, at = bone('tuft' + h).getWorldPosition(new T.Vector3()); whiteTo[h - 1] = 0; white[h - 1] = .3; G.sfx('seedOff', h); dial.count(h); bits.spray('wisp', at.x, at.y, at.z, 7, L.seed, { size: .18, speed: 2.4, up: 2, pull: .4, drag: 1, life: 1 });
    if (h === 6) G.toast(W.half); if (h === 11) G.toast(W.last); const U = S.tufts;
    if (h === 12) { owed = 'hour'; seedAt = null; return; }                                                                   // the last one: hour() brings it down
    const lead = .8, a = Math.random() * 6.283, x = hero.x + Math.sin(a) * lead, z = hero.z + Math.cos(a) * lead; if (rushing) { seeds.add([at.x, at.y, at.z], [S.at[0] + Math.sin(h / 12 * 6.283) * 9.5, S.at[1] - Math.cos(h / 12 * 6.283) * 9.5], 1.1, { stay: 1 }); return; }
    G.warn({ shape: 'circle', x, z, r: U.r, wind: U.wind, share: U.share, push: 1, sound: 'none', land: m => { G.sfx('seedLand'); shocks.add(m.x, m.z, .4, U.r * 1.3, .4, '#fffbe8', .8); bits.spray('wisp', m.x, .5, m.z, 10, L.seed, { size: .17, speed: 3, up: 3, pull: 1.4, drag: 1, life: .9 }); } }); seeds.add([at.x, at.y, at.z], [x, z], U.wind, { stay: 1.2 });
  }
  function clock(dt) {
    if (mane !== 'white' || G.state !== 'fight' || count >= 12 || G.act?.name === 'phase' || G.act?.name === 'hour') return; nextTuft -= dt; if (nextTuft > 0) return; nextTuft = rushing ? S.tufts.rush : S.tufts.every; tuftLeaves();
  }
  // ---- THE HOUR ----
  function* hour() {
    const H = S.hour, cx = S.at[0], cz = S.at[1]; struck = true; marks.clear(); let t = 0, d = Math.hypot(cx - G.pos.x, cz - G.pos.z);
    while (d > .8 && t < 3) { t += G.dt; G.turn(Math.atan2(cx - G.pos.x, cz - G.pos.z), S.turn * 3); clips.play('run', { keep: true, rate: .8, fade: .2 }); if (!G.go(Math.min(7.5, d / G.dt))) { G.pos.x += (cx - G.pos.x) * .1; G.pos.z += (cz - G.pos.z) * .1; } d = Math.hypot(cx - G.pos.x, cz - G.pos.z); steps(1, .2); yield; }
    yield* aim(.4, 4); G.toast(W.hour); const a = G.toHero() + (Math.random() < .5 ? 1 : -1) * (.5 + Math.random() * .35); let r = H.off; while (r > 4 && !env.canStand(cx + Math.sin(a) * r, cz + Math.cos(a) * r)) r -= .5; const sx = cx + Math.sin(a) * r, sz = cz + Math.cos(a) * r; seedAt = [sx, sz];
    clips.play('hour', { rate: C.hour.hit / H.wind, fade: .25 }); G.sfx('lionBreath'); const up = G.bone('sock_mane'); seeds.add([up.x, up.y + 1, up.z], [sx, sz], 1.5, { stay: H.wind + .4, size: 2.1, rise: 3.5, land: () => G.sfx('seedLand') });
    G.warn({ shape: 'circle', x: cx, z: cz, r: H.r, wind: H.wind, color: '#c4391c', push: 0, land: () => { G.sfx('hourStrikes'); G.shake(.8); for (const k of [1, .7, .4]) shocks.add(cx, cz, 1, H.r * k, .5 + k * .4, k === .7 ? '#ffc81e' : '#fffbe0', 1); dust(cx, cz, 7, 24); for (let q = 0; q < 26; q++) { const w = q / 26 * 6.283; bits.spray('dust', cx + Math.sin(w) * 9, .3, cz + Math.cos(w) * 9, 1, L.dust, { size: 1.3, speed: 1, up: 2, pull: .5, drag: 1.2, grow: 1.4, life: 1, dir: [Math.sin(w) * 10, Math.cos(w) * 10] }); }
      bits.spray('wisp', sx, .6, sz, 26, L.seed, { size: .26, speed: 5, up: 5, pull: 1.6, drag: 1.2, life: 1.3 }); if (Math.hypot(hero.x - cx, hero.z - cz) < H.r && Math.hypot(hero.x - sx, hero.z - sz) > H.safe + .25) G.hurt(H.share, [cx, cz], H.push); } });
    G.warn({ shape: 'safe', x: sx, z: sz, r: H.safe, wind: H.wind, sound: 'none' }).mesh.renderOrder = 3; let beat = 0; dial.hand(0);
    yield* G.wait(H.wind, k => { const n = Math.min(12, Math.floor((k - .04) / .92 * 12) + 1); if (n > beat && k > .04) { beat = n; G.sfx('hourStroke', n); } dial.hand((Math.max(0, beat - 1) + Math.min(1, ((k - .04) / .92 * 12 - beat + 1) * 5)) / 12); if (Math.random() < .5) bits.spray('wisp', sx, .2, sz, 1, ['#ffe27a', '#fffbe0'], { size: .16, speed: .4, up: 2.4, pull: -.8, spread: H.safe * .9, life: 1.1 }); });
    dial.hand(-1); clips.rate(1); yield* G.wait(.8); dial.show(false); yield* tiredOut(); owed = 'bald';
  }
  function* tiredOut() {
    clips.play('slump', { fade: .15 }); clips.then('slumped', { fade: .25 }); G.sfx('lionSigh'); G.toast(W.tired); yield* G.wait(C.slump.hit); dust(G.pos.x, G.pos.z, 2.6, 10); G.shake(.2); down = true; G.open(S.tired.seconds, S.tired.mul); env.looks?.dizzy?.(G.g, S.tired.seconds);
    yield* G.wait(S.tired.seconds, () => { if (Math.random() < .25) { const [x, z] = G.at(0, 3); bits.spray('wisp', x, 2.6, z, 1, ['#ffd070', '#fff0b0'], { size: .22, speed: 1, up: 1.8, pull: -.6, spread: 1.4, life: .9 }); } });
    down = false; e.exposed = 0; clips.play('getup', { fade: .15 }); yield* G.wait(clips.long('getup') - .1);
  }
  // ---- he goes to seed, and he goes bald ----
  function* toSeed() {
    e.tufts = 0; count = 0; dial.count(0); dial.show(true); clips.play('roar', { fade: .18 }); yield* G.wait(C.roar.hit); G.sfx('lionRoar'); G.sfx('petalsOff'); G.shake(.4); const m = G.bone('sock_mane'); setMane('white'); bits.spray('leaf', m.x, m.y, m.z, 60, L.petal, { size: .46, speed: 7, up: 6, pull: 3, drag: .9, spread: 2, life: 2.2 }); bits.spray('wisp', m.x, m.y, m.z, 30, L.seed, { size: .2, speed: 5, up: 4, pull: .6, drag: 1, spread: 1.6, life: 1.6 }); shocks.add(m.x, m.z, 1, 7, .6, '#fff08a', .9);
    yield* G.wait(1.5); G.toast(W.clock); nextTuft = S.tufts.first; yield* settle(.5);
  }
  function* noHair() {
    G.phase = Math.max(G.phase, 3); setMane('bald'); e.tufts = null; dial.show(false); clips.play('bald', { fade: .25 }); env.banner(W.phase[2]); yield* G.wait(.45); G.sfx('lionGasp'); yield* G.wait(C.bald.hit - .45); G.sfx('lionRoar'); G.shake(.6); shocks.add(G.pos.x, G.pos.z, 1, 9, .7, '#ff9a5a', .9); dust(G.pos.x, G.pos.z, 4, 16); yield* G.wait(clips.long('bald') - C.bald.hit - .15); G.cd.dash = 0; G.cd.pounce = 3; G.cd.roar = 9;
  }

  G.think1 = () => {
    if (owed === 'seed') { owed = null; G.run(toSeed(), 'phase'); return; } if (owed === 'hour') { owed = null; G.run(hour(), 'hour'); return; } if (owed === 'bald') { owed = null; G.run(noHair(), 'phase'); return; }
    if (rushing && !struck) { G.run(settle(.2), 'waits'); return; }
    const d = G.far(), [, fwd] = G.local(hero.x, hero.z), cd = k => G.cd[k] ?? 0;
    if (fwd < -1.2 && d < S.tail.r && cd('tail') <= 0) { G.run(tail(), 'T'); return; }
    if (G.phase === 3 && cd('dash') <= 0 && d > 4) { G.run(dash(), 'D'); return; }
    if (cd('pounce') <= 0 && (d > S.pounce.from || turnOf % 4 === 3)) { turnOf++; G.run(pounce(), 'W'); return; }
    if (cd('roar') <= 0 && d < 12) { turnOf++; G.run(roar(), 'R'); return; }
    if (cd('gust') <= 0 && d > 3.5 && d < S.gust.r) { turnOf++; G.run(gust(), 'E'); return; }
    if (d > 6) { G.run(stroll(2.2, 5), 'walk'); return; }
    turnOf++; G.run(swipes(), 'Q');
  };
  G.onPhase = n => {
    if (n === 2) { env.banner(W.phase[1]); marks.clear(); e.exposed = 0; owed = 'seed'; G.run(settle(.15), 'phase'); return; }
    if (struck || G.act?.name === 'hour') return;                                      // the hour already struck: he is bald, or will be in a moment
    if (mane !== 'white') setMane('white', true); rushing = true; nextTuft = .4; dial.show(true); e.tufts = count; G.toast(W.rush);     // hurt enough before the count was over: the rest leave all at once
  };

  // ---- asleep ----
  G.rest = dt => { if (G.state !== 'asleep') return; purr -= dt; if (purr < 0) { purr = 2.6; if (G.far() < 18) G.sfx('lionPurr'); const m = G.bone('sock_mane'); bits.spray('leaf', m.x, m.y + 1, m.z, 1, L.petal, { size: .22, speed: .8, up: .8, pull: .6, drag: 1, life: 3, spread: 1.5 }); } if (G.far() < S.wake && !G.lost()) G.wake(); };
  G.wake = () => { if (G.state === 'waking') return; G.state = 'waking'; G.run((function* () { clips.play('wake', { fade: .2 }); G.sfx('lionYawn'); yield* G.wait(C.wake.hit, k => { if (k > .3) G.turn(G.toHero(), .9); }); G.sfx('lionRoar'); env.sfx('boss'); env.banner(W.rise); G.shake(.5); const m = G.bone('sock_mane'); bits.spray('leaf', m.x, m.y, m.z, 24, L.petal, { size: .4, speed: 5, up: 5, pull: 3, drag: .9, spread: 1.8, life: 2 }); yield* G.wait(clips.long('wake') - C.wake.hit - .1); G.startFight(); G.cd.pounce = 4; G.cd.gust = 7; G.cd.roar = 11; })(), 'wake'); };
  const fresh = () => { setMane('gold', true); count = 0; e.tufts = null; down = struck = rushing = false; owed = null; dial.show(false); dial.count(0); dial.hand(-1); seeds.clear(); };
  G.onSleep = fresh; { const leave = G.leave; G.leave = () => { leave(); fresh(); clips.play('idle', { fade: .3 }); }; }
  let laid = false; G.onDeath = () => { clips.then('nap', { fade: .5 }); down = false; dial.show(false); dial.hand(-1); seeds.clear(); e.tufts = null; G.sfx('lionSigh'); }; G.dying = () => { if (!laid && G.deadFor > C.death.hit) { laid = true; G.sfx('lionLand'); G.shake(.4); dust(G.g.position.x, G.g.position.z, 3, 16); env.banner(W.fall); } if (nap < 0 && G.deadFor > 3.4) { nap = 0; } };
  const view = { ...S.asleep }; G.cam = () => view;   // he sits tall while he sleeps

  // NEARFOES: asleep his face looks up at the sun. The camera behind the hero stands far below it, so there he bows his head a little.
  // The clip only writes a bone when it moves, so the bow of the last picture is taken off by hand first
  const bow = NEW.nearFoes && NEW.openCamera ? NEAR_FOES.giants.clockmane.face.map((v, i) => { const o = bone(['neck', 'head'][i]); return { o, v, own: o.quaternion.clone(), mine: new T.Quaternion(2, 0, 0, 0) }; }) : null; let bowed = 1;   // he comes in asleep and bowed, like his still copy
  const nod = dt => { bowed += ((G.state === 'asleep' ? 1 : 0) - bowed) * Math.min(1, dt * 1.6); for (const b of bow) { const q = b.o.quaternion; if (q.equals(b.mine)) q.copy(b.own); b.own.copy(q); if (bowed > .002) b.o.rotateX(b.v * bowed); b.mine.copy(q); } };
  let told = 0; const grow = new T.Vector3();
  G.draw = dt => {
    bits.home(G.g.position.x, G.g.position.z); { const to = G.state === 'asleep' ? S.asleep : S, k = Math.min(1, dt * 1.4); view.zoom += (to.zoom - view.zoom) * k; view.north += (to.north - view.north) * k; }
    clock(G.state === 'fight' ? dt : 0); if (bow) nod(dt);
    if (nap >= 0 && nap < 12) { nap += dt * 5; const h = Math.floor(nap); if (h > told && h <= 12) { told = h; goldTo[h - 1] = 1; whiteTo[h - 1] = 0; G.sfx('seedOff', h); } if (nap >= 12) { mane = 'gold'; G.sfx('maneBack'); } }     // he isn't dead, he naps, and it grows back
    for (let i = 0; i < 12; i++) { gold[i] += (goldTo[i] - gold[i]) * Math.min(1, dt * (goldTo[i] ? 5 : 9)); white[i] += (whiteTo[i] - white[i]) * Math.min(1, dt * (whiteTo[i] ? 6 : 12)); petals[i].scale.setScalar(Math.max(HIDE, gold[i])); tufts[i].scale.setScalar(Math.max(HIDE, white[i])); }
    seeds.update(dt); dial.update(dt);
  };
  G.display = () => { dial.show(true); };   // everything on show at once, for the loading screen
  G.undraw = () => { seeds.dispose(); dial.dispose(); };
  G.moves = { Q: swipes, W: pounce, E: gust, R: roar, T: tail, D: dash, hour, seed: toSeed, bald: noHair, tired: tiredOut };
  G.setPhase = n => { G.hp = S.hp * [1, S.phases[0] - .01, S.phases[1] - .01][n - 1]; e.hp = G.hp; }; G.mane = () => ({ mane, count, rushing, struck, seedAt }); G.setMane = setMane; G.tuft = tuftLeaves;
  setMane('gold', true); warmPaints(G, hero, ['dust', 'leaf', 'wisp']); return G;
}
