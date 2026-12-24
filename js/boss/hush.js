// THE HUSH, final boss of the Ice Caverns. Numbers: HUSH_KIT in js/data/hush.js.
//  plain hits  a chain of three: a flat cut, a full turn, and one straight down
//  Q Clean Cut         a lane through the room; at the blow she is on the other side of you, her back turned
//  W Footsteps         she vanishes, only fresh prints show where she walks; where they stop side by side she strikes all around her
//  E Falling Feathers  ice feathers hang in the air, then drop in a pattern and stand in the floor
//  R Silence           (at 66% and 33%, then on a cooldown) no sound at all, the screen frosts over, three great cuts
//  She hears           whoever hurts her from far away: she vanishes and stands beside them, blade drawn (K.hears)
//  Signature trick: a feather that stands near her shines. Roll through it and it flies back and cracks her mask.
//  Sound is her warning: a small crack of ice before every strike. For everyone who can't hear it, each strike also has its mark on the
//  floor, and the light behind her mask wakes.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), the room and her feathers through `props` (js/boss/hushProps.js), the
// light in her mask through `skin` (js/fx/hushSkin.js), the frosted screen through `glass` (js/fx/hushFrost.js).
// CO-OP as in js/boss/drownedCaptain.js: share() = here and in the friend's browser (mirror()). Each browser checks its own hero.
import * as THREE from 'three';
import { HUSH_KIT as K } from '../data/hush.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';
import { status, HERO } from '../status/store.js';

const PLAIN = ['melee', 'melee2'];
export function createHush(env) {
  const { looks, props, skin, glass, sfx, banner, toast, rand } = env, A = K.arena;
  let spare = 0, quiet = [], quietT = 0,   // spare = seconds in which feathers and crossing cuts can't hit this hero again
     away = 0, loud = 0, heard = 0, boss = null, ai = true, pendingR = false, mirrored = false, blow = 0, gone = false, hush = 0;
  // what outlives a move: cuts = lanes that will be cut, drops = the blow straight down, plumes = feathers, circles = the strike out of nothing, ice = frozen lanes, chill = seconds
  const cuts = [], drops = [], plumes = [], rounds = [], ice = []; let chill = null, kicked = false;
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), scale = () => boss?.def?.specialScale ?? 1, dmg = v => Math.round(v * scale()), ph = () => (boss ? boss.phase - 1 : 0), r2 = v => Math.round(v * 100) / 100;
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } }), play = (id, x, z, o) => looks.play(id, x, z, o);
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx: (n, o) => sfx(n === 'slam' ? 'hushSlice' : n, n === 'slam' ? undefined : o), shake: env.shake, hurt: env.hurt, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const bone = n => boss?.mdl?.body.getObjectByName(n), spot = new THREE.Vector3(), headAt = () => { const b = bone('head'); if (b) { b.getWorldPosition(spot); spot.y += .28; } else spot.set(boss.g.position.x, 4.4, boss.g.position.z); return spot; };
  const inLane = (l, x, z, more = 0) => { const ux = Math.sin(l.ang), uz = Math.cos(l.ang), s = (x - l.x) * ux + (z - l.z) * uz; return s > -.2 && s < l.len && Math.abs((x - l.x) * uz - (z - l.z) * ux) < l.wide / 2 + more; };
  // the small crack of ice and the light behind the mask, before every strike
  function warn(seconds, k = 1, late = 0) { skin.wake(seconds, k); if (gone || !boss) return; if (late) looks.add(null, late, null, () => { if (hush > 0) sfx('hushTick'); }); else sfx('hushTick'); play('hushWake', boss.g.position.x, boss.g.position.z, { overrides: { duration: seconds + .06, anchor: bone('head') } }); }
  // before each of her few great blows the shadow of her blade grows over her
  const loom = (seconds, size) => { if (boss && !gone) play('hushLoom', boss.g.position.x, boss.g.position.z, { overrides: { duration: seconds, radius: size, anchor: bone('head_glaive'), hand: bone('weapon') } }); };
  const body = on => { gone = !on; if (!boss) return; boss.gone = !on; if (boss.mdl) boss.mdl.body.visible = on; if (!on) env.unseen?.(boss); };
  const slowFor = (seconds, slow) => { if (!chill || chill.t < seconds) chill = { t: seconds, slow }; status.set(HERO, 'chill', { seconds, slow, from: K.name }); };

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      const e = boss; if (!e) return; e.phase = n; skin.wound(n); props.spread(n);
      if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n > 1) { const p = e.g.position; sfx('hushBreak'); env.shake(.3); skin.struck(.9); play(K.E.look.mask, p.x, p.z, { overrides: { anchor: bone('head') } }); play(K.W.look.puff, p.x, p.z, { level: n }); }
      env.music?.(n >= 3); props.pillarsUp(n === 1);
    },
    swing(x, z, ang, windup, side = 1) {
      swings.show(x, z, ang, windup, boss.phase); warn(windup, .8); const s = swings.list.at(-1);
      looks.add(null, Math.max(.01, windup - .07), null, () => { if (swings.list.includes(s)) play(K.melee.sweep, x, z, { facing: ang, level: boss?.phase, overrides: { side } }); });
    },
    drop(x, z, r, t, lvl, damage) { const m = K.melee.third; looks.warnCircle(m.look.warn, x, z, r, t, lvl); warn(t); drops.push({ x, z, r, t, damage, land: m.look.land }); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    // Clean Cut. (bx, bz) = where she is after it
    cut(x, z, ang, len, windup, bx, bz, lvl) { const q = K.Q; looks.warnLine(q.look.warn, x, z, ang, len, q.widthM, windup, lvl); warn(windup); loom(windup, q.loom); sfx('hushDraw'); cuts.push({ x, z, ang, len, wide: q.widthM, t: windup, damage: q.damage, look: q.look.cut, to: [bx, bz], lvl }); },
    // Silence: one of the three great cuts
    great(x, z, ang, seconds, lvl, first, late) { const r = K.R; looks.warnLine(r.look.warn, x, z, ang, r.lengthM, r.widthM, seconds, lvl); if (first) { warn(seconds, 1, late ? r.tick : 0); loom(seconds, r.loom); } cuts.push({ x, z, ang, len: r.lengthM, wide: r.widthM, t: seconds, damage: r.damage, look: r.look.cut, great: true, first, lvl }); },
    silence() {
      const r = K.R, end = r.blows[2] + r.quiet; hush = end; banner('Silence'); sfx('hushStill'); glass.set(1, 1.1); looks.mood.play(r.look.mood, [.006, .012, .060], .44, .9, end - 1.6, .9);
      // nothing can be heard. Only the crack before each cut, and the cut itself, tear a hole in the quiet
      // The cuts follow each other: the crack for the second and the third comes in the pause after the blow before it (K.R.tick).
      quietT = 0; quiet = [[.75, 0], ...r.blows.flatMap((b, i) => { const c = i ? r.blows[i - 1] + r.tick : b - r.warn; return [[c, .8], [c + .28, 0], [b - .02, 1], [b + .5, 0]]; }).slice(0, -1), [end, 1]]; env.hint?.('hushSilence', 'No sound will warn you now. Watch the floor');
    },
    soundBack() { hush = 0; glass.set(0, .7); sfx('hushBack'); },
    vanish(seconds = K.W.windup) { const p = boss.g.position; warn(seconds, .5); looks.add(null, seconds, null, () => { if (!boss || boss.dead) return; play(K.W.look.puff, p.x, p.z); sfx('hushGone'); body(false); }); },
    // she heard you: there she stands, beside you
    beside(x, z, ang) { const e = boss; e.g.position.x = x; e.g.position.z = z; e.g.rotation.y = ang; body(true); play(K.W.look.puff, x, z, { overrides: { way: -1, height: 3 } }); sfx('hushGone'); env.hint?.('hushHears', 'She hears you from afar'); },
    print(x, z, ang, side) { props.print(x, z, ang, side); sfx('hushStep'); },
    // both feet side by side, then she is there again, low, and the blade goes round
    reap(x, z, ang, lvl) { const w = K.W.strike; props.print(x, z, ang, 1); props.print(x, z, ang, -1); sfx('hushStep'); looks.warnCircle(K.W.look.warn, x, z, w.radiusM, w.windup, lvl); rounds.push({ x, z, ang, t: w.windup, there: false, lvl }); sfx('hushTick'); },
    feathers(list, lvl, base = 0) {
      const f = K.E, y = headAt().y - 1.2; if (!base) props.throwMantle(f.first + list.length * f.every[(lvl || 1) - 1]); sfx('hushFeathers'); kicked = false;
      list.forEach(([x, z, land], i) => { spot.set(boss.g.position.x, y, boss.g.position.z); props.feather(base + i, x, z, spot, base ? .7 : f.hang, land); plumes.push({ i: base + i, x, z, land, t: 0, lvl, down: false, mark: Math.max(base ? .05 : .25, land - f.shown) }); });
    },
    // her own feather, back into her mask
    kick(i) {
      const f = props.falling[i], q = plumes.find(p => p.i === i && p.down); kicked = true; if (q) plumes.splice(plumes.indexOf(q), 1); if (!f || !boss) return; sfx('hushKick'); props.kickOff(f, () => headAt(), K.E.kick.flight);
      looks.add(null, K.E.kick.flight, null, () => { const e = boss; if (!e || e.dead) return; const p = e.g.position; play(K.E.look.mask, p.x, p.z, { overrides: { anchor: bone('head') } }); sfx('hushMask'); env.shake(.45); skin.struck(K.E.kick.stun); });
    },
    struck() {
      const e = boss; swings.clear(); drops.length = 0; cuts.length = 0; rounds.length = 0; body(true); e.act = null; e.face = null; cue(e, null); e.stun = Math.max(e.stun, K.E.kick.stun); looks.dizzy(K.dizzy, actorOf(e), K.E.kick.stun); SHOW.expose(K.E.kick.stun); banner('Her own feather cracks her mask!');
    },
    tired() { const e = boss; cue(e, null); e.stun = Math.max(e.stun, K.R.tiredSeconds); SHOW.expose(K.R.tiredSeconds); toast('The silence breaks. Now'); },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; props.build(); e.phase = 1; e.act = null; e.gcd = 1.1; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.gone = false; gone = false; if (e.mdl) e.mdl.body.visible = true; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); e.cds = { ...K.firstUse, R: 99 }; loud = 0; heard = e.hp; pendingR = false; mirrored = false; blow = 0; hush = 0; chill = null; env.st.slowMul = 1; props.pillarsUp(true); props.wear(e.mdl?.body); props.spread(1); skin.wear(e.mdl?.body); skin.wound(1); env.music?.(false); enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; if (K.R.castAtPhase.includes(n)) pendingR = true; share('phase', n); }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }
  const inside = (x, z, by = 0) => [Math.max(-A.half + by, Math.min(A.half - by, x - A.x)) + A.x, Math.max(-A.half + by, Math.min(A.half - by, z - A.z)) + A.z];
  // the last place on the way from (x, z) where she can stand
  function reachOut(x, z, ang, far) { let ok = 0; for (let s = .8; s <= far; s += .4) { const px = x + Math.sin(ang) * s, pz = z + Math.cos(ang) * s, [cx, cz] = inside(px, pz, .6); if (cx !== px || cz !== pz) break; if (env.canStand(px, pz)) ok = s; } return ok; }

  // ---------- Falling Feathers: which pattern. Every list is [x, z] in the order they fall ----------
  function pattern(p, n) {
    const e = boss.g.position, d = dist(e.x, e.z, p.x, p.z) || 1, ux = (e.x - p.x) / d, uz = (e.z - p.z) / d, a0 = Math.atan2(ux, uz), way = rand(0, 1) < .5 ? 1 : -1, kind = Math.floor(rand(0, 2.999)), out = [];
    if (kind === 0) for (let i = 0; i < n - 2; i++) { const a = a0 + way * i / (n - 2) * 6.283, r = 3.5; out.push([p.x + Math.sin(a) * r, p.z + Math.cos(a) * r]); }                    // a ring closes around you, one after another, then the middle
    else if (kind === 1) for (let i = 0; i < n - 2; i++) { const s = Math.floor(i / 2) * 1.9 - 3.2, o = (i % 2 ? 1 : -1) * 1.5; out.push([p.x - ux * s + uz * o, p.z - uz * s - ux * o]); }                                                        // two rows walk over you
    else for (let i = 0; i < n - 2; i++) { const a = a0 + 3.14 + way * i * .92, r = 5.4 - i / (n - 2) * 4.2; out.push([p.x + Math.sin(a) * r, p.z + Math.cos(a) * r]); }                 // a spiral winds in
    out.push([p.x, p.z]); const near = Math.min(3.2, d * .5); out.push([e.x - ux * near, e.z - uz * near]);     // the last one always stands beside her
    return out.map(([x, z]) => inside(x, z, 1).map(r2));
  }

  // ---------- the moves ----------
  function begin(kind, again = false, slow = 0) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase, cd = s => s * K.cooldownScale[ph()], d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z);
    if (kind === 'melee') {
      blow = again ? (blow + 1) % 2 : 0; const a = swings.aim(e, p, again).map(r2); if (slow) a[3] = slow; share('cue', PLAIN[blow], a[3]); share('swing', ...a, 1);
      e.act = { kind, t: 0, x: a[0], z: a[1], ang: a[2], windup: a[3], end: a[3] + .3 }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'melee3') {
      const m = K.melee.third, k = Math.min(m.ahead, Math.max(m.near, d)), tx = r2(x + (p.x - x) / d * k), tz = r2(z + (p.z - z) / d * k); blow = 1; share('cue', 'melee3', m.windup); share('drop', tx, tz, m.radiusM, m.windup, lvl, m.damage);
      e.act = { kind, t: 0, tx, tz, r: m.radiusM, windup: m.windup, end: m.windup + .55 }; e.face = ang + .10 * (rand(0, 1) < .5 ? 1 : -1);   // the blade comes down beside you, not on top of you: you stay in sight
      e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      const q = K.Q, w = again ? q.again : q.windup, far = reachOut(x, z, ang, Math.min(q.most, d + q.past)), bx = r2(x + Math.sin(ang) * far), bz = r2(z + Math.cos(ang) * far), sx = r2(x - Math.sin(ang) * 1.6), sz = r2(z - Math.cos(ang) * 1.6);
      share('cue', 'Q', w); share('cut', sx, sz, r2(ang), q.lengthM, w, bx, bz, lvl); e.act = { kind, t: 0, windup: w, bx, bz, end: w + (S.busy ? .35 : q.stuckSeconds[ph()]) }; e.face = r2(ang); e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      share('cue', 'W', K.W.windup); share('vanish'); e.act = { kind, t: 0, stage: 'go', round: 1, step: 0, side: 1, way: rand(0, 1) < .5 ? 1 : -1 }; e.cds.W = cd(K.W.cooldown);
    } else if (kind === 'E') {
      const f = K.E, n = f.count[ph()], every = f.every[ph()], list = pattern(p, n).map(([a, b], i) => [a, b, r2(f.first + i * every)]); share('cue', 'E', f.windup); warnSoon(f.windup); e.act = { kind, t: 0, windup: f.windup, list, end: f.windup + (lvl >= f.again.fromPhase ? f.again.at + .15 : 1) }; e.face = ang; e.cds.E = cd(f.cooldown);
    } else if (kind === 'hears') { loud = 0; share('cue', 'W', K.hears.vanish); share('vanish', K.hears.vanish); e.act = { kind, t: 0, way: rand(0, 1) < .5 ? 1 : -1 }; e.cds.hears = K.hears.again;
    } else if (kind === 'R') { pendingR = false; share('cue', 'R', K.R.blows[0]); share('silence'); e.act = { kind, t: 0, i: 0, end: K.R.blows[2] + .55 }; e.face = ang; e.cds.R = K.R.cooldown; }
  }
  const warnSoon = s => skin.wake(s, .8);
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' || a.kind === 'melee3') { if (a.kind === 'melee' && a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'Q') {
      if (a.t >= a.windup && !a.over) { a.over = true; p.x = a.bx; p.z = a.bz; if (!S.busy) share('expose', a.end - a.windup); }
      if (a.t >= a.end) finish(e); return false;
    }
    if (a.kind === 'E') { if (a.t >= a.windup && !a.up) { a.up = true; share('feathers', a.list, e.phase); }
      const g = K.E.again; if (e.phase >= g.fromPhase && !a.more && a.t >= a.windup + g.at) { a.more = true; const n = g.count[ph()], q = prey(), a0 = rand(0, 6.283); share('feathers', Array.from({ length: n }, (_, i) => { const w = a0 + i / (n - 1) * 6.283, r = i === n - 1 ? 0 : 2.7; return [...inside(q.x + Math.sin(w) * r, q.z + Math.cos(w) * r, 1).map(r2), r2(g.first + (i === n - 1 ? .35 : i * .05))]; }), e.phase, 12); }
      if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'hears') {   // gone, and beside the one who hurt her. The plain blow that follows has its own warning
      if (a.t < K.hears.vanish + .28) return false; const q = prey(), g = Math.atan2(q.x - p.x, q.z - p.z); let to = null;
      for (const o of [a.way * 1.3, -a.way * 1.3, a.way * 2.2, -a.way * 2.2, 0, 3.14]) { const x = q.x - Math.sin(g + o) * K.hears.near, z = q.z - Math.cos(g + o) * K.hears.near, [cx, cz] = inside(x, z, .6); if (cx === x && cz === z && env.canStand(x, z)) { to = [r2(x), r2(z)]; break; } }
      to ??= [r2(p.x), r2(p.z)]; share('beside', ...to, r2(Math.atan2(q.x - to[0], q.z - to[1]))); e.act = null; S.lead('hears', ph()); begin('melee', false, K.hears.windup); return false;
    }
    if (a.kind === 'W') {
      const w = K.W, q = prey();
      if (a.stage === 'go') { if (a.t >= w.windup) { a.stage = 'walk'; a.t = 0; a.next = .12; a.head = Math.atan2(q.x - p.x, q.z - p.z); a.need = w.seconds[ph()] * (a.round > 1 ? .55 : 1); } return false; }
      if (a.stage === 'walk') {
        if (a.t >= a.next) {   // one step: around him first, then at him
          const d = dist(p.x, p.z, q.x, q.z), to = Math.atan2(q.x - p.x, q.z - p.z), close = a.t > a.need * .55 && d > 2.7 ? 0 : 1, off = d < 2.7 ? 2.5 : d < 5.5 ? 1.45 : d < 8 ? .8 : .35, want = to + a.way * off * close, turn = Math.atan2(Math.sin(want - a.head), Math.cos(want - a.head)); a.head += Math.max(-.9, Math.min(.9, turn));
          const L = Math.min(w.stepM * (close ? 1 : 1.25), Math.max(.4, d - w.near * .7)), nx = p.x + Math.sin(a.head) * L, nz = p.z + Math.cos(a.head) * L, [cx, cz] = inside(nx, nz, .8); if (env.canStand(cx, cz)) { p.x = cx; p.z = cz; } else a.way *= -1; a.side *= -1; a.next += w.every[ph()]; share('print', r2(p.x), r2(p.z), r2(a.head), a.side);
          if (a.t > a.need && (d < w.near + 1.4 && d > 2.2 || a.t > a.need + 2)) { a.stage = 'strike'; a.t = 0; e.face = r2(to); share('reap', r2(p.x), r2(p.z), r2(to), e.phase); }
        } return false;
      }
      if (a.t >= w.strike.windup + .5) {
        if (a.round < w.rounds[ph()]) { a.round++; a.stage = 'go'; a.t = 0; share('cue', 'W', w.windup); share('vanish'); return false; }
        if (!a.rest) { a.rest = true; share('expose', w.tired); } if (a.t >= w.strike.windup + .5 + w.tired) finish(e, true);
      } return false;
    }
    if (a.kind === 'R') {
      const r = K.R, q = prey();
      if (a.i < 3 && a.t >= r.blows[a.i] - r.warn) {   // the line goes through where he is now, each time from another side; the last one straight from her
        const i = a.i++, to = Math.atan2(q.x - p.x, q.z - p.z), g = i === 2 ? to : to + (i ? -1 : 1) * rand(.7, 1.25), put = (h, first) => { const back = r.lengthM * .5; share('great', r2(q.x - Math.sin(h) * back), r2(q.z - Math.cos(h) * back), r2(h), r2(r.blows[i] - a.t), e.phase, first, i > 0); };
        put(g, true); if (e.phase >= r.crossFromPhase) put(g + 1.571, false); e.face = to;
      }
      if (a.t >= r.blows[2] + r.quiet && !a.back) { a.back = true; share('soundBack'); }
      if (a.t >= r.blows[2] + r.quiet + .05) { share('tired'); finish(e, true); e.gcd = r.tiredSeconds + K.pause[ph()]; } return false;
    }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }

  function choose(e, d) {
    const c = e.cds; if (pendingR) return plumes.some(q => !q.down) ? null : 'R';
    if (loud > K.hears.share[ph()] && !(c.hears > 0) && d > K.hears.fromM - 1 && !plumes.some(q => !q.down)) return 'hears';
    if (c.W <= 0 && !plumes.length) return 'W';
    if (c.E <= 0 && !plumes.length && d < K.E.range) return 'E';
    if (c.Q <= 0 && d < K.Q.range && d > 1.5) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    if (e.hp < heard) loud = d > K.hears.fromM ? loud + (heard - e.hp) / e.max : Math.max(0, loud - (heard - e.hp) / e.max); heard = e.hp;   // up close she forgives
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); checkPhase();
    if (e.phase >= 3 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
    if (!kicked) lookForKick(e);
    if (e.act) return runAct(e, p, dt);
    if (e.stun > 0 || !ai) return false;
    if ((e.roar -= dt) > 0 || (e.rest -= dt) > 0) return false;
    if (e.gcd <= 0) {
      if (S.busy) { const m = S.next(d < K.melee.reach + FAIR.chase); if (m === 'melee3' && d > K.melee.reach + FAIR.chase + .8) S.rest(e, ph()); else if (m) begin(m, true); else S.rest(e, ph()); return false; }
      if (env.seen?.(e) ?? true) { const m = choose(e, d); if (m) { S.lead(m === 'Q' && d > K.hears.fromM ? 'farQ' : m, ph()); begin(m); return false; } }
    }
    if (prey().jump || S.busy) return false;
    if (d < K.melee.reach && e.melee <= 0 && e.gcd <= 0) { S.lead('melee', ph()); begin('melee'); return false; }
    if (d > K.melee.reach * .82) { const s = e.spd * K.speed[ph()]; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; }
    return false;
  }
  // the host watches both heroes: whoever rolls through a shining feather sends it back
  function lookForKick(e) {
    if (gone || hush > 0) return; const roll = [...(env.st.dodge && !env.st.dead ? [P()] : []), ...(env.rolls?.() || [])]; if (!roll.length) return;
    for (const q of plumes) { const f = q.down && props.falling[q.i]; if (!f || f.state !== 'stands' || dist(q.x, q.z, e.g.position.x, e.g.position.z) > K.E.kick.near) continue; if (roll.some(h => dist(h.x, h.z, q.x, q.z) < K.E.kick.reachM)) { share('kick', q.i); later = K.E.kick.flight; return; } }
  }
  let later = 0;

  function update(dt) {
    looks.update(dt); skin.update(dt); glass.update(dt); props.update(dt, boss && !gone ? boss.g.position : null); const pp = P(), st = env.st;
    if (!boss) return; const far = dist(pp.x, pp.z, boss.g.position.x, boss.g.position.z) > K.train.fromM && !(boss.exposed > 0); boss.takes = far ? K.train.takes : 0; if (far && !gone && !boss.entering && (away += dt) > 6) { away = -40; toast('Her feathers turn aside what comes from far away. Get closer'); } if (mirrored) boss.exposed = Math.max(0, boss.exposed - dt); if (hush > 0) hush -= dt;
    quietT += dt; while (quiet.length && quietT >= quiet[0][0]) env.quiet?.([[0, quiet.shift()[1]]]);   // by the clock of the game: a pause or a slow computer never pulls the silence and the cuts apart
    if (later > 0 && (later -= dt) <= 0 && !boss.dead && !boss.dying) { S.clear(); share('struck'); boss.gcd = K.E.kick.stun + K.pause[ph()]; boss.rest = 0; if (glass) glass.set(0, .5); env.quiet?.(null); }
    spare -= dt; swings.update(dt, () => dmg(K.melee.damage));
    for (let i = drops.length - 1; i >= 0; i--) {   // straight down on one spot
      const s = drops[i]; if ((s.t -= dt) > 0) continue; drops.splice(i, 1); play(s.land, s.x, s.z, { level: boss.phase, overrides: { radius: s.r } }); sfx('hushChop'); env.shake(.42);
      if (dist(pp.x, pp.z, s.x, s.z) < s.r && !st.jump) { env.hurt(dmg(s.damage)); env.knock(s.x, s.z, 1.4); }
    }
    for (let i = cuts.length - 1; i >= 0; i--) {   // through the whole room
      const c = cuts[i]; if ((c.t -= dt) > 0) continue; cuts.splice(i, 1); if (c.to && !boss.dead) { const g = boss.g.position; play(K.W.look.puff, g.x, g.z, { overrides: { height: 2.2, radius: .9, duration: .5, flakes: 10 } }); g.x = c.to[0]; g.z = c.to[1]; }
      play(c.look, c.x, c.z, { facing: c.ang, level: c.lvl, overrides: { length: c.len } }); if (!c.great || c.first) sfx(c.great ? 'hushGreat' : 'hushCut'); env.shake(c.great ? .5 : .26); props.cut(c.x, c.z, c.ang, c.len, c.wide);
      if (inLane(c, pp.x, pp.z, .15) && !st.jump && !(c.great && spare > 0)) { env.hurt(dmg(c.damage)); if (c.great) { spare = .3; slowFor(1.6, .4); } }   // where two great cuts cross, one of them counts
      const f = K.Q.frost; if (c.to && c.lvl >= f.fromPhase) { ice.push({ ...c, t: f.seconds, wide: c.wide * .85 }); play(K.Q.look.frost, c.x, c.z, { facing: c.ang, overrides: { length: c.len, width: c.wide * .85, duration: f.seconds } }); }
    }
    for (let i = rounds.length - 1; i >= 0; i--) {   // out of nothing
      const c = rounds[i], w = K.W.strike; c.t -= dt;
      if (!c.there && c.t <= w.windup - .22) { c.there = true; body(true); boss.face = c.ang; boss.g.rotation.y = c.ang; if (mirrored) { boss.g.position.x = c.x; boss.g.position.z = c.z; } play(K.W.look.puff, c.x, c.z, { overrides: { way: -1, height: 3 } }); cue(boss, 'reap', c.t); warn(c.t); play('hushWake', c.x, c.z, { overrides: { duration: c.t, radius: w.glow, anchor: bone('head_glaive') } }); }
      if (c.t > 0) continue; rounds.splice(i, 1); play(K.W.look.ring, c.x, c.z, { facing: c.ang + 2.6, level: c.lvl, overrides: { radius: w.radiusM } }); sfx('hushCut'); env.shake(.4); if (dist(pp.x, pp.z, c.x, c.z) < w.radiusM && !st.jump) { env.hurt(dmg(w.damage)); env.knock(c.x, c.z, 2); }
    }
    for (let i = plumes.length - 1; i >= 0; i--) {   // Falling Feathers
      const q = plumes[i], f = K.E; q.t += dt; const m = props.falling[q.i];
      if (!q.marked && q.t >= q.mark) { q.marked = true; const on = looks.draped(q.x, q.z, f.radiusM + .4); play(f.look.warn, q.x, q.z, { ground: on.ground, overrides: { radius: f.radiusM, duration: q.land - q.t, ...(on.drape && { drape: on.drape }) } }); }
      if (!q.down && q.t >= q.land) {
        q.down = true; if (m) m.state = 'stands'; play(f.look.land, q.x, q.z, { overrides: { radius: f.radiusM } }); sfx('hushFeather'); env.shake(.1);
        if (dist(pp.x, pp.z, q.x, q.z) < f.radiusM && !st.jump && !(spare > 0)) { const was = st.hp; env.hurt(dmg(f.damage)); if (st.hp < was) { spare = f.spare; slowFor(f.chill.seconds, f.chill.slow); } }
      }
      if (q.down) { const near = !kicked && !gone && hush <= 0 && !(boss.stun > .2) && dist(q.x, q.z, boss.g.position.x, boss.g.position.z) < f.kick.near; if (m) m.near = near ? 1 : 0; if (near) env.hint?.('hushKick', 'A feather that shines: roll through it'); if (q.t > q.land + f.stand) { if (m && m.state === 'stands') props.breakUp(m); plumes.splice(i, 1); } }
    }
    // cold underfoot
    let slow = 0; if (chill) { if ((chill.t -= dt) <= 0) chill = null; else slow = chill.slow; }
    for (let i = ice.length - 1; i >= 0; i--) { const l = ice[i]; if ((l.t -= dt) <= 0) { ice.splice(i, 1); continue; } if (inLane(l, pp.x, pp.z) && !st.jump) { slow = Math.max(slow, K.Q.frost.slow); status.set(HERO, 'chill', { hold: true, slow: K.Q.frost.slow, from: 'The frozen cut' }); } }
    st.slowMul = 1 - slow;
  }
  function constrain() {}
  // a great cut can come from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => [];

  function calm() { cuts.length = drops.length = plumes.length = rounds.length = ice.length = 0; chill = null; later = 0; swings.clear(); S.clear(); props.calm(); hush = 0; quiet = []; glass.set(0, .4); env.quiet?.(null); }
  function clear() { const was = boss; if (!was && !hush) { looks.clear(); return; } calm(); looks.clear(); skin.clear(); env.st.slowMul = 1; pendingR = false; body(true); env.music?.(true); if (was) { was.takes = 0; was.act = null; was.face = null; was.lift = 0; } props.clear(!!was?.dying); if (!was?.dying) skin.wear(null); boss = null; }

  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); pendingR = false; } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); pendingR = false; } },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; e.act = null; e.face = null; if (gone) body(true); calm(); drops.length = 0; e.stun = 0; e.gcd = 0; e.rest = 0; e.roar = 0; e.exposed = 0;
      if (kind === 'kick') {   // one feather between her and the hero, already standing: roll through it
        const p = prey(), x = e.g.position.x, z = e.g.position.z, d = dist(x, z, p.x, p.z) || 1, k = Math.min(3.4, d * .55); share('feathers', [[r2(x + (p.x - x) / d * k), r2(z + (p.z - z) / d * k), 1.3]], e.phase); return; }
      if (kind === 'melee') { S.lead('melee', 0); begin('melee'); if (!ai) queue = ['melee', 'melee3']; return; } if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; },
    kick() { const q = plumes.find(q => q.down); if (q) { share('kick', q.i); later = K.E.kick.flight; } },   // for automated checks
  };
  let queue = [];   // the test panel's chain of three, with her brain switched off
  const thinkAll = (e, ...a) => { const r = think(e, ...a); if (!ai && queue.length && !e.act && e.stun <= 0) begin(queue.shift(), true); return r; };

  const warm = () => { glass.warm(); return props.warm(); };
  const hazards = () => ({ K, swings, drops, cuts, plumes, rounds, ice, props, inLane });
  return { start, warm, think: thinkAll, mirror, update, constrain, clear, test, props, dangers, hazards, skin, get gone() { return gone; }, get boss() { return boss; } };
}
