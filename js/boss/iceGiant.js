// THE ICE GIANT (Frost Troll), Ice Caverns boss. Plan: docs/design/BOSSES.md. Numbers: js/data/bossKits.js + js/data/bossFair.js (iceTroll).
//  Q Spike Trail · W Hammer Slam (+ frost mist ring, then his hammer is stuck: free hits) · E Icefall (from phase 2)
//  R Avalanche (ultimate, at 66% and 33%, then on a cooldown) · phase 3 Blizzard (icy crust closes in)
//  Frost Charge when you keep your distance. Signature trick: if he charges into a leftover ice chunk he is stunned.
// Rules live here; everything you see goes through `looks` (js/boss/bossStandIns.js), so the effects can change freely.
// The game passes in `env` (js/game/bossBrains.js): player position, player state, hurt, freeze, knock, canStand,
// groundY, looks, sfx, banner, toast, shake and rand.
// CO-OP: like js/boss/drownedCaptain.js. What both players must see goes through share(): it happens here and is told to the friend's
// browser, which plays it with mirror(). Dangers live in lists that both browsers tick, and each checks its own hero.
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show
import { createStrings, createSwings } from './strings.js';   // FAIR FIGHTS
import { FAIR } from '../data/bossFair.js';

export function createIceGiant(env) {
  const K = BOSS_KITS.iceTroll;
  const { looks, sfx, banner, toast, rand } = env;
  const A = K.arena;
  let boss = null, ai = true, mirrored = false;
  const mists = [], icicles = [], chunks = [], trails = [], slams = [];
  let blizzard = null, crustFx = null, hurtTick = 0, pendingR = false, fall = null, rush = null;

  const P = () => env.player.position;
  // the hero he is after ({ x, z, jump }) and every hero still standing
  const me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const scale = () => boss?.def?.specialScale ?? 1;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const grounded = () => !env.st.jump;             // jumping clears ground hits (spikes, crack, mist)
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const playerActor = { get position() { return env.player.position; }, get done() { return false; } };
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const r2 = v => Math.round(v * 100) / 100;

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      boss.phase = n;
      if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n >= K.blizzard.fromPhase) startBlizzard(); else stopBlizzard();
    },
    swing(...a) { swings.show(...a, boss.phase); },
    trail(x, z, angs) {
      const q = K.Q, lvl = boss.phase;
      for (const a of angs) { looks.warnLine(q.look.warn, x, z, a, q.lengthM, q.widthM, q.windup, lvl); looks.creep(q.look.creep, x, z, a, q.lengthM, q.windup); }
      trails.push({ x, z, angs, t: 0, popped: 0, hit: false, count: Math.floor((q.lengthM - 1.2) / q.spikeEvery) + 1 });
    },
    slam(x, z, windup) {
      const w = K.W, lvl = boss.phase;
      looks.warnCircle(w.look.warn, x, z, w.radiusM, windup, lvl);
      looks.runes(w.look.runes, actorOf(boss), windup, lvl, boss.mace?.mace?.userData.core);
      boss.slam = { t: 0, time: windup };            // drives the old troll's slam pose (js/trollMotion.js)
      slams.push({ x, z, t: windup, windup });
    },
    stuck() { expose(boss, K.W.stuckSeconds); toast('His hammer is stuck in the ice. Hit him now'); },
    icefall(list) {   // [x, z, seconds until it lands]
      const k = K.E, lvl = boss.phase;
      looks.mood.play(k.look.mood, [.05, .1, .3], .34, .5, 3.2, .8);
      sfx('roar'); toast('Icicles falling. Step out of the shadows'); boss.swing = .25;
      for (const [x, z, time] of list) { looks.icicle({ mark: k.look.mark, burst: k.look.burst }, x, z, k.radiusM, time, lvl); icicles.push({ x, z, t: time }); }
    },
    avalanche(spots, fails) {   // spots = the gold circles; fails = the one that cracks shortly before the end (-1 = none)
      const r = K.R, lvl = boss.phase, safe = spots.map(([x, z]) => ({ x, z }));
      sfx('roar'); banner('Avalanche. Find a gold circle'); env.shake(.3);
      looks.mood.play(r.look.mood, [.015, .049, .24], .58, .4, r.windup, 1.2);
      safe.forEach((s, i) => looks.safeCircle(r.look.safe, s.x, s.z, r.safeRadiusM, r.windup - (i === fails ? r.crackSeconds : 0), lvl));
      // GRAPHICS: all ground is dangerous except the very same holes used by inSafe.
      looks.play(r.look.warn, A.x, A.z, { overrides: { safe, safeRadius: r.safeRadiusM, radius: A.radius, duration: r.windup } });
      looks.glacier({ glacier: r.look.glacier }, A.x, A.z, 4.5, r.windup, lvl);
      if (safe[fails]) { const s = safe[fails]; looks.add(null, r.windup - r.crackSeconds, null, () => { sfx('iceCrack'); looks.play(K.W.look.crack, s.x, s.z, { level: 1, overrides: { radius: r.safeRadiusM } }); looks.warnCircle(K.W.look.warn, s.x, s.z, r.safeRadiusM, r.crackSeconds, 3); toast('That circle is cracking. Run to another one'); }); }
      fall = { t: 0, safe: safe.filter((s, i) => i !== fails), all: safe, landed: false };
    },
    charge(x, z, ang) { const c = K.charge; looks.warnLine(c.look.warn, x, z, ang, c.lengthM, c.widthM, c.windup, boss.phase); boss.swing = .25; rush = { t: 0, hit: false }; },
    chargeEnd() { rush = null; },
    crash(x, z) {   // signature trick: he ran into a leftover ice chunk
      const ch = chunks.slice().sort((a, b) => dist(a.x, a.z, x, z) - dist(b.x, b.z, x, z))[0]; if (ch) shatterChunk(ch);
      rush = null; env.shake(.4); sfx('iceCrack');
      boss.stun = Math.max(boss.stun, K.chunkStun.seconds); looks.dizzy(K.R.look.dizzy, actorOf(boss), K.chunkStun.seconds);
      cue(boss, null); expose(boss, K.chunkStun.seconds); banner('Stunned by the ice. Strike');
    },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null;
    e.exposedMul = K.freeHits.damageTaken; e.warns = S.on;
    e.cds = { Q: 3, W: 4, E: 4, R: 99, charge: 5 };
    pendingR = false; mirrored = false; blizzard = null; fall = rush = null; S.clear(); enter(e);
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
  function startBlizzard() { if (blizzard) return; blizzard = { t: 0 }; crustFx = looks.crust(K.blizzard.look.edge); toast('Ice creeps in from the edges. Stay off it'); }
  function stopBlizzard() { blizzard = null; crustFx?.remove(); crustFx = null; }
  const blizzardRadius = () => { const b = K.blizzard, k = Math.min(1, blizzard.t / b.shrinkSeconds); return b.startRadius + (b.endRadius - b.startRadius) * k; };

  // ---------- free hits ----------
  function expose(e, seconds) { e.exposed = Math.max(e.exposed, seconds); looks.shine(K.freeHits.look, actorOf(e), seconds); }

  // ---------- the moves ----------
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = r2(e.g.position.x), z = r2(e.g.position.z);
    const ang = Math.atan2(p.x - x, p.z - z), cd = s => s * K.cooldownScale[ph()];
    const windup = kind === 'melee' ? (again ? K.melee.again : K.melee.windup) : again && K[kind].again || K[kind].windup;
    share('cue', kind, windup);
    if (kind === 'melee') {
      const a = swings.aim(e, p, again).map(r2); share('swing', ...a);
      e.act = { kind, t: 0, x: a[0], z: a[1], windup }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, n = q.trails[ph()], spread = q.spreadDeg * Math.PI / 180;
      const angs = Array.from({ length: n }, (_, i) => r2(ang + (i - (n - 1) / 2) * spread));
      share('trail', x, z, angs);
      e.act = { kind, t: 0, x, z, angs, end: q.windup + (Math.floor((q.lengthM - 1.2) / q.spikeEvery) + 1) * q.spikeDelay + (S.busy ? .1 : .35), swung: false };
      e.face = ang; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      share('slam', x, z, windup);
      e.act = { kind, t: 0, x, z, windup, landed: false, more: S.busy };   // more = another slam follows, so this one does not get stuck
      e.face = ang; e.cds.W = cd(K.W.cooldown);
    } else if (kind === 'E') {
      share('icefall', icefall(p).map(q => q.map(r2)));
      e.act = { kind, t: 0, end: .9 }; e.cds.E = cd(K.E.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pendingR = false;
      // safe circles: one near you, the others spread around the arena. When one of them will crack, the second is a short run from it.
      const cracks = e.phase >= (r.crackedAt || 9), safe = [];
      for (let i = 0; i < r.safeCircles; i++) {
        for (let tries = 0; tries < 40; tries++) {
          const near = i === 0 ? p : cracks && i === 1 ? safe[0] : null, a = rand(0, Math.PI * 2);
          const rr = i === 0 ? rand(3, 5.5) : near ? rand(r.safeRadiusM * 2.1, r.safeRadiusM * 2.4) : Math.sqrt(rand(.15, 1)) * (A.radius - 4);
          const sx = r2((near || A).x + Math.cos(a) * rr), sz = r2((near || A).z + Math.sin(a) * rr);
          if (!env.canStand(sx, sz) || dist(sx, sz, A.x, A.z) > A.radius - 2) continue;
          if (safe.some(s => dist(s.x, s.z, sx, sz) < r.safeRadiusM * (near && i ? 2.05 : 2.4))) continue;
          safe.push({ x: sx, z: sz }); break;
        }
      }
      share('avalanche', safe.map(s => [s.x, s.z]), cracks && safe.length > 1 && dist(safe[0].x, safe[0].z, safe[1].x, safe[1].z) < r.safeRadiusM * 2.6 ? 0 : -1);
      e.act = { kind, t: 0, safe: fall.safe, landed: false, fromX: x, fromZ: z };
      e.cds.R = r.cooldown;
    } else if (kind === 'charge') {
      share('charge', x, z, r2(ang));
      e.act = { kind, t: 0, ang, ux: Math.sin(ang), uz: Math.cos(ang), went: 0 };
      e.face = ang; e.cds.charge = cd(K.charge.cooldown);
    }
  }
  // Where the icicles land: [x, z, seconds]. Fair fights: a ring around you with one gap, then the middle of it.
  function icefall(p) {
    const k = K.E, n = Math.max(k.icicles[ph()], 6), out = [];
    const anywhere = () => { let x, z; for (let tries = 0; tries < 12; tries++) { const a = rand(0, Math.PI * 2), r = Math.sqrt(rand(0, 1)) * (A.radius - 3); x = A.x + Math.cos(a) * r; z = A.z + Math.sin(a) * r; if (env.canStand(x, z)) break; } return [x, z]; };
    if (!k.pattern) {
      for (let i = 0; i < n; i++) out.push([...(i < k.aimed ? [p.x + rand(-1.2, 1.2), p.z + rand(-1.2, 1.2)] : anywhere()), rand(k.markSeconds[0], k.markSeconds[1]) + i * .12]);
      return out;
    }
    const t = k.markSeconds[0] + .15, a0 = rand(0, 6.28), R = k.pattern.ring * .7;
    for (let i = 0; i < 5; i++) { const a = a0 + i / 6 * Math.PI * 2; out.push([p.x + Math.cos(a) * R, p.z + Math.sin(a) * R, t + i * .05]); }
    for (let i = 0; i < 3; i++) { const a = a0 + i / 3 * Math.PI * 2; out.push([p.x + Math.cos(a) * .95, p.z + Math.sin(a) * .95, t + k.pattern.second]); }
    for (const h of heroes()) if (dist(h.x, h.z, p.x, p.z) > 4) out.push([h.x, h.z, t], [h.x + rand(-2, 2), h.z + rand(-2, 2), t + k.pattern.second]);   // CO-OP: something for the other hero
    while (out.length < n + 2) out.push([...anywhere(), rand(k.markSeconds[0], k.markSeconds[1]) + .3]);
    return out.filter(([x, z]) => env.canStand(x, z) || dist(x, z, p.x, p.z) < 1);
  }

  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }

  // Runs the move in progress. Returns true while the boss moves on its own (the charge).
  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee') { if (a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.windup + .22) finish(e); return false; }
    if (a.kind === 'Q') { if (!a.swung && a.t >= K.Q.windup) { a.swung = true; e.swing = .25; } if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'W') {
      if (!a.landed && a.t >= a.windup) { a.landed = true; if (!a.more) share('stuck'); }
      if (a.landed && a.t >= a.windup + (a.more ? .3 : K.W.stuckSeconds)) { e.slam = null; finish(e, !a.more); }
      return false;
    }
    if (a.kind === 'E') { if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'R') {
      const r = K.R, to = prey();
      if (!a.moved && a.t > .6) {      // drift over to the landing spot while out of sight
        a.moved = true; const ang = Math.atan2(to.x - A.x, to.z - A.z);
        const lx = A.x + Math.sin(ang) * 5.5, lz = A.z + Math.cos(ang) * 5.5;
        if (env.canStand(lx, lz)) { e.g.position.x = p.x = lx; e.g.position.z = p.z = lz; }   // p too: the game writes p back to the boss after this, which used to undo the move
      }
      if (a.t >= r.windup) { finish(e, true); e.gcd = r.dizzySeconds + K.pause[ph()]; }
      return false;
    }
    if (a.kind === 'charge') {
      const c = K.charge;
      if (a.t < c.windup) return false;
      const step = c.speed * dt;
      const nx = e.g.position.x + a.ux * step, nz = e.g.position.z + a.uz * step;
      if (a.went >= c.lengthM || !env.canStand(nx, nz)) { share('chargeEnd'); finish(e); return false; }
      p.x += a.ux * step; p.z += a.uz * step; a.went += step;
      const ch = chunks.find(k => dist(k.x, k.z, nx, nz) < k.r + 1.3);
      if (ch) { share('crash', r2(ch.x), r2(ch.z)); finish(e, true); e.gcd = K.chunkStun.seconds + K.pause[ph()]; }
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

  // Called by the game every frame in place of the generic boss brain. Same shape as bossThink (js/game/bossFight.js).
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;   // ENTRANCE: js/boss/entrance.js has him
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt);
    checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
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

  // ---------- dangers that run by themselves (every frame, in both browsers) ----------
  function shatterChunk(ch) { ch.fx?.remove(); chunks.splice(chunks.indexOf(ch), 1); sfx('shatter'); }
  function update(dt) {
    looks.update(dt);
    if (!boss) return;
    const pp = P(), q = K.Q, w = K.W;
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    swings.update(dt, () => dmg(K.melee.damage));
    for (let i = trails.length - 1; i >= 0; i--) {
      const a = trails[i]; a.t += dt; if (a.t < q.windup) continue;
      const due = Math.min(a.count, Math.floor((a.t - q.windup) / q.spikeDelay) + 1);
      for (; a.popped < due; a.popped++) for (const ang of a.angs) {
        const d = 1.2 + a.popped * q.spikeEvery, sx = a.x + Math.sin(ang) * d, sz = a.z + Math.cos(ang) * d;
        looks.spike(q.look.spike, sx, sz, boss.phase);
        if (!a.hit && grounded() && dist(pp.x, pp.z, sx, sz) < q.widthM / 2 + .45) { a.hit = true; env.hurt(dmg(q.damage)); env.knock(sx, sz, 2); }
      }
      if (a.popped >= a.count) trails.splice(i, 1);
    }
    for (let i = slams.length - 1; i >= 0; i--) {
      const s = slams[i]; s.t -= dt; if (boss.slam) boss.slam.t = s.windup - s.t; if (s.t > 0) continue; slams.splice(i, 1); if (mirrored) boss.slam = null;
      env.shake(.45); looks.crack(w.look.crack, s.x, s.z, w.radiusM, boss.phase);
      if (grounded() && dist(pp.x, pp.z, s.x, s.z) < w.radiusM) { env.hurt(dmg(w.damage + ph() * w.damagePerPhase)); env.knock(s.x, s.z, 3); }
      mists.push({ x: s.x, z: s.z, r: .5, hit: false });
      looks.mistRing(w.look.mist, s.x, s.z, w.mist.speed, w.mist.maxRadius, w.mist.width, boss.phase);
    }
    if (rush) {   // he runs: whoever stands in his way is hit once
      rush.t += dt; const c = K.charge, at = boss.g.position;
      if (rush.t > c.windup && !rush.hit && dist(pp.x, pp.z, at.x, at.z) < c.widthM / 2 + .6) { rush.hit = true; env.hurt(dmg(c.damage)); env.knock(at.x, at.z, c.knockback); }
      if (rush.t > c.windup + c.lengthM / c.speed + 1) rush = null;
    }
    if (fall) {   // the leap: up for the first 0.6 s, hang in the sky, then drop next to the glacier as it lands
      const r = K.R; fall.t += dt; const up = Math.min(1, fall.t / .6), down = Math.max(0, (fall.t - (r.windup - .35)) / .35);
      boss.lift = 16 * up * (1 - Math.min(1, down));
      if (fall.t >= r.windup) {
        const inSafe = fall.safe.some(s => dist(pp.x, pp.z, s.x, s.z) < r.safeRadiusM); fall = null; boss.lift = 0;
        env.shake(.7); sfx('glacier'); looks.play(r.look.impact, A.x, A.z);   // GRAPHICS
        if (!inSafe) { env.hurt(dmg(r.damage)); env.freeze(r.freezeSeconds); looks.frozen(r.look.frozen, playerActor, r.freezeSeconds); }
        boss.stun = Math.max(boss.stun, r.dizzySeconds); looks.dizzy(r.look.dizzy, actorOf(boss), r.dizzySeconds);
        expose(boss, r.dizzySeconds); toast('The fall left him dizzy. Get in close');
      }
    }
    for (let i = mists.length - 1; i >= 0; i--) {
      const m = mists[i]; m.r += w.mist.speed * dt;
      if (!m.hit && grounded() && !env.st.dodge && Math.abs(dist(pp.x, pp.z, m.x, m.z) - m.r) < w.mist.width / 2 + .3) { m.hit = true; env.hurt(dmg(w.mist.damage)); }
      if (m.r > w.mist.maxRadius) mists.splice(i, 1);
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
    if (blizzard && !boss.dead) {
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
  function clearMoves() { trails.length = slams.length = 0; fall = rush = null; swings.clear(); S.clear(); if (boss) { boss.lift = 0; boss.act = null; boss.slam = null; boss.face = null; } }
  // the frost ring and the charge can reach you from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => [...mists.filter(m => !m.hit).map(m => { const pp = P(), d = dist(pp.x, pp.z, m.x, m.z) || 1; return { key: m, x: m.x + (pp.x - m.x) / d * Math.min(m.r, d), z: m.z + (pp.z - m.z) / d * Math.min(m.r, d) }; }), ...(rush && boss ? [{ key: rush, x: boss.g.position.x, z: boss.g.position.z }] : [])];

  function clear() {
    clearMoves(); mists.length = icicles.length = chunks.length = 0; stopBlizzard(); looks.clear(); pendingR = false;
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
    fire(kind) { if (!boss || boss.dead) return; clearMoves(); boss.stun = 0; boss.gcd = 0; boss.rest = 0; if (ai) S.lead(kind, ph()); begin(kind); },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
    skipBlizzard(sec) { if (blizzard) blizzard.t += sec; },   // for automated checks
  };

  return { start, think, mirror, update, constrain, clear, test, dangers, get boss() { return boss; } };
}
