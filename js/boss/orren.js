// ORREN, KEEPER OF DUSK, guardian of the castle gate. Numbers: ORREN_KIT in js/data/duskGuardian.js.
//  plain blows  the minute hand sweeps, the hour hand chops (later than you think), in strings of one to three
//  Q The Long Hand        the minute hand stabs down a lane, then runs on clockwise for a quarter of an hour. Go against the clock
//  W Forty Stolen Songs   the cage opens: rings of larks run outward, each with one rest in it. Stand in the rest, or roll through
//  E Half Past            (from 66%) he glides at you: four hands on the floor, and half an hour later between them
//  R Midnight             (from 33%) twelve strikes in the middle of his clock. Only the hours where a lark sings are safe
//  The same evening, again (from 66%): he leaves an evening behind where he cast. A little later it does the same thing from the same place
//  Signature trick: lead him into the quarter his own evening is about to sweep and it strikes him. Or come through midnight without a
//  scratch: then his clock stops by itself.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), what stands in the court through `props` (js/boss/orrenProps.js), his own
// light through `skin` (js/fx/orrenSkin.js). share() / mirror() as in js/boss/vesperlock.js: every browser checks its own hero.
import { Quaternion, Vector3 } from 'three';
import { ORREN_KIT as K, ORREN_LOOK, ORREN_MERCY as MERCY, ORREN_WORDS as SAY } from '../data/duskGuardian.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';

const RAD = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x), r2 = v => Math.round(v * 100) / 100;
export function createOrren(env) {
  const { looks, props, skin, sfx, banner, hint, rand } = env;
  let boss = null, ai = true, mirrored = false, pending = [], struckIn = 0, veil = 0, night = null, tolls = 0;
  // blows that are on their way. by = 0 himself, 1 = an evening he left behind
  const stabs = [], sweeps = [], rings = [], crosses = [], echoes = [], later = [];
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, room = () => env.room(), ph = () => (boss ? boss.phase - 1 : 0), scale = () => boss?.def?.specialScale ?? 1;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const S = createStrings(K, rand);
  // brutal, never cheap: one blow takes MERCY of a full health bar at most
  const blow = (v, by = 0) => Math.max(1, Math.round(Math.min(v * scale() * (by ? K.echo.damage : 1), env.st.maxHp * MERCY))), hit = (v, by) => env.hurt(blow(v, by));
  const swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const inside = (x, z, m = 1.3) => { const r = room(); return [Math.max(r.x - r.w + m, Math.min(r.x + r.w - m, x)), Math.max(r.z + r.north + m, Math.min(r.z + r.south - m, z))]; };
  const inLane = (l, x, z) => { const dx = x - l.x, dz = z - l.z, s = Math.sin(l.ang), c = Math.cos(l.ang), along = dx * s + dz * c; return along > -.6 && along < K.Q.lengthM && Math.abs(dx * c - dz * s) < K.Q.widthM / 2; };
  // the hand that runs on: how far clockwise from the lane a place lies (0 = on it), and how far the hand has come
  const past = (s, x, z) => wrap(s.ang - Math.atan2(x - s.x, z - s.z)), handAt = s => K.Q.sweep.spanDeg * RAD * smooth(s.t / K.Q.sweep.seconds);
  const inQuarter = (s, x, z, more = 0) => { const d = dist(x, z, s.x, s.z), q = past(s, x, z), m = .45 / Math.max(.9, d); return d < K.Q.sweep.radiusM + more && (d < 1.1 || q > -m && q < K.Q.sweep.spanDeg * RAD + m); };
  const inCross = (c, x, z) => { const dx = x - c.x, dz = z - c.z, s = Math.sin(c.ang), k = Math.cos(c.ang), a = Math.abs(dx * k - dz * s), b = Math.abs(dx * s + dz * k); return Math.min(a, b) < K.E.armM && Math.max(a, b) < K.E.lengthM; };
  const inRest = (r, x, z) => Math.abs(wrap(Math.atan2(x - r.x, z - r.z) - r.gap)) < r.half + K.W.slackM / Math.max(1, dist(x, z, r.x, r.z));
  const safeHour = (n, i, x, z) => { const d = dist(x, z, n.x, n.z); return d > K.R.coreM && Math.abs(wrap(Math.atan2(x - n.x, z - n.z) - n.at[i])) < K.R.safeDeg * RAD / 2; };

  // ---------- what both players see. `by` = 1: an evening does it, in its own cold color ----------
  const warn = by => by ? 'eveningTelegraph' : 'duskTelegraph';
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) { const e = boss; if (!e) return; e.phase = n; skin.phase(n); if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]); if (n > 1) { sfx('orrenChime'); skin.flash(1); env.shake(.35); props.wave(e.g.position.x, e.g.position.z); } if (n === 2) hint('orren:echo', SAY.echo); },
    swing(x, z, ang, windup, kind) { swings.show(x, z, ang, windup, boss.phase); sfx('orrenDraw'); later.push({ t: windup - .06, f: () => { props.slash(x, z, ang, kind === 'chop'); sfx(kind === 'chop' ? 'orrenChop' : 'orrenSwing'); } }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    stab(x, z, ang, t, lvl, by) {
      const q = K.Q; looks.warnLine(warn(by), x, z, ang, q.lengthM, q.widthM, t, lvl);
      looks.play(warn(by), x, z, { facing: ang - q.sweep.spanDeg * RAD / 2, level: lvl, overrides: { shape: 'cone', length: q.sweep.radiusM, radius: q.sweep.radiusM, span: q.sweep.spanDeg * RAD, duration: t + q.sweep.wait + q.sweep.seconds * .5, opacity: .5 } });
      props.hand(x, z, ang, t, by); stabs.push({ x, z, ang, t, by }); sfx(by ? 'orrenEcho' : 'orrenWind'); later.push({ t: t - .22, f: () => sfx('orrenTock') });
    },
    song(x, z, gap, t, lvl, by, turn) {
      const w = K.W, i = lvl - 1, n = w.waves[i]; sfx(by ? 'orrenEcho' : 'orrenCage');
      for (let k = 0; k < n; k++) { const r = { x, z, t: -t - k * w.every[i], r: w.from, speed: w.speed[i], gap: gap + turn * k * w.drift * RAD, half: w.gapDeg[i] * RAD / 2, by, hit: false }; rings.push(r); props.ring(r, t + k * w.every[i]); later.push({ t: t + k * w.every[i], f: () => sfx(k % 2 ? 'orrenSong2' : 'orrenSong') }); }
    },
    half(x, z, ang, t, lvl, by, n) {
      for (let k = 0; k < n; k++) { const at = t + k * K.E.every, a = ang + (k % 2) * Math.PI / 4, go = () => { const s = k ? K.E.every : t; for (const o of [0, Math.PI / 2]) looks.warnLine(warn(by), x - Math.sin(a + o) * K.E.lengthM, z - Math.cos(a + o) * K.E.lengthM, a + o, K.E.lengthM * 2, K.E.armM * 2, s, lvl); if (k && !by && boss && !boss.dead) cue(boss, k % 2 ? 'late' : 'E', s); };
        crosses.push({ x, z, ang: a, t: at, by }); if (k) later.push({ t: at - K.E.every, f: go }); else go(); later.push({ t: at - .2, f: () => sfx('orrenTock') }); }
      sfx(by ? 'orrenEcho' : 'orrenWind');
    },
    // he leaves an evening behind: it stands there, and in a moment it does the same thing again
    leave(kind, x, z, ang, wait, a) { echoes.push({ kind, x, z, ang, t: wait, a }); props.evening(x, z, ang, wait); sfx('orrenLeave'); },
    midnight(x, z, a0) {
      const r = K.R; let a = a0; night = { x, z, t: 0, i: 0, clean: true, at: r.hours.map((h, i) => (a -= i ? h * 30 * RAD : 0)), land: r.hours.map((_, i) => r.windup + r.beat + Math.min(i, 4) * r.beat + Math.max(0, i - 4) * r.lastBeats) };
      looks.mood.play(r.look.mood, r.dusk.color, r.dusk.strength, .8, night.land.at(-1) - .4, .8); props.midnight(x, z, night); sfx('orrenMidnight'); skin.charge(r.windup);
    },
    // his clock stops: everything he had on the way is gone, and he is open
    stop(seconds, why) {
      const e = boss; quiet(); e.act = null; e.face = null; e.lift = 0; cue(e, null); e.stun = Math.max(e.stun, seconds); skin.stop(seconds); props.open(e.g.position.x, e.g.position.z, seconds); sfx('orrenStop'); env.shake(.55); props.wave(e.g.position.x, e.g.position.z);
      looks.dizzy(K.trick.dizzy, actorOf(e), seconds); SHOW.expose(seconds); later.push({ t: .5, f: () => env.toast(SAY[why]) });
    },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }
  // nothing is on its way anymore
  function quiet() { stabs.length = sweeps.length = rings.length = crosses.length = echoes.length = later.length = 0; night = null; swings.clear(); looks.clear(); props.quiet(); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = .7; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); e.cds = { ...K.firstUse, R: 99 }; pending = []; mirrored = false; struckIn = 0; tolls = 0; skin.clear(); skin.phase(1); props.fence(true); enter(e);
  }
  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; share('phase', n); if (n === K.E.fromPhase) { pending = ['E']; e.cds.E = 0; } if (K.R.castAtPhase.includes(n)) pending = ['R']; }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }

  // ---------- the moves ----------
  function begin(kind, again = false, forced = false) {
    const e = boss, p = prey(), x = r2(e.g.position.x), z = r2(e.g.position.z), lvl = e.phase, cd = s => s * K.cooldownScale[ph()], ang = r2(Math.atan2(p.x - x, p.z - z)), d = dist(x, z, p.x, p.z);
    let left = null;   // what an evening would do again
    if (kind === 'melee' || kind === 'chop') {
      const m = K.melee, a = swings.aim(e, p, again).map(r2); if (kind === 'chop') a[3] = m.late; share('cue', kind, a[3]); share('swing', a[0], a[1], a[2], a[3], kind); e.act = { kind, t: 0, x: a[0], z: a[1], windup: a[3], end: a[3] + (kind === 'chop' ? .42 : .3) }; e.face = a[2]; e.melee = m.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, t = again ? q.again : q.windup; share('cue', 'Q', t); share('stab', x, z, ang, t, lvl, 0); e.act = { kind, t: 0, end: t + q.sweep.wait + q.sweep.seconds + .5 }; e.face = ang; e.cds.Q = cd(q.cooldown); left = [q.windup];
    } else if (kind === 'W') {
      const w = K.W, t = again ? w.again : w.windup, gap = r2(ang + rand(-.6, .6)), turn = rand(0, 1) < .5 ? 1 : -1; share('cue', 'W', t); share('song', x, z, gap, t, lvl, 0, turn); e.act = { kind, t: 0, end: t + w.every[lvl - 1] * (w.waves[lvl - 1] - 1) + .55 }; e.face = ang; e.cds.W = cd(w.cooldown); left = [r2(gap + turn * 1.2), w.windup, -turn];
    } else if (kind === 'E') {
      const q = K.E, t = again ? q.again : q.windup, go = Math.max(0, Math.min(q.dashM, d - 2.4)), [tx, tz] = inside(x + Math.sin(ang) * go, z + Math.cos(ang) * go, 1.8).map(r2), n = q.beats[ph()]; pending = pending.filter(m => m !== 'E');
      share('cue', 'E', t); share('half', tx, tz, ang, t, lvl, 0, n); e.act = { kind, t: 0, x, z, tx, tz, go: t * .42, end: t + (n - 1) * q.every + .5 }; e.face = ang; e.cds.E = cd(q.cooldown); left = [q.windup, 2];
    } else if (kind === 'R') {
      const r = K.R, c = room(); pending = pending.filter(m => m !== 'R'); share('cue', 'R', r.windup); share('midnight', c.x, c.z, r2(Math.atan2(p.x - c.x, p.z - c.z))); e.act = { kind, t: 0, x, z, tx: c.x, tz: c.z, go: 1.25, toll: 0, end: night.land.at(-1) + .55 }; e.face = 0; e.cds.R = r.cooldown;
    }
    const E = K.echo; if (left && lvl >= E.from && E.of.includes(kind) && echoes.length < E.most && (forced || rand(0, 1) < E.share[ph()])) { const [ex, ez] = kind === 'E' ? [e.act.tx, e.act.tz] : [x, z]; share('leave', kind, ex, ez, ang, r2(e.act.end - .35 + E.after[ph()] * .5), left); }
  }
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); tired(e); }
  // the opening after a string: he bends and his key turns by itself
  function tired(e) { if (e.rest > .6 && !e.more) share('cue', 'rest', 0); }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' || a.kind === 'chop') { if (a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.end) finish(e); return false; }
    if (a.go) { const k = smooth(a.t / a.go); if (a.t < a.go + dt) { p.x = a.x + (a.tx - a.x) * k; p.z = a.z + (a.tz - a.z) * k; } }
    if (a.kind === 'R' && night) {
      const n = night; if (a.toll < n.land.length && a.t >= n.land[a.toll] - .4) { a.toll++; share('cue', a.toll % 2 ? 'tollL' : 'tollR', .4); }
      if (a.t >= a.end) { const clean = n.clean && n.i >= n.land.length; night = null; if (clean) { S.clear(); share('stop', K.dawn.seconds, 'dawn'); e.gcd = K.dawn.seconds + K.pause[ph()]; } else { S.clear(); finish(e); S.rest(e, ph()); tired(e); } } return false;
    }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds;
    if (e.phase >= 3 && c.R <= 0 && !pending.includes('R')) pending.push('R');
    if (pending.includes('R')) return echoes.length || rings.length ? null : 'R';   // midnight waits until the court is still
    if (pending.includes('E')) return 'E';
    if (e.phase >= K.E.fromPhase && c.E <= 0 && d < K.E.range) return 'E';
    if (c.W <= 0 && d < K.W.range) return 'W';
    if (c.Q <= 0 && d < K.Q.range) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); struckIn = Math.max(0, struckIn - dt); checkPhase();
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0 || (e.rest -= dt) > 0) return false;
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m) begin(m, true); else { S.rest(e, ph()); tired(e); } return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { if (m === 'R') S.clear(); else S.lead(m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && e.gcd <= 0) { S.lead('melee', ph()); begin('melee'); return false; }
    if (d > K.melee.reach * .8) { const s = e.spd * K.speed[ph()], [bx, bz] = inside(p.x + dx / d * s * dt, p.z + dz / d * s * dt); p.x = bx; p.z = bz; return true; }
    return false;
  }

  // his face turned up a little, on top of what his clip does (js/boss/sculptMotion.js moved him just before this)
  let face = null; const up = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -ORREN_LOOK.skin.tilt * RAD), base = new Quaternion(), last = new Quaternion();
  function look() {
    const e = boss; if (e.entering || e.dying || e.stun > 0) return; if (face?.of !== e) { const bone = e.g.getObjectByName('head'); face = { of: e, bone }; last.set(0, 0, 0, 0); } if (!face.bone) return;
    if (!face.bone.quaternion.equals(last)) base.copy(face.bone.quaternion); last.copy(face.bone.quaternion.copy(base).multiply(up));
  }

  function update(dt) {
    looks.update(dt); skin.update(dt); const pp = P(), st = env.st; props.update(dt, pp, boss && !boss.dying ? boss.g.position : null); if (!boss) return;
    // he is tall: when he stands between the camera and you, your shape shines through him
    { const q = boss.g.position, dx = Math.abs(pp.x - q.x), dz = q.z - pp.z, on = !boss.dying && !boss.entering && dx < 2.4 && dz > -.7 && dz < 5.6 ? 1 : 0; veil += (on - veil) * Math.min(1, dt * 7); env.unveil?.(veil * .95); }
    look();
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    swings.update(dt, () => blow(K.melee.damage));
    for (let i = later.length - 1; i >= 0; i--) if (later[i] && (later[i].t -= dt) <= 0) { const f = later.splice(i, 1)[0].f; f(); }
    for (let i = echoes.length - 1; i >= 0; i--) { const q = echoes[i]; if ((q.t -= dt) > 0) continue; echoes.splice(i, 1); const l = boss.phase; props.again(q.kind, q.kind === 'W' ? q.a[1] : q.a[0]); if (q.kind === 'Q') SHOW.stab(q.x, q.z, q.ang, q.a[0], l, 1); else if (q.kind === 'W') SHOW.song(q.x, q.z, q.a[0], q.a[1], Math.min(2, l), 1, q.a[2]); else SHOW.half(q.x, q.z, q.ang, q.a[0], l, 1, q.a[1]); }
    for (let i = stabs.length - 1; i >= 0; i--) { const s = stabs[i]; if ((s.t -= dt) > 0) continue; stabs.splice(i, 1); sfx('orrenStab'); env.shake(.3); props.stab(s.x, s.z, s.ang, s.by); if (inLane(s, pp.x, pp.z) && !st.jump) hit(K.Q.damage, s.by); sweeps.push({ ...s, t: -K.Q.sweep.wait, told: false }); }
    // the hand that runs on: it strikes whatever it passes, once. An evening's hand strikes him too
    for (let i = sweeps.length - 1; i >= 0; i--) {
      const s = sweeps[i], w = K.Q.sweep, was = s.t; s.t += dt; if (s.t < 0) continue; if (was < 0) { sfx('orrenSweep'); props.sweep(s.x, s.z, s.ang, s.by, w.seconds); }
      const at = handAt(s), m = d => .5 / Math.max(1, d), under = (x, z, more) => { const d = dist(x, z, s.x, s.z), q = past(s, x, z); return d < w.radiusM + more && q > -m(d) && q < w.spanDeg * RAD + m(d) && q < at + m(d) && q > at - .55; };
      if (!s.hit && under(pp.x, pp.z, 0) && !st.jump && !st.dodge) { s.hit = true; hit(w.damage, s.by); }
      const e = boss; if (s.by && !mirrored && struckIn <= 0 && !s.self && e.act?.kind !== 'R' && !(e.stun > 0) && dist(e.g.position.x, e.g.position.z, s.x, s.z) > 1.6 && under(e.g.position.x, e.g.position.z, 0)) { s.self = true; struckIn = K.trick.rest; S.clear(); share('stop', K.trick.seconds, 'trick'); e.gcd = K.trick.seconds + K.pause[ph()]; break; }
      if (s.t > w.seconds) sweeps.splice(sweeps.indexOf(s), 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i], w = K.W; r.t += dt; if (r.t < 0) continue; r.r = w.from + r.speed * r.t; const d = dist(pp.x, pp.z, r.x, r.z);
      if (!r.hit && Math.abs(d - r.r) < w.thickM / 2 && !inRest(r, pp.x, pp.z) && !st.dodge && !st.jump) { r.hit = true; hit(w.damage, r.by); }
      if (r.r > w.to) rings.splice(i, 1);
    }
    for (let i = crosses.length - 1; i >= 0; i--) { const c = crosses[i]; if ((c.t -= dt) > 0) continue; crosses.splice(i, 1); sfx('orrenStrike'); env.shake(.4); props.cross(c.x, c.z, c.ang, c.by); if (inCross(c, pp.x, pp.z) && !st.jump) hit(K.E.damage, c.by); }
    if (night) {
      const n = night; n.t += dt; if (n.i < n.land.length && n.t >= n.land[n.i]) { const ok = safeHour(n, n.i, pp.x, pp.z); sfx('orrenBell', { volume: 1 }); if (n.i === n.land.length - 1) sfx('orrenDawn'); env.shake(.38); skin.flash(.7); props.stroke(n.i); n.i++; if (!ok && !st.jump) { if (!st.dodge) n.clean = false; hit(K.R.damage); } }
    }
  }
  // nobody leaves the court while he stands
  function constrain(pp) { if (!boss || boss.dead || boss.dying) return; const [x, z] = inside(pp.x, pp.z, .5); pp.x = x; pp.z = z; }
  function clear() { const was = boss; env.unveil?.(0); quiet(); pending = []; S.clear(); props.clear(); skin.clear(); if (was) { was.act = null; was.face = null; was.lift = 0; } boss = null; }

  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); } pending = []; },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; S.clear(); quiet(); e.act = null; e.face = null; e.lift = 0; e.stun = 0; e.exposed = 0; e.gcd = 0; e.rest = 0; e.roar = 0; skin.clear(true);
      if (kind === 'dawn') return share('stop', K.dawn.seconds, 'dawn'); if (kind === 'echo') { if (e.phase < 2) this.setPhase(2); return begin('Q', false, true); } if (ai && K.strings[ph()][kind]) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; },
  };
  const hazards = () => ({ K, swings, stabs, sweeps, rings, crosses, echoes, night, inLane, inQuarter, inCross, inRest, safeHour, past, handAt });
  return { start, think, mirror, update, constrain, clear, test, props, hazards, get boss() { return boss; } };
}
