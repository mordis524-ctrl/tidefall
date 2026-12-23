// THE SHEPHERD OF NO SHEEP (level 40): nine meters of quiet in a felt coat. Numbers: js/data/land/redmoonGiants.js. Shared rules: giantKit.js.
// Run from him at first: he is slow, and two mistakes are one too many for a hero who came here early.
//   asleep  stands with his head down among bells nobody rings. Come close and he hears you
//   Q Crook Sweep   low and wide, from phase 2 it comes back the other way (jump it, or stay far)
//   W Come Here     the hook. Caught: he pulls you in, and a boot follows. MISSED: the hook is stuck, the lantern hangs in reach. Break its light and he reels
//   E Here They Come  a whistle, and the flock runs through in lanes · R Count Them  the lantern goes up. Hide where the bells ring
//   far away  he folds into the ground and comes up beside you
import * as T from 'three';
import { createGiant } from './giantKit.js';
import { caughtFriend } from './giantsTogether.js';
import { createFlock } from '../fx/giantFlock.js';

let glowMap = null; const halo = () => glowMap ??= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 1], [.12, .75], [.35, .28], [.7, .07], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return new T.CanvasTexture(cv); })();

export function createShepherd(env, spec, e, mdl, info) {
  const G = createGiant(env, spec, e, mdl, info), { clips, marks, bits, shocks } = G, S = spec, hero = G.aim, me = env.player.position, L = S.look, W = S.words, ph = a => Array.isArray(a) ? a[G.phase - 1] : a, C = info.clips;
  const flock = createFlock(env.scene, bits, L, G.sfx), light = new T.Sprite(new T.SpriteMaterial({ map: halo(), color: L.light, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); light.renderOrder = 6; env.scene.add(light);
  let bright = .7, brightTo = .7, stuck = false, kneels = false, under = false, lost = 0, moves = 0, turnOf = 0, owed = 0, told = false, drip = 0;

  G.part('body', { size: S.body.size, height: S.body.height, at: () => [G.g.position.x, G.g.position.z], on: () => !under, mul: () => kneels ? G.openMul || 1 : 1, hit: () => { G.sfx('bellNear'); const a = G.toHero(), x = G.g.position.x + Math.sin(a) * 1.7, z = G.g.position.z + Math.cos(a) * 1.7; bits.spray('leaf', x, 2.4, z, 2, L.bloom, { size: .26, speed: 2, up: 2.6, pull: 2.4, drag: 1, life: 1.2 }); bits.spray('dust', x, 2, z, 1, L.wool, { size: .8, speed: 1, up: .8, pull: .3, drag: 1.5, grow: 1, life: .7 }); } });
  G.part('lantern', { size: S.lantern.size, height: S.lantern.height, at: () => { const b = G.bone('sock_light'); return [b.x, b.z]; }, on: () => stuck, mul: () => S.lantern.mul, hit: d => { G.sfx('tapHit'); const b = G.bone('sock_light'); bits.spray('wisp', b.x, b.y, b.z, 6, ['#8ffff0', '#e6fffa'], { size: .24, speed: 4, up: 4, life: .5 }); if (G.follows || !stuck) return; lost += d; if (lost > S.hp * S.lantern.breaks) breakLight(); } });

  const turnFor = function* (s, speed = 1) { clips.play('idle', { keep: true, fade: .3 }); let t = 0; while (t < s && Math.abs(Math.sin((G.toHero() - G.face) / 2)) > .06) { t += G.dt; G.turn(G.toHero(), S.turn * speed * 2); yield; } };
  const settle = function* (s) { clips.play('idle', { keep: true, fade: .3 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn)); };
  const stroll = function* (seconds, near) { let t = 0, bell = 0; while (t < seconds && G.far() > near) { t += G.dt; G.turn(G.toHero(), S.turn); const r = [1, 1.15, 1.35][G.phase - 1]; clips.play('walk', { keep: true, rate: r * S.pace / 1.75, fade: .35 }); G.go(S.pace * r); bell -= G.dt; if (bell < 0) { bell = .55; G.sfx('bellNear'); } yield; } };
  const dustRing = (x, z, r, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; bits.spray('dust', x + Math.sin(a) * r * .6, .3, z + Math.cos(a) * r * .6, 1, L.dust, { size: 1.1, speed: 1, up: 1.3, pull: .4, drag: 1.6, grow: 1.3, life: 1, dir: [Math.sin(a) * 4, Math.cos(a) * 4] }); } };

  // ---- Q: Crook Sweep ----
  function* sweep() {
    const Q = S.sweep, n = ph(Q.chain), slow = G.slow; G.toast(W.sweep); yield* turnFor(.7);
    for (let i = 0; i < n; i++) {
      const wind = (i ? Q.second : Q.wind) * slow, face = G.face; clips.play('sweep', { rate: C.sweep.hit / wind, fade: i ? .1 : .22 });
      const reach = m => { G.sfx('clothSwing'); G.shake(.3); for (let q = 0; q < 14; q++) { const a = face + (q / 13 - .5) * 2 * Q.half, x = m.x + Math.sin(a) * Q.r * .74, z = m.z + Math.cos(a) * Q.r * .74; bits.spray('dust', x, .4, z, 1, L.dust, { size: 1, speed: 1.4, up: 1.5, pull: .5, drag: 1.7, grow: 1.2, life: .9, dir: [Math.cos(a) * 6, -Math.sin(a) * 6] }); bits.spray('leaf', x, .2, z, 2, [...L.grass, L.bloom[0]], { size: .3, speed: 2, up: 4, pull: 4, drag: .8, life: 1, dir: [Math.cos(a) * 4, -Math.sin(a) * 4] }); } };
      G.warn({ shape: 'cone', x: G.pos.x, z: G.pos.z, r: Q.r, half: Q.half, face, wind, share: Q.share, jump: true, push: Q.push, land: reach });
      yield* G.wait(wind + .28); if (i < n - 1) { G.turn(G.toHero(), 9); yield* G.wait(.1, () => G.turn(G.toHero(), S.turn * 5)); }
    }
    yield* G.wait(.75); yield* settle(1);
  }
  // ---- W: Come Here ----
  function* hook() {
    const slow = G.slow, H = { ...S.hook, wind: S.hook.wind * slow }; G.toast(W.hook); yield* turnFor(.8, 1.4); const face = G.face, s = Math.sin(face), c = Math.cos(face), x0 = G.pos.x, z0 = G.pos.z; let caught = false, mine = false; clips.play('hook', { rate: C.hook.hit / H.wind, fade: .2 });
    G.warn({ shape: 'lane', x: x0 + s * 1.2, z: z0 + c * 1.2, len: H.len, width: H.width, face, wind: H.wind, push: 0, land: m => { G.sfx('hookPull'); G.shake(.3); const end = G.bone('sock_hook'); shocks.add(end.x, end.z, .4, 2.6, .5, '#d8fff4', .9); bits.spray('dust', end.x, .3, end.z, 8, L.dust, { size: 1, speed: 3, up: 2, pull: .8, drag: 2, grow: 1.2, life: .9 }); if (G.inside(m, me.x, me.z) && G.hurt(H.share)) mine = true; if (mine || caughtFriend(m, G.inside)) caught = true; } });
    yield* G.wait(H.wind + .03); caught = yield* G.ask('caught', () => caught);
    if (caught) { clips.rate(1.15); let t = 0; const hx = me.x, hz = me.z, tx = x0 + s * H.to, tz = z0 + c * H.to; while (t < H.pull) { t += G.dt; const k = Math.min(1, t / H.pull), q = k * k * (3 - 2 * k), nx = hx + (tx - hx) * q, nz = hz + (tz - hz) * q; if (mine) { if (env.canStand(nx, nz)) { me.x = nx; me.z = nz; } } if (mine) bits.spray('dust', me.x, .3, me.z, 1, L.dust, { size: .8, speed: 1, up: 1, pull: .4, drag: 2, grow: 1, life: .6 }); yield; }
      const B = S.boot; G.warn({ shape: 'circle', x: tx, z: tz, r: B.r, wind: B.wind * slow, share: B.share, push: 4, land: m => { G.sfx('archStep'); G.shake(.4); shocks.add(m.x, m.z, 1, B.r * 1.5, .5, '#d8fff4', .9); dustRing(m.x, m.z, B.r); } }); yield* G.wait(.35); clips.play('idle', { fade: .3 }); yield* G.wait(B.wind * slow + .2); yield* settle(1); return; }
    stuck = true; lost = 0; clips.rate(0); G.toast(W.stuck); G.open(H.stuck, S.lantern.mul); yield* G.wait(H.stuck, k => { if (Math.random() < .25) { const b = G.bone('sock_light'); bits.spray('wisp', b.x, b.y, b.z, 1, ['#ffd070', '#8ffff0'], { size: .22, speed: 1.6, up: 2.4, pull: -.6, life: .8 }); } });
    stuck = false; e.exposed = 0; clips.rate(1); yield* G.wait(.9); yield* settle(.6);
  }
  const breakLight = () => { G.start('lightBreaks'); };
  function* lightBreaks() { stuck = false; lost = 0; G.sfx('lanternOut'); G.toast(W.broke); G.shake(.4); brightTo = .05; const b = G.bone('sock_light'); bits.spray('wisp', b.x, b.y, b.z, 30, ['#8ffff0', '#e6fffa', '#ffffff'], { size: .34, speed: 7, up: 7, life: .9 }); marks.clear(); yield* reel('stunned', S.reel); }
  function* reel(clip, R) { kneels = true; moves = 0; clips.play(clip, { fade: .25 }); if (clip === 'kneel') { clips.then('kneeling', { fade: .25 }); yield* G.wait(C.kneel.hit); G.sfx('archStep'); dustRing(G.pos.x, G.pos.z, 3); } G.open(R.seconds, R.mul); yield* G.wait(R.seconds, () => { if (Math.random() < .3) bits.spray('wisp', G.pos.x, 1, G.pos.z, 1, ['#ffd070', '#fff0b0'], { size: .24, speed: 1, up: 2.8, pull: -1, spread: 2.4, life: 1 }); }); kneels = false; e.exposed = 0; brightTo = .7; if (clip === 'kneel') { clips.play('rise', { fade: .2 }); yield* G.wait(clips.long('rise')); } yield* settle(.4); }

  // ---- E: Here They Come ----
  function* stampede() {
    const slow = G.slow, F = { ...S.flock, wind: S.flock.wind * slow, gap: S.flock.gap * slow }; G.cd.flock = ph(F.every); G.toast(W.flock); clips.play('whistle', { fade: .2 }); G.sfx('whistle'); flock.scatter(); yield* G.wait(C.whistle.hit * .7);
    for (let w = 0; w < ph(F.waves); w++) {
      const n = ph(F.lanes), face = G.rnd() * 6.283, s = Math.sin(face), c = Math.cos(face), pitch = F.width * F.room, off = (G.rnd() - .5) * pitch * .6, mx = hero.x, mz = hero.z;   // lanes with room to stand between them
      for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * pitch + off, x = mx + c * a - s * F.len / 2, z = mz - s * a - c * F.len / 2;
        G.warn({ shape: 'lane', x, z, len: F.len, width: F.width, face, wind: F.wind, stay: F.len / F.speed * .8, sound: i ? 'none' : 'giantWarn', land: () => { let hit = false; for (let q = 0; q < F.heads; q++) { const sd = (Math.random() - .5) * (F.width - 1), back = -q * 1.5 - Math.random(); flock.add(x + c * sd + s * back, z - s * sd + c * back, face, F.speed * (.94 + Math.random() * .12), (F.len + 8) / F.speed, o => { if (!hit && !env.st.jump && Math.hypot(o.x - me.x, o.z - me.z) < 1.35) { if (G.hurt(F.share)) { hit = true; G.push(s, c, 4); G.shake(.25); G.sfx('bellNear'); } } }); } } }); }
      yield* G.wait(w < ph(F.waves) - 1 ? F.gap : F.wind + .9);
    }
    yield* settle(1.1);
  }
  // ---- R: Count Them ----
  function* count() {
    const R = { ...S.count, wind: S.count.wind * (1 + (G.slow - 1) * .6) }; G.cd.count = R.again; G.toast(W.count); clips.play('lantern', { rate: C.lantern.hit / R.wind, fade: .25 }); G.sfx('lanternUp'); flock.scatter(); brightTo = 2.6; const cx = G.pos.x, cz = G.pos.z, n = ph(R.hollows), a0 = G.rnd() * 6.283, drift = ph(R.drift);
    const hollows = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 6.283 + (G.rnd() - .5) * .5, d = 6 + G.rnd() * 4.5; return { x: cx + Math.sin(a) * d, z: cz + Math.cos(a) * d, a, d }; });
    for (const h of hollows) { h.now = () => { const a = h.a + (h.t || 0) * drift / h.d; return [cx + Math.sin(a) * h.d, cz + Math.cos(a) * h.d]; }; for (let q = 0; q < 6; q++) { const b = q / 6 * 6.283; const o = flock.add(h.x + Math.sin(b) * 6, h.z + Math.cos(b) * 6, 0, 0, R.wind + .5); o.track = s => { const [x, z] = h.now(), g = Math.min(1, s.t / .9), w = 6 - (6 - R.hr * .72) * g, r = b + s.t * .9; return [x + Math.sin(r) * w, z + Math.cos(r) * w]; }; }
      G.warn({ shape: 'safe', x: h.x, z: h.z, r: R.hr, wind: R.wind, sound: 'none', move: () => h.now() }); }
    G.warn({ shape: 'circle', x: cx, z: cz, r: R.r, wind: R.wind, color: '#24587e', push: 0, land: () => { G.sfx('lanternOut'); G.shake(.7); shocks.add(cx, cz, 1, R.r, .7, '#e6fffa', 1); shocks.add(cx, cz, 1, R.r * .7, .9, L.light, .7); const b = G.bone('sock_light'); bits.spray('wisp', b.x, b.y, b.z, 40, ['#8ffff0', '#ffffff'], { size: .4, speed: 14, up: 5, life: .9 }); brightTo = .15; bright = 4;
      if (Math.hypot(me.x - cx, me.z - cz) < R.r && !hollows.some(h => { const [x, z] = h.now(); return Math.hypot(me.x - x, me.z - z) < R.hr + .25; })) G.hurt(R.share, [cx, cz], 6); } });
    yield* G.wait(R.wind, (k, dt) => { for (const h of hollows) h.t = (h.t || 0) + dt; if (Math.random() < .5) { const a = Math.random() * 6.283, d = 3 + Math.random() * 14; bits.spray('wisp', cx + Math.sin(a) * d, .2, cz + Math.cos(a) * d, 1, ['#8ffff0'], { size: .14, speed: .2, up: 2.6, pull: -1.4, life: 1.2 }); } });
    yield* G.wait(.35); yield* reel('kneel', S.kneel);
  }
  // ---- into the ground, and up beside you ----
  function* vanish() {
    const V = { ...S.vanish, wind: S.vanish.wind * G.slow }; G.cd.vanish = ph(V.every); clips.play('vanish', { fade: .15 }); G.sfx('shepGone'); yield* G.wait(C.vanish.hit * .7); under = true; dustRing(G.pos.x, G.pos.z, 3); yield* G.wait(C.vanish.hit * .4); let t = 0, trail = 0; G.tagless = true; brightTo = 0;
    const a = G.rnd() * 6.283; while (t < V.under) { t += G.dt; const tx = hero.x + Math.sin(a) * 4.2, tz = hero.z + Math.cos(a) * 4.2, k = 1 - Math.exp(-G.dt * 3.4), nx = G.pos.x + (tx - G.pos.x) * k, nz = G.pos.z + (tz - G.pos.z) * k; if (env.canStand(nx, nz)) { G.pos.x = nx; G.pos.z = nz; } trail -= G.dt; if (trail < 0) { trail = .05; bits.spray('dust', G.pos.x, .3, G.pos.z, 2, L.dust, { size: 1.1, speed: .8, up: 1, pull: .3, drag: 1.4, grow: 1, life: .8, spread: .8 }); const o = flock.add(G.pos.x, G.pos.z, a, 0, .25); o.walked = 9; } G.sfx('bellNear'); yield; }
    G.face = G.toHero(); G.warn({ shape: 'circle', x: G.pos.x, z: G.pos.z, r: V.r, wind: V.wind, share: V.share, push: 5, land: m => { G.sfx('archStomp'); G.shake(.5); shocks.add(m.x, m.z, 1, V.r * 1.7, .5, '#d8fff4', .9); dustRing(m.x, m.z, V.r, 20); bits.spray('leaf', m.x, .3, m.z, 18, [...L.grass, ...L.bloom], { size: .36, speed: 4, up: 9, pull: 7, drag: .5, spread: 2, life: 1.6 }); } });
    yield* G.wait(V.wind - C.appear.hit * .8); clips.play('appear', { rate: 1.25, fade: .01 }); yield* G.wait(C.appear.hit * .8); under = false; brightTo = .7; yield* G.wait(.6); yield* settle(.35);
  }

  G.think1 = () => {
    if (owed) { owed = 0; G.start('R'); return; } if (G.phase > 1 && (G.cd.count ?? 0) <= 0) { G.start('R'); return; }
    const d = G.far(); if (d > S.vanish.from && G.phase > 1 && (G.cd.vanish ?? 0) <= 0) { G.start('vanish'); return; }
    if ((G.cd.flock ?? 5) <= 0 && d < 24) { moves++; G.start('E'); return; }
    if (d > S.hook.len - .5) { G.start('walk', 3, 8); return; }
    if (d > 5.6 || turnOf % 3 === 2) { turnOf++; moves++; G.start('W'); return; }
    turnOf++; moves++; G.start('Q');
  };
  G.onPhase = n => { env.banner(W.phase[n - 1]); owed = 1; if (kneels) return; stuck = false; e.exposed = 0; clips.rate(1); marks.clear(); under = false; G.start('phase'); };

  // ---- asleep: bells, and a hollow light ----
  G.rest = () => { if (G.state !== 'asleep') return; const d = G.far(); if (d < 26 && !told) { told = true; G.toast(W.near); } if (d > 34) told = false; if (d < S.wake && !G.lost()) G.wake(); };
  G.wake = () => { if (G.follows || G.state === 'waking') return; G.state = 'waking'; G.start('wake'); };
  function* wake() { G.state = 'waking'; clips.play('wake', { fade: .25 }); let b = 0; yield* G.wait(C.wake.hit, () => { b -= G.dt; if (b < 0) { b = .3; G.sfx('bellFar'); } G.turn(G.toHero(), .7); }); brightTo = 2; env.banner(W.rise); env.sfx('boss'); G.shake(.35); flock.scatter(); yield* G.wait(clips.long('wake') - C.wake.hit); brightTo = .7; G.startFight(); G.cd.flock = 6; G.cd.vanish = 6; }
  G.onSleep = () => { brightTo = .5; stuck = kneels = under = false; moves = 0; };
  G.onDeath = () => { stuck = kneels = under = false; flock.scatter(); }; let sat = false, dark = false; G.dying = () => { if (!sat && G.deadFor > C.death.hit) { sat = true; G.sfx('archStep'); dustRing(G.g.position.x, G.g.position.z, 3.4); } if (!dark && G.deadFor > 4.3) { dark = true; brightTo = 0; G.sfx('shepQuiet'); env.banner(W.fall); } };
  G.cam = () => ({ zoom: S.zoom, north: S.north }); G.covers = () => !under && G.g.position.z > me.z - 1 && Math.hypot(...G.local(me.x, me.z)) < 9;
  G.draw = dt => {
    if (!glowMap) halo(); bright += (brightTo - bright) * Math.min(1, dt * 3.2); const b = G.bone('sock_light'), f = 1 + .08 * Math.sin(G.t * 9) + .05 * Math.sin(G.t * 23); light.position.copy(b); light.scale.setScalar(Math.max(.01, 5.2 * Math.sqrt(bright) * f)); light.material.opacity = Math.min(1, bright * .75); light.visible = bright > .03 && !under;
    const calm = G.state === 'asleep' || G.state === 'fight' && !['E', 'R'].includes(G.act?.name); if (calm) flock.graze(S.graze, () => [G.g.position.x, G.g.position.z], [4.5, 9.5]); if (G.state === 'dying' && G.deadFor > 3 || G.state === 'remains') { for (const s of flock.sheep) s.life = Math.min(s.life, s.t + 1); } flock.update(dt, me);
    drip -= dt; if (drip < 0) { drip = .5; const h = G.bone('hat'); if (Math.random() < .5) bits.spray('leaf', h.x + (Math.random() - .5) * 2, h.y, h.z - .5, 1, L.bloom, { size: .2, speed: .5, up: .2, pull: 1, drag: 1, life: 3 }); }
  };
  G.undraw = () => { flock.dispose(); light.removeFromParent(); light.material.dispose(); }; G.names = { lightBreaks: 'reel' }; G.moves = { Q: sweep, W: hook, E: stampede, R: count, vanish, kneel: () => reel('kneel', S.kneel), lightBreaks, phase: () => settle(.8), walk: stroll, wake }; G.flock = flock; G.isStuck = () => stuck; return G;
}
