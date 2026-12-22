// THE ICE GIANT (Frost Troll), Ice Caverns boss. Plan: docs/design/BOSSES.md. Numbers: js/data/bossKits.js (iceTroll).
//  Q Spike Trail · W Hammer Slam (+ frost mist ring, then his hammer is stuck: free hits) · E Icefall (from phase 2)
//  R Avalanche (ultimate, at 66% and 33%, then on a cooldown) · phase 3 Blizzard (icy crust closes in)
//  Frost Charge when you keep your distance. Signature trick: if he charges into a leftover ice chunk he is stunned.
// Rules live here; everything you see goes through `looks` (js/boss/bossStandIns.js), so the effects can change freely.
// The game passes in `env` (see main.js, "ICE GIANT"): player position, player state, hurt, freeze, knock, canStand,
// groundY, looks, sfx, banner, toast, shake and rand.
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show

export function createIceGiant(env) {
  const K = BOSS_KITS.iceTroll;
  const { looks, sfx, banner, toast, rand } = env;
  const A = K.arena;
  let boss = null, ai = true;
  const mists = [], icicles = [], chunks = [];
  let blizzard = null, crustFx = null, hurtTick = 0, pendingR = false;

  const P = () => env.player.position;
  const scale = () => boss?.def?.specialScale ?? 1;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const grounded = () => !env.st.jump;             // jumping clears ground hits (spikes, crack, mist)
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const playerActor = { get position() { return env.player.position; }, get done() { return false; } };

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null;
    e.exposedMul = K.freeHits.damageTaken;
    e.cds = { Q: 3, W: 4, E: 4, R: 99, charge: 5 };
    pendingR = false; blizzard = null; enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) {
    const e = boss; if (!e || n === e.phase) return;
    e.phase = n;
    if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
    if (K.R.castAtPhase.includes(n)) pendingR = true;
    if (n >= K.blizzard.fromPhase) startBlizzard(); else stopBlizzard();
  }
  function checkPhase() {
    const f = boss.hp / boss.max;
    if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2);
    if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3);
  }
  function startBlizzard() { if (blizzard) return; blizzard = { t: 0 }; crustFx = looks.crust(K.blizzard.look.edge); toast('Ice creeps in from the edges. Stay off it'); }
  function stopBlizzard() { blizzard = null; crustFx?.remove(); crustFx = null; }
  const blizzardRadius = () => { const b = K.blizzard, k = Math.min(1, blizzard.t / b.shrinkSeconds); return b.startRadius + (b.endRadius - b.startRadius) * k; };

  // ---------- free hits ----------
  function expose(e, seconds) { e.exposed = Math.max(e.exposed, seconds); looks.shine(K.freeHits.look, actorOf(e), seconds); }

  // ---------- the moves ----------
  function begin(kind) {
    const e = boss, p = P(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase;
    const ang = Math.atan2(p.x - x, p.z - z);
    const cd = s => s * K.cooldownScale[ph()];
    cue(e, kind, K[kind].windup);
    if (kind === 'Q') {
      const q = K.Q, n = q.trails[ph()], spread = q.spreadDeg * Math.PI / 180;
      const angs = Array.from({ length: n }, (_, i) => ang + (i - (n - 1) / 2) * spread);
      for (const a of angs) { looks.warnLine(q.look.warn, x, z, a, q.lengthM, q.widthM, q.windup, lvl); looks.creep(q.look.creep, x, z, a, q.lengthM, q.windup); }
      e.act = { kind, t: 0, x, z, angs, popped: 0, hit: false, count: Math.floor((q.lengthM - 1.2) / q.spikeEvery) + 1 };
      e.face = ang; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const w = K.W;
      looks.warnCircle(w.look.warn, x, z, w.radiusM, w.windup, lvl);
      looks.runes(w.look.runes, actorOf(e), w.windup, lvl, e.mace?.mace?.userData.core);
      e.slam = { t: 0, time: w.windup };            // drives the troll's slam pose (js/trollMotion.js)
      e.act = { kind, t: 0, x, z, landed: false };
      e.face = ang; e.cds.W = cd(w.cooldown);
    } else if (kind === 'E') {
      const k = K.E, n = Math.max(k.icicles[ph()], 6);
      looks.mood.play(k.look.mood, [.05, .1, .3], .34, .5, 3.2, .8);
      sfx('roar'); toast('Icicles falling. Step out of the shadows');
      for (let i = 0; i < n; i++) {
        let tx, tz;
        if (i < k.aimed) { tx = p.x + rand(-1.2, 1.2); tz = p.z + rand(-1.2, 1.2); }
        else for (let tries = 0; tries < 12; tries++) { const a = rand(0, Math.PI * 2), r = Math.sqrt(rand(0, 1)) * (A.radius - 3);
          tx = A.x + Math.cos(a) * r; tz = A.z + Math.sin(a) * r; if (env.canStand(tx, tz)) break; }
        const time = rand(k.markSeconds[0], k.markSeconds[1]) + i * .12;
        looks.icicle({ mark: k.look.mark, burst: k.look.burst }, tx, tz, k.radiusM, time, lvl);
        icicles.push({ x: tx, z: tz, t: time });
      }
      e.act = { kind, t: 0, end: .9 }; e.swing = .25;
      e.cds.E = cd(k.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pendingR = false;
      sfx('roar'); banner('Avalanche. Find a gold circle'); env.shake(.3);
      looks.mood.play(r.look.mood, [.015, .049, .24], .58, .4, r.windup, 1.2);
      // safe circles: one near you, the others spread around the arena
      const safe = [];
      for (let i = 0; i < r.safeCircles; i++) {
        for (let tries = 0; tries < 30; tries++) {
          const a = rand(0, Math.PI * 2), rr = i === 0 ? rand(3, 5.5) : Math.sqrt(rand(.15, 1)) * (A.radius - 4);
          const sx = (i === 0 ? p.x : A.x) + Math.cos(a) * rr, sz = (i === 0 ? p.z : A.z) + Math.sin(a) * rr;
          if (!env.canStand(sx, sz) || dist(sx, sz, A.x, A.z) > A.radius - 2) continue;
          if (safe.some(s => dist(s.x, s.z, sx, sz) < r.safeRadiusM * 2.4)) continue;
          safe.push({ x: sx, z: sz }); break;
        }
      }
      for (const s of safe) looks.safeCircle(r.look.safe, s.x, s.z, r.safeRadiusM, r.windup, lvl);
      // GRAPHICS: all ground is dangerous except the very same holes used by inSafe.
      looks.play(r.look.warn,A.x,A.z,{overrides:{safe,safeRadius:r.safeRadiusM,radius:A.radius,duration:r.windup}});
      looks.glacier({glacier:r.look.glacier},A.x,A.z,4.5,r.windup,lvl);
      e.act = { kind, t: 0, safe, landed: false, fromX: x, fromZ: z };
      e.cds.R = r.cooldown;
    } else if (kind === 'charge') {
      const c = K.charge;
      looks.warnLine(c.look.warn, x, z, ang, c.lengthM, c.widthM, c.windup, lvl);
      e.act = { kind, t: 0, ang, ux: Math.sin(ang), uz: Math.cos(ang), went: 0, hit: false };
      e.face = ang; e.swing = .25; e.cds.charge = cd(c.cooldown);
    }
  }

  function finish(e) { e.act = null; e.face = null; e.gcd = K.pause[ph()]; }

  // Runs the move in progress. Returns true while the boss moves on its own (the charge).
  function runAct(e, p, dt) {
    const a = e.act, pp = P(); a.t += dt;
    if (a.kind === 'Q') {
      const q = K.Q;
      if (a.t < q.windup) return false;
      const due = Math.min(a.count, Math.floor((a.t - q.windup) / q.spikeDelay) + 1);
      while (a.popped < due) {
        const d = 1.2 + a.popped * q.spikeEvery;
        for (const ang of a.angs) {
          const sx = a.x + Math.sin(ang) * d, sz = a.z + Math.cos(ang) * d;
          looks.spike(q.look.spike, sx, sz, e.phase);
          if (!a.hit && grounded() && dist(pp.x, pp.z, sx, sz) < q.widthM / 2 + .45) { a.hit = true; env.hurt(dmg(q.damage)); env.knock(sx, sz, 2); }
        }
        if (a.popped === 0) e.swing = .25;
        a.popped++;
      }
      if (a.popped >= a.count && a.t > q.windup + a.count * q.spikeDelay + .35) finish(e);
      return false;
    }
    if (a.kind === 'W') {
      const w = K.W;
      if (e.slam) e.slam.t = a.t;
      if (!a.landed && a.t >= w.windup) {
        a.landed = true; env.shake(.45);
        looks.crack(w.look.crack, a.x, a.z, w.radiusM, e.phase);
        if (grounded() && dist(pp.x, pp.z, a.x, a.z) < w.radiusM) { env.hurt(dmg(w.damage + ph() * w.damagePerPhase)); env.knock(a.x, a.z, 3); }
        mists.push({ x: a.x, z: a.z, r: .5, hit: false });
        looks.mistRing(w.look.mist, a.x, a.z, w.mist.speed, w.mist.maxRadius, w.mist.width, e.phase);
        expose(e, w.stuckSeconds);
        toast('His hammer is stuck in the ice. Hit him now');
      }
      if (a.landed && a.t >= w.windup + w.stuckSeconds) { e.slam = null; finish(e); }
      return false;
    }
    if (a.kind === 'E') { if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'R') {
      const r = K.R;
      // leap: up for the first 0.6 s, hang in the sky, then drop next to the glacier as it lands
      const up = Math.min(1, a.t / .6), down = Math.max(0, (a.t - (r.windup - .35)) / .35);
      e.lift = 16 * up * (1 - Math.min(1, down));
      if (!a.moved && a.t > .6) {      // drift over to the landing spot while out of sight
        a.moved = true; const ang = Math.atan2(pp.x - A.x, pp.z - A.z);
        const lx = A.x + Math.sin(ang) * 5.5, lz = A.z + Math.cos(ang) * 5.5;
        if (env.canStand(lx, lz)) { e.g.position.x = p.x = lx; e.g.position.z = p.z = lz; }   // p too: the game writes p back to the boss after this, which used to undo the move
      }
      if (!a.landed && a.t >= r.windup) {
        a.landed = true; e.lift = 0; env.shake(.7); sfx('glacier');
        looks.play(r.look.impact,A.x,A.z);   // GRAPHICS
        const inSafe = a.safe.some(s => dist(pp.x, pp.z, s.x, s.z) < r.safeRadiusM);
        if (!inSafe) { env.hurt(dmg(r.damage)); env.freeze(r.freezeSeconds); looks.frozen(r.look.frozen, playerActor, r.freezeSeconds); }
        e.stun = Math.max(e.stun, r.dizzySeconds);
        looks.dizzy(r.look.dizzy, actorOf(e), r.dizzySeconds);
        expose(e, r.dizzySeconds);
        toast('The fall left him dizzy. Get in close');
        finish(e); e.gcd = r.dizzySeconds + K.pause[ph()];
      }
      return false;
    }
    if (a.kind === 'charge') {
      const c = K.charge;
      if (a.t < c.windup) return false;
      const step = c.speed * dt;
      const nx = e.g.position.x + a.ux * step, nz = e.g.position.z + a.uz * step;
      if (a.went >= c.lengthM || !env.canStand(nx, nz)) { finish(e); return false; }
      p.x += a.ux * step; p.z += a.uz * step; a.went += step;
      if (!a.hit && dist(pp.x, pp.z, nx, nz) < c.widthM / 2 + .6) { a.hit = true; env.hurt(dmg(c.damage)); env.knock(nx, nz, c.knockback); }
      // signature trick: crashing into a leftover ice chunk stuns him
      const ch = chunks.find(k => dist(k.x, k.z, nx, nz) < k.r + 1.3);
      if (ch) {
        shatterChunk(ch); env.shake(.4); sfx('iceCrack');
        e.stun = Math.max(e.stun, K.chunkStun.seconds); looks.dizzy(K.R.look.dizzy, actorOf(e), K.chunkStun.seconds);
        cue(e, null); expose(e, K.chunkStun.seconds); banner('Stunned by the ice. Strike');
        finish(e); e.gcd = K.chunkStun.seconds + K.pause[ph()];
      }
      return true;
    }
    finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds;
    if (pendingR) return 'R';
    if (e.phase >= K.E.fromPhase && c.E <= 0) return 'E';
    if (d < K.W.range && c.W <= 0) return 'W';
    if (d < K.Q.range && c.Q <= 0) return 'Q';
    if (d > K.charge.minRange && c.charge <= 0) return 'charge';
    return null;
  }

  // Called by the game every frame in place of the generic boss brain. Same shape as bossThink in main.js.
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt);
    checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0) return false;   // NEW LOOKS: he roars before he comes for you
    if (e.gcd <= 0) { const m = choose(e, d); if (m) { begin(m); return false; } }
    if (env.st.jump) return false;
    if (d < K.melee.reach && e.melee <= 0) { e.melee = K.melee.cooldown; e.swing = .25; env.hurt(dmg(K.melee.damage)); return false; }
    if (d > K.melee.reach * .9) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  // ---------- hazards that outlive a move (called every frame) ----------
  function shatterChunk(ch) { ch.fx?.remove(); chunks.splice(chunks.indexOf(ch), 1); sfx('shatter'); }
  function update(dt) {
    looks.update(dt);
    const pp = P();
    for (let i = mists.length - 1; i >= 0; i--) {
      const m = mists[i], w = K.W.mist; m.r += w.speed * dt;
      if (!m.hit && grounded() && !env.st.dodge && Math.abs(dist(pp.x, pp.z, m.x, m.z) - m.r) < w.width / 2 + .3) { m.hit = true; env.hurt(dmg(w.damage)); }
      if (m.r > w.maxRadius) mists.splice(i, 1);
    }
    for (let i = icicles.length - 1; i >= 0; i--) {
      const c = icicles[i]; c.t -= dt; if (c.t > 0) continue;
      icicles.splice(i, 1); const k = K.E;
      if (dist(pp.x, pp.z, c.x, c.z) < k.radiusM) env.hurt(dmg(k.damage));
      const ch = { x: c.x, z: c.z, r: k.chunkRadiusM, t: k.chunkSeconds };
      ch.fx = looks.chunk(k.look.chunk, c.x, c.z, k.chunkRadiusM, k.chunkSeconds, boss?.phase || 2);
      chunks.push(ch);
    }
    for (let i = chunks.length - 1; i >= 0; i--) { const ch = chunks[i]; ch.t -= dt; if (ch.t <= 0) chunks.splice(i, 1); }
    if (blizzard && boss && !boss.dead) {
      blizzard.t += dt; const r = blizzardRadius();
      crustFx?.set(A.x, A.z, r, dt, Math.min(1, blizzard.t / 1.5));
      if (dist(pp.x, pp.z, A.x, A.z) > r) { hurtTick += dt; if (hurtTick >= .5) { env.hurt(dmg(K.blizzard.damagePerSecond * hurtTick)); hurtTick = 0; } }
      else hurtTick = 0;
    }
  }

  // Ice chunks block the player: push them out (called after the player moves).
  function constrain(p) {
    for (const ch of chunks) {
      const dx = p.x - ch.x, dz = p.z - ch.z, d = Math.hypot(dx, dz), min = ch.r + .45;
      if (d < min && d > 1e-4) { p.x = ch.x + dx / d * min; p.z = ch.z + dz / d * min; }
    }
  }

  function clear() {
    mists.length = icicles.length = chunks.length = 0; stopBlizzard(); looks.clear(); pendingR = false;
    if (boss) { boss.lift = 0; boss.act = null; boss.slam = null; boss.face = null; }
    boss = null;
  }

  // ---------- boss test mode helpers ----------
  const test = {
    setPhase(n) {
      if (!boss) return; const e = boss;
      const top = n === 1 ? 1 : K.phases.at[n - 2] - .01;
      e.hp = Math.max(1, Math.round(e.max * top));
      if (n === 1) { e.phase = 1; stopBlizzard(); pendingR = false; } else { if (e.phase > n) e.phase = n - 1; enterPhase(n); pendingR = false; }
    },
    fire(kind) { if (!boss || boss.dead) return; if (boss.act) { boss.slam = null; boss.lift = 0; finish(boss); } boss.stun = 0; boss.gcd = 0; begin(kind); },
    setAi(on) { ai = on; }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
    skipBlizzard(sec) { if (blizzard) blizzard.t += sec; },   // for automated checks
  };

  return { start, think, update, constrain, clear, test, get boss() { return boss; } };
}
