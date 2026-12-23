// VESPERLOCK, the door that is a boss. Numbers: VESPER_KIT in js/data/vesperlock.js.
//  plain hits  his claw, straight out, one to three times
//  Q Key Turn        his left shoulder goes back, then the claw sweeps everything but the place behind that shoulder
//  W Bar the Way     two doors slam together around you: out through the open ends of the lane
//  E Threshold       (from 66%) he leaps. Where he lands, a threshold stays in the floor
//  R Last Entry      (from 33%) he folds shut, and a wall of light bursts out of the lock. Dodge through it, or use a door
//  Signature trick: a threshold remembers which way you crossed it. Cross it toward him and a one-way door stands up, its arrow on him.
//  His next wall of light goes in through that door and comes out behind him: he is on his knees. Cross it the other way and it turns around.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), what stays in the room through `props` (js/boss/vesperProps.js).
// CO-OP as in js/boss/drownedCaptain.js: share() = here and in the friend's browser (mirror()). Each browser checks its own hero; who
// crossed a threshold is decided by the host alone, for both heroes.
import { VESPER_KIT as K } from '../data/vesperlock.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';

const RAD = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createVesperlock(env) {
  const { looks, props, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, mirrored = false, pending = [], casts = 0, nextId = 1, told = 0;
  // fans, lanes, drops = blows that are on their way. prints = his thresholds, walls = his walls of light
  const fans = [], lanes = [], drops = [], prints = [], walls = [], later = [];
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me], A = () => env.arena();
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), scale = () => boss?.def?.specialScale ?? 1, dmg = v => Math.round(v * scale()), ph = () => (boss ? boss.phase - 1 : 0), r2 = v => Math.round(v * 100) / 100;
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } }), play = (id, x, z, o) => looks.play(id, x, z, o);
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const fanOf = ang => ang + K.Q.turnDeg * RAD, inFan = (f, x, z) => { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); return d < K.Q.radiusM && (d < .9 || Math.abs(wrap(Math.atan2(dx, dz) - fanOf(f.ang))) < K.Q.spanDeg * RAD / 2); };
  const inLane = (l, x, z) => { const dx = x - l.x, dz = z - l.z, s = Math.sin(l.ang), c = Math.cos(l.ang); return Math.abs(dx * c - dz * s) < K.W.halfM && Math.abs(dx * s + dz * c) < K.W.lengthM / 2; };
  // does the arrow of this threshold point at him?
  const right = p => p.ang !== null && !!boss && Math.cos(p.ang - Math.atan2(boss.g.position.x - p.x, boss.g.position.z - p.z)) > K.print.facing;

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) { const e = boss; if (!e) return; e.phase = n; if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]); if (n > 1) { sfx('lockGroan'); env.shake(.3); const { x, z } = e.g.position; play('vesperShards', x, z, { overrides: { count: 34, height: 3, spread: 7 } }); } },
    swing(x, z, ang, windup) { swings.show(x, z, ang, windup, boss.phase); later.push({ t: windup - .02, f: () => { play('vesperStab', x, z, { facing: ang, overrides: { radius: K.melee.range } }); sfx('glassClaw'); } }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    // `latch` = the heavy click just before every special lands
    fan(x, z, ang, t, lvl) {
      const q = K.Q, span = q.spanDeg * RAD; looks.play(q.look.warn, x, z, { facing: fanOf(ang), level: lvl, overrides: { shape: 'cone', length: q.radiusM, radius: q.radiusM, span, duration: t } }); play(q.look.key, x, z, { facing: ang, overrides: { duration: t / .76, radius: q.radiusM, turn: q.turnDeg * RAD, span } });
      sfx('keyWind'); fans.push({ x, z, ang, t, all: t }); later.push({ t: t - .24, f: () => sfx('latch') });
    },
    lane(x, z, ang, t, lvl) {
      const w = K.W, back = w.lengthM / 2; looks.warnLine(w.look.warn, x - Math.sin(ang) * back, z - Math.cos(ang) * back, ang, w.lengthM, w.halfM * 2, t, lvl); play(w.look.doors, x, z, { facing: ang, overrides: { duration: t / .52, half: w.halfM, length: w.lengthM } });
      sfx('doorsRise'); lanes.push({ x, z, ang, t }); later.push({ t: t - .24, f: () => sfx('latch') });
    },
    leap(x, z, t, lvl) { looks.warnCircle(K.E.look.warn, x, z, K.E.radiusM, t, lvl); sfx('wingLeap'); drops.push({ x, z, t }); later.push({ t: t - .24, f: () => sfx('latch') }); },
    print(id, x, z) { prints.push({ id, x, z, ang: null, life: K.print.life, was: [] }); props.print(id, x, z); sfx('threshold'); if (told < 1) { told = 1; toast('He left a threshold. Cross it toward him'); } },
    turn(id, ang) { const p = prints.find(p => p.id === id); if (!p) return; p.ang = ang; props.turn(id, ang); sfx(right(p) ? 'arrowRight' : 'arrowWrong'); if (told < 2 && right(p)) { told = 2; toast('A one-way door. Keep it between you and him'); } },
    unprint(id, bright) { const i = prints.findIndex(p => p.id === id); if (i >= 0) prints.splice(i, 1); props.drop(id, bright); },
    fold() { sfx('foldShut'); looks.mood.play(K.R.look.mood, K.R.dusk.color, K.R.dusk.strength, .7, K.R.windup - .7, .5); },
    // the way of the wall is set: the floor shows it, and a gold star rises behind every door that will take it
    lock(x, z, ang, t, lvl) {
      const r = K.R; looks.warnLine(r.look.warn, x, z, ang, r.lengthM, r.widthM, t, lvl); sfx('lockAim'); later.push({ t: t - .28, f: () => sfx('latch') });
      for (const p of prints) if (right(p)) { const u = [Math.sin(ang), Math.cos(ang)]; play(r.look.safe, p.x + u[0] * 1.9, p.z + u[1] * 1.9, { overrides: { duration: t + .5 } }); }
    },
    wall(id, x, z, ang) { const e = boss; sfx('wallBurst'); env.shake(.5); play(K.R.look.burst, x, z, { facing: ang, level: e.phase }); walls.push({ id, x, z, ang, d: .8 }); props.wall(id, x, z, ang); },
    // the wall went in through a door, and that door opens again behind him
    through(id, printId, bx, bz, ang) { const w = walls.findIndex(w => w.id === id), p = prints.find(p => p.id === printId); if (w >= 0) walls.splice(w, 1); props.endWall(id, p?.x, p?.z); SHOW.unprint(printId, true); sfx('wallThrough'); props.openExit(bx, bz, ang); later.push({ t: K.trick.wait - .12, f: () => { props.wall(id + 'b', bx, bz, ang, true); sfx('wallBurst', { volume: .7 }); back = { id: id + 'b', d: 0 }; } }); },
    kneel() {
      const e = boss, T = K.trick, { x, z } = e.g.position; if (back) props.endWall(back.id); back = null; for (const w of walls) props.endWall(w.id); walls.length = fans.length = lanes.length = drops.length = later.length = 0; swings.clear();
      e.act = null; e.face = null; cue(e, null); e.stun = Math.max(e.stun, T.seconds); sfx('kneel'); env.shake(.6); play('vesperShards', x, z, { overrides: { count: 60, height: 3.6, spread: 9, lift: 7, duration: 1.3 } }); play('vesperLatch', x, z, { facing: e.g.rotation.y, overrides: { radius: 7 } });
      looks.dizzy(T.dizzy, actorOf(e), T.seconds); SHOW.expose(T.seconds); later.push({ t: 1.1, f: () => toast('Caught by his own wall!') });   // only when his wall is gone, so the words never cover it
    },
  };
  let veil = 0, back = null;   // the wall that comes out behind him
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = 1; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); e.cds = { ...K.firstUse, R: 99 }; pending = []; casts = 0; mirrored = false; const a = A(); props.fence(a.x, a.z, a.r); enter(e);
  }
  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; share('phase', n); if (n === K.E.fromPhase) { pending = ['E']; e.cds.E = 0; } if (K.R.castAtPhase.includes(n)) pending = ['R']; }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }
  const inside = (x, z, m = 1.2) => { const a = A(), d = dist(x, z, a.x, a.z), k = d > a.r - m ? (a.r - m) / d : 1; return [a.x + (x - a.x) * k, a.z + (z - a.z) * k]; };

  // where he comes down: never on the plate or on you, but next to it on the far side from the camera, so you both stay in sight
  function beside(x, z, tx, tz) {
    const m = K.E.landM, d = dist(x, z, tx, tz) || 1; let ox = (x - tx) / d * m, oz = (z - tz) / d * m; if (oz > -m * .6) { ox = Math.sign(ox || 1) * m * .62; oz = -m * .78; }
    for (const s of [1, -1]) { const [bx, bz] = inside(tx + ox * s, tz + oz, 1).map(r2); if (dist(bx, bz, tx, tz) > m * .6 && env.canStand(bx, bz)) return [bx, bz]; } return [tx, tz];
  }

  // ---------- the moves ----------
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase, cd = s => s * K.cooldownScale[ph()], d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z);
    if (kind === 'melee') {
      share('cue', 'melee', again ? K.melee.again : K.melee.windup); const a = swings.aim(e, p, again).map(r2); share('swing', ...a); e.act = { kind, t: 0, x: a[0], z: a[1], windup: a[3], end: a[3] + .3 }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, t = again ? q.again : q.windup; share('cue', 'Q', t); share('fan', r2(x), r2(z), r2(ang), t, lvl); e.act = { kind, t: 0, end: t + .55 }; e.face = r2(ang); e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const w = K.W, t = again ? w.again : w.windup, k = Math.min(d, w.range); share('cue', 'W', t); share('lane', r2(x + Math.sin(ang) * k), r2(z + Math.cos(ang) * k), r2(ang), t, lvl); e.act = { kind, t: 0, end: t + .5 }; e.face = ang; e.cds.W = cd(w.cooldown);
    } else if (kind === 'E') {
      const q = K.E, k = Math.min(d, q.range), [tx, tz] = inside(x + Math.sin(ang) * k, z + Math.cos(ang) * k, 2.2).map(r2); share('cue', 'E', q.windup); share('leap', tx, tz, q.windup, lvl); const [sx, sz] = beside(x, z, tx, tz); e.act = { kind, t: 0, x, z, tx, tz, sx, sz, windup: q.windup, end: q.windup + q.stuckSeconds }; e.face = ang; e.cds.E = cd(q.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pending = pending.filter(m => m !== 'R'); share('cue', 'R', r.windup); share('fold'); e.act = { kind, t: 0, left: r.walls[Math.min(casts++, r.walls.length - 1)], next: r.windup }; e.face = ang; e.cds.R = r.cooldown;
    }
  }
  function finish(e, open) { e.act = null; e.face = null; e.lift = 0; S.over(e, ph(), open); }
  function kneel() { share('kneel'); S.clear(); boss.act = null; boss.gcd = K.trick.seconds + K.pause[ph()]; }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee') { if (a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'E') {   // up, over, down on the spot
      const u = a.t / a.windup, k = Math.max(0, Math.min(1, (u - .30) / .66)), go = k * k * (3 - 2 * k); if (u < 1) { p.x = a.x + (a.sx - a.x) * go; p.z = a.z + (a.sz - a.z) * go; e.lift = K.E.liftM * Math.sin(Math.PI * k); }
      else if (!a.landed) { a.landed = true; e.lift = 0; p.x = a.sx; p.z = a.sz; e.face = Math.atan2(a.tx - a.sx, a.tz - a.sz) || e.face; while (prints.length >= K.print.most) share('unprint', prints[0].id); share('print', nextId++, a.tx, a.tz); }
      if (a.t >= a.end) { pending = pending.filter(m => m !== 'E'); finish(e); } return false;
    }
    if (a.kind === 'R') {
      const r = K.R, h = prey(), dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz) || 1;
      if (a.t < r.aim) {   // he folds, slides back a little and keeps his lock on you
        e.face = Math.atan2(dx, dz); if (d < 9) { const s = r.backM / r.aim * dt, [bx, bz] = inside(p.x - dx / d * s, p.z - dz / d * s, 1.5); if (env.canStand(bx, bz)) { p.x = bx; p.z = bz; } }
      } else if (!a.way) { a.way = [r2(p.x), r2(p.z), r2(e.face)]; share('lock', ...a.way, r2(r.windup - a.t), e.phase); }
      if (a.way && a.t >= a.next && a.left > 0) { a.left--; share('wall', nextId++, a.way[0], a.way[1], a.way[2]); a.next += r.gap; a.end = a.t + r.tiredSeconds; if (a.left) share('lock', ...a.way, r.gap, e.phase); }
      if (a.end && a.left <= 0 && a.t >= a.end && !walls.some(w => w.d < 8)) finish(e, false); return false;
    }
    if (a.kind === 'caught') { if (back && back.d >= K.trick.behindM - .8) kneel(); else if (a.t > 3) finish(e); return false; }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds, armed = prints.length > 0;
    if (e.phase >= 3 && c.R <= 0 && !pending.includes('R')) pending.push('R');
    if (pending.includes('R')) return armed || e.phase < K.E.fromPhase ? 'R' : 'E';   // he never sends the wall into a room without a threshold in it
    if (pending.includes('E')) return 'E';
    if (e.phase >= K.E.fromPhase && c.E <= 0) return 'E';
    if (c.W <= 0 && d < K.W.range) return 'W';
    if (c.Q <= 0 && d < K.Q.range) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); checkPhase(); crossings();
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0 || (e.rest -= dt) > 0) return false;
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { if (m === 'R') S.clear(); else S.lead(m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && e.gcd <= 0) { S.lead('melee', ph()); begin('melee'); return false; }
    if (d > K.melee.reach * .8) { const s = e.spd * K.speed[ph()], [bx, bz] = inside(p.x + dx / d * s * dt, p.z + dz / d * s * dt, .5); p.x = bx; p.z = bz; return true; }
    return false;
  }
  // who walks over which threshold, and which way (the host, for every hero)
  function crossings() {
    const list = heroes();
    for (const p of prints) list.forEach((h, i) => {
      const d = dist(h.x, h.z, p.x, p.z), w = p.was[i] ??= { from: null };
      if (d > K.print.armM) w.from = [h.x, h.z]; else if (w.from && d < K.print.crossM) { const ang = Math.atan2(h.x - w.from[0], h.z - w.from[1]); w.from = null; share('turn', p.id, r2(ang)); }
    });
  }

  function update(dt) {
    looks.update(dt); const pp = P(), st = env.st; props.update(dt, pp); if (!boss) return;
    // he is tall: when he stands between the camera and you, your shape shines through him
    { const q = boss.g.position, dx = Math.abs(pp.x - q.x), dz = q.z - pp.z, on = !boss.dying && !boss.entering && dx < 2.5 && dz > -.7 && dz < 4.6 ? 1 : 0; veil += (on - veil) * Math.min(1, dt * 7); env.unveil?.(veil * .95); }
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    swings.update(dt, () => dmg(K.melee.damage));
    for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
    for (let i = fans.length - 1; i >= 0; i--) { const f = fans[i]; if ((f.t -= dt) > 0) continue; fans.splice(i, 1); const q = K.Q; play(q.look.land, f.x, f.z, { facing: f.ang, overrides: { radius: q.radiusM, turn: q.turnDeg * RAD, span: q.spanDeg * RAD } }); sfx('keyTurn'); env.shake(.3); if (inFan(f, pp.x, pp.z) && !st.jump) env.hurt(dmg(q.damage)); }
    for (let i = lanes.length - 1; i >= 0; i--) { const l = lanes[i]; if ((l.t -= dt) > 0) continue; lanes.splice(i, 1); sfx('doorsSlam'); env.shake(.42); if (inLane(l, pp.x, pp.z) && !st.jump) env.hurt(dmg(K.W.damage)); }
    for (let i = drops.length - 1; i >= 0; i--) { const s = drops[i]; if ((s.t -= dt) > 0) continue; drops.splice(i, 1); const q = K.E; play(q.look.land, s.x, s.z, { level: boss.phase, overrides: { radius: q.radiusM } }); play('vesperShards', s.x, s.z, { overrides: { count: 44 } }); play('vesperRing', s.x, s.z); sfx('stampDown'); env.shake(.55); if (dist(pp.x, pp.z, s.x, s.z) < q.radiusM && !st.jump) { env.hurt(dmg(q.damage)); env.knock(s.x, s.z, 1.8); } }
    for (let i = prints.length - 1; i >= 0; i--) { const p = prints[i]; p.life -= dt; props.state(p.id, right(p), p.life < 8 ? p.life / 8 : 1); if (p.life <= 0) SHOW.unprint(p.id); }
    // walls of light: a roll goes through, a jump does not. The host sees whether a door takes it
    for (let i = walls.length - 1; i >= 0; i--) {
      const w = walls[i], r = K.R, ux = Math.sin(w.ang), uz = Math.cos(w.ang), was = w.d; w.d += r.speed * dt; props.moveWall(w.id, w.d);
      if (!mirrored) { const p = prints.find(p => { const s = (p.x - w.x) * ux + (p.z - w.z) * uz; return s > was - .01 && s <= w.d && s > 1.2 && Math.abs((p.x - w.x) * uz - (p.z - w.z) * ux) < r.widthM / 2 && right(p); });
        if (p) { const e = boss, b = K.trick.behindM; share('through', w.id, p.id, r2(e.g.position.x - ux * b), r2(e.g.position.z - uz * b), w.ang); S.clear(); e.act = { kind: 'caught', t: 0 }; continue; } }
      const s = (pp.x - w.x) * ux + (pp.z - w.z) * uz, side = Math.abs((pp.x - w.x) * uz - (pp.z - w.z) * ux);
      if (!w.hit && Math.abs(s - w.d) < r.thickM / 2 && side < r.widthM / 2 && !st.dodge) { w.hit = true; env.hurt(dmg(r.damage)); if (boss) env.knock(w.x, w.z, 2.4); }
      if (w.d > r.lengthM) { walls.splice(i, 1); props.endWall(w.id); }
    }
    if (back) { back.d += K.trick.speed * dt; props.moveWall(back.id, back.d); }
  }

  // he bars the way: you stay in the circle until it is over
  function constrain(pp) { if (!boss || boss.dead || boss.dying) return; const a = A(), d = dist(pp.x, pp.z, a.x, a.z); if (d > a.r) { pp.x = a.x + (pp.x - a.x) / d * a.r; pp.z = a.z + (pp.z - a.z) / d * a.r; } }
  // a wall can come from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => walls.filter(w => !w.hit).map(w => ({ key: w, x: w.x + Math.sin(w.ang) * w.d, z: w.z + Math.cos(w.ang) * w.d, sign: 'wave' }));
  function clear() { const was = boss; env.unveil?.(0); fans.length = lanes.length = drops.length = prints.length = walls.length = later.length = 0; back = null; pending = []; swings.clear(); S.clear(); looks.clear(); props.clear(); if (was) { was.act = null; was.face = null; was.lift = 0; } boss = null; }

  // a threshold between him and the hero, already crossed the right way (the test panel, the pictures, the bot's proof)
  function yourDoor(cross = true) { const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, k = .62; while (prints.length >= K.print.most) share('unprint', prints[0].id); const id = nextId++, px = r2(x + (p.x - x) * k), pz = r2(z + (p.z - z) * k); share('print', id, px, pz); if (cross) share('turn', id, r2(Math.atan2(x - px, z - pz))); }
  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); } pending = []; },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; S.clear(); swings.clear(); fans.length = lanes.length = drops.length = later.length = 0; e.act = null; e.face = null; e.lift = 0; e.stun = 0; e.gcd = 0; e.rest = 0; e.roar = 0; looks.clear();
      if (kind === 'print') return yourDoor(); if (kind === 'trick') { yourDoor(); casts = 0; return begin('R'); } if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; }, yourDoor,
  };
  const hazards = () => ({ K, swings, fans, lanes, drops, prints, walls, inFan, inLane, right });
  return { start, think, mirror, update, constrain, clear, test, props, dangers, hazards, get boss() { return boss; } };
}
