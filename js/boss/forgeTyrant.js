// THE FORGE TYRANT, Ember Depths boss. Plan: docs/design/BOSSES.md (fire boss). Numbers: js/data/bossKits.js (emberTyrant).
//  Q Magma Lob (molten blobs that leave burning puddles) · W Flame Sweep (a wide cone of fire)
//  E Floor Eruption (hex tiles glow in a pattern, then turn to lava) · R Cataclysm (lava spirals in until a few safe tiles remain)
//  Phase 3 Ember Rain (meteors everywhere, he moves faster).
//  Free hits: every move heats him up; at full heat he overheats, vents steam and cools to rock for a few seconds.
//  Signature trick: lure him over a steam vent while he is hot and he cools early.
// Rules only here. Looks go through `looks` (js/boss/bossStandIns.js); the lava floor is js/boss/forgeProps.js.
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show

export function createForgeTyrant(env) {
  const K = BOSS_KITS.emberTyrant;
  const { looks, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, pendingR = false, floor = null, heatWarned = false, rainT = 0, lavaTick = 0, onLava = -1, offLava = 0;
  const blobs = [], puddles = [], meteors = [];

  const P = () => env.player.position;
  const scale = () => boss?.def?.specialScale ?? 1;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const play = (id, x, z, o) => looks.play(id, x, z, o);
  const getFloor = () => (floor ??= env.makeFloor());
  // where the magma leaves him: above his head, or the furnace door of the new model (mouth: [height, metres in front])
  function mouthOf(e, tx, tz) {
    const { x, z } = e.g.position, m = e.def.sculpt?.mouth;
    if (!m) return { x: x + (tx - x) * .1, y: 5.5, z: z + (tz - z) * .1 };
    return { x: x + Math.sin(e.g.rotation.y) * m[1], y: m[0], z: z + Math.cos(e.g.rotation.y) * m[1] };
  }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.heat = 0;
    e.exposedMul = K.freeHits.damageTaken;
    e.cds = { Q: 2.5, W: 4, E: 6, R: 99 };
    pendingR = false; heatWarned = false; rainT = 2; getFloor(); enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) {
    const e = boss; if (!e || n === e.phase) return;
    e.phase = n;
    if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
    if (K.R.castAtPhase.includes(n)) pendingR = true;
  }
  function checkPhase() {
    const f = boss.hp / boss.max;
    if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2);
    if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3);
  }

  // ---------- heat: the free-hits clock ----------
  function addHeat(e, v) {
    e.heat = Math.min(K.heat.max, e.heat + v);
    if (!heatWarned && e.heat >= K.heat.warnAt) { heatWarned = true; toast("He's running hot. Lure him over a steam vent"); }
  }
  function cool(e, seconds, text) {
    e.heat = 0; heatWarned = false; e.act = null; e.slam = null; e.face = null; cue(e, 'overheat');
    e.stun = Math.max(e.stun, seconds); e.gcd = seconds + K.pause[ph()];
    e.exposed = Math.max(e.exposed, seconds); looks.shine(K.freeHits.look, actorOf(e), seconds);
    play(K.heat.look.steam, e.g.position.x, e.g.position.z, { overrides: { duration: Math.min(2.4, seconds) } });
    sfx('frostMist'); sfx('freeHits'); banner(text);
  }

  // ---------- the moves ----------
  function begin(kind) {
    const e = boss, p = P(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase;
    const cd = s => s * K.cooldownScale[ph()];
    cue(e, kind, K[kind].windup);
    if (kind === 'Q') {
      const q = K.Q, n = q.blobs[ph()];
      for (let i = 0; i < n; i++) {
        let tx = p.x, tz = p.z;
        if (i > 0) { const a = rand(0, Math.PI * 2), r = rand(1.2, q.spread); tx += Math.cos(a) * r; tz += Math.sin(a) * r; }
        if (!env.canStand(tx, tz)) { tx = p.x; tz = p.z; }
        const delay = i * .14, warn = q.warnSeconds + delay;
        looks.warnCircle(q.look.warn, tx, tz, q.radiusM, warn, lvl);
        const flight = Math.min(1.1, warn);
        looks.add(null, warn - flight + .01, null, () => play(q.look.shot, tx, tz, { overrides: { from: mouthOf(e, tx, tz), duration: flight } }));
        blobs.push({ x: tx, z: tz, t: warn });
      }
      sfx('swing'); e.swing = .25;
      e.act = { kind, t: 0, end: .7 }; e.face = Math.atan2(p.x - x, p.z - z);
      e.cds.Q = cd(q.cooldown); addHeat(e, q.heat);
    } else if (kind === 'W') {
      const w = K.W, ang = Math.atan2(p.x - x, p.z - z);
      play(w.look.warn, x, z, { facing: ang, level: lvl, overrides: { shape: 'cone', length: w.range, span: w.spanDeg * Math.PI / 180, duration: w.windup } });
      e.slam = { t: 0, time: w.windup };          // troll stand-in: wind-up pose
      e.act = { kind, t: 0, ang, x, z, fired: false };
      e.face = ang; e.cds.W = cd(w.cooldown); addHeat(e, w.heat);
    } else if (kind === 'E') {
      const k = K.E, F = getFloor(), t0 = F.now(), warn = k.warnSeconds[ph()];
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
        if (lava) F.schedule(i, t0, warn, k.lavaSeconds);
      });
      sfx('telegraph'); toast('Tiles are glowing. Stand on the dark ones');
      e.act = { kind, t: 0, end: .8 }; e.swing = .25; e.cds.E = cd(k.cooldown); addHeat(e, k.heat);
    } else if (kind === 'R') {
      const r = K.R, F = getFloor(), t0 = F.now(); pendingR = false;
      sfx('roar'); banner('Cataclysm. Get to a blue tile'); env.shake(.3);
      looks.mood.play(r.look.mood, [.2, .04, .01], .45, .5, r.spiralSeconds + r.holdSeconds, 1);
      // safe tiles: a few near the middle, not next to each other
      const cx = K.floor.x, cz = K.floor.z, byDist = F.tiles.map((t, i) => ({ i, d: Math.hypot(t.x - cx, t.z - cz) })).sort((a, b) => a.d - b.d);
      const safe = [];
      for (const c of byDist.slice(0, 19).sort(() => rand(-1, 1))) {
        if (safe.length >= r.safeTiles) break;
        const t = F.tiles[c.i]; if (safe.some(j => dist(F.tiles[j].x, F.tiles[j].z, t.x, t.z) < K.floor.tile * 2.6)) continue;
        safe.push(c.i);
      }
      for (const i of safe) {
        play(r.look.safe, F.tiles[i].x, F.tiles[i].z, { overrides: { radius: K.floor.tile * .72, duration: r.spiralSeconds + r.warnSeconds + r.holdSeconds } });
        F.markSafe(i, t0, r.spiralSeconds + r.warnSeconds + r.holdSeconds);   // the whole hex glows cyan too
      }
      // spiral from the outside in: order by distance (outer first), then by angle
      const order = F.tiles.map((t, i) => ({ i, d: Math.hypot(t.x - cx, t.z - cz), a: Math.atan2(t.z - cz, t.x - cx) }))
        .filter(o => !safe.includes(o.i)).sort((p, q) => (q.d + q.a * .35) - (p.d + p.a * .35));
      order.forEach((o, n) => F.schedule(o.i, t0 + n / order.length * r.spiralSeconds, r.warnSeconds, r.spiralSeconds * (1 - n / order.length) + r.holdSeconds));
      // GRAPHICS: the final live tile ignites after the boss has left his casting pose.
      // Read the floor's actual timestamp, including any change in the number of tiles.
      const last=F.tiles[order.at(-1)?.i];
      if(last) {
        const delay=last.lavaAt-t0;
        play(r.look.charge,last.x,last.z,{overrides:{duration:delay,radius:K.floor.tile}});
        looks.add(null,delay,null,()=>play(r.look.impact,last.x,last.z));
      }
      e.act = { kind, t: 0, end: 1.2 }; e.swing = .25; e.cds.R = r.cooldown; addHeat(e, r.heat);
    }
  }
  function finish(e) { e.act = null; e.face = null; e.gcd = K.pause[ph()]; }

  function runAct(e, p, dt) {
    const a = e.act, pp = P(); a.t += dt;
    if (a.kind === 'W') {
      const w = K.W;
      if (e.slam) e.slam.t = a.t;
      if (!a.fired && a.t >= w.windup) {
        a.fired = true; e.slam = null; sfx('slam'); env.shake(.25);
        play(w.look.fire, a.x, a.z, { facing: a.ang, level: e.phase, overrides: { radius: w.range, span: w.spanDeg * Math.PI / 180 } });
        const dx = pp.x - a.x, dz = pp.z - a.z, d = Math.hypot(dx, dz);
        let da = Math.atan2(dx, dz) - a.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        if (d < w.range && Math.abs(da) < w.spanDeg * Math.PI / 360 && !env.st.dodge) env.hurt(dmg(w.damage + ph() * w.damagePerPhase));
      }
      if (a.t >= w.windup + .6) finish(e);
      return false;
    }
    if (a.t >= (a.end ?? .5)) finish(e);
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
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt);
    checkPhase();
    if (e.phase >= 3) { if (e.stun <= 0) addHeat(e, K.heat.perSecondPhase3 * dt); if (e.cds.R <= 0 && !pendingR && !e.act) pendingR = true; }
    if (e.heat >= K.heat.max && e.stun <= 0) { cool(e, K.heat.overheatSeconds, 'Overheated. Crack him open'); return false; }
    // signature trick: a hot Tyrant walking over a steam vent cools at once
    if (e.heat >= K.vent.minHeat && e.stun <= 0) {
      const v = env.vents().find(v => dist(v.x, v.z, e.g.position.x, e.g.position.z) < K.vent.radiusM);
      if (v) { play(K.heat.look.steam, v.x, v.z); cool(e, K.vent.coolSeconds, 'Cooled by the vent. Break him'); return false; }
    }
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0) return false;   // NEW LOOKS: he roars before he comes for you
    if (e.gcd <= 0) { const m = choose(e, d); if (m) { begin(m); return false; } }
    if (env.st.jump) return false;
    if (d < K.melee.reach && e.melee <= 0) { e.melee = K.melee.cooldown; e.swing = .25; env.hurt(dmg(K.melee.damage)); return false; }
    if (d > K.melee.reach * .9) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  function update(dt) {
    looks.update(dt); floor?.update(dt);
    if (!boss || boss.dead) return;
    const pp = P(), q = K.Q;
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
    // phase 3 ember rain
    if (boss.phase >= K.emberRain.fromPhase) {
      const r = K.emberRain; rainT -= dt;
      if (rainT <= 0) {
        rainT = r.every;
        let tx, tz;
        if (rand(0, 1) < r.aimed) { tx = pp.x + rand(-1, 1); tz = pp.z + rand(-1, 1); }
        else { const t = F.tiles[Math.floor(rand(0, F.tiles.length - .001))]; tx = t.x; tz = t.z; }
        looks.warnCircle(r.look.warn, tx, tz, r.radiusM, r.warnSeconds, 3);
        looks.add(null, .01, null, () => play(r.look.shot, tx, tz, { overrides: { from: { x: tx + 3, y: 22, z: tz - 6 }, duration: r.warnSeconds } }));
        meteors.push({ x: tx, z: tz, t: r.warnSeconds });
      }
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i]; m.t -= dt; if (m.t > 0) continue; meteors.splice(i, 1);
      play(K.emberRain.look.blast, m.x, m.z, { level: 3 }); sfx('slam');
      if (dist(pp.x, pp.z, m.x, m.z) < K.emberRain.radiusM) env.hurt(dmg(K.emberRain.damage));
    }
  }

  function constrain() {}
  function clear() {
    blobs.length = puddles.length = meteors.length = 0; looks.clear(); floor?.clear(); pendingR = false; onLava = -1;
    if (boss) { boss.act = null; boss.face = null; boss.slam = null; }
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
      if (boss.act) { boss.slam = null; finish(boss); }
      boss.stun = 0; boss.gcd = 0; begin(kind);
    },
    setAi(on) { ai = on; }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
  };

  return { start, think, update, constrain, clear, test, get boss() { return boss; }, get floor() { return floor; } };
}
