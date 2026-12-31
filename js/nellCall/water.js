// NELL'S WATER ON REAL GROUND: the Healing Wave, Tidal Surge and how it comes back, the small waves of a soaked sword, the splash of a hit. Shapes: js/soulDemo/looks.js. What they do in percent: rules.js.
// Everything here plays flat like the whole game (y = height over the ground). All shapes hang in one group in the middle of the scene, so js/land/lift.js lays every corner on its own piece of ground: a wave runs down a slope and up a stair.
import * as THREE from 'three';
import { HEAL, NUMBER, SPLASH, SURGE, WET } from '../data/nellCall.js';
import { createLooks } from '../soulDemo/looks.js';
import { createBits } from '../fx/giantFx.js';
import { nellSfx } from '../audio/nellSounds.js';
import { duckFor } from '../audio.js';
import { attackScale } from '../data/creatorStats.js';
import { flies } from './rules.js';

const soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); }, out = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), WHITE = ['#e6ffff', '#8fe6f0'];
export function createWater(O) {
  const { G, st, game, P } = O, { damageEnemy, num, feelHit, sfx } = game, root = new THREE.Group(); root.name = 'nell:water'; O.scene.add(root);
  const looks = createLooks(root), bits = createBits(O.scene, SURGE.land.more), sea = looks.wave(), tide = looks.wave(), glow = looks.pool(), shade = looks.pool(), wash = looks.pool(), small = [looks.wave(), looks.wave(), looks.wave()], crown = looks.wave(), live = [], flying = new Map(); let clock = 0, rain = 0, stop = 0, big = null, rested = false;
  sea.u.thick.value = 1; HEAL.colors.forEach((c, i) => tide.u['s' + i].value.set(c)); glow.u.tint.value.set(HEAL.light); shade.u.tint.value.set('#0a1838'); shade.u.shadow.value = 1; wash.u.tint.value.set('#8fe6f0');
  const at = e => e.g.position, size = e => .5 * (e.def?.size || 1), eye = new THREE.Vector3(),
    // in a dungeon her water stops at a wall: whoever stands in the next hall isn't hit. Out on the land it runs over everything
    behind = e => !!O.keep?.hidden && (eye.set(P.x, O.lift.heroY - O.base + 1.4, P.z), O.keep.hidden(eye, at(e).x, O.ground(at(e).x, at(e).z) + 1.4, at(e).z)), foes = r => O.foes(r).filter(e => !e.dying && !e.lab && !behind(e)), run = (long, step, end) => { const p = { t: 0, long, step, end }; live.push(p); return p; };
  // a normal hit of his sword right now, times the percent the soul board tells. Hers never crit and set nothing off, like a pet's
  const blow = percent => st.dmg * (st.basicMul || 1) * attackScale('basic') * percent / 100 / (st.petMul || 1);
  function hit(e, percent, { from = P, knock = 0, stun = 0, weight = 'medium' } = {}) { if (e.dead) return; damageEnemy(e, blow(percent), from, knock, stun, true, NUMBER, weight); }
  function toss(e, high, seconds, S = null) { if (e.dead) return; O.fight.pop?.(e, high, seconds); flying.set(e, { t: seconds, more: S?.air || 0 }); }
  const spray = (x, z, n, s = {}) => bits.spray('drop', x, s.y ?? .7, z, n, WHITE, { speed: 4, up: 5, size: .17, life: .6, ...s });

  // the sea breaks over somebody: a crown of water out to all sides, pushed along by the wave, and a column that shoots up out of the middle. Bigger on somebody big
  function burst(e, fx, fz) { const { x, z } = at(e), L = SURGE.land, k = Math.min(1.8, Math.max(.8, e.def?.size || 1)); spray(x, z, L.drops, { y: .5, speed: 8 * k, up: 7 * k, size: .27 * k, life: .8, spread: .5 * k, dir: [fx * 3, fz * 3] }); spray(x, z, L.column, { y: .3, tall: 1.6 * k, speed: 1.3, up: 13 * k, size: .34 * k, life: .95, spread: .35 * k }); }

  // ---------- the Healing Wave: low, soft and green, out of her in every direction ----------
  function heal(x, z, S, better) {
    let rang = false; const done = new Set(); tide.m.visible = glow.m.visible = true; tide.m.position.set(x, .02, z); tide.m.rotation.set(0, 0, 0); for (const [k, v] of Object.entries({ span: 6.28319, whole: 1, gold: 0, clear: 0, lean: .9, open: 1 })) tide.u[k].value = v; nellSfx('shore');
    run(HEAL.seconds, t => {
      const k = out(t / HEAL.seconds), r = .5 + (S.r - .5) * k, fade = 1 - soft((t / HEAL.seconds - .55) / .45), a = Math.random() * 6.283; tide.u.r.value = r; tide.u.high.value = (S.percent ? 1.35 : 1) * HEAL.high * Math.min(1, t / .18) * (.5 + .5 * fade); tide.u.a.value = .72 * fade; tide.u.time.value = clock * .6;
      glow.m.position.set(x, .06, z); glow.m.scale.setScalar(r * 1.04); glow.u.a.value = .5 * fade; glow.u.time.value = clock * .7; bits.spray('wisp', x + Math.sin(a) * r, .3, z + Math.cos(a) * r, 1, [HEAL.light, '#fffbe0'], { speed: .3, up: 1.4, size: .11, life: .8, pull: -.6 });
      if (!rang && (Math.hypot(P.x - x, P.z - z) <= r || t > HEAL.seconds * .7)) { rang = true; nellSfx('warm'); better(); bits.spray('wisp', P.x, .4, P.z, 14, [HEAL.light, '#fffbe0', '#5df0c0'], { speed: .7, up: 2.6, size: .15, life: 1, pull: -.8, spread: .5 }); }
      if (S.percent) for (const e of foes(S.r + 4)) { if (done.has(e) || Math.hypot(at(e).x - x, at(e).z - z) - size(e) > r) continue; done.add(e); hit(e, S.percent, { from: { x, y: 0, z }, knock: HEAL.knock, stun: HEAL.stun }); spray(at(e).x, at(e).z, 6); if (done.size === 1) feelHit('medium', at(e)); }
    }, () => { if (!rang) better(); tide.off(); glow.off(); });
  }

  // ---------- Tidal Surge. It goes quiet, one drip, the shadow of her cape falls over them, then the sea. With Undertow it comes back in and hits again ----------
  function surge(x, z, yaw, S, started) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw), R = 15, U = SURGE, B = U.back, done = new Set(), again = new Set(), end = U.lead + U.seconds, long = end + (S.back ? B.wait + B.seconds : 0); let slammed = false, dripped = false, met = false, met2 = false;
    sea.m.rotation.set(0, yaw, 0); sea.u.span.value = U.wide / R; sea.u.r.value = R; sea.u.whole.value = sea.u.gold.value = sea.u.clear.value = 0; sea.u.a.value = 0; duckFor(U.lead + .3); nellSfx('scoop'); shade.m.visible = true;
    const inside = (e, s) => { const dx = at(e).x - x, dz = at(e).z - z; return [dx * fx + dz * fz, Math.abs(dx * fz - dz * fx) <= U.wide / 2 + size(e), s]; };
    big = run(long, T => {
      const k = soft((T - U.rush) / (U.lead - U.rush)), t = T - U.lead; shade.m.position.set(x + fx * (2 + U.shade[0] * k), .055, z + fz * (2 + U.shade[0] * k)); shade.m.scale.setScalar(1 + U.shade[1] * k); shade.u.a.value = .62 * k * (1 - soft(t / .35)); shade.u.time.value = clock * .4;
      if (!dripped && T > U.drip) { dripped = true; nellSfx('drip'); } if (t < 0) return; if (!slammed) { slammed = true; rain = U.rain; nellSfx('roar'); nellSfx('rain'); G.shake = Math.max(G.shake, .14); started?.(); }
      const b = T - end - B.wait, back = S.back && b > -.10, s = back ? (U.from + U.run) * (1 - soft(b / B.seconds) ** .9) : U.from + U.run * soft(t / U.seconds) ** .85, up = back ? soft((b + .1) / .25) : out(t / .16), fade = back ? 1 - soft((b - B.seconds + .35) / .35) : 1 - soft((t - U.seconds + .45) / .45);
      sea.m.visible = up * fade > .01; sea.m.position.set(x + fx * (s - R), .02, z + fz * (s - R)); sea.u.lean.value = back ? -.42 : .30; sea.u.high.value = (back ? B.high : U.high) * up * (.55 + .45 * fade); sea.u.a.value = fade * up; sea.u.time.value = back ? -clock : clock;
      if (fade > .2) for (let i = 0; i < 3; i++) { const q = (Math.random() - .5) * U.wide * .85, w = back ? -5 : 8; spray(x + fx * s + fz * q, z + fz * s - fx * q, 2, { y: .8 + Math.random() * 2, speed: 1.6, dir: [fx * w, fz * w] }); }
      for (const e of foes(U.run + 16)) {
        const [a, wide] = inside(e); if (!wide || a < -1.5) continue;
        if (!back) { if (done.has(e) || a - size(e) > s) continue; done.add(e); if (!met) { met = true; stop = U.land.stop; nellSfx('surgeLand'); G.shake = Math.max(G.shake, U.land.shake); O.nudge(0, U.land.dip); if (O.hands.pad) G.pad?.rumble(U.land.rumble); } hit(e, S.percent, { from: { x: at(e).x - fx, y: 0, z: at(e).z - fz }, knock: U.knock, stun: S.stun, weight: 'heavy' }); if (flies(e, { most: 1.6, elites: true })) toss(e, ...U.fly); burst(e, fx, fz); feelHit('heavy', at(e), false); }
        else if (b > 0 && !again.has(e) && a > s - size(e) - .4) { again.add(e); if (!met2) { met2 = true; nellSfx('crash'); G.shake = Math.max(G.shake, .2); } hit(e, S.percent * S.back, { from: { x: at(e).x + fx, y: 0, z: at(e).z + fz }, knock: S.drag ? 0 : B.knock, stun: S.drag || B.stun, weight: 'heavy' }); spray(at(e).x, at(e).z, 8, { y: 1, dir: [-fx * 4, -fz * 4] }); feelHit('medium', at(e)); }
        // Drag Down: whoever it has caught comes along, to one place in front of him. Nobody through a wall
        if (back && S.drag && again.has(e) && !e.dead && !e.def?.boss && !e.valeThink && !e.def?.giant) { const g = [x + fx * B.drag[0], z + fz * B.drag[0]], p = at(e), k2 = B.drag[1] * .16, n = { x: p.x + (g[0] - p.x) * k2, z: p.z + (g[1] - p.z) * k2 }; if (Math.hypot(g[0] - p.x, g[1] - p.z) > 1 + size(e)) { game.collide(n, .35 * (e.def?.size || 1)); if (game.walkable(n.x, n.z, p.x, p.z, 1)) { p.x = n.x; p.z = n.z; } } }
      }
    }, () => { sea.off(); shade.off(); big = null; });
  }

  // ---------- a soaked sword throws a small wave ----------
  function wave(x, z, yaw, percent) {
    const w = small.find(q => !q.busy) || small[0], done = new Set(); w.busy = true; w.m.visible = true; w.m.position.set(x, .02, z); w.m.rotation.set(0, yaw, 0); w.u.span.value = .95; w.u.whole.value = w.u.gold.value = w.u.clear.value = 0; w.u.lean.value = .35; nellSfx('splat');
    run(WET.seconds + .2, t => {
      const r = 1 + (WET.reach - 1) * out(t / WET.seconds), fade = 1 - soft((t - WET.seconds * .7) / (WET.seconds * .3 + .2)), a = yaw + (Math.random() - .5) * .8; w.u.r.value = r; w.u.high.value = WET.high * Math.min(1, t / .10) * (.45 + .55 * fade); w.u.a.value = .92 * fade; w.u.time.value = clock; if (t < WET.seconds) spray(x + Math.sin(a) * r, z + Math.cos(a) * r, 2, { y: .5, speed: 1, up: 3, size: .1, life: .4 });
      for (const e of foes(WET.reach + 4)) { const dx = at(e).x - x, dz = at(e).z - z, d = Math.hypot(dx, dz); if (done.has(e) || d - size(e) > r || d - size(e) > WET.reach || d > size(e) + .9 && Math.abs(turn(yaw, Math.atan2(dx, dz))) > .48 + size(e) / d) continue; done.add(e); hit(e, percent, { from: { x: x - Math.sin(yaw), y: 0, z: z - Math.cos(yaw) }, knock: WET.knock, stun: WET.stun }); }
    }, () => { w.busy = false; w.off(); });
  }
  // ---------- the splash of a hit: whoever is small and stands there goes up, where he stands ----------
  function splash(x, z, S) {
    wash.m.visible = true; const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = S.r * .75; bits.spray('drop', x + Math.sin(a) * r, .1, z + Math.cos(a) * r, 2, WHITE, { speed: .8, up: 5.5, size: .16, life: .6 }); } spray(x, z, 8, { y: .3, up: 7, speed: 1.5 }); nellSfx('splat');
    run(.42, t => { const k = t / .42; wash.m.position.set(x, .06, z); wash.m.scale.setScalar(S.r * (.35 + .75 * out(k))); wash.u.a.value = .75 * (1 - k); wash.u.time.value = clock * 2;
      crown.m.visible = true; crown.m.position.set(x, .02, z); crown.u.span.value = 6.28319; crown.u.whole.value = 1; crown.u.gold.value = crown.u.clear.value = 0; crown.u.lean.value = .55; crown.u.r.value = S.r * (.22 + .78 * out(k)); crown.u.high.value = SPLASH.crown * Math.min(1, t / .07) * (1 - .55 * k); crown.u.a.value = 1 - soft((k - .45) / .55); crown.u.time.value = clock; }, () => { wash.off(); crown.off(); });
    let up = 0; for (const e of foes(S.r + 8)) if (Math.hypot(at(e).x - x, at(e).z - z) - size(e) < S.r && flies(e, S)) { e.stun = Math.max(e.stun || 0, SPLASH.stun); toss(e, SPLASH.high, SPLASH.seconds, S); up++; } return up;
  }
  // drops that run off a soaked blade
  const tip = new THREE.Vector3();
  return {
    heal, surge, wave, splash, hit, bits, get giant() { return !!big; }, blow, more: e => flying.get(e)?.more || 0,
    drip(where, dt) { if (Math.random() < dt * 26) { where(tip); bits.spray('drop', tip.x, Math.max(.1, tip.y), tip.z, 1, WHITE, { speed: .4, up: .3, size: .075, life: .5, spread: .08 }); } },
    light(x, y, z, n = 8) { bits.spray('wisp', x, y, z, n, ['#5fefff', '#a3ffff', '#ffffff'], { speed: 1.2, up: 2, size: .14, life: .9, pull: -.5, spread: .35 }); },
    // the moment the wave lands: how fast the fight runs in this picture (1 = as always). dt = real seconds. js/game/start.js asks, the camera doesn't
    still(dt) { if (!(stop > 0)) return 1; stop -= dt; return SURGE.land.crawl; }, get stopped() { return stop > 0; },
    step(dt) {
      clock += dt; for (const [e, q] of flying) if ((q.t -= dt) <= 0 || e.dead) flying.delete(e);
      if (rain > 0) { rain -= dt; const k = Math.min(1, rain); for (let i = 0; i < 4; i++) if (Math.random() < k) { const a = Math.random() * 6.283, l = 3 + Math.sqrt(Math.random()) * 9; if (Math.hypot(P.x + Math.sin(a) * l - O.eye.position.x, P.z + Math.cos(a) * l - O.eye.position.z) > 4) bits.spray('drop', P.x + Math.sin(a) * l, 7.5, P.z + Math.cos(a) * l, 1, ['#e6ffff', '#a9e6f5'], { speed: .3, up: -5, size: .085, life: .8 }); } }
      for (let i = live.length - 1; i >= 0; i--) { const p = live[i]; p.t += dt; p.step(Math.min(p.t, p.long)); if (p.t >= p.long) { live.splice(i, 1); p.end(); } } bits.update(dt);
    },
    // SPEED: every shape is drawn once behind the loading screen (they wait at y = -60), after that only what is in use
    rest() { if (!rested) { rested = true; looks.rest(); } }, get rested() { return rested; }, warm() { for (const k of ['drop', 'wisp']) bits.spray(k, P.x, -50, P.z, 1, '#fff', { speed: 0, up: 0, pull: 0, life: 60, floor: -99 }); bits.update(0); },
    clear() { for (const p of live.splice(0)) p.end(); flying.clear(); rain = stop = 0; bits.clear(); }, sfx, num,
  };
}
