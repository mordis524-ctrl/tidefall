// THE NEW ORREN'S FIGHT (switch `newOrren`). Numbers: ORREN_NEW_KIT in js/data/orrenNew.js. The damage, the timing and the pauses are those of the old fight (js/boss/orren.js, which stays as it is). No clock.
//  plain blows  the long sword sweeps, from his right or from his left; the broad one comes down late (later than you think), in strings of one to three
//  Q Last Light           his blade drinks from the sun in his chest. He stabs down a lane, then drags the light to one side. Long sword = to his left, broad sword = to his right
//  W Forty Stolen Songs   the cage opens: rings of birds run outward, each with one rest in it. Stand in the rest, or roll through
//  E No Way Past          (from 66%) he glides at you, and the shadow of his cage falls over the court. Bars come up where it is dark, and a moment later where it was light
//  Turned Away            (from 66%) too close for too long: once around with both blades, and you are thrown out
//  R Stolen Morning       (from 33%) he shuts the sun away. It is night, and only where a bird sings is there a pool of light to stand in
//  The same evening, again (from 66%): he leaves an evening behind where he cast. A little later it does the same thing from the same place
//  Signature trick: lead him into the light his own evening is about to drag, and it strikes him. Or come through Stolen Morning without a scratch. Then his cage swings open.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), what stands in the court through `props` (js/boss/orrenNewProps.js), his own light, cage and birds through `skin` (js/fx/orrenCage.js).
import { Quaternion, Vector3 } from 'three';
import { ORREN_MERCY as MERCY } from '../data/duskGuardian.js';
import { ORREN_NEW_KIT as K, ORREN_NEW_WORDS as SAY } from '../data/orrenNew.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';

const RAD = Math.PI / 180, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), smooth = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x), r2 = v => Math.round(v * 100) / 100;
export function createOrrenNew(env) {
  const { looks, props, skin, sfx, banner, hint, rand } = env;
  let boss = null, ai = true, mirrored = false, pending = [], struckIn = 0, veil = 0, night = null, tolls = 0, close = 0, leftHand = false;
  // blows that are on their way. by = 0 himself, 1 = an evening he left behind
  const stabs = [], sweeps = [], rings = [], crosses = [], spins = [], echoes = [], later = [];
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, room = () => env.room(), ph = () => (boss ? boss.phase - 1 : 0), scale = () => boss?.def?.specialScale ?? 1;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } });
  const S = createStrings(K, rand);
  // brutal, never cheap: one blow takes MERCY of a full health bar at most
  const blow = (v, by = 0) => Math.max(1, Math.round(Math.min(v * scale() * (by ? K.echo.damage : 1), env.st.maxHp * MERCY))), hit = (v, by) => env.hurt(blow(v, by));
  const swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const inside = (x, z, m = 1.3) => { const r = room(); return [Math.max(r.x - r.w + m, Math.min(r.x + r.w - m, x)), Math.max(r.z + r.north + m, Math.min(r.z + r.south - m, z))]; };
  const inLane = (l, x, z) => { const dx = x - l.x, dz = z - l.z, s = Math.sin(l.ang), c = Math.cos(l.ang), along = dx * s + dz * c; return along > -.6 && along < K.Q.lengthM && Math.abs(dx * c - dz * s) < K.Q.widthM / 2; };
  // the light he drags: how far from the lane a place lies on the side he drags it to (0 = on it; side 1 = his left, -1 = his right), and how far it has come
  const past = (s, x, z) => s.side * wrap(Math.atan2(x - s.x, z - s.z) - s.ang), handAt = s => K.Q.sweep.spanDeg * RAD * smooth(s.t / K.Q.sweep.seconds);
  const inQuarter = (s, x, z, more = 0) => { const d = dist(x, z, s.x, s.z), q = past(s, x, z), m = .45 / Math.max(.9, d); return d < K.Q.sweep.radiusM + more && (d < 1.1 || q > -m && q < K.Q.sweep.spanDeg * RAD + m); };
  // the shadow of the cage: bars as wide as the gaps between them. odd = the gaps' turn. How far the nearest bar is, and are you under one
  const barAt = (c, x, z) => { const u = ((x - c.x) * Math.cos(c.ang) - (z - c.z) * Math.sin(c.ang)) / K.E.period + (c.odd ? .5 : 0); return Math.abs(u - Math.round(u)) * K.E.period; };
  const inBars = (c, x, z, more = 0) => dist(x, z, c.x, c.z) < K.E.lengthM && barAt(c, x, z) < K.E.period * K.E.bar / 2 - K.E.slack + more;
  const inRest = (r, x, z) => Math.abs(wrap(Math.atan2(x - r.x, z - r.z) - r.gap)) < r.half + K.W.slackM / Math.max(1, dist(x, z, r.x, r.z));
  const inLight = (n, i, x, z, less = 0) => dist(x, z, n.at[i][0], n.at[i][1]) < K.R.poolM - less;

  // ---------- what both players see. `by` = 1: an evening does it, in its own cold color ----------
  const warn = by => by ? 'eveningTelegraph' : 'duskTelegraph';
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) { const e = boss; if (!e) return; e.phase = n; skin.phase(n); if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]); if (n > 1) { sfx('ornBend'); skin.flash(1); env.shake(.35); props.wave(e.g.position.x, e.g.position.z); } if (n === 2) hint('orren:echo', SAY.echo); },
    swing(x, z, ang, windup, kind) { swings.show(x, z, ang, windup, boss.phase); sfx('ornDraw'); if (kind === 'chop') skin.blade(0, .7); later.push({ t: windup - .06, f: () => { props.slash(x, z, ang, kind); sfx(kind === 'chop' ? 'ornChop' : 'ornSwing'); } }, { t: windup + .3, f: () => skin.blade(0, 0) }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    stab(x, z, ang, t, lvl, by, side) {
      const q = K.Q; looks.warnLine(warn(by), x, z, ang, q.lengthM, q.widthM, t, lvl);
      looks.play(warn(by), x, z, { facing: ang + side * q.sweep.spanDeg * RAD / 2, level: lvl, overrides: { shape: 'cone', length: q.sweep.radiusM, radius: q.sweep.radiusM, span: q.sweep.spanDeg * RAD, duration: t + q.sweep.wait + q.sweep.seconds * .5, opacity: .5 } });
      props.light(x, z, ang, t, by, side); stabs.push({ x, z, ang, t, by, side }); sfx(by ? 'ornEcho' : 'ornLight'); later.push({ t: t - .24, f: () => sfx('ornWarn') });
      if (!by) { later.push({ t: t * .38, f: () => skin.blade(side > 0 ? 1 : 0, side > 0 ? 0 : 1) }, { t: t + q.sweep.wait + q.sweep.seconds + .15, f: () => skin.blade(0, 0) }); }
    },
    song(x, z, gap, t, lvl, by, turn) {
      const w = K.W, i = lvl - 1, n = w.waves[i]; sfx(by ? 'ornEcho' : 'ornOpen'); if (!by) later.push({ t: t - .12, f: () => { skin.sing((n - 1) * w.every[i] + .9); skin.flash(.6); } });
      for (let k = 0; k < n; k++) { const r = { x, z, t: -t - k * w.every[i], r: w.from, speed: w.speed[i], gap: gap + turn * k * w.drift * RAD, half: w.gapDeg[i] * RAD / 2, by, hit: false }; rings.push(r); props.ring(r, t + k * w.every[i]); later.push({ t: t + k * w.every[i], f: () => sfx(k % 2 ? 'orrenSong2' : 'orrenSong') }); }
    },
    gate(x, z, ang, t, lvl, by, n) {
      props.shadow(x, z, ang, t, n, by);
      for (let k = 0; k < n; k++) { const at = t + k * K.E.every; crosses.push({ x, z, ang, t: at, by, odd: k % 2 === 1 }); if (k && !by) later.push({ t: at - K.E.every + .10, f: () => { if (boss && !boss.dead) cue(boss, 'late', K.E.every - .10); } }); later.push({ t: at - .24, f: () => sfx('ornWarn') }); }
      sfx(by ? 'ornEcho' : 'ornShadow'); if (!by) { later.push({ t: t * .35, f: () => skin.blade(.9, .9) }, { t: t + (n - 1) * K.E.every + .3, f: () => skin.blade(0, 0) }); }
    },
    turn(x, z, t, lvl) { looks.warnCircle(warn(0), x, z, K.turn.radiusM, t, lvl); spins.push({ x, z, t }); sfx('ornTurnUp'); later.push({ t: t - .24, f: () => sfx('ornWarn') }, { t: t * .5, f: () => skin.blade(.8, .8) }, { t: t + .5, f: () => skin.blade(0, 0) }); },
    // he leaves an evening behind: it stands there, and in a moment it does the same thing again
    leave(kind, x, z, ang, wait, a) { echoes.push({ kind, x, z, ang, t: wait, a }); props.evening(x, z, ang, wait); sfx('orrenLeave'); },
    // spots = where the light will be, one after the other
    midnight(x, z, spots) {
      const r = K.R; night = { x, z, t: 0, i: 0, clean: true, at: spots, land: spots.map((_, i) => r.windup + r.beat + Math.min(i, 4) * r.beat + Math.max(0, i - 4) * r.lastBeats) };
      looks.mood.play(r.look.mood, r.dusk.color, r.dusk.strength, .8, night.land.at(-1) - .4, .8); props.night(x, z, night); sfx('ornNight'); later.push({ t: r.windup * .6, f: () => skin.night(true) }, { t: night.land.at(-1) + .1, f: () => skin.night(false) });
    },
    // his cage swings open: everything he had on the way is gone, and the stolen morning pours out
    stop(seconds, why) {
      const e = boss; quiet(); e.act = null; e.face = null; e.lift = 0; cue(e, null); e.stun = Math.max(e.stun, seconds); skin.stop(seconds); props.open(e.g.position.x, e.g.position.z, seconds); sfx('ornFree'); env.shake(.55); props.wave(e.g.position.x, e.g.position.z);
      looks.dizzy(K.trick.dizzy, actorOf(e), seconds); SHOW.expose(seconds); if (SAY[why]) later.push({ t: .5, f: () => env.toast(SAY[why], 4) });
    },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }
  // nothing is on its way anymore
  function quiet() { stabs.length = sweeps.length = rings.length = crosses.length = spins.length = echoes.length = later.length = 0; night = null; swings.clear(); looks.clear(); props.quiet(); skin.blade(0, 0); skin.night(false); }

  function start(e) {
    boss = e; e.phase = 1; e.act = null; e.gcd = .7; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); e.cds = { ...K.firstUse, R: 99, turn: 4 }; pending = []; mirrored = false; struckIn = 0; tolls = 0; close = 0; e.afterPose = watch; skin.clear(); skin.phase(1); props.fence(true); enter(e);
  }
  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; share('phase', n); if (n === K.E.fromPhase) { pending = ['E']; e.cds.E = 0; } if (K.R.castAtPhase.includes(n)) pending = ['R']; }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }

  // ---------- the moves ----------
  function begin(kind, again = false, forced = false) {
    const e = boss, p = prey(), x = r2(e.g.position.x), z = r2(e.g.position.z), lvl = e.phase, cd = s => s * K.cooldownScale[ph()], ang = r2(Math.atan2(p.x - x, p.z - z)), d = dist(x, z, p.x, p.z);
    let left = null;   // what an evening would do again
    if (kind === 'melee' || kind === 'chop') {
      const m = K.melee, a = swings.aim(e, p, again).map(r2); if (kind === 'chop') a[3] = m.late; else leftHand = again && !leftHand; share('cue', kind === 'melee' && leftHand ? 'meleeR' : kind, a[3]); share('swing', a[0], a[1], a[2], a[3], kind === 'melee' && leftHand ? 'meleeR' : kind); e.act = { kind, t: 0, x: a[0], z: a[1], windup: a[3], end: a[3] + (kind === 'chop' ? .42 : .3) }; e.face = a[2]; e.melee = m.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, t = again ? q.again : q.windup, side = rand(0, 1) < .5 ? 1 : -1; share('cue', side > 0 ? 'QL' : 'QR', t); share('stab', x, z, ang, t, lvl, 0, side); e.act = { kind, t: 0, end: t + q.sweep.wait + q.sweep.seconds + .5 }; e.face = ang; e.cds.Q = cd(q.cooldown); left = [q.windup, side];
    } else if (kind === 'W') {
      const w = K.W, t = again ? w.again : w.windup, gap = r2(ang + rand(-.6, .6)), turn = rand(0, 1) < .5 ? 1 : -1; share('cue', 'W', t); share('song', x, z, gap, t, lvl, 0, turn); e.act = { kind, t: 0, end: t + w.every[lvl - 1] * (w.waves[lvl - 1] - 1) + .55 }; e.face = ang; e.cds.W = cd(w.cooldown); left = [r2(gap + turn * 1.2), w.windup, -turn];
    } else if (kind === 'E') {
      const q = K.E, t = again ? q.again : q.windup, go = Math.max(0, Math.min(q.dashM, d - 2.4)), [tx, tz] = inside(x + Math.sin(ang) * go, z + Math.cos(ang) * go, 1.8).map(r2), n = q.beats[ph()]; pending = pending.filter(m => m !== 'E');
      share('cue', 'E', t); share('gate', tx, tz, ang, t, lvl, 0, n); e.act = { kind, t: 0, x, z, tx, tz, go: t * .42, end: t + (n - 1) * q.every + .5 }; e.face = ang; e.cds.E = cd(q.cooldown); left = [q.windup, 2];
    } else if (kind === 'turn') {
      const q = K.turn, t = again ? q.again : q.windup; share('cue', 'turn', t); share('turn', x, z, t, lvl); e.act = { kind, t: 0, end: t + .75 }; e.face = ang; e.cds.turn = cd(q.cooldown); close = 0;
    } else if (kind === 'R') {
      const r = K.R, c = room(); pending = pending.filter(m => m !== 'R'); share('cue', 'R', r.windup); share('midnight', c.x, c.z, spots(p)); e.act = { kind, t: 0, x, z, tx: c.x, tz: c.z, go: 1.25, toll: 0, end: night.land.at(-1) + .55 }; e.face = 0; e.cds.R = r.cooldown;
    }
    const E = K.echo; if (left && lvl >= E.from && E.of.includes(kind) && echoes.length < E.most && (forced || rand(0, 1) < E.share[ph()])) { const [ex, ez] = kind === 'E' ? [e.act.tx, e.act.tz] : [x, z]; share('leave', kind, ex, ez, ang, r2(e.act.end - .35 + E.after[ph()] * .5), left); }
  }
  // where the light goes in Stolen Morning: the first one near you, each one a short run from the last, always on ground one can stand on
  function spots(p) {
    const q = K.R, list = []; let [x, z] = inside(p.x, p.z, q.edge), a = rand(-Math.PI, Math.PI);
    for (let i = 0; i < q.strikes; i++) { const [lo, hi] = i > 4 ? q.hopLast : q.hop; let best = null; for (let k = 0; k < 24 && !best; k++) { const b = a + rand(-1.9, 1.9), d = rand(lo, hi) * (i ? 1 : .8), nx = x + Math.sin(b) * d, nz = z + Math.cos(b) * d, [ix, iz] = inside(nx, nz, q.edge), c = room(); if (dist(nx, nz, ix, iz) < .05 && dist(nx, nz, c.x, c.z) > 2.2 && env.canStand(nx, nz)) { best = [r2(nx), r2(nz)]; a = b; } else if (k === 12) a += Math.PI; } best ??= inside(x + rand(-3, 3), z + rand(-3, 3), q.edge).map(r2); list.push(best); [x, z] = best; }
    return list;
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
    if (e.phase >= K.turn.fromPhase && c.turn <= 0 && close > 2.1 && d < K.turn.near) return 'turn';
    if (e.phase >= K.E.fromPhase && c.E <= 0 && d < K.E.range) return 'E';
    if (c.W <= 0 && d < K.W.range) return 'W';
    if (c.Q <= 0 && d < K.Q.range) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); struckIn = Math.max(0, struckIn - dt); close = d < K.turn.near ? close + dt : Math.max(0, close - dt * 2); checkPhase();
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

  // under his helmet somebody is looking at you, whatever his body does (after the pose of his clip: js/boss/sculptMotion.js calls it)
  let turned = 0; const Y = new Vector3(0, 1, 0), pq = new Quaternion(), q = new Quaternion(), at = new Vector3();
  function watch(e) {
    const bone = e.mdl?.body.getObjectByName('head'); if (!bone || e.staged || e.entering || e.dying) return; const p = prey(), want = e.stun > 0 || e.rest > .3 || e.act?.kind === 'R' ? 0 : 1; bone.updateWorldMatrix(true, false); at.set(0, 0, 1).transformDirection(bone.matrixWorld);
    const now = Math.atan2(at.x, at.z), to = Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z), off = Math.max(-1.05, Math.min(1.05, wrap(to - now))) * want; turned += (off - turned) * .22; if (Math.abs(turned) < .004) return;
    q.setFromAxisAngle(Y, turned * .82); bone.parent.getWorldQuaternion(pq); bone.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));
  }

  function update(dt) {
    looks.update(dt); skin.update(dt); const pp = P(), st = env.st; props.update(dt, pp, boss && !boss.dying ? boss.g.position : null); if (!boss) return;
    // he is tall: when he stands between the camera and you, your shape shines through him
    { const q = boss.g.position, dx = Math.abs(pp.x - q.x), dz = q.z - pp.z, on = !boss.dying && !boss.entering && dx < 2.4 && dz > -.7 && dz < 5.6 ? 1 : 0; veil += (on - veil) * Math.min(1, dt * 7); env.unveil?.(veil * .95); }
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    swings.update(dt, () => blow(K.melee.damage));
    for (let i = later.length - 1; i >= 0; i--) if (later[i] && (later[i].t -= dt) <= 0) { const f = later.splice(i, 1)[0].f; f(); }
    for (let i = echoes.length - 1; i >= 0; i--) { const q = echoes[i]; if ((q.t -= dt) > 0) continue; echoes.splice(i, 1); const l = boss.phase; props.again(q.kind === 'Q' ? q.a[1] > 0 ? 'QL' : 'QR' : q.kind, q.kind === 'W' ? q.a[1] : q.a[0]); if (q.kind === 'Q') SHOW.stab(q.x, q.z, q.ang, q.a[0], l, 1, q.a[1]); else if (q.kind === 'W') SHOW.song(q.x, q.z, q.a[0], q.a[1], Math.min(2, l), 1, q.a[2]); else SHOW.gate(q.x, q.z, q.ang, q.a[0], l, 1, q.a[1]); }
    for (let i = stabs.length - 1; i >= 0; i--) { const s = stabs[i]; if ((s.t -= dt) > 0) continue; stabs.splice(i, 1); sfx('ornStab'); env.shake(.3); props.stab(s.x, s.z, s.ang, s.by); if (inLane(s, pp.x, pp.z) && !st.jump) hit(K.Q.damage, s.by); sweeps.push({ ...s, t: -K.Q.sweep.wait, told: false }); }
    // the hand that runs on: it strikes whatever it passes, once. An evening's hand strikes him too
    for (let i = sweeps.length - 1; i >= 0; i--) {
      const s = sweeps[i], w = K.Q.sweep, was = s.t; s.t += dt; if (s.t < 0) continue; if (was < 0) { sfx('ornDrag'); props.drag(s.x, s.z, s.ang, s.by, w.seconds); }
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
    for (let i = crosses.length - 1; i >= 0; i--) { const c = crosses[i]; if ((c.t -= dt) > 0) continue; crosses.splice(i, 1); sfx('ornBars'); env.shake(.4); props.bars(c.x, c.z, c.ang, c.odd, c.by); if (inBars(c, pp.x, pp.z) && !st.jump) hit(K.E.damage, c.by); }
    for (let i = spins.length - 1; i >= 0; i--) { const q = spins[i]; if ((q.t -= dt) > 0) continue; spins.splice(i, 1); sfx('ornTurn'); env.shake(.45); props.turn(q.x, q.z); if (dist(pp.x, pp.z, q.x, q.z) < K.turn.radiusM && !st.dodge) { hit(K.turn.damage, 0); env.knock?.(q.x, q.z, K.turn.throwM); } }
    if (night) {
      const n = night; n.t += dt; if (n.i < n.land.length && n.t >= n.land[n.i]) { const ok = inLight(n, n.i, pp.x, pp.z), last = n.i === n.land.length - 1; sfx('ornNoLight', { volume: 1 }); if (last) sfx('orrenDawn'); env.shake(.38); props.stroke(n.i); n.i++; if (!ok && !st.jump) { if (!st.dodge) n.clean = false; hit(K.R.damage); } }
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
  const hazards = () => ({ K, swings, stabs, sweeps, rings, crosses, spins, echoes, night, inLane, inQuarter, inBars, inRest, inLight, past, handAt });
  return { start, think, mirror, update, constrain, clear, test, props, hazards, get boss() { return boss; } };
}
