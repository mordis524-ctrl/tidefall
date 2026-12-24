// THE LIGHTHOUSE CRAB, a secret boss in plain sight. Numbers: CRAB_KIT in js/data/lighthouseCrab.js.
//  plain hits   a chain of three with the big claw: across, back again, and down
//  Q Claw Grab     the claw goes up, open, and shuts where you stood. Caught: lifted, squeezed, thrown. Missed: it is stuck in the sand
//  W The Lamp      the beam looks for you, turns after you and overshoots. From phase 2 there is a second one behind him
//  E Barrel Roll   he pulls himself into the lighthouse, tips over and rolls; from phase 2 he comes back
//  R Lights Out    (at 66% and 33%, then on a cooldown) the beach goes dark and spokes of light turn, stop and turn the other way
//  Signature trick: the beam that stays on a pearl shell gathers in it, and the shell throws it back into his eyes. He rolls the shells flat.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), his light through `light` (js/boss/crabLight.js), the shells through `props`
// (js/boss/crabProps.js), his lamp through `skin` (js/fx/crabSkin.js).
// CO-OP as in js/boss/drownedCaptain.js: share() = here and in the friend's browser (mirror()). Each browser checks its own hero.
import { CRAB_KIT as K, CRAB_WOUND } from '../data/lighthouseCrab.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';
import { crabInk, crabPose } from '../fx/crabSkin.js';

const PLAIN = ['melee', 'melee2'], TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createLighthouseCrab(env) {
  const { looks, props, light, skin, sfx, banner, toast, rand } = env, room = env.room(), A = { x: room.at[0], z: room.at[1], half: room.half };
  let boss = null, ai = true, pendingR = false, mirrored = false, blow = 0, burnt = 0;
  // beam = the light that is out: { kind: 'hunt'|'spokes', t, warn, for, ang, vel, goal, n, lvl, x, z }     barrel = his roll: { x, z, ang, len, t, warn, hit }
  let beam = null, barrel = null, held = null, last = null, darkness = 0; const drops = [], later = [];
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), scale = () => boss?.def?.specialScale ?? 1, dmg = v => Math.round(v * scale()), ph = () => (boss ? boss.phase - 1 : 0), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  // light takes a share of the full bar; a hero far above his level shrugs some of it off
  const burn = share => Math.round(share * (env.st.maxHp || 100) * Math.min(1, (boss?.def?.level || 1) / Math.max(1, env.st.lvl || 1)));
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } }), play = (id, x, z, o) => looks.play(id, x, z, o), after = (s, f) => later.push({ t: s, f });
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const beamAt = i => beam ? beam.ang + i * TAU / beam.n : 0, inRoom = (x, z, m = 0) => Math.abs(x - A.x) < A.half - m && Math.abs(z - A.z) < A.half - m;
  // does the light touch this spot? (the shader in js/boss/crabLight.js draws exactly this)
  function inLight(x, z, more = 0) {
    if (!beam || beam.t < beam.warn) return false; const dx = x - beam.x, dz = z - beam.z, d = Math.hypot(dx, dz); if (d > K.W.lengthM - .6 || d < 1.1) return false; if (props.covers(beam.x, beam.z, x, z)) return false;
    for (let i = 0; i < beam.n; i++) { const a = beamAt(i), along = dx * Math.sin(a) + dz * Math.cos(a); if (along > 0 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < K.W.near + K.W.widen * along + more) return true; } return false;
  }

  // the circle under his claw. It looks away from him, so that the claw's shadow in it lies the right way around
  const warnAt = (id, x, z, r, t, lvl) => { const p = boss.g.position, a = r3(Math.atan2(x - p.x, z - p.z)), on = looks.draped(x, z, r + .5, a); play(id, x, z, { facing: a, level: lvl, ground: on.ground, overrides: { shape: 'circle', radius: r, duration: t, claw: 1, ...(on.drape && { drape: on.drape }) } }); };
  const evening = () => CRAB_WOUND.dim[ph()];   // every phase is a little darker
  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      const e = boss; if (!e) return; e.phase = n; skin.wound(n); if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n > 1) { sfx('towerCrack'); env.shake(.35); skin.flash(1); const p = e.g.position; env.burst?.(p.x, env.groundY(p.x, p.z) + 3.2, p.z, 34); }
      props.up(); if (!darkness) light.night(evening(), 1.6);
    },
    swing(x, z, ang, windup, side = 1) {
      swings.show(x, z, ang, windup, boss.phase); sfx('clawLift'); const s = swings.list.at(-1);
      after(Math.max(.01, windup - .09), () => { if (swings.list.includes(s)) play(K.melee.sweep, x, z, { facing: ang, level: boss?.phase, overrides: { side } }); });
    },
    drop(x, z, r, t, lvl, damage) { const m = K.melee.third; sfx('clawLift'); warnAt(m.look.warn, x, z, r, t, lvl); drops.push({ x, z, r, t, damage, land: m.look.land, splash: m.look.splash }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); skin.tire(boss.exposed, .12); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    // the grab: a circle, the claw, and what is in it. caught = the host saw somebody there
    reach(x, z, lvl) { const q = K.Q; sfx('clawOpen'); sfx('crabHeave'); after(q.windup - .5, () => env.shake(.10)); warnAt(q.look.warn, x, z, q.radiusM, q.windup, lvl); },
    snap(x, z, caught) {
      const q = K.Q, pp = P(), on = dist(pp.x, pp.z, x, z) < q.radiusM && !env.st.jump && !env.st.dead; play(q.look.land, x, z, { overrides: { radius: q.radiusM } }); play(q.look.splash, x, z, { overrides: { radius: 1.5, height: 1.5 } }); sfx('clawSnap'); env.shake(.3);
      if (on) { env.hurt(dmg(q.damage)); if (caught && !env.st.dead && !env.st.dodge && !(env.st.invuln > 0 || env.st.gather > 0)) { high = 0; held = { t: 0, thrown: false }; } }
      if (caught) { cue(boss, 'squeeze', 1.05); sfx('clawSqueeze'); } else SHOW.expose(q.stuckSeconds);
    },
    // the lamp. side = where it starts, seen from the hero
    lamp(x, z, ang, n, lvl) { const w = K.W; sfx('lampDraw'); sfx('crabHeave'); skin.charge(w.windup); skin.watch(w.windup + w.seconds[lvl - 1]); beam = { kind: 'hunt', x, z, ang, vel: 0, goal: ang, n, lvl, t: 0, warn: w.windup, for: w.seconds[lvl - 1] }; looks.mood.play(w.look.mood, [.012, .014, .06], .30, .6, w.windup + beam.for - .5, .8); },
    steer(ang, vel, goal) { if (beam?.kind === 'hunt') { if (mirrored) { beam.ang += wrap(ang - beam.ang) * .5; beam.vel = vel; } beam.goal = goal; } },
    lampOff() { beam = null; skin.watch(0); light.off(); sfx('beamOff'); },
    // the shell is full: back it goes
    bounce(i) {
      const s = props.list[i], e = boss, B = K.bounce; if (!s || !e) return; const y = env.groundY(s.x, s.z); beam = null; light.off(); light.night(evening(), .3); darkness = 0; swings.clear(); drops.length = 0;
      skin.watch(0); light.back(s.x, y + 1.25, s.z); play(B.look, s.x, s.z);   // lamp, shell, eyes: one light (js/boss/crabLight.js)
      sfx('shellRing'); env.shake(.25);
      e.act = null; e.face = null; e.stun = Math.max(e.stun, B.flight + B.seconds);   // from this moment he does nothing more
      after(B.flight, () => { if (!boss) return; cue(e, 'blind', 1); sfx('blinded'); env.shake(.45); skin.flash(1.2); looks.dizzy(B.dizzy, actorOf(e), B.seconds); SHOW.expose(B.seconds); banner('Blinded by his own light!'); });
      after(B.flight + .25, () => props.shatter(s, true));
    },
    // the roll. A lane per roll, the same numbers for both
    tuck(x, z, ang, len, warn, again) {
      const q = K.E; sfx(again ? 'rollAgain' : 'crabTuck'); skin.curl(true, again ? 0 : .34); if (!again) { sfx('crabHeave'); after(warn - .20, () => { sfx('crabThud'); env.shake(.3); env.burst?.(x, env.groundY(x, z) + .3, z, 20); }); } barrel = { x, z, ang, len, t: 0, warn, hit: false, puff: 0 }; const on = looks.draped(x, z, len / 2, ang, len / 2);
      play(q.look.warn, r2(x - Math.sin(ang) * 1.2), r2(z - Math.cos(ang) * 1.2), { facing: ang, ground: on.ground, overrides: { length: len + 2.6, width: q.halfM * 2, warn, speed: q.speed, duration: r2(warn + len / q.speed + .15), ...(on.drape && { drape: on.drape }) } });
    },
    rolls() { const q = K.E, b = barrel; if (!b) return; sfx('crabRoll'); env.shake(.25); play('crabTrack', b.x, b.z, { facing: b.ang, overrides: { length: b.len, width: q.halfM * 1.9, speed: q.speed } }); play('crabWave', b.x, b.z, { facing: b.ang, overrides: { length: b.len, width: q.halfM * 2, speed: q.speed, duration: r2(b.len / q.speed + 1.35) } }); },
    crush(i) { props.shatter(props.list[i]); env.shake(.3); },
    getUp(x, z) { const q = K.E; barrel = null; skin.curl(false, .62); cue(boss, 'getUp', 1.7); sfx('crabThud'); env.shake(.35); play(q.look.land, x, z, { overrides: { radius: 2.4, height: 1.3 } }); SHOW.expose(q.dizzySeconds); },
    // Lights Out: every round is [angle, turn], decided once
    dark() { const r = K.R; cue(boss, 'rage', 1.5); sfx('lightsOut'); banner('Lights Out. Walk with the gap'); after(.55, () => { skin.out(true); light.night(r.dark, .45); darkness = 1; }); },
    round(x, z, ang, turn, lvl) { const r = K.R; sfx('lampDraw'); skin.out(false); skin.watch(r.warn + r.turnFor); skin.charge(r.warn); cue(boss, 'spokes', r.warn); beam = { kind: 'spokes', x, z, ang, vel: 0, turn, n: r.spokes[lvl - 1], lvl, t: 0, warn: r.warn, for: r.turnFor }; },
    roundOver() { beam = null; light.off(); skin.out(true); sfx('beamOff'); },
    dawn() { beam = null; light.off(); skin.out(false); light.night(evening(), 1); darkness = 0; const e = boss; cue(e, null); e.stun = Math.max(e.stun, K.R.tiredSeconds); SHOW.expose(K.R.tiredSeconds); toast('The lamp has to cool down. Now'); },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; props.build(); light.build(); e.phase = 1; e.act = null; e.gcd = 1.2; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); e.cds = { ...K.firstUse, R: 99 }; pendingR = false; mirrored = false; blow = 0; held = null; env.st.slowMul = 1; props.up(true); skin.wound(1); skin.out(false); crabInk(e.mdl?.body); e.afterPose = crabPose; enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; if (K.R.castAtPhase.includes(n)) pendingR = true; share('phase', n); }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }

  // ---------- the moves ----------
  // the claw comes down `metres` beside the hero, k away from him, so it never hides the hero from the camera. Left or right is luck
  const beside = (metres, k) => Math.asin(Math.min(.6, metres / k)) * (rand(0, 1) < .5 ? -1 : 1);
  // where a roll from here toward the hero ends
  function rollTo(x, z, p) {
    const q = K.E, d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z), want = Math.max(q.minM, Math.min(q.maxM, d + q.beyond)); let len = 0;
    for (let s = .5; s <= want; s += .5) { const px = x + Math.sin(ang) * s, pz = z + Math.cos(ang) * s; if (!inRoom(px, pz, 1.4) || !env.open(px, pz)) break; len = s; } return [r3(ang), r2(Math.max(2, len))];
  }
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase, cd = s => s * K.cooldownScale[ph()], d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z);
    if (kind === 'melee') {
      blow = again ? (blow + 1) % 2 : 0; share('cue', PLAIN[blow], again ? K.melee.again : K.melee.windup); const a = swings.aim(e, p, again).map(r2); share('swing', ...a, blow ? -1 : 1);
      e.act = { kind, t: 0, x: a[0], z: a[1], ang: a[2], windup: a[3], end: a[3] + .3 }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'melee3') {
      const m = K.melee.third, k = Math.min(m.ahead, Math.max(m.near, d)), side = ang + beside(m.aside, k), tx = r2(x + Math.sin(side) * k), tz = r2(z + Math.cos(side) * k); blow = 1; share('cue', 'melee3', m.windup); share('drop', tx, tz, m.radiusM, m.windup, lvl, m.damage);
      e.act = { kind, t: 0, windup: m.windup, end: m.windup + .55 }; e.face = side + m.turn; e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      // he comes nearer while the claw goes up, so it shuts where you stood
      const q = K.Q, go = Math.max(0, Math.min(d - q.clawM, q.range - q.clawM)), k = d < q.clawM ? Math.max(3.4, d) : q.clawM, sx = x + (p.x - x) / d * go, sz = z + (p.z - z) / d * go, ok = env.canStand(sx, sz), bx = ok ? sx : x, bz = ok ? sz : z, a = Math.atan2(p.x - bx, p.z - bz), tx = r2(bx + Math.sin(a) * k), tz = r2(bz + Math.cos(a) * k);
      share('cue', 'Q', q.windup); share('reach', tx, tz, lvl); e.act = { kind, t: 0, x: bx - Math.sin(a) * (q.clawM - k), z: bz - Math.cos(a) * (q.clawM - k), tx, tz, windup: q.windup }; e.face = a + q.turn; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const w = K.W, side = rand(0, 1) < .5 ? -1 : 1, a0 = r3(ang + side * w.start); share('cue', 'W', w.windup); share('lamp', r2(x), r2(z), a0, w.beams[ph()], lvl); e.act = { kind, t: 0, end: w.windup + w.seconds[ph()], tell: 0 }; e.face = a0; e.cds.W = cd(w.cooldown);
    } else if (kind === 'E') {
      const q = K.E, [a, len] = rollTo(x, z, p); share('cue', 'E', q.windup); share('tuck', r2(x), r2(z), a, len, q.windup, false); e.act = { kind, t: 0, x, z, ang: a, len, warn: q.windup, left: q.rolls[ph()] - 1 }; e.face = a; e.cds.E = cd(q.cooldown);
    } else if (kind === 'R') { const r = K.R; pendingR = false; share('dark'); e.act = { kind, t: 0, stage: 'dim', left: r.rounds[ph()], way: rand(0, 1) < .5 ? 1 : -1 }; e.face = ang; e.cds.R = r.cooldown; }
  }
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' || a.kind === 'melee3') { if (a.kind === 'melee' && a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'Q') {
      const q = K.Q; if (a.t < q.windup) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d > .05) { const k = Math.min(1, 7.5 * dt / d); p.x += dx * k; p.z += dz * k; } return false; }
      if (!a.shut) { a.shut = true; a.caught = heroes().some(h => dist(h.x, h.z, a.tx, a.tz) < q.radiusM && !h.jump) && !env.st.dodge; share('snap', a.tx, a.tz, a.caught); a.end = a.t + (a.caught ? 1.6 : q.stuckSeconds); }
      if (a.t >= a.end) finish(e, !a.caught); return false;
    }
    if (a.kind === 'W') {
      const w = K.W, h = prey(); if (!beam) { finish(e); return false; }
      if ((a.tell -= dt) <= 0) { a.tell = .15; share('steer', r3(beam.ang), r3(beam.vel), r3(Math.atan2(h.x - beam.x, h.z - beam.z))); }
      e.face = beam.ang; if (a.t >= a.end) { share('lampOff'); finish(e); e.gcd = Math.max(e.gcd, .5); } return false;
    }
    if (a.kind === 'E') {
      const q = K.E; if (a.t < a.warn) return false; if (!a.off) { a.off = true; share('rolls'); }
      const s = Math.min(a.len, (a.t - a.warn) * q.speed), ux = Math.sin(a.ang), uz = Math.cos(a.ang); p.x = a.x + ux * s; p.z = a.z + uz * s;
      for (const b of props.list) if (!b.gone && Math.abs((b.x - p.x) * ux + (b.z - p.z) * uz) < q.deepM + b.r * .5 && Math.abs((b.x - p.x) * uz - (b.z - p.z) * ux) < q.halfM + b.r * .4) share('crush', b.i);
      if (s >= a.len) {
        if (a.left > 0) { const h = prey(), [na, len] = rollTo(p.x, p.z, h); a.left--; a.t = 0; a.off = false; a.x = p.x; a.z = p.z; a.ang = na; a.len = len; a.warn = q.again; e.face = na; share('cue', 'again', q.again); share('tuck', r2(p.x), r2(p.z), na, len, q.again, true); }
        else { share('getUp', r2(p.x), r2(p.z)); e.act = { kind: 'up', t: 0, end: q.dizzySeconds }; }
      } return true;
    }
    if (a.kind === 'up') { if (a.t >= a.end) finish(e, true); return false; }
    if (a.kind === 'R') {
      const r = K.R; if (a.stage === 'dim' && a.t >= r.dim || a.stage === 'gap' && a.t >= r.gap) {   // the next round: the hero stands in the middle of a gap when it starts
        const h = prey(), n = r.spokes[ph()], half = Math.PI / n; a.stage = 'turn'; a.t = 0; a.left--; a.way *= -1; share('round', r2(p.x), r2(p.z), r3(Math.atan2(h.x - p.x, h.z - p.z) + half + rand(-.18, .18)), a.way, e.phase);
      } else if (a.stage === 'turn' && a.t >= r.warn + r.turnFor) { if (a.left > 0) { a.stage = 'gap'; a.t = 0; share('roundOver'); } else { share('dawn'); finish(e, true); e.gcd = r.tiredSeconds + K.pause[ph()]; } }
      return false;
    }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds; if (pendingR) return 'R';
    if (c.W <= 0) return 'W';
    if (c.E <= 0) return 'E';
    if (c.Q <= 0 && d < K.Q.range) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0 || (e.rest -= dt) > 0) return false;
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m === 'melee3' && d > K.melee.reach + FAIR.chase + .8) S.rest(e, ph()); else if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { S.lead(m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && e.gcd <= 0) { S.lead('melee', ph()); begin('melee'); return false; }
    if (d > K.melee.reach * .85) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }

  function update(dt) {
    looks.update(dt); skin.update(dt); props.update(dt); const pp = P(), st = env.st;
    for (let i = later.length - 1; i >= 0; i--) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
    if (last && (boss || !last.staged || !last.g.visible)) last = null; light.update(dt, boss || last, props, heroes()); if (!boss) return;   // last = he is dying in his scene: his lamp still burns
    skin.hero(pp, env.groundY(pp.x, pp.z), env.st.dead || boss.staged ? 0 : 1);
    if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt);
    burnt = Math.max(0, burnt - dt); swings.update(dt, () => dmg(K.melee.damage));
    for (let i = drops.length - 1; i >= 0; i--) {   // the claw comes down on a spot
      const s = drops[i]; if ((s.t -= dt) > 0) continue; drops.splice(i, 1); play(s.land, s.x, s.z, { level: boss.phase, overrides: { radius: s.r } }); play(s.splash, s.x, s.z, { overrides: { radius: 1.5, height: 2.1 } }); sfx('clawSlam'); env.shake(.32);
      if (dist(pp.x, pp.z, s.x, s.z) < s.r && !st.jump) { env.hurt(dmg(s.damage)); env.knock(s.x, s.z, 1.6); }
    }
    if (beam) shine(dt, pp, st);
    if (barrel) tumble(dt, pp, st);
    if (held) carry(dt, pp);
  }
  // the beams turn, burn whoever stands in them, and fill the shells
  function shine(dt, pp, st) {
    const b = beam, was = b.t; b.t += dt; const on = b.t >= b.warn;
    if (on && was < b.warn) { sfx('beamOn'); env.shake(.22); skin.flash(.6); }
    if (b.kind === 'hunt') {
      const w = K.W, l = b.lvl - 1, diff = wrap(b.goal - b.ang), want = Math.max(-w.turn[l], Math.min(w.turn[l], diff * 3.2)); if (on) { b.vel += Math.max(-w.accel * dt, Math.min(w.accel * dt, want - b.vel)); b.ang += b.vel * dt; }
    } else if (on) { const k = Math.min(1, (b.t - b.warn) / .3) * Math.min(1, Math.max(0, b.warn + b.for - b.t) / .2 + .15); b.ang += b.turn * K.R.speed[b.lvl - 1] * k * dt; }
    if (on && Math.floor(b.t / .4) !== Math.floor(was / .4)) sfx('beamHum');
    light.spin(b.kind === 'spokes' ? b.turn : on ? Math.max(-1, Math.min(1, b.vel / .5)) : 0); const fade = on ? Math.min(1, (b.t - b.warn) / .10) : 0, aim = Math.min(1, b.t / b.warn);
    for (let i = 0; i < 5; i++) { if (i >= b.n) { light.set(i, 0, 0, 0); continue; } const a = beamAt(i), s = props.covers(b.x, b.z, b.x + Math.sin(a) * K.W.lengthM, b.z + Math.cos(a) * K.W.lengthM); light.set(i, a, fade, on ? Math.max(0, 1 - (b.t - b.warn) * 8) : aim, s ? dist(b.x, b.z, s.x, s.z) : K.W.lengthM); }
    if (!on) return;
    if (burnt <= 0 && !st.dead && !st.dodge && inLight(pp.x, pp.z, .12)) { const hunt = b.kind === 'hunt'; burnt = hunt ? K.W.grace : K.R.grace; play(K.W.look.hit, pp.x, pp.z, { overrides: { radius: 1.7 } }); sfx('beamHit'); env.shake(.2); env.hurt(burn(hunt ? K.W.burn : K.R.burn)); }
    for (const s of props.list) {   // light that stays on a shell gathers in it
      if (s.gone) continue; const a = beamAt(0), dx = s.x - b.x, dz = s.z - b.z, along = dx * Math.sin(a) + dz * Math.cos(a), d = Math.hypot(dx, dz), first = props.covers(b.x, b.z, s.x, s.z), hitOn = b.kind === 'hunt' && along > 0 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < K.W.near + K.W.widen * d + s.r * .35 && (!first || first === s);
      const c = s.charge; s.charge = Math.max(0, Math.min(1, s.charge + (hitOn ? dt / K.shells.fullAfter : -dt * K.shells.leak))); if (hitOn && Math.floor(s.charge * 5) > Math.floor(c * 5)) sfx('shellFill');
      if (s.charge >= 1 && !mirrored) { share('bounce', s.i); S.clear(); boss.gcd = K.bounce.seconds + K.pause[ph()]; return; }
    }
  }
  // the barrel: each browser its own hero
  function tumble(dt, pp, st) {
    const b = barrel, q = K.E; b.t += dt; if (b.t < b.warn) return; const s = Math.min(b.len, (b.t - b.warn) * q.speed), ux = Math.sin(b.ang), uz = Math.cos(b.ang), x = b.x + ux * s, z = b.z + uz * s, dx = pp.x - x, dz = pp.z - z, along = dx * ux + dz * uz, off = dx * uz - dz * ux;
    if ((b.puff -= dt) <= 0) { b.puff = .24; for (const k of [-1, 1]) play(q.look.dust, r2(x + uz * q.halfM * .8 * k), r2(z - ux * q.halfM * .8 * k), { overrides: { radius: .8 + .5 * rand(0, 1) } }); }
    if (!b.hit && !st.dead && Math.abs(along) < q.deepM && Math.abs(off) < q.halfM) { b.hit = true; if (!st.jump && !st.dodge) { env.hurt(dmg(q.damage)); env.shake(.35); sfx('crabThud'); env.knock(pp.x - uz * Math.sign(off || 1) - ux * .3, pp.z + ux * Math.sign(off || 1) - uz * .3, q.knockback); } }   // out to the side, never under him
    if (s >= b.len) barrel = null;
  }
  // you are in the claw: up, a squeeze, and away
  function carry(dt, pp) {
    const h = held, q = K.Q, c = boss.mdl?.body.getObjectByName('fingR'); h.t += dt; if (env.st.dead) { held = null; high = 0; return; }
    if (h.t < q.hold && c) { env.hold?.(.08); c.getWorldPosition(hand); env.carry(hand.x, hand.z); high += (Math.max(0, hand.y - 1.1 - env.groundY(pp.x, pp.z)) - high) * .4; return; }
    held = null; high = 0; const a = boss.g.rotation.y; env.hurt(dmg(q.squeeze), true); sfx('clawThrow'); env.knock(pp.x - Math.sin(a), pp.z - Math.cos(a), q.throwM);
  }
  const hand = env.vector(); let high = 0;   // how high the hero hangs in the claw
  function constrain(pp) { if (held && high > .02) pp.y = env.groundY(pp.x, pp.z) + high; }
  const dangers = () => [];
  function calm() { drops.length = later.length = 0; beam = barrel = held = null; skin.curl(false); swings.clear(); S.clear(); light.off(); high = 0; }
  function clear() { const was = boss; calm(); looks.clear(); skin.clear(was?.dying); light.clear(was?.dying); env.st.slowMul = 1; pendingR = false; darkness = 0; if (was) { was.act = null; was.face = null; was.lift = 0; } if (!was?.dying) props.clear(); else { skin.out(false); last = was; } boss = null; }

  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); pendingR = false; } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); pendingR = false; } },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; calm(); darkness = 0; e.exposed = 0; light.night(evening(), .2); skin.clear(true); e.act = null; e.face = null; cue(e, null); e.stun = 0; e.gcd = e.rest = e.roar = 0; queue = [];
      if (kind === 'bounce') { props.up(true); const s = props.list.map(s => [dist(s.x, s.z, e.g.position.x, e.g.position.z), s]).sort((a, b) => a[0] - b[0])[0][1]; begin('W'); beam.t = beam.warn; beam.ang = beam.goal = Math.atan2(s.x - e.g.position.x, s.z - e.g.position.z); e.act.t = beam.warn; e.act.tell = 9; cue(e, 'W', .01); return; }
      if (kind === 'caught') { begin('Q'); const p = P(); p.x = e.act.tx; p.z = e.act.tz; return; }
      if (kind === 'melee') { S.lead('melee', 0); begin('melee'); if (!ai) queue = ['melee', 'melee3']; return; } if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; },
  };
  let queue = [];   // the test panel's chain of three, with his brain switched off
  const thinkAll = (e, ...a) => { const r = think(e, ...a); if (!ai && queue.length && !e.act && e.stun <= 0) begin(queue.shift(), true); return r; };

  // js/game/warmFight.js: his shells and his light are built and drawn once while the loading screen is up
  const warm = () => { const a = props.warm(), b = light.warm(); return () => { a(); b(); }; };
  const hazards = () => ({ K, swings, drops, beam, beamAt, inLight, barrel, props, held, A });
  return { start, warm, think: thinkAll, mirror, update, constrain, clear, test, props, dangers, hazards, skin, light, get boss() { return boss; } };
}
