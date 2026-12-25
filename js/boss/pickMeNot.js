// THE PICK-ME-NOT (level 34): a black flower, fourteen meters tall, alone on a hill where nothing else grows. Numbers: js/data/land/bloomGiants.js. Shared rules: giantKit.js.
//   asleep   it only stands there. Come close and the red light in it beats. Come closer and the stalk bends down
//   awake    it walks on its petals like a hand on its fingers and drags its root behind it, with a thorn at the end
//   Q Drum       three fingers up, then down one after another: three lanes   W The Hold   every petal shuts round a circle, get out of it
//   E Root Whip  once all the way round: stand close under it, or jump         S Thorns     the root stabs the ground, thorns run out along lines, then along the gaps
//   P Pollen     black clouds that hurt and make it dark
//   R Bloom      it plants the root, stands up and opens wide: the light is the weak spot. Then the petals come down where you stood
import * as T from 'three';
import { createGiant } from './giantKit.js';
import { bloomSfx } from '../audio/bloomGiantSounds.js';
import { createThorns, createDim, light, warmPaints } from '../fx/bloomGiantFx.js';

const FINGERS = ['f', 'aL', 'aR', 'bL', 'bR'];
export function createPickMeNot(env, spec, e, mdl, info) {
  const G = createGiant(env, spec, e, mdl, info), { clips, marks, pools, bits, shocks } = G, S = spec, C = info.clips, hero = env.player.position, L = S.look, W = S.words, ph = a => Array.isArray(a) ? a[Math.min(G.phase, a.length) - 1] : a;
  const kitSfx = G.sfx; G.sfx = (n, i) => n.startsWith('giant') ? kitSfx(n, i) : n !== 'none' && bloomSfx(n, i);
  const heart = mdl.body.getObjectByName('heart'), glow = light(env.scene, L.light), thorns = createThorns(env.scene, L.thorn, S.at), dim = createDim(), clouds = [];
  let bright = .5, brightTo = .5, open = false, up = true, turnOf = 0, owed = 0, beat = 0, told = false, drag = 0, flash = 0, order = 0, pollenTick = 0, whole = 1;

  // ---- places you can hit: under the hand, three fingers, and the light when it is open ----
  const petalBits = (x, y, z, n = 2) => { bits.spray('leaf', x, y, z, n, L.petal, { size: .36, speed: 2, up: 2.6, pull: 2.4, drag: 1, life: 1.2 }); bits.spray('dust', x, y, z, 1, L.dust, { size: .8, speed: 1, up: .8, pull: .3, drag: 1.5, grow: 1, life: .7 }); };
  G.part('body', { size: S.body.size, height: S.body.height, at: () => [G.g.position.x, G.g.position.z], on: () => !open, hit: () => { G.sfx('petalHit'); const a = G.toHero(); petalBits(G.g.position.x + Math.sin(a) * 1.8, 2.4, G.g.position.z + Math.cos(a) * 1.8); } });
  for (const k of ['f', 'aL', 'aR']) G.part('finger ' + k, { size: S.finger.size, height: S.finger.height, at: () => { const b = G.bone('end' + k); return [b.x, b.z]; }, on: () => !open && !up && G.bone('end' + k).y < 3.4, mul: () => S.finger.mul, hit: () => { G.sfx('petalHit'); const b = G.bone('end' + k); petalBits(b.x, 1.4, b.z); } });
  G.part('heart', { size: S.heart.size, height: S.heart.height, at: () => G.at(0, 1.2), on: () => open, mul: () => S.heart.mul, hit: () => { G.sfx('heartHit'); flash = 1; const b = G.bone('sock_heart'); bits.spray('wisp', b.x, b.y, b.z, 5, ['#ff6a70', '#ffd0c8'], { size: .28, speed: 5, up: 3, life: .6 }); bits.spray('wisp', G.g.position.x, 1.6, G.g.position.z, 3, ['#ff6a70', '#ffd0c8'], { size: .2, speed: 4, up: 3, life: .4 }); } });

  // ---- moving ----
  const settle = function* (s, turn = 1) { clips.play('idle', { keep: true, fade: .3 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn * turn)); };
  const aim = function* (most = .7, speed = 2) { let k = 0; if (Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .07) clips.play('walk', { keep: true, rate: 1.5, fade: .2 }); while (k < most && Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .07) { k += G.dt; G.turn(G.toHero(), S.turn * speed); yield; } };
  let tap = 0; const steps = r => { tap -= G.dt * r; if (tap < 0) { tap = .32; G.sfx('tapFinger'); if (G.far() < 16) G.shake(.04); } drag -= G.dt; if (drag < 0) { drag = .7; G.sfx('rootDrag'); const b = G.bone('sock_bulb'); bits.spray('dust', b.x, .3, b.z, 2, L.ash, { size: 1, speed: .8, up: .9, pull: .3, drag: 1.4, grow: 1.2, life: 1 }); } };
  const stroll = function* (seconds, near) { let t = 0; while (t < seconds && G.far() > near) { t += G.dt; G.turn(G.toHero(), S.turn); const r = [1, 1.25, 1.55][G.phase - 1]; clips.play('walk', { keep: true, rate: r * S.pace / 1.94, fade: .3 }); G.go(S.pace * r); steps(r * 1.3); yield; } };
  const ash = (x, z, r, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; bits.spray('dust', x + Math.sin(a) * r * .6, .3, z + Math.cos(a) * r * .6, 1, L.ash, { size: 1.2, speed: 1, up: 1.4, pull: .4, drag: 1.6, grow: 1.3, life: 1, dir: [Math.sin(a) * 5, Math.cos(a) * 5] }); } };

  // ---- Q: Drum ----
  function* drum() {
    const D = S.drum, n = ph(D.chain); G.toast(W.drum);
    for (let i = 0; i < n; i++) {
      yield* aim(i ? .45 : .7); const slow = G.soft('Q'), wind = ph(D.wind) * slow, name = (order++ % 2) ? 'drum2' : 'drum', rate = C[name].hit / wind, gap = 11 / 30 / rate, face = G.face, seq = name === 'drum' ? [1, 0, -1] : [-1, 0, 1]; clips.play(name, { rate, fade: .2 });
      seq.forEach((k, q) => G.warn({ shape: 'lane', x: G.pos.x + Math.sin(face + k * D.side) * 1.6, z: G.pos.z + Math.cos(face + k * D.side) * 1.6, len: D.len - (k ? 1.5 : 0), width: D.width, face: face + k * D.side, wind: wind + gap * q, share: D.share, push: D.push, sound: q ? 'none' : 'giantWarn', land: m => { G.sfx('petalSlam'); G.shake(.34); const f = m.face, l = m.len * .72; ash(m.x + Math.sin(f) * l, m.z + Math.cos(f) * l, 2.2, 9); shocks.add(m.x + Math.sin(f) * l, m.z + Math.cos(f) * l, .6, 3, .4, '#ffc9c0', .8); for (let t = 2; t < m.len; t += 1.6) petalBits(m.x + Math.sin(f) * t, .3, m.z + Math.cos(f) * t, 1); } }));
      yield* G.wait(wind + gap * 2 + .35);
    }
    yield* settle([1.35, 1.1, .8][G.phase - 1]);
  }
  // ---- W: The Hold ----
  function* hold() {
    const H = S.grab, wind = ph(H.wind) * G.soft('W'), rate = C.grab.hit / wind; G.cd.grab = ph(H.every); G.toast(W.grab); clips.play('grab', { rate, fade: .22 }); G.sfx('stemCreak'); brightTo = 1.4; const x0 = G.pos.x, z0 = G.pos.z; let caught = false;
    const m = G.warn({ shape: 'circle', x: hero.x, z: hero.z, r: H.r, wind, push: 0, flee: true, land: k => { G.sfx('petalsShut'); G.shake(.55); shocks.add(k.x, k.z, H.r, .6, .35, '#ffc9c0', .9); ash(k.x, k.z, 2.4, 12); if (G.inside(k, hero.x, hero.z) && G.hurt(H.share)) { caught = true; } } });
    m.move = k => k.age < wind * ph(H.lock) && Math.hypot(hero.x - S.at[0], hero.z - S.at[1]) < S.field && env.canStand(hero.x, hero.z) ? [hero.x, hero.z] : [k.x, k.z];
    let t = 0; while (t < wind) { t += G.dt; const q = 1 - Math.exp(-G.dt * (2 + 5 * t / wind)), nx = G.pos.x + (m.x - G.pos.x) * q, nz = G.pos.z + (m.z - G.pos.z) * q; if (t > .3 * wind) { if (env.canStand(nx, nz)) { G.pos.x = nx; G.pos.z = nz; } } else G.turn(G.toHero(), S.turn * 1.6); yield; }
    G.pos.x = env.canStand(m.x, m.z) ? m.x : G.pos.x; G.pos.z = env.canStand(m.x, m.z) ? m.z : G.pos.z; clips.rate(1);
    if (caught) { const px = G.pos.x, pz = G.pos.z; t = 0; while (t < H.hold) { t += G.dt; const k = Math.min(1, G.dt * 9); hero.x += (px - hero.x) * k; hero.z += (pz - hero.z) * k; if (Math.random() < .4) petalBits(px, 1.6, pz, 1); yield; } G.push(Math.sin(G.face), Math.cos(G.face), 7); }
    else yield* G.wait(H.hold);
    brightTo = .7; yield* G.wait(1.1); yield* settle([1.4, 1.2, .9][G.phase - 1]);
  }
  // ---- E: Root Whip ----
  function* whip() {
    const R = S.whip, wind = ph(R.wind) * G.soft('E'), rate = C.whip.hit / wind; G.cd.whip = ph(R.every); G.toast(W.whip); clips.play('whip', { rate, fade: .25 }); G.sfx('stemCreak');
    G.warn({ shape: 'ring', x: G.pos.x, z: G.pos.z, inner: R.inner, r: R.r, wind, share: R.share, jump: true, push: R.push, land: m => { G.sfx('rootWhip'); G.shake(.4); for (const k of [.55, .8, 1]) shocks.add(m.x, m.z, R.inner, R.r * k, .45, '#d8b890', .7); for (let q = 0; q < 26; q++) { const a = q / 26 * 6.283, d = R.inner + 2 + Math.random() * 6; bits.spray('dust', m.x + Math.sin(a) * d, .3, m.z + Math.cos(a) * d, 1, L.ash, { size: 1.2, speed: 1, up: 1.6, pull: .5, drag: 1.4, grow: 1.3, life: .9, dir: [Math.cos(a) * 9, -Math.sin(a) * 9] }); } } });
    G.warn({ shape: 'safe', x: G.pos.x, z: G.pos.z, r: R.inner - .15, wind, sound: 'none' }).mesh.renderOrder = 3; yield* G.wait(wind + .1); clips.rate(1.1); yield* G.wait((C.whip.seconds - C.whip.hit) / 1.1 - .25); yield* settle([1.2, 1, .8][G.phase - 1]);
  }
  // ---- S: Thorns ----
  function* sting() {
    const Q = S.sting, n = ph(Q.lanes), waves = ph(Q.waves), wind = Q.wind * G.soft('S'); G.cd.sting = ph(Q.every); G.toast(W.sting); yield* aim(.6); clips.play('sting', { rate: C.sting.hit / wind, fade: .25 }); G.sfx('stemCreak'); const x = G.pos.x, z = G.pos.z;
    for (let w = 0; w < waves; w++) {
      const mid = G.toHero(), k = w ? Q.gap * .92 : wind; for (let i = 0; i < n; i++) { const f = mid + (i - (n - 1) / 2) * Q.fan, s = Math.sin(f), c = Math.cos(f);   // the middle line always goes where you stand: step into a gap
        G.warn({ shape: 'lane', x: x + s * Q.from, z: z + c * Q.from, len: Q.len - Q.from, width: Q.width, face: f, wind: k, stay: .55, share: Q.share, push: 1.5, sound: i ? 'none' : 'giantWarn', land: () => { for (let d = Q.from + .6; d < Q.len; d += .85) thorns.add(x + s * d + c * (Math.random() - .5) * 1.1, z + c * d - s * (Math.random() - .5) * 1.1, d / Q.speed * .5, .55, .9 + Math.random() * .5); } }); }
      yield* G.wait(k); G.shake(.4); if (!w) { G.sfx('thornDrives'); const b = G.bone('sock_thorn'); ash(b.x, b.z, 1.6, 8); clips.rate(1); } yield* G.wait(w < waves - 1 ? .28 : .3);
    }
    yield* G.wait(.9); yield* settle([1.2, 1, .7][G.phase - 1]);
  }
  // ---- P: black pollen ----
  function* cough() {
    const P = S.pollen, wind = P.wind * G.soft('P'), n = ph(P.spots); G.cd.pollen = ph(P.every); G.toast(W.pollen); yield* aim(.5); clips.play('cough', { rate: C.cough.hit / wind, fade: .2 }); G.sfx('stemCreak'); const spots = [[hero.x, hero.z]], a0 = Math.random() * 6.28;
    for (let i = 1; i < n; i++) { const a = a0 + i / (n - 1) * 6.283, d = 6.6 + (i % 2) * 2.6, x = hero.x + Math.sin(a) * d, z = hero.z + Math.cos(a) * d; if (env.canStand(x, z) && Math.hypot(x - S.at[0], z - S.at[1]) < S.field) spots.push([x, z]); }
    yield* G.wait(wind * .45); spots.forEach(([x, z], i) => G.warn({ shape: 'circle', x, z, r: P.r, wind: wind * .55 + .35, color: '#6a1838', flee: true, sound: i ? 'none' : 'giantWarn', land: () => { const p = pools.add(x, z, P.r, P.life, .5); clouds.push({ x, z, p, t: 0 }); bits.spray('dust', x, .5, z, 8, L.pollen, { size: 1.8, speed: 2, up: 1.6, pull: .2, drag: 1.4, grow: 1, life: 1.4, spread: 1.4 }); } }));
    yield* G.wait(wind * .55); G.sfx('flowerCough'); G.shake(.2); const b = G.bone('sock_heart'); for (const [x, z] of spots) for (let i = 0; i < 3; i++) bits.spray('dust', b.x, b.y, b.z, 1, L.pollen, { size: 1.4, speed: .6, up: 5, pull: 9, drag: 0, grow: .6, life: .5, dir: [(x - b.x) * 1.9, (z - b.z) * 1.9] }); clips.rate(1); yield* G.wait(1.2); yield* settle(.7);
  }
  // ---- R: it stands up and blooms ----
  function* bloom() {
    const B = S.bloom, wind = C.bloom.hit; G.cd.bloom = B.again; G.toast(W.bloom); clips.play('bloom', { fade: .3 }); G.sfx('stemCreak'); marks.clear(); yield* G.wait(.8); G.sfx('thornDrives'); { const [x, z] = G.at(0, 0); ash(x, z, 2, 10); G.shake(.3); }
    G.warn({ shape: 'circle', x: G.pos.x, z: G.pos.z, r: B.r, wind: wind - .8, share: B.share, push: 5, land: m => { G.sfx('bloomOpens'); G.shake(.5); brightTo = 2.4; flash = 1; shocks.add(m.x, m.z, 1, B.r * 1.8, .7, '#ff8a80', .9); shocks.add(m.x, m.z, 1, B.r * 1.2, .9, '#ffd0c8', .7); const b = G.bone('sock_heart'); bits.spray('leaf', b.x, b.y, b.z, 26, L.petal, { size: .5, speed: 6, up: 5, pull: 3, drag: .8, life: 2.2 }); bits.spray('wisp', b.x, b.y, b.z, 22, ['#ff4a5a', '#ff9a90'], { size: .26, speed: 7, up: 4, pull: 2, life: 1.2 }); } });
    let creak = 0; yield* G.wait(wind - .8, (k, dt) => { creak -= dt; if (creak < 0) { creak = .6; G.sfx('stemCreak'); } G.turn(G.toHero(), S.turn * .8); });
    up = true; open = true; G.toast(W.open); clips.then('bloomed', { fade: .25 }); G.open(B.seconds, B.mul); env.looks?.shine?.(G.g, B.seconds);
    yield* G.wait(B.seconds, () => { G.turn(G.toHero(), .8); if (Math.random() < .35) { const b = G.bone('sock_heart'); bits.spray('wisp', b.x, b.y, b.z, 1, ['#ff6a70', '#ffb0a0'], { size: .2, speed: 1.2, up: 1.6, pull: 1.2, spread: .8, life: 1.6 }); } });
    open = false; up = false; e.exposed = 0; brightTo = .8; const F = B.fold; clips.play('fold', { rate: C.fold.hit / F.wind * .8, fade: .2 }); G.sfx('stemCreak'); const [x, z] = G.at(0, 2.5); G.warn({ shape: 'circle', x, z, r: F.r, wind: F.wind, share: F.share, push: 4, land: m => { G.sfx('petalSlam'); G.sfx('rootTears'); G.shake(.5); ash(m.x, m.z, 5, 18); shocks.add(m.x, m.z, 1, F.r * 1.3, .5, '#ffc9c0', .9); } }); yield* G.wait(F.wind + .1); clips.rate(1.1); yield* G.wait(1.3); yield* settle(.5);
  }
  function* shriek(n) { env.banner(W.phase[n - 1]); clips.play('shriek', { fade: .2 }); yield* G.wait(C.shriek.hit); G.sfx('flowerShriek'); G.shake(.6); brightTo = 2.2; flash = 1; ash(G.pos.x, G.pos.z, 5, 20); shocks.add(G.pos.x, G.pos.z, 1, 14, .8, '#ff8a80', .8); yield* G.wait(1.3); brightTo = .8; yield* G.wait(.5); G.cd.bloom = 0; }

  G.think1 = () => {
    if (owed) { const n = owed; owed = 0; G.run(shriek(n), 'phase'); return; }
    const d = G.far(), cd = k => G.cd[k] ?? 0;
    if (cd('bloom') <= 0) { G.run(bloom(), 'R'); return; }
    if (cd('pollen') <= 0 && d < 22) { turnOf++; G.run(cough(), 'P'); return; }
    if (cd('sting') <= 0 && d > 5 && d < S.sting.len) { turnOf++; G.run(sting(), 'S'); return; }
    if (cd('whip') <= 0 && d < 12.5 && turnOf % 2) { turnOf++; G.run(whip(), 'E'); return; }
    if (cd('grab') <= 0 && d < 15) { turnOf++; G.run(hold(), 'W'); return; }
    if (d > 9) { G.run(stroll(2.4, 6.5), 'walk'); return; }
    turnOf++; G.run(drum(), 'Q');
  };
  G.onPhase = n => { owed = n; if (G.act?.name === 'R') return; marks.clear(); e.exposed = 0; G.run(settle(.2), 'phase'); };

  // ---- it only stands there ----
  G.rest = dt => { if (G.state !== 'asleep') return; const d = G.far(); beat -= dt; if (d < 24 && beat < 0) { beat = 1.1 + d * .05; G.sfx('heartBeat'); flash = Math.max(flash, 1 - d / 30); } if (d < 22 && !told) { told = true; G.toast(W.near); } if (d > 34) told = false; if (d < S.wake && !G.lost()) G.wake(); };
  G.wake = () => { if (G.state === 'waking') return; G.state = 'waking'; G.run((function* () {
    clips.play('wake', { fade: .2 }); G.sfx('petalsOpen'); G.sfx('stemCreak'); brightTo = 1.6; let n = 0; const at = [66 / 30, 2.33, 2.5, 2.75, 2.95]; yield* G.wait(C.wake.hit, k => { G.turn(G.toHero(), k > .1 && k < .6 ? .9 : 0); const t = k * C.wake.hit; if (n < 5 && t > at[n]) { const b = G.bone('end' + FINGERS[n]); n++; G.sfx('tapFinger'); G.sfx('petalSlam'); G.shake(.22); ash(b.x, b.z, 1.2, 6); } });
    up = false; G.sfx('rootTears'); env.sfx('boss'); env.banner(W.rise); G.shake(.7); ash(G.g.position.x, G.g.position.z, 3, 18); bits.spray('chip', G.g.position.x, .4, G.g.position.z, 26, L.ash, { size: .4, speed: 6, up: 8, spread: 1.4, life: 1.3 }); brightTo = .8; yield* G.wait(clips.long('wake') - C.wake.hit - .1); G.startFight(); G.cd.bloom = 26; G.cd.pollen = 9; G.cd.sting = 4; G.cd.whip = 6; G.cd.grab = 7; })(), 'wake'); };
  const fresh = () => { open = false; owed = 0; brightTo = .5; clouds.length = 0; thorns.clear(); dim.to(0); };
  G.onSleep = () => { fresh(); up = true; }; { const leave = G.leave; G.leave = () => { if (open || G.act?.name === 'R') clips.play('idle', { fade: .6 }); leave(); fresh(); up = false; }; }
  let fell = false; G.onDeath = () => { fresh(); up = false; brightTo = 1.2; G.sfx('flowerShriek'); }; G.dying = () => { if (!fell && G.deadFor > C.death.hit) { fell = true; G.sfx('flowerFalls'); G.shake(.5); ash(G.g.position.x, G.g.position.z, 5, 22); bits.spray('leaf', G.g.position.x, 2, G.g.position.z, 30, L.petal, { size: .5, speed: 4, up: 5, pull: 2.4, drag: .8, spread: 3, life: 2.6 }); env.banner(W.fall); } if (G.deadFor > 3.2) brightTo = 0; };
  const view = { ...S.asleep }; G.cam = () => view;   // it is taller asleep: the camera stands further back until it has bent down G.covers = () => (G.state === 'fight' || G.state === 'waking') && G.far() < 9;

  G.draw = dt => {
    bits.home(G.g.position.x, G.g.position.z); { const to = G.state === 'asleep' || G.act?.name === 'R' && G.state === 'fight' ? S.asleep : S, k = Math.min(1, dt * 1.1); view.zoom += (to.zoom - view.zoom) * k; view.north += (to.north - view.north) * k; }
    beat -= G.state === 'fight' ? dt : 0; if (G.state === 'fight' && beat < 0) { beat = [1.2, .9, .65][G.phase - 1]; flash = Math.max(flash, .45); }
    bright += (brightTo - bright) * Math.min(1, dt * 3); flash = Math.max(0, flash - dt * 2.4); whole += ((open ? 1.5 : 1) - whole) * Math.min(1, dt * 4); const v = bright + flash * .9, b = G.bone('sock_heart'); heart.scale.setScalar(Math.max(.02, (G.state === 'remains' ? .02 : Math.min(1, bright * 2)) * whole * (1 + flash * .35)));
    glow.position.copy(b); glow.scale.setScalar(Math.max(.01, 4.4 * Math.sqrt(v) * (open ? 1.5 : 1))); glow.material.opacity = Math.min(.8, v * .42); glow.visible = v > .03;
    // the clouds hurt while you stand in them, and it gets dark
    pollenTick -= dt; let under = false; for (let i = clouds.length - 1; i >= 0; i--) { const c = clouds[i]; c.t += dt; if (c.t > S.pollen.life - .8) { clouds.splice(i, 1); continue; } if (Math.random() < dt * 5) bits.spray('dust', c.x, .6, c.z, 1, L.pollen, { size: 2, speed: .4, up: .8, pull: 0, drag: .6, grow: .6, life: 1.5, spread: S.pollen.r * .8 }); if (Math.hypot(hero.x - c.x, hero.z - c.z) < S.pollen.r * .92) under = true; }
    if (under && pollenTick <= 0 && !env.st.jump) { pollenTick = S.pollen.tick; G.hurt(S.pollen.share, [hero.x, hero.z], 0); } dim.to(under ? .85 : clouds.length ? .32 : 0); dim.update(dt);
    thorns.update(dt, s => { G.sfx('thornUp'); if (Math.random() < .5) bits.spray('chip', s.x, .2, s.z, 1, L.ash, { size: .22, speed: 1.6, up: 3.4, life: .6 }); });
  };
  G.display = () => { bright = 1; };   // everything on show at once, for the loading screen
  G.undraw = () => { thorns.dispose(); glow.removeFromParent(); glow.material.dispose(); dim.dispose(); };
  G.moves = { Q: drum, W: hold, E: whip, S: sting, P: cough, R: bloom, shriek: () => shriek(2) };
  G.setPhase = n => { G.hp = S.hp * [1, S.phases[0] - .01, S.phases[1] - .01][n - 1]; e.hp = G.hp; }; G.isOpen = () => open; G.clouds = clouds;
  warmPaints(G, hero); return G;
}
