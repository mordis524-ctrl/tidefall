// THE SOUL FIGHT, the souls' powers: Wave Push, Golden Ray, Tidal Surge, Beacon and Safe Harbor. What they do to enemies stands here, what they look like in looks.js.
// by = whose damage it counts as: 'hero' (he pressed the button) or 'souls' (one of them did it alone). Numbers: js/data/soulDemo.js.
//   powers.heal(from, souls) = Nell's Healing Wave      powers.wave(at, yaw, by)   ray(from, enemy, by)   surge()   beacon()   harbor()      powers.giant = one of the three big ones is on: only one at a time
import * as THREE from 'three';
import { CLEAR, FIGHT, POWERS as W, SOULS, ULTIMATES as U } from '../data/soulDemo.js';
import { nellSfx } from '../audio/nellSounds.js';
import { duckFor } from '../audio.js';
import { aimAlong } from './looks.js';
import { healOf } from '../roundUp.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function createPowers(D) {
  const { game, looks, st, P, bits } = D, { damageEnemy, sfx, feelHit } = game, live = [], tally = { hero: 0, souls: 0 }, A = new THREE.Vector3(), B = new THREE.Vector3();
  const waves = [looks.wave(), looks.wave(), looks.wave()], rays = [looks.beam(), looks.beam()], pillar = looks.beam(), heart = looks.beam(), sweep = looks.beam(), ground = looks.pool(), spots = [looks.pool(), looks.pool()], ring = looks.wave(), suns = Array.from({ length: 8 }, () => looks.sprite('sun'));
  const tide = looks.wave(), glow = looks.pool(), shade = looks.pool(); W.heal.colors.forEach((c, i) => tide.u['s' + i].value.set(c)); glow.u.tint.value.set(W.heal.light); shade.u.tint.value.set('#0a1838'); shade.u.shadow.value = 1; const sea = looks.wave(); sea.u.thick.value = 1;
  let giant = null, warned = 1, hitting = false, rain = 0;
  const ok = e => !e.dead && !e.dying && !e.away && !(e.spawn < 1), foes = () => D.enemies.filter(ok), at = e => e.g.position, size = e => .5 * (e.def.size || 1), solid = k => k * warned;
  // the two souls together do about a third: far off that, their own blows get a little weaker or stronger
  function level() { const all = tally.hero + tally.souls, S = FIGHT.share; if (all < S.from * st.dmg) return 1; return Math.min(S.most, Math.max(S.least, 1 + (S.want - tally.souls / all) * S.pull)); }
  function hit(e, hits, { by, soul = null, from = P, knock = 0, stun = 0, weight = 'light' }) {
    if (!ok(e)) return; const was = e.hp, big = !!e.def.giant; if (e.counted > was) tally.hero += e.counted - was;          // what his sword has done since the last picture
    hitting = true; damageEnemy(e, st.dmg * hits * (by === 'souls' ? level() : 1), from, knock, 0, true, SOULS[soul]?.number || null, weight); hitting = false; tally[by] += was - Math.max(0, e.hp); e.counted = Math.max(0, e.hp); if (stun && ok(e) && !big) e.stun = Math.max(e.stun, stun);
  }
  const free = L => L.find(w => !w.busy) || L[0];
  function run(long, step, end, big) { const p = { t: 0, long, step, end }; live.push(p); if (big) giant = p; return p; }

  // ---------- Nell: a wave runs out in front of whoever makes it, and pushes ----------
  function wave(from, yaw, by) {
    const w = free(waves), k = by === 'hero' ? 1 : W.soulShare, S = W.wave, x = from.x, z = from.z, done = new Set(); w.busy = true; w.m.visible = true; w.m.position.set(x, .02, z); w.m.rotation.set(0, yaw, 0); w.u.span.value = S.half * 2; w.u.whole.value = w.u.gold.value = w.u.clear.value = 0; w.u.lean.value = .35;
    sfx('wave', { volume: by === 'hero' ? .9 : .45, pitch: by === 'hero' ? 1 : 1.15 });
    run(S.seconds + .25, (t, dt) => {
      const q = out(t / S.seconds), r = .8 + (S.reach - .8) * q, fade = 1 - soft((t - S.seconds * .7) / (S.seconds * .3 + .25)); w.u.r.value = r + Math.max(0, t - S.seconds) * 1.5; w.u.high.value = S.high * (by === 'hero' ? 1 : .8) * Math.min(1, t / .10) * (.45 + .55 * fade); w.u.a.value = solid(CLEAR.small) * fade; w.u.time.value = D.clock;
      if (t < S.seconds) { const a = yaw + (Math.random() - .5) * S.half * 1.7; bits.spray('drop', x + Math.sin(a) * r, .5, z + Math.cos(a) * r, 2, ['#e6ffff', '#8fe6f0'], { speed: 1, up: 3, size: .10, life: .4, dir: [Math.sin(a) * 4, Math.cos(a) * 4] }); }
      for (const e of foes()) { if (done.has(e)) continue; const dx = at(e).x - x, dz = at(e).z - z, d = Math.hypot(dx, dz); if (d - size(e) > r || d - size(e) > S.reach || d > size(e) + .9 && Math.abs(turn(yaw, Math.atan2(dx, dz))) > S.half + size(e) / d) continue; done.add(e); hit(e, S.hits * k, { by, soul: 'nell', from: { x: x - Math.sin(yaw) * .6, y: 0, z: z - Math.cos(yaw) * .6 }, knock: e.def.giant ? S.ogreKnock / e.def.kbMul : S.knock * (.6 + .4 * k), stun: S.stun, weight: by === 'hero' ? 'medium' : 'light' }); }
      if (by === 'hero' && !w.rang && done.size) { w.rang = true; D.onSkill(); }
    }, () => { w.busy = w.rang = false; w.off(); });
  }
  // ---------- Wick: a ray of light. Whoever it touches takes more from everybody for a while ----------
  function ray(from, e, by) {
    const w = free(rays), q = free(spots), k = by === 'hero' ? 1 : W.soulShare, S = W.ray; w.busy = q.busy = true; w.m.visible = q.m.visible = true; w.u.r0.value = .10; w.u.soft.value.set(.01, .04); const a = from.clone(), to = new THREE.Vector3(); let struck = false;
    sfx('beamOn', { volume: by === 'hero' ? .8 : .35 });
    run(S.seconds, t => {
      if (ok(e)) to.set(at(e).x, (e.def.tall || 1.5) * .5, at(e).z); const u = Math.min(1, t / .09), end = B.lerpVectors(a, to, u); w.u.len.value = aimAlong(w.m, a, end); w.u.r1.value = (by === 'hero' ? .42 : .30) * (1 - .4 * t / S.seconds); w.u.a.value = solid(1.15) * (1 - soft((t - S.seconds * .45) / (S.seconds * .55))); w.u.time.value = D.clock * 3;
      q.m.position.set(to.x, .06, to.z); q.m.scale.setScalar(S.splash * out(t / .25)); q.u.a.value = solid(.55) * (1 - t / S.seconds); q.u.time.value = D.clock;
      if (!struck && t >= .09) { struck = true; for (const o of foes()) { const d = Math.hypot(at(o).x - to.x, at(o).z - to.z); if (o !== e && d - size(o) > S.splash) continue; o.lit = S.lasts; hit(o, S.hits * k * (o === e ? 1 : .5), { by, soul: 'wick', from: a }); } bits.spray('wisp', to.x, to.y, to.z, 10, ['#ffe79a', '#fff6d2'], { speed: 3, up: 2.4, size: .16, life: .6, pull: 2 }); if (by === 'hero') D.onSkill(); }
    }, () => { w.busy = q.busy = false; w.off(); q.off(); });
  }

  // ---------- the big ones ----------
  // Tidal Surge: she stands in front of him (souls.rush). It goes quiet, one drip, her cape rises and its shadow falls over them. Then the sea: at the first one it meets the
  // fight stands still for a blink, they fly, and water rains down while her cape slowly grows back
  function surge(yaw, from = P) {
    const S = U.surge, w = sea, fx = Math.sin(yaw), fz = Math.cos(yaw), x = from.x, z = from.z, R = 15, done = new Set(); let slammed = false, dripped = false, met = false; w.busy = true; w.m.rotation.set(0, yaw, 0); w.u.span.value = S.wide / R; w.u.r.value = R; w.u.whole.value = w.u.gold.value = w.u.clear.value = 0; w.u.lean.value = .30; w.u.a.value = 0; duckFor(S.lead + .3); nellSfx('scoop'); shade.m.visible = true;
    run(S.lead + S.seconds, (T, dt) => {
      const k = soft((T - S.rush) / (S.lead - S.rush)), t = T - S.lead; shade.m.position.set(x + fx * (2 + S.shade[0] * k), .055, z + fz * (2 + S.shade[0] * k)); shade.m.scale.setScalar(1 + S.shade[1] * k); shade.u.a.value = .62 * k * (1 - soft(t / .35)); shade.u.time.value = D.clock * .4; if (!dripped && T > S.drip) { dripped = true; nellSfx('drip'); } if (t < 0) return;
      const go = soft(t / S.seconds) ** .85, s = S.from + S.run * go, up = out(t / .16), fade = 1 - soft((t - S.seconds + .45) / .45); w.m.visible = true; w.m.position.set(x + fx * (s - R), .02, z + fz * (s - R)); w.u.high.value = S.high * up * (.55 + .45 * fade); w.u.a.value = (D.foes.winding ? .75 : 1) * fade * up; w.u.time.value = D.clock; if (!slammed) { slammed = true; rain = S.rain; nellSfx('roar'); nellSfx('rain'); game.G.shake = Math.max(game.G.shake, .14); }
      for (let i = 0; i < 3; i++) { const b = (Math.random() - .5) * S.wide * .85; bits.spray('drop', x + fx * s + fz * b, .8 + Math.random() * 2, z + fz * s - fx * b, 2, ['#e6ffff', '#8fe6f0'], { speed: 1.6, up: 5, size: .17, life: .6, dir: [fx * 8, fz * 8] }); }
      for (const e of foes()) { if (done.has(e)) continue; const dx = at(e).x - x, dz = at(e).z - z, a = dx * fx + dz * fz, b = Math.abs(dx * fz - dz * fx); if (a < -1.5 || a - size(e) > s || b > S.wide / 2 + size(e)) continue; done.add(e); if (!met) { met = true; D.stop = Math.max(D.stop, S.stop); nellSfx('crash'); game.G.shake = Math.max(game.G.shake, .34); if (game.G.open?.hands.pad) game.G.pad?.rumble({ strong: 1, weak: .8, ms: 320 }); }
        hit(e, S.hits, { by: 'hero', soul: 'nell', from: { x: at(e).x - fx, y: 0, z: at(e).z - fz }, knock: e.def.giant ? S.ogreKnock / e.def.kbMul : S.knock, stun: S.stun, weight: 'heavy' }); D.foes.toss(e, ...S.fly); bits.spray('drop', at(e).x, 1, at(e).z, 10, ['#e6ffff', '#8fe6f0'], { speed: 5, up: 6, size: .2, life: .6 }); feelHit('heavy', at(e)); }
    }, () => { w.busy = false; w.off(); shade.off(); }, true);
  }
  // ---------- the Healing Wave: low, soft and green, out of her in every direction. Whoever it reaches gets better, the hero and every soul who stands ----------
  function heal(from, souls) {
    const S = W.heal, x = from.x, z = from.z, left = new Set(['hero', ...souls.filter(s => !(s.down > 0))]); let rang = false; tide.m.visible = glow.m.visible = true; tide.m.position.set(x, .02, z); tide.m.rotation.set(0, 0, 0); Object.entries({ span: 6.28319, whole: 1, gold: 0, clear: 0, lean: .9, open: 1 }).forEach(([k, v]) => { tide.u[k].value = v; }); nellSfx('shore');
    run(S.seconds, (t, dt) => {
      const k = out(t / S.seconds), r = .5 + (S.r - .5) * k, fade = 1 - soft((t / S.seconds - .55) / .45); tide.u.r.value = r; tide.u.high.value = S.high * Math.min(1, t / .18) * (.5 + .5 * fade); tide.u.a.value = solid(.72) * fade; tide.u.time.value = D.clock * .6; glow.m.position.set(x, .06, z); glow.m.scale.setScalar(r * 1.04); glow.u.a.value = solid(.60) * fade; glow.u.time.value = D.clock * .7; const a = Math.random() * 6.283; bits.spray('wisp', x + Math.sin(a) * r, .3, z + Math.cos(a) * r, 1, [S.light, '#fffbe0'], { speed: .3, up: 1.4, size: .11, life: .8, pull: -.6 });
      for (const q of left) { const p = q === 'hero' ? P : q; if (Math.hypot(p.x - x, p.z - z) > r && t < S.seconds * .8) continue; left.delete(q); better(q, p); if (!rang) { rang = true; nellSfx('warm'); } }
    }, () => { for (const q of left) better(q, q === 'hero' ? P : q); tide.off(); glow.off(); });
  }
  function better(q, p) { const S = W.heal; if (q === 'hero') { if (st.dead) return; const h = healOf(st.maxHp * S.share, st.hp, st.maxHp); if (h >= 1) { st.hp = Math.min(st.maxHp, st.hp + h); game.num('+' + h, P, 'heal'); } } else { if (q.down > 0) return; q.life = Math.min(1, q.life + S.share); } bits.spray('wisp', p.x, .4, p.z, 12, [S.light, '#fffbe0', '#5df0c0'], { speed: .7, up: 2.6, size: .15, life: 1.0, pull: -.8, spread: .5 }); }
  function beacon(target, yaw) {
    const S = U.beacon, c = target ? { x: at(target).x, z: at(target).z } : { x: P.x + Math.sin(yaw) * 5, z: P.z + Math.cos(yaw) * 5 }; let n = 0; for (const w of [pillar, heart, ground]) w.m.visible = true; pillar.u.soft.value.set(.004, .5); heart.u.soft.value.set(.004, .5); sfx('beamOn', { volume: .8, pitch: .8 }); let hum = false;
    run(S.seconds, (t, dt) => {
      if (target && ok(target)) { const dx = at(target).x - c.x, dz = at(target).z - c.z, d = Math.hypot(dx, dz), k = Math.min(1, 16 * dt / (d || 1)); c.x += dx * k; c.z += dz * k; } const on = soft((t - S.warn * .6) / .22), fade = 1 - soft((t - S.seconds + .4) / .4), beat = .90 + .10 * Math.sin(t * 22);
      for (const [w, r, a] of [[pillar, S.r, .80], [heart, S.r * .42, .95]]) { w.m.position.set(c.x, .03, c.z); w.m.quaternion.identity(); w.u.len.value = S.high; w.u.r0.value = r * (.10 + .90 * on) * beat; w.u.r1.value = r * (.10 + .9 * on) * .8; w.u.a.value = solid(a) * (.35 + .65 * on) * fade; w.u.time.value = D.clock * 2; } ground.m.position.set(c.x, .07, c.z); ground.m.scale.setScalar(S.r * (1.25 - .25 * on)); ground.u.a.value = solid(.7) * Math.min(1, t / .15) * fade; ground.u.time.value = D.clock;
      if (!hum && t >= S.warn) { hum = true; sfx('beamHit'); game.G.shake = Math.max(game.G.shake, .14); }
      if (t >= S.warn + n * (S.seconds - S.warn - .3) / S.beats && n < S.beats) { n++; for (const e of foes()) if (Math.hypot(at(e).x - c.x, at(e).z - c.z) - size(e) < S.r) hit(e, S.hits / S.beats, { by: 'hero', soul: 'wick', from: c, weight: n === S.beats ? 'heavy' : 'medium' }); bits.spray('wisp', c.x, .3, c.z, 5, ['#ffe79a', '#fff6d2'], { speed: 1.2, up: 5, size: .18, life: .7, pull: -1, spread: S.r * .8 }); }
    }, () => { pillar.off(); heart.off(); ground.off(); }, true);
  }
  // THE COMBO. Nell's wave rises around him like the wall of a harbor, Wick's light goes around in it once and turns it gold, then it runs out over everything
  function harbor() {
    const S = U.harbor, x = P.x, z = P.z, done = new Set(), all = (U.surge.hits + U.beacon.hits) * S.more; ring.m.visible = sweep.m.visible = ground.m.visible = true; ring.u.whole.value = 1; ring.u.span.value = 6.28319; ring.u.lean.value = .22; sweep.u.soft.value.set(.02, .55); sfx('tideRise', { pitch: .85 }); let lit = false, gone = false; const yaw = game.player.rotation.y, nell = D.souls.by.nell; ring.u.from.value = nell ? Math.atan2(nell.x - x, nell.z - z) - yaw : 0;          // it begins at Nell, out of her wave
    run(S.seconds, (t, dt) => {
      const up = out(t / S.rise), turned = Math.min(1, Math.max(0, (t - S.sweep[0]) / (S.sweep[1] - S.sweep[0]))), go = Math.max(0, (t - S.go) / (S.seconds - S.go)), q = go < 1 ? 1 - (1 - go) ** 1.7 : 1, r = S.r[0] + (S.r[1] - S.r[0]) * q, fade = 1 - soft((go - .62) / .38), cam = D.eye.position;
      ring.m.position.set(x, .02, z); ring.m.rotation.set(0, yaw, 0); ring.u.r.value = r; ring.u.high.value = (S.high[0] + (S.high[1] - S.high[0]) * q) * up; ring.u.gold.value = turned; ring.u.open.value = soft(t / .55); ring.u.a.value = solid(CLEAR.harbor) * up * fade; ring.u.time.value = D.clock; ring.u.cam.value = Math.atan2(cam.x - x, cam.z - z) - yaw; ring.u.clear.value = 1 - soft((r - Math.hypot(cam.x - x, cam.z - z) - 1) / 2);
      const s = soft((t - S.sweep[0] + .15) / .2) * (1 - soft((t - S.sweep[1]) / .25)), a = yaw + turned * 6.28319; A.set(x, 5.4, z); B.set(x + Math.sin(a) * 9, 1.0, z + Math.cos(a) * 9); sweep.u.len.value = aimAlong(sweep.m, A, B); sweep.u.r0.value = .22; sweep.u.r1.value = 2.1; sweep.u.a.value = solid(.85) * s; sweep.u.time.value = D.clock * 2;
      ground.m.position.set(x, .07, z); ground.m.scale.setScalar(Math.max(.1, r)); ground.u.a.value = solid(.42) * soft((t - S.sweep[0]) / .8) * fade; ground.u.time.value = D.clock;
      if (!lit && t >= S.sweep[0]) { lit = true; sfx('beamOn', { volume: .8 }); } if (!gone && go > 0) { gone = true; sfx('tideSlam'); sfx('beamHit', { volume: .8 }); game.G.shake = Math.max(game.G.shake, .24); }
      if (go > 0 && go < .9) for (let i = 0; i < 3; i++) { const b = Math.random() * 6.283; bits.spray(i ? 'wisp' : 'drop', x + Math.sin(b) * r, .8, z + Math.cos(b) * r, 1, ['#ffe79a', '#fff6d2'], { speed: 1, up: 4, size: .18, life: .6, dir: [Math.sin(b) * 6, Math.cos(b) * 6] }); }
      // it hits everything: whoever the ring hasn't reached when it fades is hit all the same
      if (go > 0) for (const e of foes()) { const d = Math.hypot(at(e).x - x, at(e).z - z); if (done.has(e) || d - size(e) > r && go < .8) continue; done.add(e); D.foes.breakShield(e); hit(e, all, { by: 'hero', soul: 'wick', from: { x, y: 0, z }, knock: e.def.giant ? U.surge.ogreKnock / e.def.kbMul : U.surge.knock, stun: S.stun, weight: 'heavy' }); D.foes.dizzy(e, S.stun); feelHit('heavy', at(e)); }
    }, () => { ring.off(); sweep.off(); ground.off(); }, true);
  }

  // ---------- once a frame ----------
  function step(dt) {
    if (rain > 0) { rain -= dt; const k = Math.min(1, rain); for (let i = 0; i < 5; i++) if (Math.random() < k) { const a = Math.random() * 6.283, l = 3 + Math.sqrt(Math.random()) * 9; if (Math.hypot(P.x + Math.sin(a) * l - D.eye.position.x, P.z + Math.cos(a) * l - D.eye.position.z) > 5) bits.spray('drop', P.x + Math.sin(a) * l, 7.5, P.z + Math.cos(a) * l, 1, ['#e6ffff', '#a9e6f5'], { speed: .3, up: -5, size: .085, life: .8 }); } }
    warned += ((D.foes.winding ? CLEAR.warned : 1) - warned) * Math.min(1, dt * 14);
    for (let i = live.length - 1; i >= 0; i--) { const p = live[i]; p.t += dt; p.step(Math.min(p.t, p.long), dt); if (p.t >= p.long) { live.splice(i, 1); if (giant === p) giant = null; p.end(); } }
    let n = 0; for (const e of D.enemies) { if (!(e.lit > 0)) continue; e.lit -= dt; e.exposed = e.lit > 0 ? 1 : 0; e.exposedMul = W.ray.more; if (!ok(e) || n >= suns.length || e.lit <= 0) continue; const s = suns[n++], k = Math.min(1, e.lit * 2) * Math.min(1, (W.ray.lasts - e.lit) * 6); s.visible = true; s.position.set(at(e).x, at(e).y + (e.def.tall || 1.6) + .75, at(e).z); s.scale.setScalar((e.def.giant ? 1.25 : .8) * (.5 + .5 * k)); s.material.opacity = k; s.material.rotation = D.clock * .9; }
    for (; n < suns.length; n++) if (suns[n].position.y > -50) { suns[n].position.y = -60; suns[n].visible = false; }
  }
  return { wave, heal, ray, surge, beacon, harbor, hit, step, tally, get giant() { return !!giant; }, get hitting() { return hitting; }, get level() { return level(); }, foes, clear() { for (const p of live.splice(0)) p.end(); giant = null; warned = 1; rain = 0; tally.hero = tally.souls = 0; } };
}
