// OLD VINEGAR (level 20): a cellar barrel that ran away with the vineyard. Numbers: js/data/land/redmoonGiants.js. Shared rules: giantKit.js.
//   asleep  just a barrel among vines, snoring. Walk up to it, or hit it, and he hops to his feet
//   Q Double Pour   both fists, two or three times, a step closer each time · W Barrel Roll  tips over and rolls down a lane, spilling wine
//   E On the House  opens his own tap and sprays, turning after you. HIT THE TAP while he does and it breaks: he spins, falls and sits there dizzy
//   R Bottoms Up    sprays from both ends while he whirls. Run round him with it. Then he is dizzy anyway
import * as T from 'three';
import { createGiant } from './giantKit.js';
import { createJet } from '../fx/giantJet.js';

export function createVinegar(env, spec, e, mdl, info) {
  const G = createGiant(env, spec, e, mdl, info), { clips, marks, pools, bits, shocks } = G, S = spec, hero = G.aim, me = env.player.position, L = S.look, W = S.words, U = S.unit;
  const jets = [createJet(env.scene, L.jet), createJet(env.scene, L.jet)]; let tapOpen = false, tapLost = 0, snore = 1, slosh = 0, moves = 0, turnOf = 0, owed = 0, dizzyNow = false, jetTick = 0;
  const ph = a => Array.isArray(a) ? a[G.phase - 1] : a;

  G.part('body', { size: S.body.size, height: S.body.height, at: () => [G.g.position.x, G.g.position.z], on: () => G.act?.name !== 'W-roll', mul: () => dizzyNow ? S.dizzy.mul : 1, hit: () => { G.sfx('vinSlosh'); const a = G.toHero(); bits.spray('leaf', G.g.position.x + Math.sin(a) * 1.3, 2, G.g.position.z + Math.cos(a) * 1.3, 2, L.leaf, { size: .3, speed: 2, up: 3, pull: 3, drag: 1, life: 1.2 }); bits.spray('chip', G.g.position.x + Math.sin(a) * 1.3, 1.6, G.g.position.z + Math.cos(a) * 1.3, 2, L.wood, { size: .16, speed: 3, up: 3 }); } });
  G.part('tap', { size: S.tap.size, height: S.tap.height, at: () => { const t = G.bone('sock_tap'); return [t.x, t.z]; }, on: () => tapOpen, mul: () => S.tap.mul, hit: d => {
    G.sfx('tapHit'); const t = G.bone('sock_tap'); bits.spray('wisp', t.x, t.y, t.z, 6, ['#ffd048', '#fff2a8'], { size: .2, speed: 4, up: 3, life: .4 }); if (G.follows || !tapOpen) return; tapLost += d; if (tapLost > S.hp * S.tap.breaks) breakTap(); } });

  function thud(x, z, r, big) { G.sfx(big ? 'vinSlam' : 'vinRumble'); G.shake(big ? .34 : .12); shocks.add(x, z, r * .3, r * 1.4, .5, '#ffc4dc', .8); bits.spray('dust', x, .3, z, big ? 12 : 4, ['#d9b48e', '#e3a0b4', '#efd6b4'], { size: .8, speed: 4, up: 1.4, pull: .6, drag: 2.6, grow: 1.3, life: .8, spread: r * .4 }); if (big) bits.spray('drop', x, .3, z, 12, L.drops, { size: .24, speed: 4, up: 5, life: .8 }); }
  const settle = function* (s, turn = 1) { clips.play('idle', { keep: true, fade: .25 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn * turn)); };
  const waddle = function* (seconds, near) { let t = 0; while (t < seconds && G.far() > near) { t += G.dt; G.turn(G.toHero(), S.turn); const r = [1, 1.12, 1.28][G.phase - 1]; clips.play('walk', { keep: true, rate: r * S.pace / 1.42, fade: .2 }); G.go(S.pace * r); slosh -= G.dt; if (slosh < 0) { slosh = .42; G.sfx('vinSlosh'); } yield; } };

  // ---- Q: Double Pour ----
  function* slams() {
    const n = ph(S.slam.chain), wind = ph(S.slam.wind), hit = info.clips.slam.hit;
    for (let i = 0; i < n; i++) {
      if (!i) G.toast(W.slam); let k = 0; while (k < .3 && Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .08) { k += G.dt; G.turn(G.toHero(), S.turn * 2.4); yield; }
      const move = Math.max(0, Math.min(S.slam.step, G.far() - S.slam.ahead)), x0 = G.pos.x, z0 = G.pos.z, s = Math.sin(G.face), c = Math.cos(G.face), ahead = S.slam.ahead + move, x = x0 + s * ahead, z = z0 + c * ahead, last = i === n - 1;
      clips.play('slam', { rate: hit / wind, fade: .14 });
      G.warn({ shape: 'circle', x, z, r: S.slam.r, wind, share: S.slam.share, push: 2.5, land: m => { thud(m.x, m.z, S.slam.r, true); if (last) pools.add(m.x, m.z, S.pool.r * 1.3, S.pool.life);
        if (last && G.phase === 3) G.warn({ shape: 'ring', x: m.x, z: m.z, inner: S.splash.inner, r: S.splash.r, wind: S.splash.wind, share: S.splash.share, jump: true, land: () => { for (let q = 0; q < 12; q++) { const a = q / 12 * 6.283; bits.spray('drop', x + Math.sin(a) * 3.6, .2, z + Math.cos(a) * 3.6, 3, L.drops, { size: .26, speed: 1.6, up: 4, life: .6 }); } G.sfx('vinSlosh'); } }); } });
      let t = 0; while (t < wind) { t += G.dt; const u = Math.min(1, t / (wind * .9)), q = u * u * (3 - 2 * u), nx = x0 + s * move * q, nz = z0 + c * move * q; if (env.canStand(nx, nz)) { G.pos.x = nx; G.pos.z = nz; } yield; }
      yield* G.wait(S.slam.gap);
    }
    yield* G.wait(.35); yield* settle(1.1, .4);
  }
  // ---- W: Barrel Roll ----
  function* roll() {
    const R = S.roll; G.cd.roll = R.every; G.toast(W.roll);
    for (let n = 0; n < ph(R.times); n++) {
      let k = 0; while (k < .45 && Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .05) { k += G.dt; G.turn(G.toHero(), S.turn * 2.4); yield; }
      const face = G.face, x = G.pos.x, z = G.pos.z, wind = R.wind - (n ? .35 : 0); let long = R.len; for (let d = 2; d <= R.len; d += 1) if (!env.canStand(x + Math.sin(face) * d, z + Math.cos(face) * d)) { long = Math.max(4, d - 1); break; }
      G.warn({ shape: 'lane', x, z, len: long, width: R.width, face, wind }); clips.play('roll_in', { rate: info.clips.roll_in.seconds / wind, fade: .15 }); clips.then('roll', { fade: .04, rate: 1 });
      yield* G.wait(wind, k2 => { if (k2 > .5 && Math.random() < .2) G.sfx('vinRumble'); });
      const run = G.act; if (run) run.name = 'W-roll'; clips.play('roll', { keep: true, rate: R.speed / (6.283 * U / info.clips.roll.seconds), fade: .06 }); let gone = 0, hit = false, spill = 0, sound = 0;
      while (gone < long - 1) { const d = R.speed * G.dt; gone += d; G.pos.x = x + Math.sin(face) * gone; G.pos.z = z + Math.cos(face) * gone; G.moving = .1; const [a, b] = G.local(me.x, me.z);
        if (!hit && Math.abs(a) < R.width / 2 + .25 && Math.abs(b) < 1.5) { if (G.hurt(R.share, [G.pos.x, G.pos.z], R.push)) { hit = true; G.shake(.4); G.sfx('vinSlam'); } }
        spill -= d; if (spill < 0) { spill = 3.1; pools.add(G.pos.x + (Math.random() - .5) * 1.4, G.pos.z + (Math.random() - .5) * 1.4, S.pool.r * (.8 + Math.random() * .5), S.pool.life); } sound -= G.dt; if (sound < 0) { sound = .17; G.sfx('vinRumble'); G.shake(.10); bits.spray('dust', G.pos.x, .3, G.pos.z, 3, ['#d9b48e', '#efd6b4'], { size: .7, speed: 1.6, up: 1.4, pull: .4, drag: 2, grow: 1.4, life: .8, spread: 1 }); bits.spray('leaf', G.pos.x, 1.6, G.pos.z, 1, L.leaf, { size: .34, speed: 2.4, up: 3, pull: 2.4, drag: .8, life: 1.4, spread: 1 }); } yield; }
      if (run) run.name = 'W'; clips.play('roll_out', { fade: .05 }); yield* G.wait(info.clips.roll_out.hit); thud(G.pos.x, G.pos.z, 2, false); yield* G.wait(n < ph(R.times) - 1 ? .35 : .7);
    }
    yield* settle(1, .4);
  }
  // ---- the jets: a tick of damage while you stand in one ----
  function* spraying(seconds, turn, n, clipHold) {
    const J = S.spray; jetTick = 0; let t = 0;
    while (t < seconds) { t += G.dt; turn(t); G.sfx('vinSpray'); const [x, z] = [G.pos.x, G.pos.z]; jetTick -= G.dt; let wet = false;
      for (let i = 0; i < n; i++) { const f = G.face + i * Math.PI, dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz), a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - f), Math.cos(Math.atan2(dx, dz) - f))); jets[i].on(true); if (d > J.from + .9 && d < J.r && a < J.half + .4 / Math.max(1, d)) wet = true; if (Math.random() < G.dt * 7) { const r = 4.5 + Math.random() * (J.r - 4.5); pools.add(x + Math.sin(f) * r, z + Math.cos(f) * r, S.pool.r * (.6 + Math.random() * .5), S.pool.life * .8); } }
      if (wet && jetTick <= 0) { jetTick = J.tick; G.hurt(J.share, [x, z], .8); } clipHold?.(t); yield; }
    for (const j of jets) j.on(false);
  }
  // ---- E: On the House ----
  function* spray() {
    const J = S.spray, q = info.clips.spray; G.cd.spray = J.every; tapLost = 0; tapOpen = true; G.toast(W.spray); clips.play('spray', { fade: .18 }); G.sfx('vinTap');
    G.warn({ shape: 'cone', x: G.pos.x, z: G.pos.z, r: J.r, half: J.half, face: G.face, wind: q.hit, move: m => { m.mesh.rotation.y = G.face; return [G.pos.x, G.pos.z]; } }); const t0 = G.bone('sock_tap'); shocks.add(t0.x, t0.z, .3, 1.6, .9, '#ffd048', 1);
    yield* G.wait(q.hit, () => G.turn(G.toHero(), S.turn)); yield* spraying(J.seconds, () => G.turn(G.toHero(), ph(J.turn)), 1); tapOpen = false; yield* G.wait(q.seconds - q.hit - J.seconds - .1); yield* settle(.8, .4);
  }
  const breakTap = () => { G.start('tapBreaks'); };
  function* tapBreaks() { tapOpen = false; tapLost = 0; for (const j of jets) j.on(false); marks.clear(); G.sfx('tapBreaks'); G.toast(W.tap); G.shake(.4); const t = G.bone('sock_tap'); bits.spray('chip', t.x, t.y, t.z, 14, ['#ffd048', '#e09a24', '#fff2a8'], { size: .24, speed: 6, up: 6, life: 1 }); yield* dizzy(); }
  // ---- dizzy: the opening ----
  function* dizzy() {
    moves = 0; clips.play('dizzy_fall', { fade: .1 }); clips.then('stunned', { fade: .2 }); G.sfx('vinDizzy'); let t = 0; const q = info.clips.dizzy_fall;
    while (t < q.hit) { t += G.dt; if (Math.random() < .7) { const p = G.bone('sock_tap'); bits.spray('drop', p.x, p.y, p.z, 2, L.drops, { size: .26, speed: 5, up: 2, life: .6 }); } yield; }
    G.sfx('vinFalls'); thud(G.pos.x, G.pos.z, 2.4, true); dizzyNow = true; G.open(S.dizzy.seconds, S.dizzy.mul); env.looks?.dizzy?.(G.g, S.dizzy.seconds);
    yield* G.wait(S.dizzy.seconds, () => { if (Math.random() < .3) bits.spray('wisp', G.pos.x, 3.4, G.pos.z, 1, ['#ffd070', '#fff0b0', '#ff9ac0'], { size: .24, speed: 1.4, up: 1.4, pull: -.4, spread: 1.4, life: .9 }); if (Math.random() < .12) { const p = G.bone('sock_tap'); bits.spray('drop', p.x, p.y, p.z, 1, L.drops, { size: .2, speed: .5, up: 0, life: .7 }); } });
    dizzyNow = false; e.exposed = 0; clips.play('getup', { fade: .15 }); yield* G.wait(clips.long('getup')); yield* settle(.3);
  }
  // ---- R: Bottoms Up ----
  function* whirl() {
    const R = S.whirl; G.cd.whirl = R.again; G.toast(W.whirl); clips.play('laugh', { fade: .2 }); G.sfx('vinLaugh'); G.warn({ shape: 'circle', x: G.pos.x, z: G.pos.z, r: 2.6, wind: 2, share: .1, push: 3.5, land: m => thud(m.x, m.z, 2.4, false) });
    const lane = f => G.warn({ shape: 'cone', x: G.pos.x, z: G.pos.z, r: S.spray.r, half: S.spray.half, face: G.face + f, wind: 2, sound: 'none' }); lane(0); lane(Math.PI); yield* G.wait(2);
    const way = yield* G.ask('way', () => G.local(hero.x, hero.z)[0] > 0 ? 1 : -1); clips.play('spray', { from: info.clips.spray.hit, fade: .2 }); G.sfx('tapBreaks'); const J = info.clips.spray;
    yield* spraying(R.seconds, t => { G.face += way * R.spin * Math.min(1, t / .8) * G.dt; }, 2, () => { if (clips.time > J.hit + 1.9) clips.play('spray', { from: J.hit + .15, fade: .12 }); }); yield* dizzy();
  }

  G.think1 = () => {
    if (owed) { owed = 0; G.start('R'); return; }
    if (G.phase > 1 && (G.cd.whirl ?? 0) <= 0) { G.start('R'); return; }
    const d = G.far(); if (moves >= S.dizzy.after) { moves = 0; G.start('laugh'); return; }
    if ((d > S.roll.from && (G.cd.roll ?? 0) <= 0) || (G.cd.roll ?? 0) < -S.roll.patience) { moves++; G.start('W'); return; }
    if (d < S.spray.r - 1.5 && (G.cd.spray ?? 4) <= 0) { moves++; G.start('E'); return; }
    if (d > 3.9) { G.start('walk', 2.2, 3.4); return; }
    moves++; turnOf++; G.start('Q');
  };
  G.onPhase = n => { env.banner(W.phase[n - 1]); owed = 1; if (G.act?.name === 'dizzy') return; tapOpen = false; for (const j of jets) j.on(false); marks.clear(); G.start('phase'); };

  G.rest = dt => { if (G.state !== 'asleep') return; snore -= dt; if (snore < 0) { snore = 4; if (G.far() < 16) G.sfx('vinSnore'); const m = G.bone('sock_mouth'); bits.spray('wisp', m.x, m.y + .6, m.z, 2, ['#ff9ac0', '#ffd0e0'], { size: .26, speed: .3, up: 1, pull: -.6, life: 1.8 }); } if (G.far() < S.wake && !G.lost()) G.wake(); };
  G.wake = () => { if (G.follows || G.state === 'waking') return; G.state = 'waking'; G.start('wake'); };
  function* wake() { G.state = 'waking'; clips.play('wake', { fade: .2 }); G.sfx('vinTap'); yield* G.wait(info.clips.wake.hit); G.sfx('vinPop'); env.sfx('boss'); env.banner(W.rise); thud(G.g.position.x, G.g.position.z, 2.4, true); bits.spray('leaf', G.g.position.x, 2, G.g.position.z, 22, L.leaf, { size: .42, speed: 5, up: 6, pull: 3, drag: .8, spread: 1.6, life: 2 }); yield* G.wait(clips.long('wake') - info.clips.wake.hit); G.startFight(); G.cd.spray = 5; G.cd.roll = 2; }
  G.onSleep = () => { dizzyNow = tapOpen = false; moves = 0; };
  let fell = false; G.onDeath = () => { tapOpen = dizzyNow = false; for (const j of jets) j.on(false); }; G.dying = () => { if (!fell && G.deadFor > info.clips.death.hit) { fell = true; G.sfx('vinFalls'); thud(G.g.position.x, G.g.position.z, 2.8, true); env.banner(W.fall); } if (G.deadFor > 1.9 && G.deadFor < 3.2 && Math.random() < .5) { const p = G.bone('sock_tap'); bits.spray('drop', p.x, p.y, p.z, 3, L.drops, { size: .24, speed: 1.2, up: 7 * (1 - (G.deadFor - 1.9) / 1.3), life: 1 }); } };
  G.cam = () => ({ zoom: S.zoom, north: S.north });
  G.draw = dt => { const p = G.bone('sock_tap'), f = G.face; jets[0].update(dt, p, f, S.spray.r - 1.6); jets[1].update(dt, new T.Vector3(G.g.position.x * 2 - p.x, p.y, G.g.position.z * 2 - p.z), f + Math.PI, S.spray.r - 1.6); for (const j of jets) if (j.live && Math.random() < dt * 40) { const q = j.end(Math.random()); bits.spray('drop', q.x, q.y, q.z, 2, L.drops, { size: .24, speed: 2.4, up: 2.4, life: .5 }); if (Math.random() < .4) bits.spray('dust', q.x, .4, q.z, 1, ['#ff9ac0', '#ffc4dc'], { size: .9, speed: .8, up: 1, pull: -.2, drag: 1.4, grow: 1.3, life: .9 }); } };
  G.undraw = () => { for (const j of jets) j.dispose(); }; G.names = { tapBreaks: 'dizzy' }; G.moves = { Q: slams, W: roll, E: spray, R: whirl, dizzy, tapBreaks, wake, walk: waddle,
    laugh: function* () { G.sfx('vinLaugh'); clips.play('laugh', { fade: .2 }); yield* G.wait(clips.long('laugh')); },
    phase: function* () { clips.play('roar', { fade: .15 }); G.sfx('vinLaugh'); G.shake(.3); yield* G.wait(clips.long('roar')); } }; G.isTapOpen = () => tapOpen; return G;
}
