// THE FORGE TYRANT, Ember Depths boss. Plan: docs/design/BOSSES.md (fire boss). Numbers: js/data/bossKits.js + js/data/bossFair.js (emberTyrant).
//  Q Magma Lob (molten blobs that leave burning puddles) · W Flame Sweep (a wide cone of fire)
//  E Floor Eruption (hex tiles glow in a pattern, then turn to lava) · R Cataclysm (lava spirals in until a few safe tiles remain)
//  Phase 3 Ember Rain (meteors everywhere, he moves faster).
//  Free hits: every move heats him up; at full heat he overheats, vents steam and cools to rock for a few seconds.
//  Signature trick: lure him over a steam vent while he is hot and he cools early.
// Rules only here. Looks go through `looks` (js/boss/bossStandIns.js); the lava floor is js/boss/forgeProps.js.
// CO-OP: like js/boss/drownedCaptain.js. share() does it here and tells the friend's browser, which plays it with mirror(). Both
// browsers have the same floor (same tiles, same order), so a pattern travels as a list of tile numbers.
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show
import { createStrings, createSwings } from './strings.js';   // FAIR FIGHTS
import { FAIR } from '../data/bossFair.js';

export function createForgeTyrant(env) {
  const K = BOSS_KITS.emberTyrant;
  const { looks, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, mirrored = false, pendingR = false, floor = null, heatWarned = false, rainT = 0, lavaTick = 0, onLava = -1, offLava = 0, rained = 0;
  const blobs = [], puddles = [], meteors = [], sweeps = [], was = new Map();   // was = where each hero stood a moment ago (for the rain)

  const P = () => env.player.position;
  // the hero he is after ({ x, z, jump }) and every hero still standing
  const me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const scale = () => boss?.def?.specialScale ?? 1;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const r2 = v => Math.round(v * 100) / 100;
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const play = (id, x, z, o) => looks.play(id, x, z, o);
  const getFloor = () => (floor ??= env.makeFloor());
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  // where the magma leaves him: above his head, or the furnace door of the new model (mouth: [height, metres in front])
  function mouthOf(e, tx, tz) {
    const { x, z } = e.g.position, m = e.def.sculpt?.mouth;
    if (!m) return { x: x + (tx - x) * .1, y: 5.5, z: z + (tz - z) * .1 };
    return { x: x + Math.sin(e.g.rotation.y) * m[1], y: m[0], z: z + Math.cos(e.g.rotation.y) * m[1] };
  }

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) { boss.phase = n; if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]); },
    swing(...a) { swings.show(...a, boss.phase); },
    hot() { toast("He's running hot. Lure him over a steam vent"); },
    cool(seconds, text, x, z) {   // x, z = the vent that did it (null = he overheated by himself)
      const e = boss;
      sweeps.length = 0; swings.clear(); cue(e, 'overheat');
      if (x !== null) play(K.heat.look.steam, x, z);
      e.stun = Math.max(e.stun, seconds); e.exposed = Math.max(e.exposed, seconds); looks.shine(K.freeHits.look, actorOf(e), seconds);
      play(K.heat.look.steam, e.g.position.x, e.g.position.z, { overrides: { duration: Math.min(2.4, seconds) } });
      sfx('frostMist'); sfx('freeHits'); banner(text);
    },
    lob(list) {   // [x, z, seconds until it lands]
      const q = K.Q, e = boss, lvl = e.phase;
      for (const [tx, tz, warn] of list) {
        looks.warnCircle(q.look.warn, tx, tz, q.radiusM, warn, lvl);
        const flight = Math.min(1.1, warn);
        looks.add(null, warn - flight + .01, null, () => { if (boss) play(q.look.shot, tx, tz, { overrides: { from: mouthOf(e, tx, tz), duration: flight } }); });
        blobs.push({ x: tx, z: tz, t: warn });
      }
      sfx('swing'); e.swing = .25;
    },
    sweep(x, z, ang, windup) {
      const w = K.W;
      play(w.look.warn, x, z, { facing: ang, level: boss.phase, overrides: { shape: 'cone', length: w.range, span: w.spanDeg * Math.PI / 180, duration: windup } });
      boss.slam = { t: 0, time: windup };          // old model: wind-up pose
      sweeps.push({ x, z, ang, t: windup, windup });
    },
    tiles(list, wait, warn, lava, more) { const F = getFloor(), t0 = F.now() + wait; for (const i of list) F.schedule(i, t0, warn, lava); if (more) return; sfx('telegraph'); toast('Tiles are glowing. Stand on the dark ones'); boss.swing = .25; },
    cataclysm(safe) {
      const r = K.R, F = getFloor(), t0 = F.now(), cx = K.floor.x, cz = K.floor.z, all = r.spiralSeconds + r.warnSeconds + r.holdSeconds;
      sfx('roar'); banner('Cataclysm. Get to a blue tile'); env.shake(.3); boss.swing = .25;
      looks.mood.play(r.look.mood, [.2, .04, .01], .45, .5, r.spiralSeconds + r.holdSeconds, 1);
      for (const i of safe) {
        play(r.look.safe, F.tiles[i].x, F.tiles[i].z, { overrides: { radius: K.floor.tile * .72, duration: all } });
        F.markSafe(i, t0, all);   // the whole hex glows cyan too
      }
      // spiral from the outside in: order by distance (outer first), then by angle
      const order = F.tiles.map((t, i) => ({ i, d: Math.hypot(t.x - cx, t.z - cz), a: Math.atan2(t.z - cz, t.x - cx) }))
        .filter(o => !safe.includes(o.i)).sort((p, q) => (q.d + q.a * .35) - (p.d + p.a * .35));
      order.forEach((o, n) => F.schedule(o.i, t0 + n / order.length * r.spiralSeconds, r.warnSeconds, r.spiralSeconds * (1 - n / order.length) + r.holdSeconds));
      // GRAPHICS: the final live tile ignites after the boss has left his casting pose.
      // Read the floor's actual timestamp, including any change in the number of tiles.
      const last = F.tiles[order.at(-1)?.i];
      if (last) {
        const delay = last.lavaAt - t0;
        play(r.look.charge, last.x, last.z, { overrides: { duration: delay, radius: K.floor.tile } });
        looks.add(null, delay, null, () => play(r.look.impact, last.x, last.z));
      }
    },
    meteor(tx, tz) {
      const r = K.emberRain;
      looks.warnCircle(r.look.warn, tx, tz, r.radiusM, r.warnSeconds, 3);
      looks.add(null, .01, null, () => play(r.look.shot, tx, tz, { overrides: { from: { x: tx + 3, y: 22, z: tz - 6 }, duration: r.warnSeconds } }));
      meteors.push({ x: tx, z: tz, t: r.warnSeconds });
    },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.heat = 0;
    e.exposedMul = K.freeHits.damageTaken; e.warns = S.on;
    e.cds = { Q: 2.5, W: 4, E: 6, R: 99 };
    pendingR = false; mirrored = false; heatWarned = false; rainT = 2; S.clear(); getFloor(); enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) {
    const e = boss; if (!e || n === e.phase) return;
    if (K.R.castAtPhase.includes(n)) pendingR = true;
    share('phase', n);
  }
  function checkPhase() {
    const f = boss.hp / boss.max;
    if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2);
    if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3);
  }

  // ---------- heat: the free-hits clock ----------
  function addHeat(e, v) {
    e.heat = Math.min(K.heat.max, e.heat + v);
    if (!heatWarned && e.heat >= K.heat.warnAt) { heatWarned = true; share('hot'); }
  }
  function cool(e, seconds, text, vent) {
    e.heat = 0; heatWarned = false; e.act = null; e.slam = null; e.face = null; S.clear(); e.rest = 0;
    share('cool', seconds, text, vent ? vent.x : null, vent ? vent.z : null);
    e.gcd = seconds + K.pause[ph()];
  }

  // ---------- the moves ----------
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = r2(e.g.position.x), z = r2(e.g.position.z), ang = Math.atan2(p.x - x, p.z - z);
    const cd = s => s * K.cooldownScale[ph()];
    const windup = kind === 'melee' ? (again ? K.melee.again : K.melee.windup) : again && K[kind].again || K[kind].windup;
    share('cue', kind, windup);
    if (kind === 'melee') {
      const a = swings.aim(e, p, again).map(r2); share('swing', ...a);
      e.act = { kind, t: 0, x: a[0], z: a[1], windup }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, n = q.blobs[ph()], list = [], d = dist(x, z, p.x, p.z) || 1, ux = (p.x - x) / d, uz = (p.z - z) / d;
      for (let i = 0; i < n; i++) {
        let tx = p.x, tz = p.z, wait = i * .14;
        if (q.walk) { const s = (i - Math.floor((n - 1) / 2)) * q.walk.step * 1.6; tx += ux * s; tz += uz * s; wait = i * q.walk.every; }   // FAIR FIGHTS: a line that walks toward you and past you
        else if (i > 0) { const a = rand(0, Math.PI * 2), r = rand(1.2, q.spread); tx += Math.cos(a) * r; tz += Math.sin(a) * r; }
        if (!env.canStand(tx, tz)) { if (q.walk && s0(tx, tz, x, z)) continue; tx = p.x; tz = p.z; }
        list.push([r2(tx), r2(tz), r2(q.warnSeconds + wait)]);
      }
      for (const h of heroes()) if (dist(h.x, h.z, p.x, p.z) > 4) list.push([r2(h.x), r2(h.z), q.warnSeconds]);   // CO-OP: one for the other hero
      share('lob', list);
      e.act = { kind, t: 0, end: .7 }; e.face = ang;
      e.cds.Q = cd(q.cooldown); addHeat(e, q.heat);
    } else if (kind === 'W') {
      const w = K.W;
      share('sweep', x, z, r2(ang), windup);
      e.act = { kind, t: 0, ang, x, z, windup, end: windup + (S.busy ? .3 : .6) };
      e.face = ang; e.cds.W = cd(w.cooldown); addHeat(e, w.heat);
    } else if (kind === 'E') {
      const k = K.E, F = getFloor(), warn = k.warnSeconds[ph()], hot = [], rest = [];
      const pattern = ['rings', 'stripes', 'checker', 'halves'][Math.floor(rand(0, 3.999))];
      const flip = rand(0, 1) < .5, cx = K.floor.x, cz = K.floor.z;
      F.tiles.forEach((tile, i) => {
        const d = Math.hypot(tile.x - cx, tile.z - cz) / K.floor.tile;
        let lava;
        if (pattern === 'rings') lava = Math.floor(d / 1.6) % 2 === 0;
        else if (pattern === 'stripes') lava = ((tile.q % 2) + 2) % 2 === 0;
        else if (pattern === 'checker') lava = ((tile.q - tile.s) % 3 + 3) % 3 !== 0;
        else lava = tile.x * (flip ? 1 : -1) + tile.z * .4 > 0;
        if (flip && pattern !== 'halves') lava = !lava;
        (lava ? hot : rest).push(i);
      });
      share('tiles', hot, 0, warn, k.lavaSeconds, false);
      // FAIR FIGHTS: then the tiles that were safe light too. There is time to step across: the first ones are cold before these burn.
      if (k.second && e.phase >= k.second.fromPhase) share('tiles', rest, r2(warn + k.lavaSeconds + .7 - k.second.warnSeconds), k.second.warnSeconds, k.lavaSeconds, true);
      e.act = { kind, t: 0, end: .8 }; e.cds.E = cd(k.cooldown); addHeat(e, k.heat);
    } else if (kind === 'R') {
      const r = K.R, F = getFloor(); pendingR = false;
      // safe tiles: a few near the middle, not next to each other
      const cx = K.floor.x, cz = K.floor.z, byDist = F.tiles.map((t, i) => ({ i, d: Math.hypot(t.x - cx, t.z - cz) })).sort((a, b) => a.d - b.d);
      const safe = [];
      for (const c of byDist.slice(0, 19).sort(() => rand(-1, 1))) {
        if (safe.length >= r.safeTiles) break;
        const t = F.tiles[c.i]; if (safe.some(j => dist(F.tiles[j].x, F.tiles[j].z, t.x, t.z) < K.floor.tile * 2.6)) continue;
        safe.push(c.i);
      }
      share('cataclysm', safe);
      e.act = { kind, t: 0, end: 1.2 }; e.cds.R = r.cooldown; addHeat(e, r.heat);
    }
  }
  const s0 = (x, z, bx, bz) => { const p = prey(); return dist(x, z, bx, bz) > dist(p.x, p.z, bx, bz) + 1; };   // the line runs off the floor behind the hero: leave that blob out
  function finish(e) { e.act = null; e.face = null; S.over(e, ph()); }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' && a.t < a.windup) swings.walk(a, p, dt);
    if (a.t >= (a.kind === 'melee' ? a.windup + .22 : a.end ?? .5)) finish(e);
    return false;
  }

  function choose(e, d) {
    const c = e.cds;
    if (pendingR) return 'R';
    if (c.E <= 0) return 'E';
    if (d < K.W.range * .85 && c.W <= 0) return 'W';
    if (d < K.Q.range && c.Q <= 0) return 'Q';
    return null;
  }

  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;   // ENTRANCE: js/boss/entrance.js has him
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt);
    checkPhase();
    if (e.phase >= 3) { if (e.stun <= 0) addHeat(e, K.heat.perSecondPhase3 * dt); if (e.cds.R <= 0 && !pendingR && !e.act) pendingR = true; }
    if (e.heat >= K.heat.max && e.stun <= 0) { cool(e, K.heat.overheatSeconds, 'Overheated. Crack him open'); return false; }
    // signature trick: a hot Tyrant walking over a steam vent cools at once
    if (e.heat >= K.vent.minHeat && e.stun <= 0) {
      const v = env.vents().find(v => dist(v.x, v.z, e.g.position.x, e.g.position.z) < K.vent.radiusM);
      if (v) { cool(e, K.vent.coolSeconds, 'Cooled by the vent. Break him', v); return false; }
    }
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0) return false;   // NEW LOOKS: he roars before he comes for you
    if ((e.rest -= dt) > 0) return false;   // FAIR FIGHTS: his string is over, your turn
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { S.lead(m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && (!S.on || e.gcd <= 0)) {
      if (S.on) { S.lead('melee', ph()); begin('melee'); return false; }
      e.melee = K.melee.cooldown; e.swing = .25; if (env.strike) env.strike(e, dmg(K.melee.damage)); else env.hurt(dmg(K.melee.damage)); return false;
    }
    if (d > K.melee.reach * .9) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  function update(dt) {
    looks.update(dt); floor?.update(dt);
    if (!boss || boss.dead) return;
    const pp = P(), q = K.Q, w = K.W;
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    swings.update(dt, () => dmg(K.melee.damage));
    for (let i = sweeps.length - 1; i >= 0; i--) {
      const s = sweeps[i]; s.t -= dt; if (boss.slam) boss.slam.t = s.windup - s.t; if (s.t > 0) continue; sweeps.splice(i, 1);
      boss.slam = null; sfx('slam'); env.shake(.25);
      play(w.look.fire, s.x, s.z, { facing: s.ang, level: boss.phase, overrides: { radius: w.range, span: w.spanDeg * Math.PI / 180 } });
      const dx = pp.x - s.x, dz = pp.z - s.z, d = Math.hypot(dx, dz);
      let da = Math.atan2(dx, dz) - s.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (d < w.range && Math.abs(da) < w.spanDeg * Math.PI / 360 && !env.st.dodge) env.hurt(dmg(w.damage + ph() * w.damagePerPhase));
    }
    for (let i = blobs.length - 1; i >= 0; i--) {
      const b = blobs[i]; b.t -= dt; if (b.t > 0) continue; blobs.splice(i, 1);
      play(q.look.splash, b.x, b.z, { level: boss.phase }); sfx('slam');
      if (dist(pp.x, pp.z, b.x, b.z) < q.radiusM && !env.st.jump) env.hurt(dmg(q.damage));
      play(q.look.puddle, b.x, b.z, { overrides: { duration: q.puddleSeconds, radius: q.puddleRadiusM } });
      puddles.push({ x: b.x, z: b.z, t: q.puddleSeconds, tick: 0 });
    }
    for (let i = puddles.length - 1; i >= 0; i--) {
      const u = puddles[i]; u.t -= dt; if (u.t <= 0) { puddles.splice(i, 1); continue; }
      if (dist(pp.x, pp.z, u.x, u.z) < q.puddleRadiusM && !env.st.jump) { u.tick -= dt; if (u.tick <= 0) { u.tick = .5; env.hurt(dmg(q.puddleDps * .5)); } } else u.tick = 0;
    }
    // lava tiles
    const F = getFloor(), tile = F.tileAt(pp.x, pp.z);
    if (F.isLava(tile) && !env.st.jump) {
      const k = F.tiles[tile].until - F.tiles[tile].lavaAt > K.E.lavaSeconds + .5 ? K.R : K.E;   // Cataclysm tiles hurt a little more
      // the big hit comes once, when you first touch lava; after that it ticks. (It used to hit in full on every new tile,
      // so running out cost more than standing still.)
      if (onLava < 0) { lavaTick = .5; env.hurt(dmg(k.touchDamage)); }
      else { lavaTick -= dt; if (lavaTick <= 0) { lavaTick = .5; env.hurt(dmg(k.tickDamage)); } }
      onLava = tile; offLava = 0;
    } else if (onLava >= 0 && (offLava += dt) > .3) onLava = -1;   // the seams between tiles don't count as leaving
    // phase 3 ember rain (the host says where)
    if (!mirrored && !boss.entering && boss.phase >= K.emberRain.fromPhase) {
      const r = K.emberRain, all = heroes(); rainT -= dt;
      if (rainT <= 0) {
        rainT = r.every; rained++;
        let tx, tz; const h = all[Math.floor(rand(0, all.length - .001))];
        if (h && r.leadSeconds ? rained % 2 : rand(0, 1) < r.aimed) {
          const o = was.get(h.me || h === me ? 'me' : 'friend'), run = r.leadSeconds && o ? r.leadSeconds / o.dt : 0;   // where the hero is running to
          tx = h.x + (o ? (h.x - o.x) * run : 0) + rand(-.6, .6); tz = h.z + (o ? (h.z - o.z) * run : 0) + rand(-.6, .6);
          if (!env.canStand(tx, tz)) { tx = h.x; tz = h.z; }
        }
        else { const t = F.tiles[Math.floor(rand(0, F.tiles.length - .001))]; tx = t.x; tz = t.z; }
        share('meteor', r2(tx), r2(tz));
      }
      for (const h of all) was.set(h.me || h === me ? 'me' : 'friend', { x: h.x, z: h.z, dt });
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i]; m.t -= dt; if (m.t > 0) continue; meteors.splice(i, 1);
      play(K.emberRain.look.blast, m.x, m.z, { level: 3 }); sfx('slam');
      if (dist(pp.x, pp.z, m.x, m.z) < K.emberRain.radiusM) env.hurt(dmg(K.emberRain.damage));
    }
  }

  function constrain() {}
  function clearMoves() { sweeps.length = 0; swings.clear(); S.clear(); if (boss) { boss.act = null; boss.face = null; boss.slam = null; } }
  function clear() {
    clearMoves(); blobs.length = puddles.length = meteors.length = 0; looks.clear(); floor?.clear(); pendingR = false; onLava = -1; was.clear();
    boss = null;
  }

  const test = {
    setPhase(n) {
      if (!boss) return; const e = boss;
      e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01)));
      if (n === 1) e.phase = 1; else { if (e.phase > n) e.phase = n - 1; enterPhase(n); }
      pendingR = false;
    },
    fire(kind) {
      if (!boss || boss.dead) return;
      if (kind === 'overheat') { boss.heat = K.heat.max; return; }
      clearMoves(); boss.stun = 0; boss.gcd = 0; boss.rest = 0; if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
  };

  return { start, think, mirror, update, constrain, clear, test, getFloor, get boss() { return boss; }, get floor() { return floor; } };
}
