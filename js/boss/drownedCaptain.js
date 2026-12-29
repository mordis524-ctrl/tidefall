// THE DROWNED CAPTAIN, Drowned Keep boss. Plan: docs/design/BOSSES.md. Numbers: js/data/bossKits.js + js/data/bossFair.js (captain).
//  Q Anchor Throw (then he yanks himself to it and wrenches it free: free hits)
//  W Tide Surge (barnacle columns rise, a wall of water rolls in from the sea; hide on the far side of a column)
//  E Call the Crew (sailors climb out of the tide pools)
//  R Ghost Ship Broadside (at 66% and 33%, then on a cooldown: three salvos across the courtyard; he salutes after: free hits)
//  Phase 3 Flood: the courtyard floods; you slow down, he speeds up.
//  Signature trick: if his anchor chain crosses a barnacle column it snags; he yanks himself into the stone and is stunned.
// Rules only here. Looks go through `looks` (js/boss/bossStandIns.js) and `props` (js/boss/captainProps.js).
// CO-OP: everything both players must see goes through share(): it happens here and is told to the friend's browser, which
// plays it with mirror(). Each browser checks its own hero against the danger on its own screen, so lag never hits you unfairly.
// Solo play: share() just does the thing.
import * as THREE from 'three';
import { BOSS_KITS } from '../data/bossKits.js';
import { cue, enter } from './sculptMotion.js';   // NEW LOOKS: tells the boss's body which move to show
import { createStrings, createSwings } from './strings.js';   // FAIR FIGHTS
import { FAIR } from '../data/bossFair.js';
import { NEW } from '../data/newLooks.js';
import { burning } from './captainHost.js';   // NEWCAPTAIN
import { BOSS_MOVES } from '../data/bossMoves.js';
import { createCaptainNear } from './captainNear.js';   // THE CAPTAIN FROM BEHIND THE HERO (switch `captainNear`)
import { HURT, KIT } from '../data/captainNear.js';
import { createCaptainOwn } from './captainOwn.js';   // THE NEW CAPTAIN'S OWN ATTACKS (switch `newCaptain`, with `captainNear`)
import { createDance } from './dance.js';   // THE NEW KEEP: moves that make you move (switch `movingBosses`)

export function createDrownedCaptain(env) {
  const env0 = env;
  const K = BOSS_KITS.captain, A = K.arena, NEAR = NEW.captainNear; if (NEAR) for (const k in KIT) K[k] = k === 'firstUse' ? KIT[k] : { ...K[k], ...KIT[k] };          // CAPTAIN NEAR
  const HIS = NEAR && NEW.newCaptain; if (NEAR) K.extraMoves = (HIS ? ['sweep', 'chop', 'cloth', 'swing', 'silver', 'dark', 'thirty'] : ['sweep', 'chop', 'turn', 'leap']).map(key => ({ key, name: key[0].toUpperCase() + key.slice(1) })); else if (NEW.movingBosses) K.extraMoves = [{ key: 'spin', name: 'Spin' }, { key: 'rake', name: 'Rake' }, { key: 'undertow', name: 'Undertow' }];   // the boss test panel
  const { looks, props, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, pendingR = false, flooded = false;
  const waves = [], shots = [];
  let hand0 = null;   // CO-OP: guest only, the anchor in flight
  // the hero he is after ({ x, z, jump }) and every hero still standing
  const me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const hand = new THREE.Vector3(), tmp = new THREE.Vector3();

  const P = () => env.player.position;
  const more = NEAR ? HURT : NEW.movingBosses ? BOSS_MOVES.captain.hurt : 1, scale = () => (boss?.def?.specialScale ?? 1) * more;
  const dmg = v => Math.round(v * scale());
  const ph = () => (boss ? boss.phase - 1 : 0);
  const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const play = (id, x, z, o) => looks.play(id, x, z, o);
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const N = NEAR ? createCaptainNear({ env, dmg, rand, expose: s => SHOW.expose(s) }) : null, was = N && env.hurt; if (N) env = { ...env, hurt: (d, noRoll) => { if (N.grace > 0) return; const h = env0.st.hp; was(d, noRoll); if (env0.st.hp < h) N.grace = .9; } };
  const O = HIS ? createCaptainOwn({ env, N, props, dmg, rand, expose: s => SHOW.expose(s), room: { x: A.x, z: A.z } }) : null, wild = HIS ? 'a candle' : 'a column';          // NEWCAPTAIN
  const D = NEW.movingBosses && !NEAR ? createDance({ id: 'captain', looks, sfx, toast, shake: env.shake, hurt: env.hurt, knock: env.knock, pull: env.push, me: P, jumping: () => !!env.st.jump }) : null;
  // distance from point p to the segment a-b (2D)
  function segDist(px, pz, ax, az, bx, bz) {
    const vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / l));
    return Math.hypot(px - ax - vx * k, pz - az - vz * k);
  }

  const inWay = (x, z, tx, tz) => props.columns.filter(c => !c.gone && dist(c.x, c.z, x, z) > 2 && segDist(c.x, c.z, x, z, tx, tz) < c.r + .35).sort((p, q) => dist(p.x, p.z, x, z) - dist(q.x, q.z, x, z))[0];

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      const e = boss; if (!e) return;
      e.phase = n;
      if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n >= K.flood.fromPhase && !flooded) { flooded = true; props.startFlood(A.half, K.flood.rise); sfx('frostMist'); toast('The courtyard floods! You move slower in the water'); }
      if (n < K.flood.fromPhase && flooded) { flooded = false; props.stopFlood(); }
    },
    swing(...a) { swings.show(...a, boss.phase); },
    dance(kind, x, z, ang, lvl) { D?.show(boss, kind, x, z, ang, lvl, scale()); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    aimThrow(x, z, ang, len, tx, tz, lvl) {
      const q = K.Q;
      looks.warnLine(q.look.warn, x, z, ang, len, .5, q.windup, lvl);
      looks.warnCircle(q.look.warn, tx, tz, q.radiusM, q.windup + q.flight, lvl);
      if (mirrored) boss.act = { kind: 'Q', t: 0, x, z, tx, tz, stage: 'windup' };
    },
    throwAnchor() { boss.swing = .25; if (boss.anchor) boss.anchor.visible = false; sfx('swing'); if (mirrored && boss.act) { boss.act.stage = 'flight'; boss.act.t = 0; } },
    crash(tx, tz, lvl) {
      const q = K.Q, pp = P();
      env.shake(.3); sfx('slam');
      play(q.look.crash, tx, tz, { level: lvl, overrides: { radius: q.radiusM * 1.3 } });
      if (dist(pp.x, pp.z, tx, tz) < q.radiusM && !env.st.jump) { env.hurt(dmg(q.damage)); env.knock(tx, tz, 2.5); }
      if (mirrored && boss.act) { boss.act.stage = 'stuck'; boss.act.t = 0; }
    },
    snag(x, z) { toast(`The chain snagged on ${wild}!`); if (mirrored && boss.act) { boss.act.tx = x; boss.act.tz = z; } },
    yank() { cue(boss, 'yank'); sfx('spin'); if (mirrored && boss.act) { boss.act.stage = 'yank'; boss.act.t = 0; boss.act.hit = false; } },
    yankEnd(sx, sz) {   // sx, sz = the column he yanked himself into (null = he reached his anchor)
      const e = boss;
      props.stowAnchor(); if (e.anchor) e.anchor.visible = true;
      if (sx !== null) {
        const c = props.columns.filter(c => !c.gone).sort((a, b) => dist(a.x, a.z, sx, sz) - dist(b.x, b.z, sx, sz))[0];
        cue(e, null); if (c) props.crumble(c, c.z - e.g.position.z, e.g.position.x - c.x); env.shake(.45); sfx('iceCrack');
        e.stun = Math.max(e.stun, K.snagStun.seconds); looks.dizzy(K.snagStun.dizzy, actorOf(e), K.snagStun.seconds);
        SHOW.expose(K.snagStun.seconds); banner(HIS ? 'Snagged on the candle!' : 'Snagged on the column!');
        if (mirrored) e.act = null;
      } else {
        cue(e, 'wrench'); SHOW.expose(K.Q.wrenchSeconds); toast('He is hauling his anchor out. Board him');
        if (mirrored && e.act) { e.act.stage = 'wrench'; e.act.t = 0; }
      }
    },
    surge() { sfx('roar'); toast('Tide surge! Hide behind a column, away from the sea'); },
    column(x, z) { return props.column(x, z, K.W.columnRadiusM, K.W.columnRise); },
    wave(lvl, cols) {
      const w = K.W, life = (w.waveFrom - w.waveTo) / w.waveSpeed;
      cols ??= props.columns.filter(c => !c.gone && c.life === Infinity);
      const n = w.waves?.[lvl - 1] || 1, gap = w.waveGap || 0;   // FAIR FIGHTS: two waves in phase 2, three in phase 3, one right after the other
      for (let i = 0; i < n; i++) {
        const go = () => { play(w.look.wave, 0, w.waveFrom, { facing: Math.PI, level: lvl, overrides: { travel: w.waveFrom - w.waveTo, duration: life } }); sfx('frostMist'); sfx('wave'); };
        if (i) looks.add(null, i * gap, null, go); else go();
        waves.push({ z: w.waveFrom + i * gap * w.waveSpeed, hit: false, cols });
      }
      for (const c of cols) c.life = c.t + life + (n - 1) * gap + w.columnLinger;
    },
    crew(spots, lvl) {
      for (const [sx, sz, delay] of spots) looks.add(null, delay + .01, null, () => { play(K.E.look.splash, sx, sz, { level: lvl }); sfx('frostMist'); });
      banner(spots.length ? 'The crew climbs aboard!' : 'His crew is already on deck');
    },
    ship(shipX, shipZ, total, fireTimes, lvl) {
      const r = K.R;
      sfx('boss'); banner('Broadside! Stand in the gaps'); env.shake(.25);
      play(r.look.ship, shipX, shipZ, { facing: Math.PI, level: lvl, overrides: { duration: total, fireTimes } });
      looks.mood.play(r.look.mood, [.01, .07, .09], .5, .5, total - 1.5, 1);
    },
    salvo(targets, shipX, shipZ, lvl) {
      const r = K.R;
      sfx('boss');
      for (const [x, z] of targets) {
        looks.warnCircle(r.look.warn, x, z, r.radiusM, r.warnSeconds, lvl);
        play(r.look.charge,x,z,{overrides:{radius:r.radiusM,duration:r.warnSeconds}});  // GRAPHICS
        const shotTime = Math.min(1.1, r.warnSeconds);
        looks.add(null, r.warnSeconds - shotTime + .01, null, () => play(r.look.shot, x, z, { overrides: { from: { x: shipX + (x - shipX) * .35, y: 7, z: shipZ + 1.5 }, duration: shotTime } }));
        shots.push({ x, z, t: r.warnSeconds });
      }
    },
    salute() { cue(boss, 'salute'); SHOW.expose(K.R.saluteSeconds); toast('He stops to salute his ship. Cut him down'); },
  };
  let mirrored = false;   // CO-OP: true in the friend's browser, where the host's words are all that moves him
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1.5; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null;
    e.exposedMul = K.freeHits.damageTaken; e.warns = S.on; S.clear(); D?.reset();
    e.cds = { ...K.firstUse, R: 99 }; N?.start(e); O?.start(e);
    pendingR = false; flooded = false; mirrored = false; env.st.slowMul = 1; enter(e);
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

  // ---------- the moves ----------
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase;
    if (N?.has(kind)) return N.begin(e, kind);
    if (O?.has(kind)) { if (kind === 'R') pendingR = false; return O.begin(e, kind); }
    if (D?.has(kind)) { const ang = Math.round(Math.atan2(p.x - x, p.z - z) * 100) / 100; e.act = D.begin(e, kind, ang); share('dance', kind, Math.round(x * 100) / 100, Math.round(z * 100) / 100, ang, lvl); return; }
    const cd = s => s * K.cooldownScale[ph()];
    share('cue', kind, { Q: K.Q.windup, W: K.W.waveDelay, R: K.R.rise, melee: again ? K.melee.again : K.melee.windup }[kind]);
    if (kind === 'melee') {
      const a = swings.aim(e, p, again).map(v => Math.round(v * 100) / 100); share('swing', ...a);
      e.act = { kind, t: 0, x: a[0], z: a[1], windup: a[3] }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q; let tx = p.x, tz = p.z; const d = dist(x, z, tx, tz);
      if (d > q.range) { tx = x + (tx - x) / d * q.range; tz = z + (tz - z) / d * q.range; }
      else if (d < q.minThrowM && d > .1) {   // you are right in front of him: he throws past you, so his yank comes through you
        for (let r = d + .5; r <= q.minThrowM; r += .5) { const fx = x + (p.x - x) / d * r, fz = z + (p.z - z) / d * r; if (!env.canStand(fx, fz)) break; tx = fx; tz = fz; }
      }
      if (HIS) { const c = inWay(x, z, tx, tz); if (c) { tx = c.x; tz = c.z; } }          // NEWCAPTAIN: a candle in the way catches the anchor, whoever stands behind it is safe
      const ang = Math.atan2(tx - x, tz - z), len = dist(x, z, tx, tz);
      share('aimThrow', x, z, ang, len, tx, tz, lvl);
      e.act = { kind, t: 0, x, z, tx, tz, stage: 'windup' };
      e.face = ang; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const w = K.W, n = w.columns[ph()], all = heroes();
      share('surge');
      // columns spread across the courtyard, one near you (CO-OP: one near each hero)
      const spots = [];
      for (let i = 0; i < n; i++) for (let tries = 0; tries < 30; tries++) {
        const h = all[i], cx = h ? h.x + rand(-2.5, 2.5) : rand(-A.half + 2.5, A.half - 2.5), cz = h ? h.z + rand(-3.5, -1.5) : rand(-A.half + 4, A.half - 4);
        if (!env.canStand(cx, cz) || spots.some(s => dist(s.x, s.z, cx, cz) < 5)) continue;
        if (all.some(q => dist(cx, cz, q.x, q.z) < 1.4) || dist(cx, cz, x, z) < 2) continue;
        spots.push({ x: cx, z: cz }); break;
      }
      e.act = { kind, t: 0, spots, cols: [], waved: false };
      e.cds.W = cd(w.cooldown); e.swing = .25;
    } else if (kind === 'E') {
      const k = K.E, alive = env.aliveCount();
      const n = Math.max(0, Math.min(k.count[ph()], k.maxAlive - alive));
      const pools = env.tidePools().slice().sort(() => rand(-1, 1)), spots = [];
      for (let i = 0; i < n; i++) {
        const pool = pools[i % Math.max(1, pools.length)] || { x: rand(-10, 10), z: rand(-8, 10) };
        const sx = pool.x + rand(-.6, .6), sz = pool.z + rand(-.6, .6), delay = i * .28;
        spots.push([sx, sz, delay]);
        looks.add(null, delay + .35, null, () => { if (boss && !boss.dead) env.summon(k.crew[Math.floor(rand(0, k.crew.length - .001))], sx, sz); });
      }
      share('crew', spots, lvl);
      e.act = { kind, t: 0, end: .9 }; e.swing = .25; e.cds.E = cd(k.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pendingR = false;
      // the ghost ship rises out of the air above the far end of the courtyard (top of the screen) and fires toward the sea
      const shipX = Math.max(-6, Math.min(6, p.x + rand(-3, 3))), shipZ = Math.max(-A.half - 1, p.z - 5.5);
      const total = r.rise + r.salvos * r.salvoEvery + r.warnSeconds + 2.2;
      const fireTimes = Array.from({ length: r.salvos }, (_, i) => r.rise + i * r.salvoEvery);
      share('ship', shipX, shipZ, total, fireTimes, lvl);
      // salvos: each one a row of shots across the courtyard at a different depth, with gaps to stand in
      const salvos = [], other = heroes().find(h => dist(h.x, h.z, p.x, p.z) > .01);   // CO-OP: the row before the last goes for the other hero
      for (let i = 0; i < r.salvos; i++) {
        const rowZ = i === r.salvos - 1 ? Math.max(-A.half + 2, Math.min(A.half - 3, p.z)) : other && i === r.salvos - 2 ? Math.max(-A.half + 2, Math.min(A.half - 3, other.z)) : -A.half + 3 + (A.half * 2 - 6) * ((i + rand(.15, .85)) / r.salvos);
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
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }

  // Runs the move in progress. Returns true while the boss moves on his own (the yank).
  function runAct(e, p, dt) {
    if (e.act.near) return N.run(e, p, dt);
    if (e.act.own) return O.run(e, p, dt);
    if (e.act.dance) { if (D.run(e, dt, share)) { const m = e.act.m; if (m.open) share('expose', m.open); finish(e, !!m.open); e.gcd = e.rest = m.open || m.after; S.clear(); } return false; }
    const a = e.act, pp = P(); a.t += dt;
    if (a.kind === 'melee') { if (a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.windup + .22) finish(e); return false; }
    if (a.kind === 'Q') {
      const q = K.Q;
      if (e.anchor) e.anchor.getWorldPosition(hand); else hand.set(e.g.position.x, 2, e.g.position.z);
      if (a.stage === 'windup') { if (a.t >= q.windup) { a.stage = 'flight'; a.t = 0; share('throwAnchor'); if (HIS) { const c = inWay(e.g.position.x, e.g.position.z, a.tx, a.tz); if (c) { a.wrap = c; a.tx = c.x; a.tz = c.z; } } } return false; }
      if (a.stage === 'flight') {
        const k = Math.min(1, a.t / q.flight);
        tmp.set(hand.x + (a.tx - hand.x) * k, (hand.y + (.6 - hand.y) * k) + 3 * k * (1 - k) + env.groundY(a.tx, a.tz) * k, hand.z + (a.tz - hand.z) * k);
        props.placeAnchor(hand, tmp, k * 14);
        if (k >= 1) {
          a.stage = 'stuck'; a.t = 0; if (a.wrap) { env.shake(.3); sfx('chainCatch'); sfx('slam'); } else share('crash', a.tx, a.tz, e.phase);
          // signature trick: the chain crosses a barnacle column -> it snags there
          a.snag = a.wrap || props.columns.find(c => !c.gone && segDist(c.x, c.z, e.g.position.x, e.g.position.z, a.tx, a.tz) < c.r + .25);
          if (a.snag) { a.tx = a.snag.x; a.tz = a.snag.z; share('snag', a.tx, a.tz); }
        }
        return false;
      }
      if (a.stage === 'wrench') { if (a.t >= q.wrenchSeconds) finish(e, true); return false; }   // it is back in his hand (the thrown one used to be put back here, and stayed on the floor)
      tmp.set(a.tx, env.groundY(a.tx, a.tz) + .6, a.tz); props.placeAnchor(hand, tmp, 0);
      if (a.stage === 'stuck') { if (a.t >= q.pause) { a.stage = 'yank'; a.t = 0; a.hit = false; share('yank'); } return false; }
      if (a.stage === 'yank') {
        const ex = e.g.position.x, ez = e.g.position.z, d = dist(ex, ez, a.tx, a.tz), stop = a.snag ? a.snag.r + 1.1 : 1.3;
        e.face = Math.atan2(a.tx - ex, a.tz - ez);
        if (d <= stop || a.t > 2) {
          share('yankEnd', a.snag ? a.snag.x : null, a.snag ? a.snag.z : null);
          if (a.snag) { finish(e, true); e.gcd = K.snagStun.seconds + K.pause[ph()]; }
          else { a.stage = 'wrench'; a.t = 0; e.slam = null; }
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
      while (a.cols.length < a.spots.length && a.t > a.cols.length * .18) { const s = a.spots[a.cols.length]; a.cols.push(share('column', s.x, s.z)); }
      if (!a.waved && a.t >= w.waveDelay) {
        a.waved = true;
        env.share?.('wave', [e.phase]); SHOW.wave(e.phase, a.cols);
        finish(e); e.gcd = 1.2;   // a throw that follows waits until the water has reached you: behind a column his chain snags
      }
      return false;
    }
    if (a.kind === 'E') { if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'R') {
      const r = K.R;
      for (const s of a.salvos) {
        if (s.fired || a.t < s.at) continue;
        s.fired = true; share('salvo', s.targets.map(t => [t.x, t.z]), a.ship.x, a.ship.z, e.phase);
      }
      if (a.t >= a.end) {
        share('salute');
        finish(e, true); e.gcd = r.saluteSeconds + K.pause[ph()];
      }
      return false;
    }
    finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds; if (O) { if (pendingR && !O.only) return waves.length || O.waves.length || O.black > 0 ? null : 'R'; const m = O.pick(e, d); if (m) return O.has(m) || m === 'Q' || d < 5.4 ? m : null; if (O.only) return null; if (O.rows.length) return null; const w = O.waves[0]; if (w && !w.thrown && d > 2.8 && props.columns.length) { w.thrown = true; return 'Q'; } if (!w && c.Q <= 0 && d > 7.4) return 'Q'; return d < 5.4 ? N.pick(e, d) : null; }          // NEWCAPTAIN: once with every wave he throws at whoever hides: behind a candle his chain snags
    if (N) { if (pendingR) return 'R'; if (waves.length) return d < 5.4 ? N.pick(e, d) : null; if (c.E <= 0 && e.phase >= 2 && env.aliveCount() < 1) return 'E'; if (c.W <= 0) return 'W'; if (c.Q <= 0 && d > 7.4) return 'Q'; return N.pick(e, d); }
    const crew = e.phase >= 2 && c.E <= 0 && env.aliveCount() < K.E.maxAlive;
    if (crew && e.phase === 2) return 'E';   // "All hands on deck!": the crew climbs aboard first, then the ghost ship
    if (pendingR) return 'R';
    if (D && !waves.length) { const m = D.pick(ph()); if (m) return m; }
    if (c.W <= 0) return 'W';
    if (crew) return 'E';
    if (d < K.Q.range && c.Q <= 0) return 'Q';
    return null;
  }

  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;   // ENTRANCE: js/boss/entrance.js has him
    for (const k in e.cds) e.cds[k] -= dt; D?.tick(dt, d); N?.tick(e, d, dt); O?.tick(e, dt);
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt);
    checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0) return false;   // NEW LOOKS: he roars before he comes for you
    if (N) N.look(e, dt);
    if ((e.rest -= dt) > 0) return false;   // FAIR FIGHTS: his string is over, your turn
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { S.lead(m, ph()); begin(m); return false; } }
    }
    if (N) { if (d > 2.9) { const s = e.spd * K.speed[ph()] * 1.35, k = Math.cos(Math.atan2(dx, dz) - e.face); if (k > .3) { p.x += Math.sin(e.face) * s * dt; p.z += Math.cos(e.face) * s * dt; return true; } } return false; }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && (!S.on || e.gcd <= 0)) {
      if (S.on) { S.lead('melee', ph()); begin('melee'); return false; }
      e.melee = K.melee.cooldown; e.swing = .25; if (env.strike) env.strike(e, dmg(K.melee.damage)); else env.hurt(dmg(K.melee.damage)); return false; }
    if (d > K.melee.reach * .9) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  function update(dt) {
    looks.update(dt); props.update(dt); if (NEW.newCaptain && boss && !boss.staged && !boss.entering && !boss.dying && !boss.dead) burning(boss, sfx);
    const pp = P(), w = K.W;
    if (mirrored && boss && !boss.dead) mirrorFrame(dt);
    if (boss) swings.update(dt, () => dmg(K.melee.damage)); if (boss && !boss.dead) D?.update(dt); N?.update(boss && !boss.dead && !boss.entering && !boss.dying ? boss : null, dt); O?.update(boss && !boss.dead && !boss.entering && !boss.dying ? boss : null, dt);
    for (let i = waves.length - 1; i >= 0; i--) {
      const v = waves[i]; v.z -= w.waveSpeed * dt;
      if (!v.hit && Math.abs(pp.z - v.z) < .9) {
        // safe in a column's shadow: on the far (north) side of a standing column, within its width
        const sheltered = props.columns.some(c => !c.gone && pp.z < c.z && pp.z > c.z - 6 && Math.abs(pp.x - c.x) < c.r + w.shadowM);
        if (!sheltered && !env.st.jump) { v.hit = true; env.hurt(dmg(w.damage), w.noRoll); env.push(0, -w.knockback); }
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

  // CO-OP, the friend's browser: his anchor in flight, and the yank that runs you over
  function mirrorFrame(dt) {
    const e = boss, a = e.act, q = K.Q, pp = P();
    e.exposed = Math.max(0, e.exposed - dt);
    if (a?.kind !== 'Q') { if (hand0) { hand0 = null; props.stowAnchor(); if (e.anchor) e.anchor.visible = true; } return; }
    a.t += dt; if (a.stage === 'windup' || a.stage === 'wrench') return;
    hand0 = hand;
    if (e.anchor) e.anchor.getWorldPosition(hand); else hand.set(e.g.position.x, 2, e.g.position.z);
    const k = a.stage === 'flight' ? Math.min(1, a.t / q.flight) : 1, y = env.groundY(a.tx, a.tz);
    tmp.set(hand.x + (a.tx - hand.x) * k, hand.y + (.6 - hand.y) * k + 3 * k * (1 - k) + y * k, hand.z + (a.tz - hand.z) * k);
    props.placeAnchor(hand, tmp, a.stage === 'flight' ? k * 14 : 0);
    if (a.stage === 'yank' && !a.hit && dist(pp.x, pp.z, e.g.position.x, e.g.position.z) < q.yankWidthM / 2 + .6 && !env.st.jump) { a.hit = true; env.hurt(dmg(q.yankDamage)); env.knock(e.g.position.x, e.g.position.z, 3); }
  }

  function constrain() {}
  // the wave can come from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => waves.filter(v => !v.hit && v.z > P().z && v.z < K.W.waveFrom + .1).map(v => ({ key: v, x: P().x, z: v.z, sign: 'wave' })).concat(O ? O.dangers() : []);

  function clear() {
    waves.length = shots.length = 0; D?.clear(); N?.clear(); O?.clear(); swings.clear(); S.clear(); looks.clear(); props.clear(); pendingR = false; flooded = false; hand0 = null; env.st.slowMul = 1;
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
      S.clear(); swings.clear(); D?.clear(); N?.clear(); O?.clear(); boss.stun = 0; boss.gcd = 0; boss.rest = 0; if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; },
    heal() { if (boss) boss.hp = boss.max; },
  };

  return { start, think, dance: D, near: N, own: O, mirror, update, warm: () => { const a = props.warm(), b = N?.warm(), c = O?.warm(); return () => { a?.(); b?.(); c?.(); }; }, constrain, clear, test, props, dangers, get boss() { return boss; } };
}
