// THE LONG ARM'S FIGHT. Numbers: js/data/longArm.js. His body: body.js. Marks, states and hittable places: js/boss/giantKit.js.
//   Q Overdue  the fist comes over the top onto a line, then it is stuck: hit it     W Around the House  two rounds with the chain: stand close to him, or jump it
//   E Come Here  the open fist shoots at you and hauls you in. Behind a pillar it takes the pillar, and he pulls that over onto himself
//   R Paid in Full  he pulls his ribs open: four waves with gaps, then the heart hangs open     Phase 2 (half health)  no fist, a hook at each end, two of everything
// The fist is led by hand while he uses it (path(seconds) below) and belongs to physics the rest of the time. It is heavy: it always starts late and it never stops on time.
import * as T from 'three';
import { createGiant, turnTo } from '../giantKit.js';
import { ribShadows, furrow } from './ground.js';
import { sparks, craters, heatWaves, pillars } from './arena.js';
import { longArmSfx as snd } from '../../audio/longArmSounds.js';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), TAU = Math.PI * 2;

export function createLongArm(env, spec, e, mdl, info, b, night) {
  const G = createGiant(env, spec, e, mdl, info), S = spec, L = S.look, W = S.words, hero = env.player.position, { clips, marks, bits, shocks } = G, chain = b.chain, N = chain.n - 1;
  const sp = sparks(env.scene), holes = craters(env.scene), waves = heatWaves(env.scene, S.paid.r), posts = pillars(env.scene, S.pillar.spots, S.pillar.r), ribs = ribShadows(env.scene), trail = furrow(env.scene);
  const lamp = new T.PointLight('#ff3a14', 0, 13, 1.5); env.scene.add(lamp);
  const want = { slit: 0, stump: .12, heart: 0, flare: 0, grip: 0, hush: 0, light: .12 }, linkHeat = new Array(24).fill(0), linkWant = new Array(24).fill(0); let stuck = false, open = false, freeze = 0, dust = 0, beatWas = 0, moves = 0, turnOf = 0, lastPlace = null, near = 0, stepWas = 0, tugWas = 0;
  b.heat.chain = linkHeat; b.heat.chainL = linkHeat.slice(0, 10).map(() => 0); G.body = b;
  // a place in his own space (x = his left, y up, z = ahead) in the world, with the way he looked when the move began
  const place = (x, y, z, f = G.face, ox = G.g.position.x, oz = G.g.position.z) => { const s = Math.sin(f), c = Math.cos(f); return [ox + x * c + z * s, y, oz - x * s + z * c]; };
  const dirOf = (x, y, z, f = G.face) => { const s = Math.sin(f), c = Math.cos(f); return [x * c + z * s, y, -x * s + z * c]; };
  const wrist = () => [chain.p[N * 3], chain.p[N * 3 + 1], chain.p[N * 3 + 2]], palm = () => [chain.p[N * 3 + 3], chain.p[N * 3 + 4], chain.p[N * 3 + 5]], two = () => G.phase > 1;
  const heat = (v, from = 0, to = 24) => { for (let i = from; i < to; i++) linkWant[i] = v; };
  const share = v => v;                                                                                       // one place to change how hard everything hits

  // ---- places you can hit
  G.part('body', { size: S.body.size, height: S.body.height, at: () => [G.g.position.x, G.g.position.z], hit: () => { snd('armHit'); } });
  G.part('fist', { size: S.fist.size, height: S.fist.height, at: () => { const p = palm(); return [p[0], p[2]]; }, on: () => stuck, mul: () => S.fist.mul, hit: () => { snd('armHit'); const p = palm(); sp.spray(p[0], 1.2, p[2], 6, { speed: 4 }); } });
  G.part('heart', { size: S.heart.size, height: S.heart.height, at: () => { const [x, z] = G.at(0, 1.1); return [x, z]; }, on: () => open, mul: () => S.heart.mul, hit: () => { b.hit = 1; snd('armHit'); sp.spray(b.heartAt.x, b.heartAt.y, b.heartAt.z, 9, { speed: 5, up: 4 }); } });

  // ---- what a landing does: everything at once, and the world stands still for a moment
  function land(x, z, big = 1) {
    snd('armLand'); G.shake(1.0 * big); freeze = .075 * big; holes.add(x, z, 3.4 * big, 10); shocks.add(x, z, .6, 5.6 * big, .5, '#ffb27a', .85); shocks.add(x, z, .4, 9 * big, .9, '#8f86d8', .35);
    bits.spray('dust', x, .3, z, 22, L.dust, { size: 1.9 * big, speed: 7, up: 2.2, pull: .5, drag: 2.3, grow: 1.7, life: 1.5, spread: 1 }); bits.spray('chip', x, .3, z, 22, L.stone, { size: .42 * big, speed: 7, up: 11, spread: 1.1, life: 1.4 }); sp.spray(x, .3, z, 46, { speed: 12, up: 9, spread: 1.4, life: .8, size: 1.3 });
  }
  const strikeLine = (x, z, face, len, back) => { for (let i = 1; i < 9; i++) { const d = back ? len - i * len / 9 : i * len / 9, px = x + Math.sin(face) * d, pz = z + Math.cos(face) * d; later(i * .028, () => { bits.spray('dust', px, .2, pz, 4, L.dust, { size: 1.1, speed: 2.6, up: 2.6, pull: .8, drag: 2, grow: 1.4, life: .9, spread: .8 }); sp.spray(px, .1, pz, 6, { speed: 4, up: 5, spread: 1 }); snd('armSlap'); }); } };
  const todo = []; const later = (t, fn) => todo.push([t, fn]);
  function drag(p, speed) { if (speed < 1.1) return; dust -= speed * .016; sp.spray(p[0], .08, p[2], Math.random() < speed * .10 ? 2 : 0, { speed: 2.4, up: 3.2, spread: .7, life: .45 }); if (dust < 0) { dust = .5; bits.spray('dust', p[0], .2, p[2], 1, L.dust, { size: .9, speed: .8, up: .8, pull: 0, drag: 1.5, grow: 1.5, life: 1.1, spread: .5 }); snd('armDrag'); } }

  // ---- walking and turning. His feet are heard, the fist comes last
  const PACE = 1.026;   // metres a second his feet cover in the walk clip at full speed
  const walk = (rate = 1.3) => { const v = PACE * rate * S.pace / 1.3, m = G.go(v) || G.go(v, G.face + .9) || G.go(v, G.face - .9);   /* around a pillar */ clips.play('walk', { keep: true, rate: rate * (S.pace / 1.3), fade: .35 }); const k = Math.floor(clips.time / 1.1); if (k !== stepWas) { stepWas = k; snd('armStep'); G.shake(.09); const [x, z] = G.at(k ? .7 : -.9, .7); bits.spray('dust', x, .1, z, 4, L.dust, { size: .7, speed: 1.6, up: .7, pull: .3, drag: 2, grow: 1.2, life: .8, spread: .4 }); } return m; };
  const off = () => Math.abs(Math.atan2(Math.sin(G.toHero() - G.face), Math.cos(G.toHero() - G.face)));
  const plod = function* (s, to) { let t = 0; while (t < s && G.far() > to) { t += G.dt; G.turn(G.toHero(), S.turn); walk(two() ? 1.55 : 1.3); yield; } };
  const aim = function* (s, tight = .12) { let t = 0; while (t < s && off() > tight) { t += G.dt; G.turn(G.toHero(), S.turn * 2.1); if (off() > .5) clips.play('walk', { keep: true, rate: 1.2, fade: .3 }); else clips.play('idle', { keep: true, fade: .3 }); yield; } };
  const calm = function* (s) { clips.play('idle', { keep: true, fade: .45 }); heat(0); yield* G.wait(s, () => G.turn(G.toHero(), S.turn)); };

  // ---- the second hook of phase two follows the same path, mirrored and a little later
  const other = fn => { if (!two()) return; let t = 0; b.leadHook(h => { t += h; return fn(t); }); };

  // ---- Q: Overdue
  function* overdue() {
    const Q = S.overdue, wind = Q.wind + Q.fly, face = G.face, ox = G.g.position.x, oz = G.g.position.z, at = (x, y, z) => place(x, y, z, face, ox, oz), start = wrist(), dir0 = [palm()[0] - start[0], palm()[1] - start[1], palm()[2] - start[2]], turnA = two() ? Q.spread / 2 : 0;
    G.toast(W.overdue); clips.play('overdue', { rate: 1, fade: .15 }); const spots = two() ? [-turnA, turnA] : [0];
    for (const s of spots) { const f = face + s, [x, , z] = at(-.6 * Math.sign(-s || 1) * (two() ? 1 : 1), 0, .6); G.warn({ shape: 'lane', x, z, len: Q.len + 1.4, width: Q.width, face: f, wind, share: share(Q.share), push: 3, sound: 'none' }); }
    // the fist is hauled back behind him along the ground, then it goes over the top: slow at first, then all at once
    const back = [-2.3, .42, -6.4], path = (sign, f) => t => {
      if (t < Q.wind) { const k = ease(clamp((t - .08) / (Q.wind - .16))), a = place(back[0] * sign, back[1], back[2], f, ox, oz), s0 = sign > 0 ? start : null; if (!s0) return a; return { at: [mix(s0[0], a[0], k), Math.max(.36, mix(s0[1], a[1], k) + Math.sin(k * Math.PI) * .25), mix(s0[2], a[2], k)], to: k < .3 ? dir0 : dirOf(-.2, 0, -1, f), rate: 26 }; }
      const u = clamp((t - Q.wind) / Q.fly), k = u * u * (1.35 - .35 * u), A = Math.PI * k, z = 2.4 - 8.8 * Math.cos(A), y = mix(.42, 1.28, k) + 8.4 * Math.sin(A), x = mix(back[0], -.6, k) * sign, w = place(x, y, z, f, ox, oz); if (sign < 0) return w; const d = k > .80 ? dirOf(0, -1.15, .62, f) : dirOf(0, Math.sin(A) * 1.0 - (k > .5 ? .4 : 0), -Math.cos(A), f); return { at: w, to: d };
    };
    b.lead(t => t < wind + 60 && (stuck || t < wind + .05) ? path(1, face - turnA)(Math.min(t, wind)) : null); other(t => t < wind + .1 || stuck ? path(-1, face + turnA)(Math.min(t, wind)) : null);
    let said = 0, flew = false; yield* G.wait(wind, k => { const t = k * wind, n = clamp((t - .12) / (Q.wind - .2)) * 15; for (let i = 0; i < 14; i++) linkWant[i] = clamp(n - i) * 1.15; if (n > said && said < 14) { snd('armLink', said); said++; } if (t < Q.wind) drag(wrist(), 5); else { if (!flew) { flew = true; snd('armFly'); } heat(1.7); } want.flare = .5 + .6 * k; });
    stuck = true; const ends = spots.map(s => place(0, 0, Q.len, face + s, ox, oz)); ends.forEach((p, i) => { land(p[0], p[2], two() ? .8 : 1); G.warn({ shape: 'circle', x: p[0], z: p[2], r: Q.r, wind: .02, share: share(Q.share * .6), push: 4, sound: 'none' }); strikeLine(ox, oz, face + spots[i], Q.len, true); });
    clips.then('stuck', { fade: .2 }); G.toast(two() ? W.hooks : W.stuck); G.open(Q.stuck[G.phase - 1], S.fist.mul); heat(.35); want.flare = .3;
    const T_ = Q.stuck[G.phase - 1]; tugWas = 0; yield* G.wait(T_, (k, dt) => { const c = clips.name === 'stuck' ? clips.time % 1.6 : 0, tug = Math.pow(Math.max(0, Math.sin(c / 1.6 * TAU)), 1.5); b.shudder = tug; if (tug > .5 && !tugWas) { snd('armTug'); const p = palm(); sp.spray(p[0], .3, p[2], 7, { speed: 3 }); bits.spray('dust', p[0], .2, p[2], 2, L.dust, { size: .8, speed: 2, up: 1, drag: 2, grow: 1 }); G.shake(.08); } tugWas = tug > .5; });
    // out it comes, and rolls to a stop at his feet
    e.exposed = 0; stuck = false; b.shudder = 0; clips.play('wrench', { fade: .15 }); yield* G.wait(info.clips.wrench.hit - .08); snd('armFree'); const p0 = wrist(), d0 = [palm()[0] - p0[0], palm()[1] - p0[1], palm()[2] - p0[2]]; holes.add(p0[0], p0[2], 1.6, 6, .4); bits.spray('chip', p0[0], .4, p0[2], 12, L.stone, { size: .34, speed: 4, up: 7 }); sp.spray(p0[0], .4, p0[2], 20, { speed: 6, up: 7 });
    b.lead(t => { const k = ease(clamp(t / .55)), a = place(-2.4, .5, 3.4, face, ox, oz); return t > .55 ? null : { at: [mix(p0[0], a[0], k), mix(p0[1], a[1], k) + Math.sin(k * Math.PI) * 1.5, mix(p0[2], a[2], k)], to: [mix(d0[0], dirOf(0, 0, 1, face)[0], k), mix(d0[1], -.2, k), mix(d0[2], dirOf(0, 0, 1, face)[2], k)], rate: 18 }; }); other(t => { const k = ease(clamp(t / .55)), a = place(2.2, .5, 3, face, ox, oz), c = b.chainL.p; return t > .55 ? null : [mix(c[30], a[0], k * .4), mix(c[31], a[1], k * .4) + .1, mix(c[32], a[2], k * .4)]; });
    yield* G.wait(.6); const q = palm(); snd('armSlap'); G.shake(.22); bits.spray('dust', q[0], .2, q[2], 7, L.dust, { size: 1.1, speed: 3, up: 1.4, drag: 2, grow: 1.4 }); yield* G.wait(.45);
  }

  // ---- W: Around the House
  function* house() {
    const H = S.house, ox = G.g.position.x, oz = G.g.position.z, f0 = G.face, [r1, t1] = H.rounds[0], [r2, t2] = H.rounds[1]; G.toast(W.house); clips.play('house', { fade: .18 }); const w0 = wrist(), l0 = G.local(w0[0], w0[2]), a0 = Math.atan2(-l0[0], l0[1]), from = a0 > -.3 ? a0 - TAU : a0, rr = Math.hypot(l0[0], l0[1]);
    G.warn({ shape: 'ring', x: ox, z: oz, inner: H.links[0], r: r1 + H.fist, wind: H.wind + .1, stay: t1 - .1, sound: 'none' });
    // the angle: 0 = in front of him, then toward his right. It speeds up while the chain comes off the ground
    const angle = t => t < H.wind + .1 ? mix(from, 0, Math.pow(clamp((t - .12) / (H.wind - .02)), 2.1)) : t < H.wind + .1 + t1 ? (t - H.wind - .1) / t1 * TAU : TAU + (t - H.wind - .1 - t1) / t2 * TAU, far = t => t < H.wind + .1 ? mix(rr, r1, ease(clamp(t / H.wind))) : t < H.wind + .1 + t1 - .25 ? r1 : mix(r1, r2, ease(clamp((t - H.wind - .1 - t1 + .25) / .45)));
    const long = H.wind + .1 + t1 + t2, spot = (t, half = 0) => { const a = angle(t) + half, r = far(t), y = t < H.wind ? mix(w0[1], .95, ease(clamp(t / H.wind))) + Math.sin(clamp(t / H.wind) * Math.PI) * 1.1 : .95; return [ox + Math.sin(f0 - a) * r, y, oz + Math.cos(f0 - a) * r, a]; };
    b.lead(t => { if (t > long) return null; const [x, y, z, a] = spot(t), k = clamp(t / .5), out = [Math.sin(f0 - a) * .8 - Math.cos(f0 - a) * .62, -.10, Math.cos(f0 - a) * .8 + Math.sin(f0 - a) * .62]; return { at: [x, y, z], to: out, rate: t < .4 ? 14 : 40 }; }); other(t => t > long || t < .25 ? (t > long ? null : [...b.chainL.p.slice(30, 33)]) : spot(t, Math.PI).slice(0, 3));
    let t = 0, whoosh = -1, struck = -1, second = false; const wasIn = [null, null]; heat(0);
    while (t < long) { t += G.dt; heat(clamp(t / H.wind) * 1.25); want.flare = .6; if (t > H.wind * .6) { const n = Math.floor((angle(t) + 1.2) / Math.PI); if (n !== whoosh) { whoosh = n; snd('armRound'); } }
      if (!second && t > H.wind + .1 + t1 - .45) { second = true; G.warn({ shape: 'ring', x: ox, z: oz, inner: H.links[1], r: r2 + H.fist, wind: .5, stay: t2 - .05, sound: 'none' }); }
      if (t > H.wind * .75) { const [hx, hz] = [hero.x - ox, hero.z - oz], d = Math.hypot(hx, hz), ha = f0 - Math.atan2(hx, hz), r = far(t), inner = t < H.wind + .1 + t1 - .2 ? H.links[0] : H.links[1], n = two() ? 2 : 1;
        for (let i = 0; i < n; i++) { const a = angle(t) + i * Math.PI, rel = Math.atan2(Math.sin(a - ha), Math.cos(a - ha)), was = wasIn[i]; wasIn[i] = rel; if (was !== null && was < 0 && rel >= 0 && Math.abs(rel - was) < 2 && d > inner && d < r + H.fist && !env.st.jump) { const [px, , pz] = spot(t); if (G.hurt(share(d > r - 1.4 ? H.share : H.share * .7), [ox, oz], 0)) { const s = Math.sin(f0 - ha), c = Math.cos(f0 - ha); G.push(-c + s * .4, s + c * .4, 4); G.shake(.5); snd('armSlap'); } } } }
      const w = palm(); if (w[1] < 1.3 && Math.random() < .5) sp.spray(w[0], .1, w[2], 2, { speed: 3, up: 3, life: .4 }); yield; }
    heat(.3); yield* G.wait(.5); const q = palm(); G.shake(.3); snd('armLand'); bits.spray('dust', q[0], .2, q[2], 9, L.dust, { size: 1.3, speed: 3.4, up: 1.6, drag: 2, grow: 1.5 }); yield* G.wait(.35);
  }

  // ---- E: Come Here
  function* come() {
    const C = S.come, ox = G.g.position.x, oz = G.g.position.z; G.cd.come = C.every; G.toast(W.come); clips.play('come', { fade: .18 }); snd('armOpen'); want.grip = 1; const w0 = wrist(), p0 = palm(), d0 = [p0[0] - w0[0], p0[1] - w0[1], p0[2] - w0[2]]; let face = G.face;
    const spots = two() ? [-C.spread / 2, C.spread / 2] : [0]; yield* G.wait(.22, () => { G.turn(G.toHero(), S.turn * 1.6); }); face = G.face; const at = (x, y, z, f = face) => place(x, y, z, f, ox, oz); let grabbed = null, end = C.len, shot = -1;
    // a pillar in the way? The nearest thing on the line is what he gets
    const line = spots.map(s => { const f = face + s, sx = Math.sin(f), cz = Math.cos(f); let best = null; for (const q of posts.all) if (q.up) { const dx = q.x - ox, dz = q.z - oz, fw = dx * sx + dz * cz, sd = Math.abs(dx * cz - dz * sx); if (fw > 2.5 && fw < C.len && sd < q.r + C.width / 2 - .25 && (!best || fw < best.d)) best = { q, d: fw }; } return { f, best, len: best ? best.d - .7 : C.len }; });
    line.forEach(o => { const [x, , z] = at(0, 0, .8, o.f); G.warn({ shape: 'lane', x, z, len: o.len, width: C.width, face: o.f, wind: C.wind - .22, sound: 'none' }); });
    const t0 = b.time, path = i => t => { const o = line[i], sg = i ? -1 : 1, tt = t + 0; const hover = at(-1.5 * sg, 2.35, 2.9, o.f), T1 = C.wind - .22; if (tt < T1) { const k = ease(clamp(tt / (T1 * .8))), j = tt > T1 * .6 ? .04 : 0; return { at: [mix(w0[0], hover[0], k) + Math.sin(tt * 70) * j, mix(w0[1], hover[1], k) + Math.sin(tt * 83) * j + Math.sin(k * Math.PI) * .5, mix(w0[2], hover[2], k)], to: [mix(d0[0], dirOf(0, 0, 1, o.f)[0], k), mix(d0[1], -.12, k), mix(d0[2], dirOf(0, 0, 1, o.f)[2], k)], rate: 22 }; }
      const u = clamp((tt - T1) / C.fly), far = Math.min(o.len, end) - .9, k = 1 - Math.pow(1 - u, 1.8); if (tt < T1 + C.fly + .30) { const z = mix(2.9, far, k); return { at: at(-1.5 * sg * (1 - k), mix(2.35, 1.1, k), z, o.f), to: dirOf(0, -.05, 1, o.f) }; }
      const v = ease(clamp((tt - T1 - C.fly - .30) / C.back)), z = mix(far, C.to - .9, v); return tt > T1 + C.fly + .30 + C.back + .05 ? null : { at: at(-.4 * sg * v, 1.1 + Math.sin(v * Math.PI) * .5, z, o.f), to: dirOf(0, -.05, 1, o.f) }; };
    b.lead(path(0)); other(t => { const r = path(1)(t); return r && r.at; }); yield* G.wait(C.wind - .22, k => { heat(clamp(k * 1.3) * 1.1); want.flare = .5 + .4 * k; }); snd('armFly'); heat(1.9); G.shake(.25);
    let t = 0; const hitR = C.width / 2 + .25; while (t < C.fly) { t += G.dt; const reach = mix(2.9, C.len, 1 - Math.pow(1 - clamp(t / C.fly), 1.8)); if (!grabbed && !env.st.dodge && !env.st.dead) for (const o of line) { const dx = hero.x - ox, dz = hero.z - oz, fw = dx * Math.sin(o.f) + dz * Math.cos(o.f), sd = Math.abs(dx * Math.cos(o.f) - dz * Math.sin(o.f)); if (sd < hitR && fw > 1 && fw < Math.min(reach + .9, o.len)) { grabbed = { hero: true, o }; end = fw + .5; break; } } yield; }
    want.grip = 0; const stone = !grabbed && line.find(o => o.best); if (grabbed) { G.hurt(share(C.share), null); snd('armGrab'); G.shake(.5); } else if (stone) { snd('armGrab'); const q = stone.best.q; bits.spray('chip', q.x, 1.6, q.z, 14, L.stone, { size: .3, speed: 4, up: 4 }); sp.spray(q.x, 1.6, q.z, 24, { speed: 6, up: 4 }); G.shake(.45); } else { for (const o of line) { const p = at(0, 0, C.len, o.f); snd('armSlap'); sp.spray(p[0], .4, p[2], 18, { speed: 6 }); bits.spray('dust', p[0], .3, p[2], 6, L.dust, { size: 1, speed: 3, up: 1.5, drag: 2, grow: 1.4 }); } }
    let h = 0; while (h < .30) { h += G.dt; if (grabbed && !env.st.dead) { const p = palm(); hold(p); } yield; }
    snd('armHaul'); if (stone) { const q = stone.best.q, [x, z] = [ox, oz]; posts.fall(q, x, z); }
    h = 0; while (h < C.back + .04) { h += G.dt; if (grabbed && !env.st.dead) hold(palm()); yield; }
    heat(.3); if (stone) { yield* G.wait(.24); yield* buried(stone.best.q); return; }
    if (grabbed) { G.shake(.3); snd('armSlap'); } yield* G.wait(.5); want.grip = 0;
  }
  const hold = p => { const [x, z] = [p[0] + Math.sin(G.face) * .5, p[2] + Math.cos(G.face) * .5]; if (env.canStand(x, z)) { hero.x = x; hero.z = z; } };
  function* buried(q) {   // his own pillar
    snd('pillarFalls'); G.shake(.95); freeze = .08; const [x, z] = [G.g.position.x, G.g.position.z]; bits.spray('chip', x, 2.6, z, 40, L.stone, { size: .55, speed: 6, up: 6, spread: 1.8, life: 1.6 }); bits.spray('dust', x, 1, z, 20, L.dust, { size: 2, speed: 4, up: 2, pull: .3, drag: 1.8, grow: 1.7, life: 1.7, spread: 2 }); sp.spray(x, 3, z, 40, { speed: 8, up: 5 });
    G.toast(W.pillar); G.hp = Math.max(1, G.hp - S.hp * S.pillar.hurts); e.hp = G.hp; b.hit = 1; want.slit = .35; clips.play('stunned', { fade: .12 }); G.open(S.pillar.stun, S.pillar.mul); want.flare = .2; yield* G.wait(S.pillar.stun); e.exposed = 0; want.slit = 1.45;
  }

  // ---- R: Paid in Full
  function* paid() {
    const R = S.paid; G.cd.paid = R.every; G.toast(W.paid); clips.play('paid', { fade: .2 }); snd('ribsOpen'); const ox = G.g.position.x, oz = G.g.position.z; let g = Math.atan2(hero.x - ox, hero.z - oz) + (Math.random() - .5) * 1.2, sg = Math.random() < .5 ? -1 : 1;
    const wave = i => { const n = R.holes[i % R.holes.length], hs = Array.from({ length: n }, (_, k) => g + k / n * TAU); g += sg * R.turn * (.8 + Math.random() * .4); return hs; };
    waves.add(ox, oz, wave(0), R.half, 1.35, R.speed).u.t.value = -(R.wind - 1.35); let lit = 0; want.light = .30;
    yield* G.wait(R.wind, k => { b.cage = clamp((k - .5) * 2.2); want.heart = 1 + 1.1 * k * k; want.flare = .6 + 1.6 * k * k; want.slit = 1.45 - 1.1 * k; heat(.2); lit += G.dt; if (lit > .03) { lit = 0; const a = Math.random() * TAU, r = 5 + Math.random() * 8, x = ox + Math.sin(a) * r, z = oz + Math.cos(a) * r, v = 3.4 + 5 * k; bits.spray('wisp', x, .4 + Math.random() * 2.6, z, 1, ['#ff8a3a', '#ffd9a0', '#ff4a1a'], { size: .17, speed: .1, up: 1.4, pull: -.6, life: .9, dir: [-Math.sin(a) * v, -Math.cos(a) * v] }); } });
    for (let i = 0; i < R.waves; i++) { snd('heatWave'); G.shake(.5); b.hit = .6; b.swell = 1; want.flare = 2.4; shocks.add(ox, oz, .5, 6, .5, '#ffd0a0', .8); if (i < R.waves - 1) { waves.add(ox, oz, wave(i + 1), R.half, R.gap, R.speed); yield* G.wait(R.gap, k => { b.swell = 1 - k; }); } }
    yield* G.wait(.35); // burnt out: the heart hangs open
    want.light = .55; want.hush = 1; want.heart = 2.6; want.flare = .62; want.slit = .3; open = true; b.cage = 1; clips.play('slump', { fade: .2 }); clips.then('hang', { fade: .25 }); yield* G.wait(info.clips.slump.hit); snd('armKneel'); G.shake(.6); G.toast(W.heart); G.open(R.hang, S.heart.mul); { const [x, z] = G.at(-1, -.4); bits.spray('dust', x, .2, z, 12, L.dust, { size: 1.3, speed: 4, up: 1.4, drag: 2, grow: 1.5, spread: 1 }); }
    yield* G.wait(R.hang, () => { if (Math.random() < .10) bits.spray('wisp', b.heartAt.x, b.heartAt.y, b.heartAt.z, 1, ['#ffd070', '#ff8a3a'], { size: .16, speed: 1, up: 2, pull: -1, spread: .5, life: 1 }); });
    open = false; e.exposed = 0; want.hush = 0; clips.play('shut', { fade: .15 }); yield* G.wait(info.clips.shut.hit); b.cage = 0; snd('cageShut'); G.shake(.4); usual(); yield* G.wait(.6);
  }
  const usual = () => { Object.assign(want, { slit: 1.45, stump: 1, heart: 1, flare: .42, grip: 0, hush: 0, light: 1 }); b.swell = 0; };

  // ---- phase two: he tears the fist off
  function* tear() {
    const ox = G.g.position.x, oz = G.g.position.z, f = G.face, w0 = wrist(), d0 = [palm()[0] - w0[0], palm()[1] - w0[1], palm()[2] - w0[2]], rest = place(-1.45, .52, .15, f, ox, oz); clips.play('tear', { fade: .2 }); env.banner(W.phase[1]);
    b.lead(t => { const k = ease(clamp(t / .7)); return { at: [mix(w0[0], rest[0], k), mix(w0[1], rest[1], k) + Math.sin(k * Math.PI) * .4, mix(w0[2], rest[2], k)], to: [mix(d0[0], dirOf(0, 0, 1, f)[0], k), mix(d0[1], 0, k), mix(d0[2], dirOf(0, 0, 1, f)[2], k)], rate: 20 }; });
    yield* G.wait(info.clips.tear.hit, k => { heat(k * 2, 9, 15); if (k > .4) { b.shudder = 1; if (Math.random() < .5) { const w = wrist(); sp.spray(w[0], w[1], w[2], 3, { speed: 4 }); } } });
    snd('armTear'); b.shudder = 0; G.shake(.7); freeze = .07; const w = wrist(); sp.spray(w[0], w[1], w[2], 60, { speed: 9, up: 8 }); b.phase(2); b.lead(t => t > .35 ? null : { at: place(-1.6, .6 + 3.4 * ease(clamp(t / .35)), .2 - 1.2 * t, f, ox, oz), to: [0, -1, 0] });
    yield* G.wait(2.7 - info.clips.tear.hit - .02); const p = b.wreck.at; b.wreck.at.y -= .30; b.wreck.to.y -= .1; land(p.x + b.wreck.to.x * .7, p.z + b.wreck.to.z * .7, .9); snd('armStamp'); G.warn({ shape: 'ring', x: p.x, z: p.z, inner: 0, r: 5, wind: .02, share: share(.2), jump: true, push: 4, sound: 'none' }); lastPlace = 14;
    yield* G.wait(1.1); G.cd.paid = Math.min(G.cd.paid ?? 0, 5);
  }

  // ---- what next
  const LIST = ['Q', 'W', 'Q', 'E', 'W', 'Q'];
  G.think1 = () => {
    if (owed) { owed = 0; G.run(tear(), 'tear'); return; }
    if (G.hp / S.hp <= S.paid.from && (G.cd.paid ?? 0) <= 0) { G.run(aimed(paid), 'R'); return; }
    const d = G.far(); if (d > 12.5) { if ((G.cd.come ?? 3) <= 0 && d < S.come.len + 1) { G.run(aimed(come), 'E'); return; } G.run(plod(3, 9), 'walk'); return; }
    let m = LIST[turnOf++ % LIST.length]; if (d < 3.6 && m === 'Q') m = 'W'; if (m === 'W' && d > 9.6) m = 'Q'; if (m === 'E' && ((G.cd.come ?? 0) > 0 || d < 4.5)) m = 'Q'; moves++; G.run(aimed({ Q: overdue, W: house, E: come }[m]), m);
  };
  const aimed = fn => (function* () { yield* aim(1.5); yield* fn(); usual(); yield* calm(S.rest[G.phase - 1]); if (G.far() > 5) yield* plod(1.3, 5); })();
  let owed = 0; G.onPhase = n => { if (n > 1 && b.phaseNow < 2) { owed = 1; if (!stuck && !open && !['Q', 'W', 'E', 'R'].includes(G.act?.name)) G.act = null; } };

  // ---- entrance: the dark, the chain, sparks. Then the slit opens
  const START = -15; let asleep = true;
  G.hide = () => { Object.assign(want, { slit: 0, stump: .10, heart: 0, flare: 0, light: .10, hush: 0, grip: 0 }); heat(0); };
  G.rest = () => { if (G.state === 'asleep' && G.far() < S.wake + 8) G.wake(); };
  G.wake = () => { if (G.state === 'waking') return; G.state = 'waking'; G.hide(); G.run((function* () {
    const z1 = S.at[1]; let t = 0; clips.play('walk', { fade: .1 }); G.face = S.face; while (G.pos.z < z1 - .2 && t < 14) { t += G.dt; walk(1.55); const p = palm(); if (Math.random() < .55) sp.spray(p[0], .08, p[2], 3, { speed: 3, up: 4, spread: .9, life: .5 }); lamp.intensity = 0; yield; }
    clips.play('wake', { fade: .5 }); G.sfx('none'); yield* G.wait(info.clips.wake.hit - .12); snd('slitOpen'); want.slit = 1.5; want.stump = .9; yield* G.wait(.35); want.heart = 1.4; want.flare = 1.1; snd('armBeat'); G.shake(.35); want.light = 1; env.banner(W.rise); yield* G.wait(1.5); usual(); G.startFight(); G.cd.come = 6; G.cd.paid = 8;
  })(), 'wake'); };
  G.onSleep = () => { stuck = open = false; posts.reset(); b.phase(1); G.hide(); };

  // ---- the end: the heart goes out first
  G.onDeath = () => { stuck = open = false; waves.clear(); b.lead(() => null); b.leadHook(null); b.shudder = 0; b.dead = 0; heat(0); todo.length = 0; Object.assign(want, { light: .8, hush: 0, slit: .9, grip: .35 }); };
  const DIE = [[.3, () => { snd('heartOut'); want.heart = 0; want.flare = 0; want.stump = .3; want.light = .5; b.hit = .8; bits.spray('wisp', b.heartAt.x, b.heartAt.y, b.heartAt.z, 16, ['#ff8a3a', '#ff4a1a', '#6b6796'], { size: .22, speed: 2.4, up: 3, pull: -1, spread: .4, life: 1.6 }); }], [2.33, () => { snd('armKneel'); G.shake(.7); const [x, z] = G.at(0, -.3); bits.spray('dust', x, .2, z, 20, L.dust, { size: 1.6, speed: 5, up: 1.6, drag: 2, grow: 1.6, spread: 1.4 }); }], [3.95, () => { b.cage = 0; snd('cageShut'); G.shake(.35); want.slit = .35; }], [5.1, () => { want.slit = 0; want.stump = .06; env.banner(W.fall); want.light = 1; }]]; let died = 0;
  G.dying = () => { while (died < DIE.length && G.deadFor > DIE[died][0]) DIE[died++][1](); };
  G.cam = () => ({ zoom: S.zoom, north: S.north }); G.covers = () => { const [x, z] = G.local(hero.x, hero.z); return G.g.position.z > hero.z - 1 && G.g.position.z < hero.z + 9 && Math.abs(hero.x - G.g.position.x) < 3; };

  // ---- every frame. The world holds its breath for a moment when something heavy lands (freeze)
  const tickClips = clips.update; clips.update = dt => tickClips(freeze > 0 ? dt * .06 : dt);
  G.draw = dt => {
    const slow = freeze > 0 ? dt * .06 : dt; freeze -= dt; near = clamp(dt * 7); const H = b.heat; for (const k of ['slit', 'stump', 'heart']) H[k] = mix(H[k], want[k], near); b.flare = mix(b.flare, want.flare, clamp(dt * 9)); b.grip = mix(b.grip, want.grip, clamp(dt * 11)); b.out = mix(b.out, open ? 1 : 0, clamp(dt * (open ? 3 : 9))); b.uniforms.uHush.value = mix(b.uniforms.uHush.value, want.hush, clamp(dt * 3.5)); light = mix(light, want.light, clamp(dt * (want.light < light ? 1.6 : 4))); night?.light(light); b.uniforms.uRimK.value = .15 + .85 * light; b.iron.envMapIntensity = .12 + 1.38 * light;
    for (let i = 0; i < 24; i++) { linkHeat[i] = mix(linkHeat[i], linkWant[i], clamp(dt * (linkWant[i] > linkHeat[i] ? 14 : 1.6))); if (i < 10) b.heat.chainL[i] = linkHeat[i]; } H.fist = linkHeat[13];
    b.update(slow); ribs.update(b); lamp.position.copy(b.heartAt); lamp.intensity = b.flare * (5 + 9 * b.beat);
    if (b.beat > .5 && beatWas <= .5 && (open || near && G.far() < 6) && H.heart > .5) snd('armBeat'); beatWas = b.beat; b.rate = open ? 4.4 : 3.1;
    if (!b.leading()) { const p = palm(); if (b.touch && b.phaseNow < 2) { drag(p, b.slide); trail.add(p[0], p[2], .5, clamp(b.slide / 3.5)); } else trail.lift(); } else { const p = palm(); if (p[1] < .75 && b.phaseNow < 2) trail.add(p[0], p[2], .5, 1); else trail.lift(); }
    if (lastPlace !== null) { lastPlace -= dt; if (lastPlace < 2 && b.wreck) b.wreck.at.y -= dt * .7; if (lastPlace < 0) { lastPlace = null; b.wreck = null; } }
    for (let i = todo.length - 1; i >= 0; i--) if ((todo[i][0] -= dt) <= 0) { const [, fn] = todo.splice(i, 1)[0]; fn(); }
    trail.update(dt); sp.update(slow); holes.update(dt); posts.update(dt, q => { if (G.act?.name !== 'E') return; }); waves.update(dt, env.st.dead ? null : hero, w => { if (G.state !== 'fight') return false; const ok = G.hurt(share(S.paid.share), [w.x, w.z], 2); if (ok) G.shake(.4); return ok; });
  };
  let light = .1;
  G.undraw = () => { sp.dispose(); holes.clear(); waves.clear(); posts.dispose(); ribs.dispose(); trail.dispose(); lamp.removeFromParent(); b.dispose(); };
  G.moves = { Q: overdue, W: house, E: come, R: paid, tear, buried: () => buried(posts.all[0]) }; G.want = want; G.posts = posts; G.waves = waves; G.usual = usual; G.sparks = sp; G.START = START; G.isStuck = () => stuck; G.isOpen = () => open; return G;
}
