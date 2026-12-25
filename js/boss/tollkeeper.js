// THE TOLLKEEPER, final boss of the Drowned Keep. Numbers: TOLL_KIT in js/data/tollkeeper.js.
//  plain hits  a chain of three: from his right, back again, and down over his head
//  Q Clapper Slam   the club comes down, a ring of water runs out from it
//  W Toll           he strikes his own bell; 3 seconds later the tide is in. Stand on a toll stone. The crack in his bell always blazes first
//  E Chain Drag     a loop of anchor chain drags you to him, unless a column stands between: then he is the one who hangs on it
//  R Eleven Bells   (at 66% and 33%, then on a cooldown) eleven circles light up in order and ring in the same order
//  Phase 3: the water never leaves for good.
//  Signature trick: his club hits a column while the water is high, and his own bell stuns him.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), the room through `props` (js/boss/tollProps.js), the light in the
// crack through `skin` (js/fx/tollSkin.js).
// CO-OP as in js/boss/drownedCaptain.js: share() = here and in the friend's browser (mirror()). Each browser checks its own hero.
import * as THREE from 'three';
import { TOLL_KIT as K } from '../data/tollkeeper.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';
import { NEW } from '../data/newLooks.js';
import { BOSS_MOVES } from '../data/bossMoves.js';
import { createDance } from './dance.js';   // THE NEW KEEP: moves that make you move (switch `movingBosses`)

const PLAIN = ['melee', 'melee2'];
export function createTollkeeper(env) {
  const { looks, props, skin, wounds, sfx, banner, toast, rand } = env, A = K.arena;
  if (NEW.movingBosses) K.extraMoves = [...(K.extraMoves || []), { key: 'whirl', name: 'Whirl' }, { key: 'cross', name: 'Cross' }];   // the boss test panel
  let boss = null, ai = true, pendingR = false, mirrored = false, blow = 0, bowed = false, bellHurt = 0, far = 0;   // far = seconds the hero has stayed out of his way (K.far)
  // tide.phase: null, 'rise' (he has rung, it comes), 'high', 'drain'
  const tide = { phase: null, t: 0, hit: false }, rings = [], drops = [], bells = [];
  let hook = null;   // the chain in the air: { x, z, ang, len, t, col, caught, from }
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), scale = () => (boss?.def?.specialScale ?? 1) * (NEW.movingBosses ? BOSS_MOVES.tollkeeper.hurt : 1), dmg = v => Math.round(v * scale()), ph = () => (boss ? boss.phase - 1 : 0), r2 = v => Math.round(v * 100) / 100;
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } }), play = (id, x, z, o) => looks.play(id, x, z, o);
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const D = NEW.movingBosses ? createDance({ id: 'tollkeeper', looks, sfx, toast, shake: env.shake, hurt: env.hurt, knock: env.knock, pull: env.pull, me: P, jumping: () => !!env.st.jump }) : null;
  const away = () => far >= K.far.after;
  const high = () => tide.phase === 'high', dry = (x, z) => props.isDry(x, z);
  const hand = new THREE.Vector3(), tip = new THREE.Vector3();
  const fist = () => { const b = boss?.mdl?.body.getObjectByName('handL'); if (b) b.getWorldPosition(hand); else hand.set(boss.g.position.x, 3, boss.g.position.z); return hand; };

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      const e = boss; if (!e) return; e.phase = n; skin.wound(n);
      if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n > 1) { sfx('bellCrack'); env.shake(.3); skin.ring(1); const p = e.g.position; play(K.W.look.ring, p.x, p.z, { level: n }); env.burst?.(p.x, env.groundY(p.x, p.z) + 4.6, p.z, 40); }
      props.columnsUp();
      if (!tide.phase) props.tide(n >= K.tide.fromPhase ? K.tide.ankle : 0, 1.6);
    },
    dance(kind, x, z, ang, lvl) { D?.show(boss, kind, x, z, ang, lvl, scale()); skin.flare(.8, 1.1); },
    swing(x, z, ang, windup, side = 1) {
      swings.show(x, z, ang, windup, boss.phase); skin.flare(.35, windup); const s = swings.list.at(-1);
      looks.add(null, Math.max(.01, windup - .09), null, () => { if (swings.list.includes(s)) play(K.melee.sweep, x, z, { facing: ang, level: boss?.phase, overrides: { side } }); });
    },
    // the third blow: down on one spot
    drop(x, z, r, t, lvl, damage) { const m = K.melee.third; looks.warnCircle(m.look.warn, x, z, r, t, lvl); drops.push({ x, z, r, t, damage, land: m.look.land }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    // reach = how far the rings of water run, waves = how many. The sky darkens and light gathers in the club while it is up: get away from there
    slam(x, z, lvl, reach, waves) {
      const q = K.Q; looks.warnCircle(q.look.warn, x, z, q.radiusM, q.windup, lvl); sfx('clubLift'); drops.push({ x, z, r: q.radiusM, t: q.windup, damage: q.damage, land: q.look.land, splash: q.look.splash, ring: true, reach, waves, lvl });
      skin.flare(.8, q.windup); if (!tide.phase) looks.mood.play(q.look.mood, [.004, .03, .06], q.dread, .7, q.windup - .7, .35); wounds.lift(q.windup); for (const at of [.45, .8]) looks.add(null, q.windup * at, null, () => env.shake(.10 + .12 * at));
    },
    // the crack always blazes before the bell rings: dim to full in the time of the wind-up
    toll() { const p = boss.g.position; play(K.W.look.blaze, p.x, p.z, { overrides: { duration: K.W.windup + .08 } }); sfx('bellDraw'); skin.charge(K.W.windup); looks.mood.play(K.W.look.mood, [.004, .05, .07], .42, .5, K.W.windup + K.W.rise - .6, .8); },
    rung(lvl) {
      const e = boss, w = K.W; sfx('tollBell'); env.shake(.75); play(w.look.ring, e.g.position.x, e.g.position.z, { level: lvl }); props.ringAt(e.g.position.x, e.g.position.z); skin.ring();
      tide.phase = 'rise'; tide.t = 0; tide.hit = false; tide.lvl = lvl; props.tide(1, w.rise); sfx('tideRise');
      for (const s of props.stones) play(w.look.safe, s.x, s.z, { ground: true, overrides: { radius: s.r, lift: s.h, duration: w.rise + .4 } });
      env.hint?.('tollTide', 'The tide is coming. Get up on a stone');
    },
    tideHere() {
      const w = K.W; sfx('tideSlam'); env.shake(.35); const pp = P();
      for (const s of props.stones) play(w.look.surge, s.x, s.z, { ground: true });
      if (!dry(pp.x, pp.z) && props.inRoom(pp.x, pp.z) && !env.st.jump) { play(w.look.splash, pp.x, pp.z, { overrides: { radius: 1.25, height: 1.9 } }); env.hurt(dmg(w.damage), true); if (boss) env.knock(boss.g.position.x, boss.g.position.z, w.knockback); }
    },
    ebb() { tide.phase = 'drain'; tide.t = 0; props.tide(boss && boss.phase >= K.tide.fromPhase ? K.tide.ankle : 0, K.W.drain); sfx('tideEbb'); },
    // the chain. len = how far it flies, cx = the column that is in its way (null = none)
    aimChain(x, z, ang, len, lvl) { const q = K.E; looks.warnLine(q.look.warn, x, z, ang, len, q.widthM, q.windup, lvl); sfx('chainLift'); if (mirrored) boss.act = { kind: 'E', t: 0 }; },
    hurl(x, z, ang, len, cx, cz, cr, bite = 1) { sfx('chainThrow'); hook = { x, z, ang, len, bite, t: 0, col: cx === null ? null : { x: cx, z: cz, r: cr }, caught: false, stage: 'fly' }; },
    held() { toast('His chain is caught on the column. Hit him'); sfx('chainCatch'); SHOW.expose(K.E.tugSeconds); if (hook) { hook.stage = 'held'; if (hook.col) play(K.E.look.caught, hook.col.x, hook.col.z, { overrides: { radius: 3 } }); } },
    freed() { hook = null; props.stowChain(); },
    // Eleven Bells: first he gathers, then the places come in two lots (see `lots`), each around the hero as he stands THEN
    gather() { const r = K.R; sfx('bellDraw'); skin.charge(r.lightAt); looks.mood.play(r.look.mood, [.01, .045, .075], .34, .6, r.beatAt + r.count * r.beatEvery - 1, 1); banner('Eleven Bells. Go where it has already rung'); },
    // list = the places, first = the number of the first of them, from = the last place of the lot before (the thread of light goes on from it)
    bells(list, first, from, lvl) {
      const r = K.R, t0 = lotAt(first), path = from ? [from, ...list] : list, i0 = first - (from ? 1 : 0), [mx, mz] = path.reduce((m, p) => [m[0] + p[0] / path.length, m[1] + p[1] / path.length], [0, 0]);
      play(r.look.thread, mx, mz, { ground: true, overrides: { spots: path.map(([x, z]) => [x - mx, z - mz]), lightAt: r.lightAt + i0 * r.lightEvery - t0, lightEvery: r.lightEvery, beatAt: r.beatAt + i0 * r.beatEvery - t0, beatEvery: r.beatEvery, duration: r.beatAt + (first + list.length) * r.beatEvery - t0 } });
      list.forEach(([x, z], i) => bells.push({ x, z, i: first + i, light: r.lightAt + (first + i) * r.lightEvery, burst: r.beatAt + (first + i) * r.beatEvery, t: t0, lit: false, lvl }));
    },
    clang(x, z) {
      const e = boss, c = props.columns.filter(c => !c.gone).sort((a, b) => dist(a.x, a.z, x, z) - dist(b.x, b.z, x, z))[0]; if (c) props.crumble(c);
      swings.clear(); D?.clear(); drops.length = 0; e.act = null; e.face = null; cue(e, null); sfx('tollBell'); sfx('bellClang'); env.shake(.55); play(K.W.look.ring, e.g.position.x, e.g.position.z, { level: 3 }); skin.ring(K.clang.seconds);
      e.stun = Math.max(e.stun, K.clang.seconds); looks.dizzy(K.clang.dizzy, actorOf(e), K.clang.seconds); SHOW.expose(K.clang.seconds); banner('His own bell stuns him!');
    },
    tired() { const e = boss; cue(e, null); e.stun = Math.max(e.stun, K.R.tiredSeconds); SHOW.expose(K.R.tiredSeconds); toast('The bell has rung itself out. Now'); },
    bow() { cue(boss, 'bow', 1.15); sfx('bellBow'); },
  };
  // the second the places are chosen that begin with this number: a breath before the first of them lights up
  const lotAt = first => K.R.lightAt + first * K.R.lightEvery - .06;
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; props.build(); e.phase = 1; e.act = null; e.gcd = 1.2; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); D?.reset(); e.cds = { ...K.firstUse, R: 99 }; pendingR = false; mirrored = false; blow = 0; far = 0; bowed = !env.coin?.(); env.st.slowMul = 1; props.columnsUp(); skin.wound(1); enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; if (K.R.castAtPhase.includes(n)) pendingR = true; share('phase', n); }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }

  // the first standing column on the way from a to b that a thing of this width would touch
  function columnOn(ax, az, bx, bz, wide) {
    const vx = bx - ax, vz = bz - az, l2 = vx * vx + vz * vz || 1; let best = null, at = 2;
    for (const c of props.columns) { if (c.gone) continue; const u = Math.max(0, Math.min(1, ((c.x - ax) * vx + (c.z - az) * vz) / l2)); if (Math.hypot(c.x - ax - vx * u, c.z - az - vz * u) < c.r + wide && u < at && u > .02) { at = u; best = c; } } return best;
  }

  // ---------- the moves ----------
  // his club lands `metres` beside the hero, k away from him: its head must never hide the hero from the camera. Left or right is luck
  const beside = (metres, k) => Math.asin(Math.min(.6, metres / k)) * (rand(0, 1) < .5 ? -1 : 1);
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase, cd = s => s * K.cooldownScale[ph()], d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z);
    if (D?.has(kind)) { e.act = D.begin(e, kind, r2(ang)); share('dance', kind, r2(x), r2(z), r2(ang), lvl); return; }
    if (kind === 'melee') {
      blow = again ? (blow + 1) % 2 : 0; share('cue', PLAIN[blow], again ? K.melee.again : K.melee.windup); const a = swings.aim(e, p, again).map(r2); share('swing', ...a, blow ? -1 : 1);
      e.act = { kind, t: 0, x: a[0], z: a[1], ang: a[2], windup: a[3], end: a[3] + .3 }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'melee3') {
      const m = K.melee.third, k = Math.min(m.ahead, Math.max(m.near, d)), side = ang + beside(m.aside, k), tx = r2(x + Math.sin(side) * k), tz = r2(z + Math.cos(side) * k); blow = 1; share('cue', 'melee3', m.windup); share('drop', tx, tz, m.radiusM, m.windup, lvl, m.damage);
      e.act = { kind, t: 0, tx, tz, r: m.radiusM, windup: m.windup, end: m.windup + .55 }; e.face = side; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      // he steps in while the club goes up, so the head of it comes down where you stood
      const q = K.Q, go = Math.max(0, d - q.reachM), step = Math.min(go, (away() ? K.far.slamRange : q.range) - q.reachM), sx = x + (p.x - x) / d * step, sz = z + (p.z - z) / d * step, ok = env.canStand(sx, sz), bx = ok ? sx : x, bz = ok ? sz : z, k = Math.min(q.reachM, Math.max(q.nearM, dist(bx, bz, p.x, p.z)));
      const side = ang + beside(q.aside, k), tx = r2(bx + Math.sin(side) * k), tz = r2(bz + Math.cos(side) * k); share('cue', 'Q', q.windup); share('slam', tx, tz, lvl, away() ? K.far.ringRadius : q.ring.maxRadius, away() ? K.far.waves : 1);
      e.act = { kind, t: 0, x: bx, z: bz, pace: Math.max(6.5, dist(x, z, bx, bz) / (q.windup * .7)), tx, tz, r: q.radiusM, windup: q.windup, end: q.windup + q.stuckSeconds }; e.face = side; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      share('cue', 'W', K.W.windup); share('toll'); e.act = { kind, t: 0, windup: K.W.windup, end: K.W.windup + 1.3 }; e.cds.W = cd(K.W.cooldown);
    } else if (kind === 'E') {
      const q = K.E; share('cue', 'E', q.windup); share('aimChain', r2(x), r2(z), r2(ang), q.lengthM, lvl); e.act = { kind, t: 0, x, z, ang: r2(ang), windup: q.windup, stage: 'windup', twice: away() && !again, bite: away() ? K.far.bite : 1 }; e.face = ang; e.cds.E = cd(q.cooldown);
    } else if (kind === 'R') {
      // three on the hero and eight around him; the eight first, in phase 3 the three first. Where the round starts is luck
      const r = K.R, lots = lvl >= 3 ? [[3, r.inner], [8, r.outer]] : [[8, r.outer], [3, r.inner]]; pendingR = false; share('cue', 'R', r.beatAt); share('gather');
      e.act = { kind, t: 0, end: r.beatAt + (r.count - 1) * r.beatEvery + .5, lots, put: [], turn: rand(0, 6.283), way: rand(0, 1) < .5 ? 1 : -1 }; e.face = ang; e.cds.R = r.cooldown;
    } else if (kind === 'bow') { bowed = true; share('bow'); e.act = { kind, t: 0, end: K.bow.seconds }; e.face = ang; }
  }
  // THE PLACES OF ELEVEN BELLS: n of them, `far` metres around the hero wherever he stands. A place in a wall, on a column or on another bell
  // is given up for the nearest free one, so in a corner all of them crowd around him and one always lies on the hero himself.
  function placeBells(n, far, a) {
    const p = prey(), hx = p.x, hz = p.z, R = K.R.radiusM, put = [], free = (x, z, gap) => env.canStand(x, z) && [...a.put, ...put].every(q => dist(q[0], q[1], x, z) > gap), want = Array.from({ length: n }, (_, i) => { const q = a.turn + a.way * i / n * 6.283; return [hx + Math.sin(q) * far, hz + Math.cos(q) * far]; });
    const lost = want.filter(([x, z]) => { const ok = env.canStand(x, z); if (ok) put.push([x, z]); return !ok; }), old = a.put; a = { ...a, put: far < R ? [] : old };   // the three may lie on the eight: he has run there
    for (const w of lost) { let best = null, bs = 1e9; for (const gap of [R * 1.35, R * .9]) { for (let k = far < R ? .6 : far - 2; k < far + 9; k += 1.1) for (let i = 0; i < 28; i++) { const q = i / 28 * 6.283, x = hx + Math.sin(q) * k, z = hz + Math.cos(q) * k, s = k + .25 * dist(x, z, w[0], w[1]); if (s < bs && free(x, z, gap)) { bs = s; best = [x, z]; } } if (best) break; } if (best) put.push(best); else put.push([hx, hz]); }
    if (far < R && !put.some(q => dist(q[0], q[1], hx, hz) < R - .4)) put[0] = [hx, hz];
    const turn = q => { let v = (Math.atan2(q[0] - hx, q[1] - hz) - a.turn) * a.way; v = v % 6.2832; return v < -.01 ? v + 6.2832 : v; };
    return put.sort((x, y) => turn(x) - turn(y)).map(q => q.map(r2));
  }
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }
  // his club reaches this column
  const struck = a => a.kind === 'melee' ? props.columns.find(c => !c.gone && swings.reaches({ x: a.x, z: a.z, ang: a.ang }, c.x, c.z)) : props.columns.find(c => !c.gone && dist(c.x, c.z, a.tx, a.tz) < a.r * .75 + c.r) || columnOn(boss.g.position.x, boss.g.position.z, a.tx, a.tz, .3);
  function clang(c) { share('clang', r2(c.x), r2(c.z)); S.clear(); boss.act = null; boss.face = null; boss.gcd = boss.rest = 0; boss.gcd = K.clang.seconds + K.pause[ph()]; }

  function runAct(e, p, dt) {
    if (e.act.dance) { if (D.run(e, dt, share)) { const m = e.act.m; if (m.open) share('expose', m.open); finish(e, !!m.open); e.gcd = e.rest = m.open || m.after; S.clear(); } return false; }
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' || a.kind === 'melee3' || a.kind === 'Q') {
      if (a.kind === 'melee' && a.t < a.windup) swings.walk(a, p, dt);
      if (a.kind === 'Q' && a.t < a.windup * .8) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d > .05) { const k = Math.min(1, a.pace * dt / d); p.x += dx * k; p.z += dz * k; } }
      if (a.t >= a.windup && !a.landed) { a.landed = true; if (high()) { const c = struck(a); if (c) { clang(c); return false; } } if (a.kind === 'Q') share('expose', K.Q.stuckSeconds); }
      if (a.t >= a.end) finish(e); return false;
    }
    if (a.kind === 'W') { if (a.t >= a.windup && !a.rung) { a.rung = true; share('rung', e.phase); } if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'E') {
      const q = K.E;
      if (a.stage === 'windup' && a.t >= q.windup) {
        const ux = Math.sin(a.ang), uz = Math.cos(a.ang), c = columnOn(a.x, a.z, a.x + ux * q.lengthM, a.z + uz * q.lengthM, q.widthM * .32), len = c ? dist(a.x, a.z, c.x, c.z) : q.lengthM, first = c && heroes().every(h => { const s = (h.x - a.x) * ux + (h.z - a.z) * uz; return !(s > 0 && s < len && Math.abs((h.x - a.x) * uz - (h.z - a.z) * ux) < q.widthM / 2 + .35); });
        a.col = first ? c : null; a.stage = 'fly'; a.t = 0; share('hurl', r2(a.x), r2(a.z), a.ang, r2(len), a.col ? r2(c.x) : null, a.col ? r2(c.z) : null, a.col ? c.r : 0, a.bite);
      } else if (a.stage === 'fly' && a.t >= q.flight + (a.col ? .05 : q.pullSeconds + .1)) { if (a.col) { a.stage = 'held'; a.t = 0; share('cue', 'tug', 1.55); share('held'); } else { share('freed'); if (a.twice && env.seen?.(e) !== false && dist(p.x, p.z, prey().x, prey().z) > q.minRange) { begin('E', true); return false; } finish(e); e.gcd = Math.min(e.gcd, .2); } }   // it missed a hero far away: once more
      else if (a.stage === 'held' && a.t >= q.tugSeconds) { share('freed'); finish(e, true); }
      return false;
    }
    if (a.kind === 'R') { if (a.lots.length && a.t >= lotAt(a.put.length)) { const [n, far] = a.lots.shift(), first = a.put.length, from = a.put.at(-1) || null, list = placeBells(n, far, a); a.put.push(...list); share('bells', list, first, from, e.phase); }
      if (a.t >= a.end) { share('tired'); finish(e, true); e.gcd = K.R.tiredSeconds + K.pause[ph()]; } return false; }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds; if (pendingR && !tide.phase) return 'R';
    if (pendingR) return null;
    if (D && !tide.phase) { const m = D.pick(ph()); if (m) return m; }
    if (c.W <= 0 && !tide.phase) return 'W';
    if (away() && c.Q <= 0 && d < K.far.slamRange) return 'Q';   // from far off the slam comes first: that brings him close
    if (c.E <= 0 && d < K.E.range && d > K.E.minRange) return 'E';
    if (c.Q <= 0 && d < (away() ? K.far.slamRange : K.Q.range)) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    far = d > K.far.metres ? Math.min(K.far.after + .5, far + dt) : Math.max(0, far - dt * K.far.fade);
    for (const k in e.cds) e.cds[k] -= dt * (away() ? k === 'E' ? K.far.chain : k === 'Q' ? K.far.slam : 1 : 1);
    if (away()) { e.gcd -= dt * (K.far.hurry - 1); e.rest -= dt * (K.far.hurry - 1); }
    D?.tick(dt, d); e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if (!bowed) { begin('bow'); return false; }
    if ((e.roar -= dt) > 0 || (e.rest -= dt) > 0) return false;
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m === 'melee3' && d > K.melee.reach + FAIR.chase + .8) S.rest(e, ph()); else if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { S.lead(m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && e.gcd <= 0) { S.lead('melee', ph()); begin('melee'); return false; }
    if (d > K.melee.reach * .85) { const s = e.spd * K.speed[ph()] * (tide.phase === 'high' ? K.W.hurry : 1) * (away() ? K.far.stride : 1); p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  function update(dt) {
    looks.update(dt); skin.update(dt); wounds.update(dt, boss, skin); const pp = P(), st = env.st; props.update(dt, boss ? [boss.g.position, ...heroes()] : heroes());
    if (mirrored && boss) boss.exposed = Math.max(0, boss.exposed - dt);
    if (!boss) return;
    swings.update(dt, () => dmg(K.melee.damage)); D?.update(dt); bellHurt = Math.max(0, bellHurt - dt);
    for (let i = drops.length - 1; i >= 0; i--) {   // the club comes down on a spot
      const s = drops[i]; if ((s.t -= dt) > 0) continue; drops.splice(i, 1); play(s.land, s.x, s.z, { level: boss.phase, overrides: { radius: s.r } }); if (!s.ring) { const h = K.melee.third.look; play(h.splash, s.x, s.z, { overrides: { radius: 1.55, height: 2.5 } }); play(h.ripple, s.x, s.z, { overrides: { from: .8, radius: 4.2, height: .55, duration: .5 } }); props.ringAt(s.x, s.z); } sfx(s.ring ? 'clubSlam' : 'slam'); env.shake(s.ring ? .8 : .28);
      if (dist(pp.x, pp.z, s.x, s.z) < s.r && !st.jump) { env.hurt(dmg(s.damage)); env.knock(s.x, s.z, 1.6); }
      if (s.ring) { const q = K.Q.ring; play(s.splash, s.x, s.z, { overrides: { radius: 1.9, height: 3 } }); for (let n = 0; n < s.waves; n++) { const go = () => play(K.Q.look.ring, s.x, s.z, { level: s.lvl, overrides: { from: q.from, radius: s.reach, duration: (s.reach - q.from) / q.speed } }), wait = n * K.far.waveGap; if (n) looks.add(null, wait, null, go); else go(); rings.push({ x: s.x, z: s.z, r: q.from - q.speed * wait, max: s.reach, bite: s.waves > 1 ? K.far.bite : 1, hit: false }); } props.ringAt(s.x, s.z); sfx('wave'); }
    }
    for (let i = rings.length - 1; i >= 0; i--) {   // the ring of water
      const s = rings[i], q = K.Q.ring; s.r += q.speed * dt; if (s.r > s.max) { rings.splice(i, 1); continue; }
      if (!s.hit && Math.abs(dist(pp.x, pp.z, s.x, s.z) - s.r) < q.width / 2 + .25) { if (dry(pp.x, pp.z) || st.jump || st.dodge) { s.hit = true; } else { s.hit = true; env.hurt(dmg(q.damage * s.bite)); } }
    }
    if (tide.phase) { tide.t += dt; const w = K.W;
      if (tide.phase === 'rise' && tide.t >= w.rise) { tide.phase = 'high'; tide.t = 0; if (!tide.hit) { tide.hit = true; SHOW.tideHere(); } }
      else if (tide.phase === 'high' && tide.t >= w.highSeconds[(tide.lvl || 1) - 1]) SHOW.ebb();
      else if (tide.phase === 'drain' && tide.t >= w.drain) tide.phase = null; }
    for (let i = bells.length - 1; i >= 0; i--) {   // Eleven Bells
      const b = bells[i], r = K.R; b.t += dt;
      if (!b.lit && b.t >= b.light) { b.lit = true; const left = b.burst - b.light; const on = looks.draped(b.x, b.z, r.radiusM + .3); play(r.look.mark, b.x, b.z, { ground: on.ground, overrides: { radius: r.radiusM, duration: left, soon: r.beatEvery * 2, posts: props.columns.filter(c => !c.gone && dist(c.x, c.z, b.x, b.z) < 9).map(c => [c.x - b.x, c.z - b.z]), ...(on.drape && { drape: on.drape }) } }); sfx('bellNote' + b.i); skin.flare(.6, .2); }
      if (b.t < b.burst) continue; bells.splice(i, 1); play(r.look.burst, b.x, b.z, { level: b.lvl, overrides: { radius: r.radiusM } }); sfx('bellBeat' + b.i); env.shake(.16); skin.ring(.25); if (boss) play(r.look.note, boss.g.position.x, boss.g.position.z);
      if (bellHurt <= 0 && dist(pp.x, pp.z, b.x, b.z) < r.radiusM && !st.jump) { bellHurt = r.grace; env.hurt(dmg(r.damage)); }
    }
    if (hook) flyChain(dt, pp);
    // low in the water you wade
    const wet = props.level > .1 && !dry(pp.x, pp.z) && props.inRoom(pp.x, pp.z) && !boss.dead; st.slowMul = !wet ? 1 : props.level > .55 ? K.tide.low : K.tide.wade;
  }
  // the loop flies, catches you (each browser its own hero) or the column, and comes back
  function flyChain(dt, pp) {
    const h = hook, q = K.E, ux = Math.sin(h.ang), uz = Math.cos(h.ang), e = boss; h.t += dt; fist(); const y = env.groundY(e.g.position.x, e.g.position.z);
    if (h.stage === 'held') { tip.set(h.col.x, env.groundY(h.col.x, h.col.z) + 1.35, h.col.z); props.placeChain(hand, tip, .10, h.t, h.col.r + .22); return; }
    const go = Math.min(1, h.t / q.flight), back = Math.max(0, h.t - q.flight) / q.pullSeconds, reach = h.len * (h.caughtAt ? Math.min(go, h.caughtAt / h.len) : go);
    if (!h.caught && !h.col && !env.st.dead) { const s = (pp.x - h.x) * ux + (pp.z - h.z) * uz, off = Math.abs((pp.x - h.x) * uz - (pp.z - h.z) * ux); if (s > .5 && s < reach + .3 && back < .15 && off < q.widthM / 2 + .35 && !env.st.jump && !env.st.dodge) { h.caught = true; h.caughtAt = Math.max(s, .6); h.hold = 0; sfx('chainCatch'); env.hurt(dmg(q.damage * h.bite)); env.shake(.25); } }
    if (h.caught) {   // pulled in, stopped by anything solid
      h.hold += dt; env.hold?.(.08); const d = dist(pp.x, pp.z, e.g.position.x, e.g.position.z), step = Math.min(Math.max(0, d - q.pullTo), h.caughtAt / q.pullSeconds * dt * 1.15); if (step > 0) env.pull((e.g.position.x - pp.x) / d * step, (e.g.position.z - pp.z) / d * step);
      tip.set(pp.x, env.groundY(pp.x, pp.z) + 1, pp.z); props.placeChain(hand, tip, .15, h.t); if (h.hold > q.pullSeconds) { hook = null; props.stowChain(); } return;
    }
    const s = reach * (1 - Math.min(1, back)); tip.set(h.x + ux * s, y + 1.05 + .7 * Math.sin(go * Math.PI) * (1 - back), h.z + uz * s); props.placeChain(hand, tip, h.col ? .2 : .35 + .5 * back, h.t); if (back >= 1 && !h.col) { hook = null; props.stowChain(); }
  }

  function constrain() {}
  // the ring of water can come from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => rings.filter(s => !s.hit && s.r > 0 && s.r < dist(P().x, P().z, s.x, s.z)).map(s => { const d = dist(P().x, P().z, s.x, s.z) || 1; return { key: s, x: s.x + (P().x - s.x) / d * s.r, z: s.z + (P().z - s.z) / d * s.r, sign: 'wave' }; });

  function calm() { D?.clear(); rings.length = drops.length = bells.length = 0; hook = null; tide.phase = null; swings.clear(); S.clear(); }
  function clear() { const was = boss; calm(); looks.clear(); skin.clear(was?.dying); wounds.clear(); env.st.slowMul = 1; pendingR = false; if (was) { was.act = null; was.face = null; was.lift = 0; } if (!was?.dying) props.clear(); else { props.tide(.0, 2.4); props.stowChain(); } boss = null; }

  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); pendingR = false; } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); pendingR = false; } },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; if (e.act) { hook = null; props.stowChain(); bells.length = 0; e.act = null; e.face = null; }
      S.clear(); swings.clear(); D?.clear(); drops.length = 0; e.stun = 0; e.gcd = 0; e.rest = 0; e.roar = 0;
      if (kind === 'clang') { const c = props.columns.find(c => !c.gone); if (c) clang(c); return; }
      if (kind === 'tug') { const x = e.g.position.x, z = e.g.position.z, c = props.columns.filter(c => !c.gone).sort((a, b) => dist(a.x, a.z, x, z) - dist(b.x, b.z, x, z))[0]; if (!c) return; const ang = r2(Math.atan2(c.x - x, c.z - z)); share('cue', 'E', K.E.windup); share('aimChain', r2(x), r2(z), ang, K.E.lengthM, e.phase); e.act = { kind: 'E', t: 0, x, z, ang, windup: K.E.windup, stage: 'windup' }; e.face = ang; return; }
      if (kind === 'melee') { S.lead('melee', 0); begin('melee'); if (!ai) queue = ['melee', 'melee3']; return; } if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; },
  };
  let queue = [];   // the test panel's chain of three, with his brain switched off
  const thinkAll = (e, ...a) => { const r = think(e, ...a); if (!ai && queue.length && !e.act && e.stun <= 0) begin(queue.shift(), true); return r; };

  // js/game/warmFight.js: his room is built and drawn once while the loading screen is up
  const warm = () => { const a = props.warm(), b = wounds.warm(); return () => { a(); b(); }; };
  const hazards = () => ({ K, swings, drops, rings, bells, tide, props, hook });
  return { start, warm, think: thinkAll, dance: D, mirror, update, constrain, clear, test, props, dangers, hazards, skin, wounds, get boss() { return boss; } };
}
