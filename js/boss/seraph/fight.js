// THE WINGED ONE'S FIGHT: the rules. Numbers js/data/seraph.js, body body.js, feathers feathers.js, shadow shadow.js. Marks, states and hittable places: js/boss/giantKit.js.
//   cut2, cut3   two quick cuts, or three with a jump at the end        sweep   one sword and one wing go round: behind her is safe
//   Q dive       up, a long look down, then both swords into the floor. They are stuck: hit her
//   W rain       feathers fall and stick. Then she pulls them all back: stand between the lines. After that she is out of breath
//   R shadow     she is gone. Her shadow covers the floor, moonlight comes through between the feathers. The light moves, go with it
// Two or three quick attacks, then a big one that ends in a real opening. Nothing she does makes the next hit hurt more.
import * as T from 'three';
import { createGiant } from '../giantKit.js';
import { createFeathers, ribbon } from './feathers.js';
import { blob, createShadow, gusts, halo, passingShadow, scars } from './shadow.js';
import { seraphSfx as snd } from '../../audio/seraphSounds.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), TAU = Math.PI * 2, gapOf = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const WINGTIP = [3.89, 4.36, -1.55];

export function createSeraph(env, spec, e, mdl, info, b, night) {
  mdl.acts.walk = mdl.acts.glide; const G = createGiant(env, spec, e, mdl, { clips: { ...info.clips, walk: info.clips.glide } }), S = spec, L = S.look, W = S.words, hero = env.player.position, { clips, bits } = G, st = env.st;
  const fe = createFeathers(env.scene), sh = createShadow(env.scene, S.shadow, L.shadow), pass = passingShadow(env.scene, L.shadow), cracks = scars(env.scene, L.scar), air = gusts(env.scene), cutR = ribbon(env.scene, L.trail), cutL = ribbon(env.scene, L.trail), wingR = ribbon(env.scene, L.wingTrail, { keep: .30, thin: 1 }), wingL = ribbon(env.scene, L.wingTrail, { keep: .30, thin: 1 });
  const lamp = new T.PointLight(L.lamp[0], 0, 15, 1.5), lampBlue = new T.Color(L.lamp[0]), lampRed = new T.Color(L.lamp[1]); env.scene.add(lamp); let flash = 0, high = 0;
  const want = { eyes: 1, gem: 1, blades: 1, wings: 1, light: 1, wind: -2.2 }, on = { R: 0, L: 0, wR: 0, wL: 0 }, v1 = new T.Vector3(), v2 = new T.Vector3(); let freeze = 0, alt = 0, away = false, light = 1, shed = 0, beatWas = 0, now = 0, tagged = 0; const ph = () => G.phase - 1, by = a => Array.isArray(a) ? a[Math.min(ph(), a.length - 1)] : a, off = a => Math.abs(gapOf(G.face, a)); G.body = b;
  const usual = () => { const p = ph(); Object.assign(want, { eyes: [1, 1.5, 2.3][p], gem: [1, 1.3, 1.9][p], blades: [1, 1.5, 2.1][p], wings: [1, 1.15, 1.35][p], light: [1, .94, .86][p], wind: -2.2 }); b.fury = [0, .35, 1][p]; fe.crown.n = [0, 5, 11][p]; fe.crown.on = p > 0 && !away && G.state !== 'dying'; fe.crown.heat = [1, 1.15, 1.35][p]; };
  G.part('body', { size: S.body.size, height: S.body.height, at: () => [G.g.position.x, G.g.position.z], on: () => !away && alt < 1.6, mul: () => e.exposed > 0 ? S.dive.mul : 1, hit: () => { b.hit = Math.max(b.hit, .55); if (now - tagged > .12) { tagged = now; const p = G.g.position; fe.drift(p.x + (Math.random() - .5), 2.6, p.z + .3, { vx: (Math.random() - .5) * 5, vz: (Math.random() - .5) * 5, vy: 2, life: 2 }); } } });

  // ---- the film camera: [seconds, where, looks at] in her own space, blended over the game's camera by k. The page draws with it (vista / restore in testPage.js)
  const film = G.film = { k: 0, want: 0, speed: 2, at: new T.Vector3(), look: new T.Vector3(), t: 0, shots: null }; const own = (p, to) => { const s = Math.sin(film.face), c = Math.cos(film.face); to.set(film.x + p[0] * c + p[2] * s, p[1], film.z - p[0] * s + p[2] * c); };
  const roll = (shots, speed) => { Object.assign(film, { shots, t: 0, want: 1, speed, x: G.pos.x, z: G.pos.z, face: G.face }); }, cutBack = (speed = 1.5) => { film.want = 0; film.speed = speed; };
  function filming(dt) { film.t += dt; film.k = film.want ? Math.min(1, film.k + dt * film.speed) : Math.max(0, film.k - dt * film.speed); if (film.k <= 0 || !film.shots) return; const L_ = film.shots; let i = 0; while (i < L_.length - 2 && film.t > L_[i + 1][0]) i++; const [t0, p0, l0] = L_[i], [t1, p1, l1] = L_[i + 1], q = ease(clamp((film.t - t0) / (t1 - t0))); own(p0.map((v, j) => mix(v, p1[j], q)), film.at); own(l0.map((v, j) => mix(v, l1[j], q)), film.look); }

  // ---- what a landing does
  const dust = (x, z, n, o = {}) => bits.spray('dust', x, .25, z, n, L.dust, { size: 1.15, speed: 6, up: 1.8, pull: .4, drag: 2.3, grow: 1.7, life: 1.3, spread: 1, ...o }), chips = (x, z, n, o = {}) => bits.spray('chip', x, .3, z, n, L.stone, { speed: 6, up: 9, spread: 1, life: 1.2, ...o, size: (o.size ?? .34) * (film.k > .4 ? .5 : 1) }), glint = (x, y, z, n, o = {}) => bits.spray('wisp', x, y, z, n, L.wisp, { size: film.k > .4 ? .055 : .15, speed: 6, up: 5, pull: 6, spread: .4, life: .6, ...o });
  function land(x, z, big = 1, face = G.face) { snd('diveLand'); G.shake(1.0 * big); freeze = .08 * big; cracks.add(x, z, 5.4 * big, 9, face, 0); flash = Math.max(flash, 1.25 * big); air.add(x, z, .5, 4.6 * big, .40, '#ff8a9c', .95); air.add(x, z, .3, 3.4 * big, .24, '#ff4a6c', 1); air.add(x, z, .4, 6.4 * big, .7, '#6a4ac0', .30); dust(x, z, 18 * big | 0, { size: 1.3, speed: 9 }); chips(x, z, 22 * big | 0); glint(x, .4, z, 34 * big | 0, { speed: 11, up: 8 }); fe.burst(x, .8, z, 14 * big | 0, 8, 5); }
  const swing = (k, s) => { on[k] = Math.max(on[k], s); };

  const eyes = halo(env.scene, L.halo.eyes, L.halo.gem, 1.25, .34), gem = halo(env.scene, L.halo.gem, L.halo.gem, 1.5, 1.5), under = blob(env.scene), sock = new T.Vector3();
  // ---- quick attacks: every blow has its own mark, and the mark is where the blade will be after her step
  function* strike(name) {
    const C = S[name], q = by(S.rate), hits = [info.clips[name].hit].flat(), lead = Math.max(0, C.blows[0].wind / (name === 'sweep' ? q : 1) - hits[0] / q), at = hits.map(h => h / q + lead), long = at.at(-1) + C.rest / q; let t = 0, went = false; const live = [];
    if (name === 'sweep') snd('coil');
    while (t < long) {
      t += G.dt; if (!went && t >= lead) { went = true; clips.play(name, { rate: q, fade: .10 }); }
      C.blows.forEach((B, i) => {
        const T1 = at[i]; let o = live[i];
        if (!o && t >= T1 - Math.max(.5, B.wind / (name === 'sweep' ? q : 1)) - .001) {
          const f = G.toHero(), far = G.far(), go = Math.min(B.step, Math.max(0, far - (B.circle ? S.chop - .6 : name === 'sweep' ? 2.4 : 2.9))), x0 = G.pos.x, z0 = G.pos.z; o = live[i] = { f, go, wind: T1 - t };
          let x = x0 + Math.sin(f) * go, z = z0 + Math.cos(f) * go; if (!env.canStand(x, z)) { x = x0; z = z0; } Object.assign(o, { x, z }); const lx = B.circle ? x + Math.sin(f) * S.chop : x, lz = B.circle ? z + Math.cos(f) * S.chop : z; Object.assign(o, { lx, lz });
          const d = go + 2.9, half = B.half * (name === 'sweep' ? 1 : 2.9 / d) + .06 * go;   // from under her feet to where the blade will reach: as wide at your place as the blade is
          o.mark = G.warn(B.circle ? { shape: 'circle', x: lx, z: lz, r: B.r, wind: o.wind, share: B.share, push: 2, sound: 'none' } : name === 'sweep' ? { shape: 'cone', x, z, r: B.r, half, face: f - B.lag, wind: o.wind, share: B.share, push: 1.2, sound: 'none' } : { shape: 'cone', x: x0, z: z0, r: B.r + go, half, face: f, wind: o.wind, share: B.share, push: 1.2, sound: 'none' }); }
        if (o?.mark) { const before = i && live[i - 1] && !live[i - 1].done; o.dim = mix(o.dim ?? (before ? .35 : 1), before ? .35 : 1, clamp(G.dt * 12)); o.mark.u.dim.value = o.dim; }
        if (!o || o.done) return; G.turn(o.f, S.turn * 1.8); const left = T1 - t, mv = B.circle ? .34 : .20; if (left < mv) { if (!o.sx) { o.sx = G.pos.x + 1e-9; o.sz = G.pos.z; if (!B.circle) snd(name === 'sweep' ? 'wingSweep' : 'bladeSwing'); else snd('diveFall'); } const k = ease(clamp(1 - left / mv)); G.pos.x = mix(o.sx, o.x, k); G.pos.z = mix(o.sz, o.z, k); G.moving = .1; }
        if (left < .13) { if (name === 'sweep') { swing('R', .1); swing('wR', .1); } else if (B.circle) { swing('R', .08); swing('L', .08); } else swing(i ? 'L' : 'R', .10); }
        if (left <= 0) { o.done = true; if (B.circle) { land(o.lx, o.lz, .72, o.f); } else { const [px, pz] = [o.x + Math.sin(o.f) * 3.4, o.z + Math.cos(o.f) * 3.4]; snd('bladeHit'); flash = Math.max(flash, .45); G.shake(name === 'sweep' ? .45 : .22); if (name === 'sweep') { swing('R', .16); swing('wR', .22); for (let j = -4; j <= 4; j++) { const a = o.f + j * .42; dust(o.x + Math.sin(a) * 4.6, o.z + Math.cos(a) * 4.6, 2, { size: 1.2, speed: 3, spread: .5 }); glint(o.x + Math.sin(a) * 4.8, .15, o.z + Math.cos(a) * 4.8, 4, { speed: 3, up: 4 }); } for (let j = 0; j < 6; j++) fe.drift(o.x + Math.sin(o.f) * 3, 1.4, o.z + Math.cos(o.f) * 3, { vx: Math.cos(o.f) * 7 + (Math.random() - .5) * 5, vz: -Math.sin(o.f) * 7 + (Math.random() - .5) * 5, vy: 2 }); } else { dust(px, pz, 5, { size: 1, speed: 3.4 }); glint(px, .2, pz, 12, { speed: 5, up: 5 }); cracks.add(px, pz, 1.5, 3, o.f + (i ? -.6 : .6), 0); } } }
      });
      yield;
    }
  }

  // ---- Q: the dive
  function* dive(last = true, nth = 0) {
    const D = S.dive, from = nth ? .42 : .12, hit = info.clips.slam.hit, T1 = by(D.wind[nth]), q = (hit - from) / T1; let t = 0; const o = { x: hero.x, z: hero.z }; clips.play('slam', { rate: q, from, fade: .14 }); snd('diveUp'); b.hit = 0; Object.assign(want, { wings: 1.6, blades: 2.6, eyes: 2.4 });
    G.warn({ shape: 'circle', x: o.x, z: o.z, r: D.r[nth], wind: T1, share: D.share, push: 3.2, sound: 'giantWarn', move: () => [o.x, o.z] }); let sx = null, sz = 0, fell = false;
    while (t < T1) { t += G.dt; const left = T1 - t; if (left > D.lock) { o.x = mix(o.x, hero.x, clamp(G.dt * 9)); o.z = mix(o.z, hero.z, clamp(G.dt * 9)); }
      G.turn(Math.atan2(o.x - G.pos.x, o.z - G.pos.z), S.turn); alt = .5 * ease(clamp(t / (.55 * T1))) * (1 - ease(clamp(1 - left / .20))); high = .5; if (left > .24 && G.far() > 5) G.go(4.5);
      if (left < .24) { if (sx === null) { sx = G.pos.x; sz = G.pos.z; const d = Math.hypot(o.x - sx, o.z - sz), f = d > .3 ? Math.atan2(o.x - sx, o.z - sz) : G.face; o.tx = o.x - Math.sin(f) * S.plant; o.tz = o.z - Math.cos(f) * S.plant; G.face = f; if (!env.canStand(o.tx, o.tz)) { o.tx = o.x; o.tz = o.z; } } if (!fell) { fell = true; snd('diveFall'); } const k = clamp(1 - left / .24); G.pos.x = mix(sx, o.tx, k * k); G.pos.z = mix(sz, o.tz, k * k); swing('R', .1); swing('L', .1); } yield; }
    alt = 0; land(o.x, o.z, 1, G.face); usual();
    if (!last) { yield* G.wait(.30); clips.play('free', { rate: 1.5, fade: .10 }); snd('tearFree'); yield* G.wait(.42); return; }
    yield* G.wait(.45); yield* stuck(by(D.stuck), W.stuck);
  }
  // her swords are in the floor: the opening
  function* stuck(s, say) { clips.play('kneel', { fade: .28 }); Object.assign(want, { wings: .55, blades: .5, eyes: .8, light: 1 }); G.toast(say); G.open(s, S.dive.mul); let tug = 0; yield* G.wait(s, () => { const k = Math.floor(clips.time / 1.5); if (k !== tug && clips.time % 1.5 > .25) { tug = k; snd('tug'); const [x, z] = G.at(0, S.plant); chips(x, z, 4, { speed: 2, up: 4, size: .18 }); G.shake(.06); } });
    e.exposed = 0; usual(); clips.play('free', { fade: .10 }); yield* G.wait(info.clips.free.hit); snd('tearFree'); G.shake(.25); { const [x, z] = G.at(0, S.plant); chips(x, z, 12, { speed: 4, up: 7 }); dust(x, z, 8); glint(x, .4, z, 14); } yield* G.wait(.45); }
  const dives = function* () { const n = by(S.dive.times); for (let i = 0; i < n; i++) yield* dive(i === n - 1, Math.min(i, 1)); };

  // ---- W: feather rain, and back again
  function* rain() {
    const R = S.rain, n = by(R.lines), first = info.clips.feathers.hit, fallen = []; G.toast(W.rain); clips.play('feathers', { fade: .14 }); snd('wrap'); high = 3; want.wings = 1.5; want.gem = 2.6; yield* G.wait(first, k => { G.turn(G.toHero(), S.turn); if (Math.random() < .5 * k) { const a = Math.random() * TAU, r = 3 + Math.random() * 2; bits.spray('wisp', G.pos.x + Math.sin(a) * r, 1 + Math.random() * 3, G.pos.z + Math.cos(a) * r, 1, L.wisp, { size: .15, speed: .1, up: .5, pull: 0, life: .5, dir: [-Math.sin(a) * r * 1.8, -Math.cos(a) * r * 1.8] }); } });
    snd('burst'); G.shake(.5); { const p = G.g.position; air.add(p.x, p.z, .6, 6, .45, '#c04a78', .34); fe.burst(p.x, 4.2, p.z, 26, 9, 8); }
    // the lines go out from her like spokes. One goes through where you stand, the gaps beside it are wide enough to live in
    const x0 = G.pos.x, z0 = G.pos.z, a0 = G.toHero(), far = clamp(G.far(), 5, 10), dirs = Array.from({ length: n }, (_, i) => a0 + (i - (n - 1) / 2) * Math.min(TAU / n, .52)), spots = []; dirs.forEach((a, i) => { for (let j = 0; j < R.each; j++) { const r = clamp(far + (j ? 3.1 : -.6) + (Math.random() - .5) * 1.8, R.near, R.far), x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r; if (env.canStand(x, z)) spots.push({ a, i, r, x, z }); } });
    spots.sort(() => Math.random() - .5); let hurtOnce = false;
    spots.forEach((s, i) => fallen.push([s, fe.fall(s.x, s.z, R.first + i * R.every, { r: R.r, size: 1.75 + Math.random() * .35, land: f => { snd('featherLand'); glint(f.x, .2, f.z, 4, { speed: 3, up: 4 }); dust(f.x, f.z, 1, { size: .8, speed: 1.4 }); if (!hurtOnce && Math.hypot(hero.x - f.x, hero.z - f.z) < R.r + .1 && G.hurt(R.share, [f.x, f.z], .6)) hurtOnce = true; } })]));
    yield* G.wait(R.first + spots.length * R.every + R.wait / by(S.rate), () => G.turn(a0, S.turn));
    // the rip: a line from every feather to her
    const tight = by(R.tight), late = G.phase > 2 ? R.halves : 0; const lines = dirs.map((a, i) => ({ a, i, late: i % 2 ? late : 0, long: Math.max(0, ...spots.filter(s => s.i === i).map(s => s.r)) })).filter(l => l.long); clips.play('rip', { rate: info.clips.rip.hit / tight, fade: .16 }); snd('pullTight'); want.blades = 2.6; want.wings = 1.8;
    for (const l of lines) fe.way(x0 + Math.sin(l.a) * .9, z0 + Math.cos(l.a) * .9, l.a, l.long - .5, R.width, tight + l.late); for (const [s, f] of fallen) fe.pull(f, x0, z0, tight + (s.i % 2 ? late : 0));
    const pulled = half => { snd('featherFly'); G.shake(.35); const dx = hero.x - x0, dz = hero.z - z0; for (const l of lines) if (l.late === half) { const along = dx * Math.sin(l.a) + dz * Math.cos(l.a), side = Math.abs(dx * Math.cos(l.a) - dz * Math.sin(l.a)); if (along > .8 && along < l.long + .5 && side < R.width / 2 + .16) return G.hurt(R.rip, null); } return false; };
    let got = false; yield* G.wait(tight); got = pulled(0); let t = 0; while (t < .16) { t += G.dt; if (!got) got = pulled(0); yield; } if (late) { yield* G.wait(late - .16); if (!got) got = pulled(late); t = 0; while (t < .16) { t += G.dt; if (!got) got = pulled(late); yield; } }
    b.hit = .8; fe.burst(x0, 2.6, z0, 14, 6, 4); air.add(x0, z0, 4, .6, .3, '#ff9ac0', .7); yield* G.wait(.35); usual();
    yield* spent(by(R.winded));
  }
  // out of breath: she sinks and hangs there
  function* spent(s) { clips.play('stagger', { rate: .55, from: .55, fade: .35 }); Object.assign(want, { wings: .5, blades: .5, eyes: .7 }); G.toast(W.winded); G.open(s, S.dive.mul); const long = info.clips.stagger.seconds; yield* G.wait(s, () => { if (clips.time > 1.0 && clips.name === 'stagger') clips.rate(.06); }); clips.rate(1); e.exposed = 0; usual(); yield* G.wait(Math.min(.35, long)); }

  // ---- R: her shadow
  function* shadow() {
    const R = S.shadow, q = by(S.rate); G.cd.shadow = R.every; G.toast(W.shadow); high = 1.2; clips.play('rise', { rate: 1, fade: .14 }); snd('coil'); want.wings = 1.6; yield* G.wait(info.clips.rise.hit); snd('gone'); G.shake(.6); const x0 = G.pos.x, z0 = G.pos.z; dust(x0, z0, 22, { size: 1.25, speed: 9 }); air.add(x0, z0, .5, 7, .5, '#8a78d0', .34); fe.burst(x0, 2, z0, 16, 7, 3); swing('wR', .4); swing('wL', .4);
    sh.place(x0, z0, 0); const near = Math.random() < .5 ? 1 : -1; sh.place(x0, z0, sh.aim(hero.x, hero.z, near * .42)); sh.grow.value = 0; sh.want = 1; sh.speed = 1.6; sh.warn = 0; snd('shadow'); want.light = .34;
    let t = 0; while (t < 1.0) { t += G.dt; alt = 1.5 + 34 * Math.pow(clamp(t / .75), 2); sh.grow.value = ease(clamp(t / .9)); if (t > .72) { away = true; b.root.visible = b.cape.mesh.visible = false; } yield; }
    const strikeNow = () => { snd('shadowFalls'); G.shake(.95); freeze = .06; sh.hit = 1; sh.warn = 0; flash = .7; if (sh.safe(hero.x, hero.z) < 0) G.hurt(R.share, null); let n = 0; for (let i = 0; i < 400 && n < 44; i++) { const x = hero.x + (Math.random() - .5) * 27, z = hero.z - 2 + (Math.random() - .5) * 21; if (sh.safe(x, z) < -.55) { fe.plunge(x, z, 4.6 + Math.random() * 2.8, Math.random() * .07); if (n % 3 === 0) dust(x, z, 2, { size: 1.2, speed: 3 }); if (n % 8 === 0) cracks.add(x, z, 2.4, 1.4, Math.random() * 6, 0); if (n % 4 === 0) glint(x, .2, z, 3); n++; } } };
    let sg = near; for (let i = 0; i < by(R.beats); i++) { if (i) { if (Math.random() < .35) sg = -sg; snd('slide'); sh.slide(sg * mix(...R.turn, Math.random()), R.slide); } const w = i ? by(R.wind) + R.slide : R.first - 1.0; yield* G.wait(w, k => { sh.warn = k; }); strikeNow(); yield* G.wait(.30); }
    // the shadow draws together into one spot, and she comes down on it
    const o = { x: hero.x, z: hero.z }, T1 = R.fall / q ** .5; sh.want = 0; sh.speed = 1.5; want.light = .8; snd('slide'); G.warn({ shape: 'circle', x: o.x, z: o.z, r: S.dive.r[0], wind: T1, share: S.dive.share, push: 3.2, move: () => [o.x, o.z] }); t = 0; let down = false; Object.assign(want, { blades: 2.6, wings: 1.6, eyes: 2.4 });
    while (t < T1) { t += G.dt; const left = T1 - t; if (left > S.dive.lock) { o.x = mix(o.x, hero.x, clamp(G.dt * 9)); o.z = mix(o.z, hero.z, clamp(G.dt * 9)); } pass.at(o.x, o.z - .5, clamp(t * 2) * (left > .1 ? .8 : 0), .3 + .3 * Math.sin(t * 5), 0); pass.m.scale.setScalar(mix(.75, .24, ease(clamp(t / T1))));
      if (left < .36) { if (!down) { down = true; away = false; fe.crown.on = G.phase > 1; b.root.visible = b.cape.mesh.visible = true; b.cape.cloth.fresh = true; snd('diveFall'); G.face = Math.atan2(hero.x - o.x, hero.z - o.z) || 0; if (Math.hypot(hero.x - o.x, hero.z - o.z) < 1) G.face = 0; clips.play('slam', { from: info.clips.slam.hit - .36, fade: .01 }); G.pos.x = o.x - Math.sin(G.face) * S.plant; G.pos.z = o.z - Math.cos(G.face) * S.plant; if (!env.canStand(G.pos.x, G.pos.z)) { G.pos.x = o.x; G.pos.z = o.z; } } alt = 26 * Math.pow(clamp(left / .36), 1.3); swing('R', .08); swing('L', .08); } yield; }
    pass.at(0, 0, 0); alt = 0; land(o.x, o.z, 1.25, G.face); usual(); yield* G.wait(.45); yield* stuck(by(R.hang), W.stuck);
  }

  // ---- between attacks
  const glide = function* (s, to) { let t = 0; const side = Math.random() < .5 ? -1 : 1; want.wind = -11; while (t < s && G.far() > to) { t += G.dt; G.turn(G.toHero(), S.turn); const v = S.pace * [1, 1.12, 1.25][ph()], f = G.toHero() + side * .45 * clamp((G.far() - to) / 5); G.go(v, f) || G.go(v, f + .9) || G.go(v, f - .9); clips.play('glide', { keep: true, rate: 1.15, fade: .22 }); yield; } want.wind = -2.2; };
  const hover = function* (s) { clips.play('idle', { keep: true, fade: .22, rate: 1.2 }); yield* G.wait(s, () => G.turn(G.toHero(), S.turn)); };
  function* row() {   // one row of her book: quick, quick, and then the big one
    const rows = S.cycles[ph()], list = rows[turn++ % rows.length];
    for (const m of list) { if (owed) return; if (G.far() > (m === 'rain' ? 9.5 : 5.6)) yield* glide(2.4, m === 'rain' ? 8 : 4.6); if (m === 'rain' && G.far() < 4.2) yield* back(); if (off(G.toHero()) > .5) yield* G.wait(.16, () => G.turn(G.toHero(), S.turn * 1.6)); yield* (m === 'dive' ? dives() : m === 'rain' ? rain() : strike(m)); usual(); if (m !== list.at(-1)) yield* hover(by(S.gap)); }
    yield* hover(.5);
  }
  function* back() { clips.play('free', { from: .42, rate: 1.1, fade: .1 }); snd('wingBeat'); swing('wR', .2); swing('wL', .2); dust(G.pos.x, G.pos.z, 9); yield* G.wait(.42, k => { G.turn(G.toHero(), S.turn); G.go(11 * (1 - k), G.toHero() + Math.PI); }); }
  let turn = 0, owed = 0;
  G.think1 = () => { if (owed) { const n = owed; owed = 0; G.run(change(n), 'change'); return; } if (G.phase > 1 && (G.cd.shadow ?? 0) <= 0) { G.run(shadow(), 'R'); return; } G.run(row(), 'row'); };
  // a new phase: she is thrown back, screams, and goes up at once
  function* change(n) { alt = 0; clips.play('stagger', { fade: .08, rate: 1.1 }); snd('hurt'); b.hit = 1; G.shake(.6); freeze = .09; fe.burst(G.pos.x, 3, G.pos.z, 22, 9, 6); yield* G.wait(1.0, k => { if (k < .3) G.go(6, G.face + Math.PI); }); roll([[0, [-2.6, 1.5, 7.4], [0, 3.6, 0]], [1.0, [-2.0, 1.7, 6.2], [0, 4.3, .2]], [2.6, [-3.4, 1.2, 7.4], [0, 4.6, 0]]], 3.4); yield* scream(W.phase[n - 1]); cutBack(2.6); usual(); yield* shadow(); }
  function* scream(say, long) { high = 2.6; clips.play('roar', { fade: .16 }); const h = info.clips.roar.hit; yield* G.wait(h, k => { want.eyes = 1 + 2 * k; want.wings = .6 + .4 * k; G.turn(G.toHero(), S.turn); }); usual(); Object.assign(want, { wings: 1.9, eyes: 3, gem: 3, blades: 2.4 }); snd('scream'); G.shake(.8); flash = 1; if (say) env.banner(say, '', long); const { x, z } = G.pos; air.add(x, z, .6, 9, .6, '#c03a68', .34); dust(x, z, 20, { size: 1.25, speed: 10 }); fe.burst(x, 3.4, z, 40, 12, 7); if (G.far() < 5) G.push(hero.x - x, hero.z - z, 3); yield* G.wait(1.3, k => { G.shake(.16 * (1 - k)); if (Math.random() < .4) fe.drift(x + (Math.random() - .5) * 9, 6, z + (Math.random() - .5) * 7, { vy: 0, life: 4 }); }); usual(); yield* G.wait(.35); }
  G.onPhase = n => { owed = n; if (G.act && G.act.name === 'row' && e.exposed > 0) { e.exposed = 0; G.stop(); } };

  // ---- entrance: a shadow, a feather, and then she is there
  G.reveal = () => { away = false; alt = 0; film.k = film.want = 0; film.shots = null; G.face = 0; G.g.rotation.y = 0; b.root.visible = b.cape.mesh.visible = true; b.cape.cloth.fresh = true; usual(); clips.play('idle', { fade: 0 }); };      // simply there (the Death button of the test page)
  G.hide = () => { away = true; b.root.visible = b.cape.mesh.visible = false; alt = 30; want.light = .5; };
  G.rest = () => { if (G.state === 'asleep' && G.far() < S.wake + 8) G.wake(); };
  let met = false;      // once you have seen all of it, she comes down at once
  G.wake = (_, short = met || G.quick) => { if (G.state === 'waking') return; G.state = 'waking'; met = true; G.hide(); G.run((short ? quick : grand)(), 'wake'); };
  function* quick() {
    const x0 = S.at[0], z0 = S.at[1]; G.face = 0; G.pos.x = x0; G.pos.z = z0; want.light = .5; roll([[0, [-3.4, 1.0, 9.0], [0, 2.4, 1.2]], [1.0, [-2.8, 1.3, 7.2], [0, 2.8, .9]], [1.9, [-4.4, .9, 7.6], [0, 4.1, 0]], [4.5, [-5.0, .9, 8.4], [0, 4.6, 0]]], 4); yield* G.wait(.45); away = false; b.root.visible = b.cape.mesh.visible = true; b.cape.cloth.fresh = true; clips.play('slam', { from: info.clips.slam.hit - .30, fade: .01 }); snd('diveFall'); usual(); let t = 0; while (t < .30) { t += G.dt; alt = 28 * clamp(1 - t / .30) ** 1.2; swing('R', .08); swing('L', .08); yield; }
    alt = 0; land(x0, z0 + S.plant, 1.2, 0); want.light = 1; yield* G.wait(.75); clips.play('free', { fade: .12 }); yield* G.wait(info.clips.free.hit); snd('tearFree'); snd('scream'); G.shake(.5); flash = .8; env.banner(W.rise, '', S.nameFor); fe.burst(x0, 3.2, z0, 24, 9, 6); yield* G.wait(.9); clips.play('idle', { fade: .3 }); yield* G.wait(.4); cutBack(2); G.startFight(); G.cd.shadow = 25; turn = 0;
  }
  function* grand() {
    const x0 = S.at[0], z0 = S.at[1]; let t = 0; snd('passing'); while (t < 1.9) { t += G.dt; const k = t / 1.9; pass.m.scale.setScalar(.92); pass.at(mix(x0 - 5, x0 + 5, k), mix(z0 + 19, z0 - 19, k), Math.sin(k * Math.PI) ** .5 * .95, .5 + .5 * Math.sin(t * 5), .26); if (k > .35 && k < .75) { want.light = .32; if (Math.random() < .12) fe.drift(hero.x + (Math.random() - .5) * 9, 8, hero.z + (Math.random() - .5) * 8, { vy: 0, life: 5 }); } else want.light = .62; yield; }
    pass.at(0, 0, 0); const f = fe.fall(x0, z0 + 2.2, .55, { size: 2.4, r: .8, quiet: true, land: () => { snd('featherLand'); G.shake(.12); } }); G.face = 0; G.pos.x = x0; G.pos.z = z0; yield* G.wait(.35); roll([[0, [-3.6, 1.0, 9.4], [0, 2.0, 1.5]], [1.0, [-3.2, .9, 8.6], [0, 2.3, 1.0]], [2.0, [-2.6, 1.5, 6.2], [0, 2.5, .8]], [3.1, [-1.5, 1.9, 4.7], [0, 2.85, .5]], [3.9, [-4.6, .9, 6.8], [0, 4.3, 0]], [6.2, [-6.6, .7, 8.6], [0, 5.0, 0]]], 2.6); yield* G.wait(.80); away = false; b.root.visible = b.cape.mesh.visible = true; b.cape.cloth.fresh = true; clips.play('slam', { from: info.clips.slam.hit - .30, fade: .01 }); snd('diveFall'); Object.assign(want, { eyes: 0, wings: .4, blades: .3, gem: .3 }); t = 0; while (t < .30) { t += G.dt; alt = 28 * clamp(1 - t / .30) ** 1.2; swing('R', .08); swing('L', .08); yield; }
    alt = 0; land(x0, z0 + S.plant, 1.2, 0); want.light = .8; const i = fe.live.indexOf(f); if (i >= 0) fe.live.splice(i, 1); yield* G.wait(.5); clips.play('kneel', { fade: .3 }); yield* G.wait(.65); snd('eyes'); Object.assign(want, { eyes: 3, gem: 2 }); yield* G.wait(.75); clips.play('free', { fade: .12 }); yield* G.wait(info.clips.free.hit); snd('tearFree'); want.light = 1; yield* G.wait(.5); yield* scream(W.rise, S.nameFor); yield* G.wait(.7); cutBack(); usual(); G.startFight(); G.cd.shadow = 25; turn = 0;
  }
  const wipe = () => { fe.clear(); sh.clear(); pass.at(0, 0, 0); cracks.clear(); alt = 0; away = false; b.root.visible = b.cape.mesh.visible = true; owed = 0; };
  G.skip = () => { if (G.state !== 'waking' || away || G.act?.name !== 'wake') return; G.act = null; fe.clear(); alt = 0; G.g.position.y = 0; cutBack(3); usual(); clips.play('idle', { fade: .2 }); G.startFight(); G.cd.shadow = 25; turn = 0; };   // the roll key skips the rest of the entrance
  G.onSleep = () => { wipe(); G.hide(); };
  const left = G.leave; G.leave = () => { wipe(); usual(); left(); };

  // ---- the end
  // The times belong to the clip `death` (tools/atelier/seraph/clips.py): 1.0 the left sword hits the stone, 1.1 both knees, 2.5 she tries to rise, 3.5 her fingers let go, 4.0 the last sword falls, 4.5 she is on her side, 4.9 her open hand comes to rest, 5 to 6.4 her wing settles over her
  let died = 0; const own2 = (x, z) => G.at(x, z), puff = (x, z, n, o) => { const [X, Z] = own2(x, z); dust(X, Z, n, o); }; const DIE = [
    [0, () => { snd('hurt'); snd('scream'); G.shake(.8); flash = 1; freeze = .16; b.hit = 1; fe.burst(G.g.position.x, 4, G.g.position.z, 40, 10, 7); Object.assign(want, { eyes: 2.5, wings: 1.7, blades: 1, light: .9 }); }],
    [.4, () => { roll([[0, [-5.8, 1.9, 9.6], [0, 3.4, .3]], [1.1, [-5.0, 1.5, 8.0], [0, 2.0, .5]], [2.6, [-3.6, 1.5, 6.4], [0, 2.1, .7]], [3.5, [-2.6, 1.3, 6.0], [-.2, 1.7, .9]], [4.4, [-1.4, 1.5, 6.6], [0, .8, .8]], [5.4, [.2, 1.25, 5.6], [.35, .45, .9]], [6.6, [-.6, 2.0, 7.0], [0, .5, .5]], [9.6, [-2.2, 3.2, 9.2], [-.2, .5, 0]]], 1.7); }],
    [1.0, () => { snd('swordDrops'); const [x, z] = own2(2.5, .5); glint(x, .15, z, 8, { speed: 3, up: 3 }); }],
    [1.1, () => { const [x, z] = own2(0, .3); snd('kneels'); G.shake(.8); dust(x, z, 20, { size: 1.25, speed: 7 }); chips(x, z, 10); cracks.add(x, z, 3.6, 30, G.face, 0); Object.assign(want, { wings: .8, blades: .4, gem: .8, light: .8 }); }],
    [2.35, () => { snd('wingBeat'); want.wings = 1.5; }],
    [3.15, () => { want.wings = .45; puff(0, .2, 6, { size: .9, speed: 2 }); snd('tug'); }],
    [4.03, () => { snd('swordDrops'); G.shake(.12); const [x, z] = own2(-1.2, 2.1); glint(x, .15, z, 12, { speed: 3, up: 3 }); want.eyes = 1.3; }],
    [4.5, () => { snd('kneels'); G.shake(.35); puff(-.4, -.5, 14, { size: 1., speed: 3.6 }); Object.assign(want, { eyes: .8, gem: .6 }); }],
    [4.87, () => { snd('featherLand'); puff(.45, 1.9, 1, { size: .3, speed: .6 }); }],
    [5.7, () => { snd('featherLand'); puff(-1.8, -.9, 4, { size: .7, speed: 1.2 }); }],
    [6.2, () => { snd('lastBreath'); Object.assign(want, { eyes: 0, gem: 0, wings: .12, blades: 0, light: .66 }); }],
    [6.9, () => { env.banner(W.fall, '', S.nameFor); const { x, z } = G.g.position; for (let i = 0; i < 34; i++) fe.drift(x + (Math.random() - .5) * 13, 4 + Math.random() * 7, z + (Math.random() - .5) * 10, { vy: -.4, life: 9 + Math.random() * 5, size: .8 }); }]];
  G.onDeath = () => { wipe(); fe.crown.on = false; died = 0; }; G.dying = () => { while (died < DIE.length && G.deadFor >= DIE[died][0]) DIE[died++][1](); };

  G.cam = () => ({ zoom: S.zoom * (high > 0 ? 1.10 : 1), north: S.north + (high > 0 ? 2.8 : 0) }); G.covers = () => !away && alt < 3 && G.g.position.z > hero.z - .5 && G.g.position.z < hero.z + 8 && Math.abs(hero.x - G.g.position.x) < 3.4;

  // ---- every frame. The world holds its breath for a moment when something heavy lands (freeze)
  const tick = clips.update; clips.update = dt => tick(freeze > 0 ? dt * .06 : dt); const tip = (s, p) => b.carried('w3' + s, [s === 'L' ? WINGTIP[0] : -WINGTIP[0], WINGTIP[1], WINGTIP[2]], p);
  G.draw = dt => {
    now += dt; high -= dt; flash = Math.max(0, flash - dt * 3.4); if (st.dodge && film.k > .5) G.skip(); const slow = freeze > 0 ? dt * .06 : dt; freeze -= dt; for (const k of ['eyes', 'gem', 'blades', 'wings']) b.glow[k] = mix(b.glow[k], want[k], clamp(dt * 7)); b.wind[2] = mix(b.wind[2], want.wind * 1, clamp(dt * 4)); b.wind[1] = .4 + (G.phase > 2 ? 3.4 : 0); const s = Math.sin(G.face), c = Math.cos(G.face), w = b.wind[2]; b.wind[0] = s * w;
    light = mix(light, want.light, clamp(dt * (want.light < light ? 3 : 4))); night?.light(light); b.uniforms.uRimK.value = .55 + .55 * light; b.root.position.y = alt; const keep = b.wind[2]; b.wind[2] = c * w; b.update(slow); b.wind[2] = keep;
    if (!away) { const cl = clips.name, k = cl === 'idle' ? Math.floor((clips.time + .1) / 1.8) : cl === 'glide' ? 9 + Math.floor((clips.time + .1) / 1.4) : -1; if (k !== beatWas) { beatWas = k; if (k >= 0) { snd('wingBeat'); dust(G.g.position.x, G.g.position.z, 3, { size: 1, speed: 3.4, up: .5 }); } } }
    for (const [k, rib, a] of [['R', cutR, 'swordR'], ['L', cutL, 'swordL']]) { if (on[k] > 0 && !away) { on[k] -= dt; b.carried(a, info.points[a].map((p, i) => mix(p, info.blade[k][i], .42)), v1); b.tip(k, v2); rib.add(v1, v2); } rib.update(slow); }
    for (const [k, rib, z] of [['wR', wingR, 'R'], ['wL', wingL, 'L']]) { if (on[k] > 0 && !away) { on[k] -= dt; b.sock('w3' + z, v1); tip(z, v2); rib.add(v1, v2); } rib.update(slow); }
    if (!away && G.state === 'fight' && G.phase > 1 && (shed -= dt) < 0) { shed = G.phase > 2 ? .10 : .32; const z = Math.random() < .5 ? 'R' : 'L'; tip(z, v2); b.sock('w2' + z, v1); v1.lerp(v2, Math.random()); if (Math.random() < .35) fe.drift(v1.x, v1.y, v1.z, { vy: 0, size: .6, life: 3 }); bits.spray('wisp', v1.x, v1.y, v1.z, 1, L.wisp, { size: .13, speed: .5, up: G.phase > 2 ? 2.2 : .8, pull: -.6, life: 1 }); }
    { const show = !away && G.state !== 'asleep'; b.carried('head', [0, 4.01, .30], sock); eyes.at(sock, show ? Math.min(2, b.glow.eyes) * .34 : 0); b.carried('chest', [0, 3.52, .42], sock); gem.at(sock, show ? Math.min(2, b.glow.gem) * .20 + flash * .4 : 0); under.at(G.g.position.x, G.g.position.z, show ? clamp(1 - alt / 9) : 0, S.size); }
    { const h = b.sock('chest', v1), f = clamp(b.fury); lamp.position.set(h.x + Math.sin(G.face) * .9, Math.max(1.1, h.y - 1.6 * (1 - Math.min(1, flash))), h.z + Math.cos(G.face) * .9); lamp.color.lerpColors(lampBlue, lampRed, f); lamp.intensity = away ? 0 : (7 + 6 * f) * b.glow.gem ** .5 + 46 * flash * flash; } b.burn(dt); fe.tint.splice(0, 3, 1 + .35 * b.fury, 1 - .55 * b.fury, 1 - .55 * b.fury); filming(dt); { const h = b.sock('head', v1); fe.crown.at.copy(h); fe.crown.face = G.face; if (away) fe.crown.on = false; } if (G.state === 'remains' && G.deadFor > 10.5 && film.want) cutBack(.7); if (G.state === 'remains') G.deadFor += dt;
    fe.update(slow); sh.update(dt); cracks.update(dt); air.update(dt);
  };
  G.undraw = () => { lamp.removeFromParent(); eyes.dispose(); gem.dispose(); under.dispose(); fe.dispose(); sh.dispose(); pass.dispose(); cracks.clear(); air.clear(); for (const r of [cutR, cutL, wingR, wingL]) r.dispose(); b.dispose(); };
  G.moves = { cut2: () => strike('cut2'), cut3: () => strike('cut3'), sweep: () => strike('sweep'), Q: dives, W: rain, R: shadow, scream: () => scream('') }; G.want = want; G.feathers = fe; G.shadow = sh; G.usual = usual; G.isAway = () => away; G.height = () => alt; return G;
}
