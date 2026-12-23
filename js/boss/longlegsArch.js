// THE LONGLEGS ARCH (level 28): one arch of the aqueduct that got up and walks. Numbers: js/data/land/redmoonGiants.js. Shared rules: giantKit.js.
//   asleep     a ruin with water running over it. Stand near it and the water stops. Then it wakes.
//   its feet   are what you can reach. Hurt one enough and it gives way: the Arch kneels, and its face comes down (extra damage).
//   Q Stomp    a chain of 2 to 3 feet, each with its shadow and ring · W Sweep  a front foot mows the grass (jump it)
//   E Step Over  it strides right across you, every landing foot marked · R The Whole River  everything floods but the ground under its belly
// The water it drops makes the ground slippery.
import * as T from 'three';
import { createGiant } from './giantKit.js';
import { archWater } from '../fx/giantWater.js';

export function createLonglegs(env, spec, e, mdl, info) {
  const G = createGiant(env, spec, e, mdl, info), { clips, marks, pools, bits, shocks } = G, S = spec, hero = G.aim, me = env.player.position, U = S.unit, L = S.look, W = S.words;
  const water = archWater(env.scene, mdl.body, L.water, U), up = new T.Vector3();
  const LEGS = { fftL: [1.8, 4.8], fftR: [-1.8, 4.8], bftL: [1.8, -4.8], bftR: [-1.8, -4.8] }, PHASE = { fftL: 0, fftR: .5, bftL: .75, bftR: .25 }, CYCLE = 2.4, SWING = .70, REACH = .56 * U;
  const hurt = { fftL: 0, fftR: 0, bftL: 0, bftR: 0 }; let low = false, moves = 0, parted = 0, wet = 0, side = 1, smoke = 0, belly = 0;
  const ph = a => Array.isArray(a) ? a[G.phase - 1] : a;

  // ---- where it can be hit ----
  for (const foot of Object.keys(LEGS)) G.part(foot, { size: S.feet.size, height: S.feet.height, at: () => { const b = G.bone(foot); return [b.x, b.z]; }, hit: d => {
    G.sfx('stoneHit'); const b = G.bone(foot); bits.spray('chip', b.x, 1.3, b.z, 4, L.stone, { size: .22, speed: 3.4, up: 3.6, spread: .8 });
    if (low || G.state !== 'fight' || G.follows) return; hurt[foot] += d; if (hurt[foot] >= S.hp * S.feet.breaks) { hurt[foot] = 0; footBreaks(foot); } } });
  G.part('face', { size: S.face_.size, height: S.face_.height, at: () => { const b = G.bone('sock_mouth'); const [x, z] = [b.x - Math.sin(G.face) * .4, b.z - Math.cos(G.face) * .4]; return [x, z]; }, on: () => low, mul: () => S.face_.mul, hit: () => G.sfx('stoneHit') });

  // ---- dust, chips and water where a foot lands ----
  function thud(x, z, r, big) {
    G.sfx(big ? 'archStomp' : 'archStep'); G.shake(big ? .42 : .16); shocks.add(x, z, r * .3, r * (big ? 1.55 : 1.25), .55, '#ffe6c0', .7); if (big) shocks.add(x, z, r * .2, r * 2, .8, '#c08a62', .35);
    bits.spray('dust', x, .3, z, big ? 16 : 8, ['#d9b48e', '#b98b82', '#efd6b4'], { size: big ? 1.1 : .75, speed: big ? 5.5 : 3.2, up: 1.6, pull: .6, drag: 2.4, grow: 1.4, life: .9, spread: r * .5 });
    bits.spray('chip', x, .2, z, big ? 12 : 3, L.stone, { size: big ? .30 : .18, speed: big ? 5 : 3, up: big ? 6.5 : 3.4, spread: r * .4, life: 1 });
  }
  const landingOf = (foot, ahead) => { const [a, b] = LEGS[foot]; return G.at(a, b + REACH + ahead); };

  // ---- walking: every foot lands on its own beat, and says where before it does ----
  let was = {};
  function stride(rate, share) {
    const speed = S.pace * rate; clips.play('walk', { keep: true, rate, fade: .3 }); const moved = G.go(speed), t = clips.time / CYCLE;
    for (const foot in PHASE) { const a = (t + PHASE[foot]) % 1, b = was[foot] ?? a; was[foot] = a;
      if (b < SWING && a >= SWING) { const left = (1 - a) * CYCLE / rate, [x, z] = landingOf(foot, moved ? speed * left : 0); G.warn({ shape: 'circle', x, z, r: S.step.r, wind: left, share, jump: S.step.jump, push: 1.6, sound: 'none', land: m => { thud(m.x, m.z, S.step.r); if (Math.random() < .35) pools.add(m.x, m.z, S.pool.r * .7, S.pool.life * .7); } }); } }
    return moved;
  }
  const plod = function* (seconds, near) { let t = 0; was = {}; while (t < seconds && G.far() > near) { t += G.dt; G.turn(G.toHero(), S.turn); stride(G.phase > 1 ? 1.2 : 1, S.step.share); yield; } };
  const settle = function* (s) { clips.play('idle', { keep: true, fade: .35 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn * .7)); };
  const aim = function* (s) { let t = 0; was = {}; while (t < s && Math.abs(Math.atan2(Math.sin(G.toHero() - G.face), Math.cos(G.toHero() - G.face))) > .22) { t += G.dt; G.turn(G.toHero(), S.turn * 1.7); clips.play('walk', { keep: true, rate: .9, fade: .3 }); yield; } };

  // ---- Q: Stomp ----
  function* stomps() {
    const n = ph(S.stomp.chain), wind = ph(S.stomp.wind);
    for (let i = 0; i < n; i++) {
      side = i ? -side : yield* G.ask('side', () => G.local(hero.x, hero.z)[0] > 0 ? 1 : -1); const clip = side > 0 ? 'stomp_l' : 'stomp', q = info.clips[clip]; clips.play(clip, { rate: q.hit / wind, fade: .2 });
      const [nx, nz] = G.at(side * 1.74, 6.18), dx = hero.x - nx, dz = hero.z - nz, d = Math.hypot(dx, dz), k = Math.min(1, S.stomp.reach / (d || 1)), x = nx + dx * k, z = nz + dz * k, x0 = G.pos.x, z0 = G.pos.z, last = i === n - 1;
      G.warn({ shape: 'circle', x, z, r: S.stomp.r, wind, share: S.stomp.share, push: 3, land: m => { thud(m.x, m.z, S.stomp.r, true); pools.add(m.x, m.z, S.pool.r, S.pool.life);
        if (last && G.phase === 3) G.warn({ shape: 'ring', x: m.x, z: m.z, inner: S.stomp.r, r: S.ring.r, wind: S.ring.wind, share: S.ring.share, jump: true, land: r => { shocks.add(r.x, r.z, S.stomp.r, S.ring.r, .4, '#ffd9a0', .9); G.sfx('archStep'); G.shake(.2); } }); } });
      let t = 0; while (t < wind) { t += G.dt; const u = Math.min(1, t / (wind * .85)), s = u * u * (3 - 2 * u); G.pos.x = x0 + dx * k * s; G.pos.z = z0 + dz * k * s; yield; }
      yield* G.wait(S.stomp.gap);
    }
    yield* settle(1.15);
  }
  // ---- W: Sweep ----
  function* sweep() {
    const { wind } = S.sweep, q = info.clips.sweep; clips.play('sweep', { rate: q.hit / wind, fade: .2 }); G.sfx('archSweep'); const [x, z] = G.at(-.9, 3.4);
    G.warn({ shape: 'cone', x, z, r: S.sweep.r, half: S.sweep.half, face: G.face - .18, wind, share: S.sweep.share, jump: true, push: S.sweep.push, land: () => { G.shake(.25); G.sfx('archStep'); for (let i = 0; i < 9; i++) { const a = G.face - .18 + (i / 8 - .5) * 2 * S.sweep.half, r = S.sweep.r * .72; bits.spray('dust', x + Math.sin(a) * r, .4, z + Math.cos(a) * r, 3, ['#d9b48e', '#efd6b4', '#7fb045'], { size: .8, speed: 2, up: 2, pull: 1.5, drag: 2, grow: 1.2, spread: .8, dir: [Math.cos(a) * 5, -Math.sin(a) * 5] }); } } });
    yield* G.wait(wind + .95); yield* settle(1);
  }
  // ---- E: Step Over ----
  function* cross() {
    G.cd.cross = ph(S.cross.every); G.toast(W.cross); yield* aim(1.4); was = {}; let t = 0; const long = CYCLE * S.cross.cycles / S.cross.rate;
    while (t < long) { t += G.dt; if (t < long * .3) G.turn(G.toHero(), S.turn * .5); if (!stride(S.cross.rate, S.step.share * 1.7)) break; yield; }
    yield* settle(.7);
  }
  // ---- R: The Whole River ----
  function* river() {
    const R = S.river; G.cd.river = R.again; G.toast(W.river); clips.play('idle', { keep: true, fade: .4 }); water.set(0, 1); G.sfx('waterStops');
    const at = () => [G.pos.x, G.pos.z]; G.warn({ shape: 'safe', x: G.pos.x, z: G.pos.z, r: 2.6, wind: R.wind, sound: 'none', move: at });
    G.warn({ shape: 'field', x: G.pos.x, z: G.pos.z, r: R.r, hole: R.hole, face: G.face, wind: R.wind, share: R.share, push: 0, land: () => {
      G.sfx('cloudburst'); G.shake(.6); for (let i = 0; i < R.pools; i++) { const a = i / R.pools * 6.283 + Math.random() * .4, r = 6 + Math.random() * 8; pools.add(G.pos.x + Math.sin(a) * r, G.pos.z + Math.cos(a) * r, S.pool.r * (1 + Math.random() * .7), S.pool.life * 1.3, .8); } } });
    yield* G.wait(R.wind - 1.72, () => { G.g.position.y = 0; }); const q = info.clips.roar; clips.play('roar', { rate: 1, fade: .25 }); G.sfx('archHowl');
    let t = 0; yield* G.wait(q.hit, () => {}); water.set(1, 1); water.burst(1.8); G.sfx('waterReturns'); G.shake(.35);
    const lip = G.bone('sock_lip'), tail = G.bone('sock_tail'); bits.spray('drop', lip.x, lip.y, lip.z, 40, L.drops, { size: .45, speed: 7, up: 11, spread: 1, life: 1.4 }); bits.spray('drop', tail.x, tail.y, tail.z, 30, L.drops, { size: .45, speed: 7, up: 9, spread: 1, life: 1.4 });
    while (t < 1.5) { t += G.dt; for (let i = 0; i < 5; i++) { const a = Math.random() * 6.283, r = 4 + Math.random() * (R.r - 4); bits.spray('drop', G.pos.x + Math.sin(a) * r, 9 + Math.random() * 4, G.pos.z + Math.cos(a) * r, 1, L.drops, { size: .36, speed: .4, up: 0, pull: 15, life: 1.1 }); if (t > .7) bits.spray('drop', G.pos.x + Math.sin(a + 1) * r, .1, G.pos.z + Math.cos(a + 1) * r, 2, L.drops, { size: .2, speed: 1.6, up: 3.4, life: .45 }); } yield; }
    yield* G.wait(.5); yield* kneel(S.kneel.seconds[2] + 1);
  }
  // ---- on its knees: the opening ----
  function* kneel(seconds) {
    moves = 0; clips.play('kneel', { fade: .18 }); clips.then('kneeling', { fade: .25 }); yield* G.wait(info.clips.kneel.hit); G.sfx('archKneel'); G.shake(.55); low = true;
    for (const f of ['fftL', 'fftR']) { const b = G.bone(f); thud(b.x + Math.sin(G.face) * 3, b.z + Math.cos(G.face) * 3, 2.2, false); }
    G.open(seconds, S.face_.mul); G.toast(W.kneel); const mouth = G.bone('sock_mouth'); shocks.add(mouth.x, mouth.z, .5, 3.6, .8, '#ffd070', .9);
    yield* G.wait(seconds, k => { if (Math.random() < .25) { const m = G.bone('sock_mouth'); bits.spray('wisp', m.x, 1, m.z, 1, ['#ffd070', '#fff0b0'], { size: .22, speed: 1, up: 2.6, pull: -1, spread: 2.6, life: 1 }); } });
    low = false; e.exposed = 0; clips.play('rise', { fade: .2 }); yield* G.wait(clips.long('rise')); yield* settle(.5);
  }
  const footBreaks = foot => { G.start('footBreaks', foot); };
  function* gaveWay(foot) {
    const b = G.bone(foot); G.sfx('footBreaks'); G.toast(W.foot); G.shake(.4); bits.spray('chip', b.x, 1.6, b.z, 26, L.stone, { size: .38, speed: 6, up: 7, spread: 1, life: 1.3 }); shocks.add(b.x, b.z, .5, 4, .6, '#ffd070', 1);
    marks.clear(); water.set(1, 1); yield* kneel(ph(S.kneel.seconds));
  }

  // ---- what next ----
  let turnOf = 0, owed = 0; const LIST = ['Q', 'W', 'Q', 'E'];
  G.think1 = () => {
    if (owed) { owed = 0; G.start('R'); return; }
    if (G.phase > 1 && (G.cd.river ?? 0) <= 0) { G.start('R'); return; }
    if (moves >= S.kneel.after) { G.start('kneel', ph(S.kneel.seconds)); return; }
    const d = G.far(), [lx, lz] = G.local(hero.x, hero.z);
    if (d > 11.5) { if ((G.cd.cross ?? 6) <= 0) { G.start('E'); moves++; } else G.start('walk', 3.5, 8); return; }
    if (lz < 2 || Math.abs(Math.atan2(lx, lz)) > .75) { if ((G.cd.cross ?? 0) <= 0 && d < 5) { moves++; G.start('E'); } else G.start('aim', 2.2); return; }
    let m = LIST[turnOf++ % LIST.length]; if (m === 'E' && (G.cd.cross ?? 0) > 0) m = 'Q'; moves++;
    G.start(m, 1.2);
  };
  G.onPhase = n => { env.banner(W.phase[n - 1]); owed = 1; const b = G.bone('bird'); bits.spray('leaf', b.x, b.y, b.z, 16, L.leaf, { size: .4, speed: 4, up: 5, pull: 2.5, drag: .8, spread: 2, life: 2 }); if (!low) G.start('phase'); };

  // ---- asleep, and the trick: the falling water stops ----
  let quiet = 0, still = 0;
  G.rest = dt => {
    if (G.state === 'waking') return; const near = G.far() < S.trick.near && !G.lost();
    if (G.state === 'asleep') { still = near ? still + dt : Math.max(0, still - dt * 2); if (still > S.trick.still) { G.state = 'stirring'; quiet = 0; water.set(0, 0); G.sfx('waterStops'); G.toast(W.stir); } }
    else if (G.state === 'stirring') { quiet += dt; if (!near && G.far() > S.trick.near + 2) { G.state = 'asleep'; still = 0; water.set(1, 0); G.sfx('waterReturns'); } else if (quiet > S.trick.quiet) G.wake(); }
  };
  G.wake = () => { if (G.follows || G.state === 'waking') return; G.state = 'waking'; G.start('wake'); };
  function* wake() { G.state = 'waking'; water.set(0, 0);
    clips.play('wake', { fade: .3 }); G.sfx('archWake'); yield* G.wait(info.clips.wake.hit, () => { if (Math.random() < .3) { const [x, z] = G.at((Math.random() - .5) * 5, (Math.random() - .5) * 13); bits.spray('dust', x, 7.5, z, 1, ['#d9b48e', '#efd6b4'], { size: .5, speed: .5, up: 0, pull: 6, life: 1.2 }); } });
    G.sfx('shutters'); water.set(1, 1); G.sfx('waterReturns'); env.banner(W.rise); env.sfx('boss'); G.shake(.45); yield* G.wait(clips.long('wake') - info.clips.wake.hit); G.startFight(); G.cd.cross = 5; clips.play('idle', { fade: .4 });
  }
  G.onSleep = () => { water.set(1, 0); still = 0; low = false; moves = 0; for (const k in hurt) hurt[k] = 0; };

  // ---- the end: it lies down and becomes a bridge ----
  G.onDeath = () => { low = false; belly = 0; };
  G.dying = dt => { const t = G.deadFor; if (belly < 1 && t > info.clips.death.hit) { belly = 1; G.sfx('archRests'); G.shake(.8); for (const z of [-8, -4, 0, 4, 8]) for (const x of [-2.6, 2.6]) { const [a, b] = G.at(x, z); bits.spray('dust', a, .4, b, 6, ['#d9b48e', '#b98b82', '#efd6b4'], { size: 1.4, speed: 4, up: 2, pull: .5, drag: 1.8, grow: 1.6, life: 1.6, spread: 1.4 }); } env.banner(W.fall); } if (t > 3.6) water.set(0, 0); };
  G.cam = () => ({ zoom: S.zoom, north: S.north });

  // ---- every frame: the water, the pools it leaves, the chimney, and is it over the hero? ----
  G.covers = () => { const [x, z] = G.local(me.x, me.z); up.set(0, 0, 0); return G.g.position.z > me.z - 9 && Math.hypot(x, z) < 13; };
  G.draw = dt => {
    const want = G.state === 'asleep' || G.state === 'stirring' ? 0 : 1; parted += (want - parted) * Math.min(1, dt * 1.6); water.set(waterOn(), parted); water.update(dt);
    wet -= dt; for (const l of water.landings) if (l.on && Math.random() < dt * 14) { bits.spray('drop', l.x, .12, l.z, 3, L.drops, { size: .2, speed: 2.4, up: 3.6, spread: .8, life: .5 }); if (Math.random() < .3) bits.spray('dust', l.x, .3, l.z, 1, ['#e6fff8'], { size: .9, speed: .8, up: 1.2, pull: -.3, drag: 1.5, grow: 1.4, life: 1 }); }
    if (wet < 0) { wet = S.pool.every; if (G.state === 'fight' || G.state === 'asleep') for (const l of water.landings) if (l.on) pools.add(l.x, l.z, S.pool.r * (G.state === 'asleep' ? 1.25 : 1), G.state === 'asleep' ? S.pool.every * 2.4 : S.pool.life); }
    smoke -= dt; if (smoke < 0) { smoke = .28; const c = G.bone('sock_smoke'); bits.spray('dust', c.x, c.y, c.z, 1, ['#d8c8e0', '#b9a6cc'], { size: .42, speed: .15, up: 1.5, pull: -.25, drag: .5, grow: 1.8, life: 2.4, spread: .05 }); if (Math.random() < .5) { const d = G.bone('sock_drip'); bits.spray('drop', d.x, d.y, d.z, 1, L.drops, { size: .2, speed: 0, up: 0, pull: 9.8, spread: .02, life: 1.6 }); } }
  };
  let flowing = 1; const setWater = water.set; water.set = (f, k) => { flowing = f; setWater(f, k); }; const waterOn = () => flowing;
  G.undraw = () => water.dispose(); G.water = water; const first = move => function* (s = 0) { if (s) yield* aim(s); yield* move(); };   // turns to him, then the move
  G.names = { footBreaks: 'kneel' }; G.moves = { Q: first(stomps), W: first(sweep), E: first(cross), R: river, kneel: (s = S.kneel.seconds[0]) => kneel(s), footBreaks: gaveWay, walk: plod, aim, phase: () => settle(.6), wake }; G.isLow = () => low;
  return G;
}
