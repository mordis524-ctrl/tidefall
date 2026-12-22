// THE DROWNED CAPTAIN, Drowned Keep boss. Plan: docs/design/BOSSES.md. Numbers: js/data/bossKits.js (captain).
//  Q Anchor Throw (then he yanks himself to it and wrenches it free: free hits)
//  W Tide Surge (barnacle columns rise, a wall of water rolls in from the sea; hide on the far side of a column)
//  E Call the Crew (sailors climb out of the tide pools)
//  R Ghost Ship Broadside (at 66% and 33%, then on a cooldown: three salvos across the courtyard; he salutes after: free hits)
//  Phase 3 Flood: the courtyard floods; you slow down, he speeds up.
//  Signature trick: if his anchor chain crosses a barnacle column it snags; he yanks himself into the stone and is stunned.
// Rules only here. Looks go through `looks` (js/boss/bossStandIns.js) and `props` (js/boss/captainProps.js).
import * as THREE from 'three';
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show

export function createDrownedCaptain(env) {
  const K = BOSS_KITS.captain, A = K.arena;
  const { looks, props, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, pendingR = false, flooded = false;
  const waves = [], shots = [];
  const hand = new THREE.Vector3(), tmp = new THREE.Vector3();

  const P = () => env.player.position;
  const scale = () => boss?.def?.specialScale ?? 1;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const play = (id, x, z, o) => looks.play(id, x, z, o);
  // distance from point p to the segment a-b (2D)
  function segDist(px, pz, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l));
    return Math.hypot(px - ax - vx * k, pz - az - vz * k);
  }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null;
    e.exposedMul = K.freeHits.damageTaken;
    e.cds = { ...K.firstUse, R: 99 };
    pendingR = false; flooded = false; env.st.slowMul = 1; enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) {
    const e = boss; if (!e || n === e.phase) return;
    e.phase = n;
    if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
    if (K.R.castAtPhase.includes(n)) pendingR = true;
    if (n >= K.flood.fromPhase && !flooded) { flooded = true; props.startFlood(A.half, K.flood.rise); sfx('frostMist'); toast('The courtyard floods! You move slower in the water'); }
    if (n < K.flood.fromPhase && flooded) { flooded = false; props.stopFlood(); }
  }
  function checkPhase() {
    const f = boss.hp / boss.max;
    if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2);
    if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3);
  }
  function expose(e, seconds) { e.exposed = Math.max(e.exposed, seconds); looks.shine(K.freeHits.look, actorOf(e), seconds); }

  // ---------- the moves ----------
  function begin(kind) {
    const e = boss, p = P(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase;
    const cd = s => s * K.cooldownScale[ph()];
    cue(e, kind, { Q: K.Q.windup, W: K.W.waveDelay, R: K.R.rise }[kind]);
    if (kind === 'Q') {
      const q = K.Q; let tx = p.x, tz = p.z; const d = dist(x, z, tx, tz);
      if (d > q.range) { tx = x + (tx - x) / d * q.range; tz = z + (tz - z) / d * q.range; }
      else if (d < q.minThrowM && d > .1) {   // you are right in front of him: he throws past you, so his yank comes through you
        for (let r = d + .5; r <= q.minThrowM; r += .5) { const fx = x + (p.x - x) / d * r, fz = z + (p.z - z) / d * r; if (!env.canStand(fx, fz)) break; tx = fx; tz = fz; }
      }
      const ang = Math.atan2(tx - x, tz - z), len = dist(x, z, tx, tz);
      looks.warnLine(q.look.warn, x, z, ang, len, .5, q.windup, lvl);
      looks.warnCircle(q.look.warn, tx, tz, q.radiusM, q.windup + q.flight, lvl);
      e.act = { kind, t: 0, x, z, tx, tz, stage: 'windup' };
      e.face = ang; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const w = K.W, n = w.columns[ph()];
      sfx('roar'); toast('Tide surge! Hide behind a column, away from the sea');
      // columns spread across the courtyard, one near you
      const spots = [];
      for (let i = 0; i < n; i++) for (let tries = 0; tries < 30; tries++) {
        const cx = i === 0 ? p.x + rand(-2.5, 2.5) : rand(-A.half + 2.5, A.half - 2.5), cz = i === 0 ? p.z + rand(-3.5, -1.5) : rand(-A.half + 4, A.half - 4);
        if (!env.canStand(cx, cz) || spots.some(s => dist(s.x, s.z, cx, cz) < 5)) continue;
        if (dist(cx, cz, p.x, p.z) < 1.4 || dist(cx, cz, x, z) < 2) continue;
        spots.push({ x: cx, z: cz }); break;
      }
      e.act = { kind, t: 0, spots, cols: [], waved: false };
      e.cds.W = cd(w.cooldown); e.swing = .25;
    } else if (kind === 'E') {
      const k = K.E, alive = env.aliveCount();
      const n = Math.max(0, Math.min(k.count[ph()], k.maxAlive - alive));
      const pools = env.tidePools().slice().sort(() => rand(-1, 1));
      for (let i = 0; i < n; i++) {
        const pool = pools[i % Math.max(1, pools.length)] || { x: rand(-10, 10), z: rand(-8, 10) };
        const sx = pool.x + rand(-.6, .6), sz = pool.z + rand(-.6, .6), delay = i * .28;
        looks.add(null, delay + .01, null, () => { play(k.look.splash, sx, sz, { level: lvl }); sfx('frostMist'); });
        looks.add(null, delay + .35, null, () => { if (boss && !boss.dead) env.summon(k.crew[Math.floor(rand(0, k.crew.length - .001))], sx, sz); });
      }
      banner(n ? 'The crew climbs aboard!' : 'His crew is already on deck');
      e.act = { kind, t: 0, end: .9 }; e.swing = .25; e.cds.E = cd(k.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pendingR = false;
      sfx('boss'); banner('Broadside! Stand in the gaps'); env.shake(.25);
      // the ghost ship rises out of the air above the far end of the courtyard (top of the screen) and fires toward the sea
      const shipX = Math.max(-6, Math.min(6, p.x + rand(-3, 3))), shipZ = Math.max(-A.half - 1, p.z - 5.5);
      const total = r.rise + r.salvos * r.salvoEvery + r.warnSeconds + 2.2;
      const fireTimes = Array.from({ length: r.salvos }, (_, i) => r.rise + i * r.salvoEvery);
      play(r.look.ship, shipX, shipZ, { facing: Math.PI, level: lvl, overrides: { duration: total, fireTimes } });
      looks.mood.play(r.look.mood, [.01, .07, .09], .5, .5, total - 1.5, 1);
      // salvos: each one a row of shots across the courtyard at a different depth, with gaps to stand in
      const salvos = [];
      for (let i = 0; i < r.salvos; i++) {
        const rowZ = i === r.salvos - 1 ? Math.max(-A.half + 2, Math.min(A.half - 3, p.z)) : -A.half + 3 + (A.half * 2 - 6) * ((i + rand(.15, .85)) / r.salvos);
        const n = r.shotsPerSalvo, gapAt = new Set();
        while (gapAt.size < r.gaps) gapAt.add(Math.floor(rand(0, n - .001)));
        const targets = [];
        for (let j = 0; j < n; j++) {
          if (gapAt.has(j)) continue;
          const tx = -A.half + 1.5 + (A.half * 2 - 3) * (j + .5) / n + rand(-.4, .4), tz = rowZ + rand(-1.4, 1.4);
          targets.push({ x: tx, z: tz });
        }
        salvos.push({ at: fireTimes[i], targets, fired: false });
      }
      e.act = { kind, t: 0, salvos, end: total - 1.2, ship: { x: shipX, z: shipZ } };
      e.face = Math.atan2(shipX - x, shipZ - z); e.cds.R = r.cooldown;
    }
  }
  function finish(e) { e.act = null; e.face = null; e.gcd = K.pause[ph()]; }

  // Runs the move in progress. Returns true while the boss moves on his own (the yank).
  function runAct(e, p, dt) {
    const a = e.act, pp = P(); a.t += dt;
    if (a.kind === 'Q') {
      const q = K.Q;
      if (e.anchor) e.anchor.getWorldPosition(hand); else hand.set(e.g.position.x, 2, e.g.position.z);
      if (a.stage === 'windup') { if (a.t >= q.windup) { a.stage = 'flight'; a.t = 0; e.swing = .25; if (e.anchor) e.anchor.visible = false; sfx('swing'); } return false; }
      if (a.stage === 'flight') {
        const k = Math.min(1, a.t / q.flight);
        tmp.set(hand.x + (a.tx - hand.x) * k, (hand.y + (.6 - hand.y) * k) + 3 * k * (1 - k) + env.groundY(a.tx, a.tz) * k, hand.z + (a.tz - hand.z) * k);
        props.placeAnchor(hand, tmp, k * 14);
        if (k >= 1) {
          a.stage = 'stuck'; a.t = 0; env.shake(.3); sfx('slam');
          play(q.look.crash, a.tx, a.tz, { level: e.phase, overrides: { radius: q.radiusM * 1.3 } });
          if (dist(pp.x, pp.z, a.tx, a.tz) < q.radiusM && !env.st.jump) { env.hurt(dmg(q.damage)); env.knock(a.tx, a.tz, 2.5); }
          // signature trick: the chain crosses a barnacle column -> it snags there
          a.snag = props.columns.find(c => !c.gone && segDist(c.x, c.z, e.g.position.x, e.g.position.z, a.tx, a.tz) < c.r + .25);
          if (a.snag) { a.tx = a.snag.x; a.tz = a.snag.z; toast('The chain snagged on a column!'); }
        }
        return false;
      }
      if (a.stage === 'wrench') { if (a.t >= q.wrenchSeconds) finish(e); return false; }   // it is back in his hand (the thrown one used to be put back here, and stayed on the floor)
      tmp.set(a.tx, env.groundY(a.tx, a.tz) + .6, a.tz); props.placeAnchor(hand, tmp, 0);
      if (a.stage === 'stuck') { if (a.t >= q.pause) { a.stage = 'yank'; a.t = 0; a.hit = false; cue(e, 'yank'); sfx('spin'); } return false; }
      if (a.stage === 'yank') {
        const ex = e.g.position.x, ez = e.g.position.z, d = dist(ex, ez, a.tx, a.tz), stop = a.snag ? a.snag.r + 1.1 : 1.3;
        e.face = Math.atan2(a.tx - ex, a.tz - ez);
        if (d <= stop || a.t > 2) {
          props.stowAnchor(); if (e.anchor) e.anchor.visible = true;
          if (a.snag) {
            cue(e, null); props.crumble(a.snag); env.shake(.45); sfx('iceCrack');
            e.stun = Math.max(e.stun, K.snagStun.seconds); looks.dizzy(K.snagStun.dizzy, actorOf(e), K.snagStun.seconds);
            expose(e, K.snagStun.seconds); banner('Snagged on the column!');
            finish(e); e.gcd = K.snagStun.seconds + K.pause[ph()];
          } else {
            a.stage = 'wrench'; a.t = 0; e.slam = null; cue(e, 'wrench'); expose(e, q.wrenchSeconds); toast('He is hauling his anchor out. Board him');
          }
          return false;
        }
        const step = Math.min(d - stop, q.yankSpeed * dt), ux = (a.tx - ex) / d, uz = (a.tz - ez) / d;
        p.x += ux * step; p.z += uz * step;
        if (!a.hit && dist(pp.x, pp.z, ex, ez) < q.yankWidthM / 2 + .6 && !env.st.jump) { a.hit = true; env.hurt(dmg(q.yankDamage)); env.knock(ex, ez, 3); }
        return true;
      }
    }
    if (a.kind === 'W') {
      const w = K.W;
      // columns rise one after another, then the wave rolls in from the sea
      while (a.cols.length < a.spots.length && a.t > a.cols.length * .18) { const s = a.spots[a.cols.length]; a.cols.push(props.column(s.x, s.z, w.columnRadiusM, w.columnRise)); }
      if (!a.waved && a.t >= w.waveDelay) {
        a.waved = true;
        const life = (w.waveFrom - w.waveTo) / w.waveSpeed;
        play(w.look.wave, 0, w.waveFrom, { facing: Math.PI, level: e.phase, overrides: { travel: w.waveFrom - w.waveTo, duration: life } });
        sfx('frostMist'); sfx('wave');
        waves.push({ z: w.waveFrom, hit: false, cols: a.cols });
        for (const c of a.cols) c.life = c.t + life + w.columnLinger;
        finish(e); e.gcd = 1.2;
      }
      return false;
    }
    if (a.kind === 'E') { if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'R') {
      const r = K.R;
      for (const s of a.salvos) {
        if (s.fired || a.t < s.at) continue;
        s.fired = true; sfx('boss');
        for (const tg of s.targets) {
          looks.warnCircle(r.look.warn, tg.x, tg.z, r.radiusM, r.warnSeconds, e.phase);
          play(r.look.charge,tg.x,tg.z,{overrides:{radius:r.radiusM,duration:r.warnSeconds}});  // GRAPHICS
          const shotTime = Math.min(1.1, r.warnSeconds);
          looks.add(null, r.warnSeconds - shotTime + .01, null, () => play(r.look.shot, tg.x, tg.z, { overrides: { from: { x: a.ship.x + (tg.x - a.ship.x) * .35, y: 7, z: a.ship.z + 1.5 }, duration: shotTime } }));
          shots.push({ x: tg.x, z: tg.z, t: r.warnSeconds });
        }
      }
      if (a.t >= a.end) {
        cue(e, 'salute'); expose(e, r.saluteSeconds); toast('He stops to salute his ship. Cut him down');
        finish(e); e.gcd = r.saluteSeconds + K.pause[ph()];
      }
      return false;
    }
    finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds;
    const crew = e.phase >= 2 && c.E <= 0 && env.aliveCount() < K.E.maxAlive;
    if (crew && e.phase === 2) return 'E';   // "All hands on deck!": the crew climbs aboard first, then the ghost ship
    if (pendingR) return 'R';
    if (c.W <= 0) return 'W';
    if (crew) return 'E';
    if (d < K.Q.range && c.Q <= 0) return 'Q';
    return null;
  }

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

  function update(dt) {
    looks.update(dt); props.update(dt);
    const pp = P(), w = K.W;
    for (let i = waves.length - 1; i >= 0; i--) {
      const v = waves[i]; v.z -= w.waveSpeed * dt;
      if (!v.hit && Math.abs(pp.z - v.z) < .9) {
        // safe in a column's shadow: on the far (north) side of a standing column, within its width
        const sheltered = props.columns.some(c => !c.gone && pp.z < c.z && pp.z > c.z - 6 && Math.abs(pp.x - c.x) < c.r + w.shadowM);
        if (!sheltered && !env.st.jump) { v.hit = true; env.hurt(dmg(w.damage)); env.push(0, -w.knockback); }
        else if (sheltered) v.hit = true;
      }
      if (v.z < w.waveTo) waves.splice(i, 1);
    }
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t -= dt; if (s.t > 0) continue;
      shots.splice(i, 1);
      play(K.R.look.blast, s.x, s.z, { level: boss?.phase || 2, overrides:{radius:K.R.radiusM} }); sfx('slam');
      play(K.R.look.impact,s.x,s.z,{overrides:{radius:K.R.radiusM}});   // GRAPHICS
      if (dist(pp.x, pp.z, s.x, s.z) < K.R.radiusM) env.hurt(dmg(K.R.damage));
    }
    env.st.slowMul = flooded && boss && !boss.dead && props.inFlood(pp.x, pp.z) ? K.flood.playerSpeed : 1;
  }

  function constrain() {}

  function clear() {
    waves.length = shots.length = 0; looks.clear(); props.clear(); pendingR = false; flooded = false; env.st.slowMul = 1;
    if (boss) { if (boss.anchor) boss.anchor.visible = true; boss.act = null; boss.face = null; boss.lift = 0; }
    boss = null;
  }

  const test = {
    setPhase(n) {
      if (!boss) return; const e = boss;
      e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01)));
      if (n === 1) { e.phase = 1; if (flooded) { flooded = false; props.stopFlood(); } pendingR = false; }
      else { if (e.phase > n) e.phase = n - 1; enterPhase(n); pendingR = false; }
    },
    fire(kind) {
      if (!boss || boss.dead) return;
      if (boss.act) { props.stowAnchor(); if (boss.anchor) boss.anchor.visible = true; finish(boss); }
      boss.stun = 0; boss.gcd = 0; begin(kind);
    },
    setAi(on) { ai = on; }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
  };

  return { start, think, update, constrain, clear, test, props, get boss() { return boss; } };
}
