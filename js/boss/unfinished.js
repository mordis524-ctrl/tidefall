// THE UNFINISHED, final boss of the Ember Depths. Numbers: UNFIN_KIT in js/data/unfinished.js.
//  He is learning. In phase 1 his blows are slow and he staggers after them; later they are clean and follow each other.
//  Q, W and R are his huge ones: a long, heavy wind-up with fire drawn in to him (SHOW.heave), and a real opening after each.
//  plain hits  a chain of three: from his right, back again, and down over his head
//  the rush          whoever stands far away gets him running, and the third blow on their own spot
//  Q Rough Cut       one huge swing around him (later two) that leaves half a ring of fire
//  W Quench          the sword goes into the floor, and fire runs out between the tiles (later a second and a third time, between the first ways)
//  E Missing Piece   his unfinished shoulder plate flies out and comes back. An anvil in its way catches it: free hits
//  R The Last Blow   (at 66% and 33%, then on a cooldown) the furnace in his chest opens and fills the room with heat, except behind the anvils.
//                    Phase 3: he steps aside and does it again, so the shadows move
//  Signature trick: hit the open furnace from the front often enough and he chokes on his own fire.
// Rules only. Looks go through `looks` (js/boss/bossStandIns.js), the room through `props` (js/boss/unfinishedProps.js), his heat through
// `skin` (js/fx/unfinishedSkin.js), living flames through `blaze` (js/boss/unfinishedBlaze.js).
// CO-OP as in js/boss/tollkeeper.js: share() = here and in the friend's browser (mirror()). Each browser checks its own hero.
import * as THREE from 'three';
import { UNFIN_KIT as K } from '../data/unfinished.js';
import { cue, enter } from './sculptMotion.js';
import { createStrings, createSwings } from './strings.js';
import { FAIR } from '../data/bossFair.js';
import { TILE } from './unfinishedProps.js';
import { seamPath, along, throwPath } from './hexPaths.js';
import { pose } from './unfinishedBlaze.js';
import { HERO_SPOT } from '../fx/unfinishedFx.js';

const TAU = Math.PI * 2, turnTo = q => Math.atan2(Math.sin(q), Math.cos(q));
export function createUnfinished(env) {
  const { looks, props, skin, blaze, sfx, banner, toast, rand } = env;
  let boss = null, ai = true, pendingR = false, mirrored = false, blow = 0, burning = 0, burnTick = 0, burnHurt = 0, standT = 0, glanced = 0;
  skin.room = { props, blaze };   // the scenes use both (js/boss/acts/unfinished.js)
  const swipes = [], drops = [], fires = [], cuts = [];   // wide swings on their way, blows on one spot, burning half rings, lines of Quench
  let throwing = null, roar = null;                       // the plate in the air; the furnace: { x, z, t, blast, done, front, hit }
  const P = () => env.player.position, me = { get x() { return P().x; }, get z() { return P().z; }, get jump() { return !!env.st.jump; } };
  const prey = () => env.prey?.(boss) || me, heroes = () => env.heroes?.() || [me];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d), scale = () => boss?.def?.specialScale ?? 1, dmg = v => Math.round(v * scale()), ph = () => (boss ? boss.phase - 1 : 0), r2 = v => Math.round(v * 100) / 100, per = v => Array.isArray(v) ? v[ph()] : v;
  const actorOf = e => ({ get position() { return e.g.position; }, get done() { return e.dead; } }), play = (id, x, z, o) => looks.play(id, x, z, o);
  const S = createStrings(K, rand), swings = createSwings(K, { looks, sfx, shake: env.shake, hurt: d => { env.hurt(d); }, me: P, jumping: () => !!env.st.jump, canStand: env.canStand });
  const mid = () => props.floor, tmp = new THREE.Vector3();
  const chestAt = () => { const b = boss?.mdl?.body.getObjectByName('chest'); if (b) { b.getWorldPosition(tmp); tmp.y += .3; } else tmp.set(boss.g.position.x, 4, boss.g.position.z); return tmp; };
  const ignite = (seconds, hurt) => { burning = Math.max(burning, seconds); burnHurt = Math.max(burnHurt, hurt); };   // his fire sticks to the hero for a while
  const plateAway = () => !!throwing && throwing.stage !== 'aim';

  // ---------- what both players see ----------
  const SHOW = {
    cue(move, hitIn) { if (boss) cue(boss, move, hitIn); },
    phase(n) {
      const e = boss; if (!e) return; e.phase = n; e.stance = n; skin.phase(n); props.seams([0, .5, 1][n - 1]);
      if (K.phases.banners[n - 1]) banner(K.phases.banners[n - 1]);
      if (n > 1) { sfx('unfinHeat'); env.shake(.35); const p = e.g.position, y = env.groundY(p.x, p.z); play('unfinGush', p.x, p.z, { level: n, overrides: { radius: 2.4, height: 4.2, duration: 1 } }); blaze.puff(p.x, y + 2.6, p.z, 30, { size: .5, speed: 3.6, up: 2.4, wide: .8 }); blaze.puff(p.x, y + 3, p.z, 26, { kind: 1, size: .06, speed: 5, up: 4, sec: 1.1 }); }
    },
    swing(x, z, ang, windup, side = 1) {
      swings.show(x, z, ang, windup, boss.phase); skin.flare(.30, windup); const s = swings.list.at(-1), m = K.melee;
      looks.add(null, Math.max(.01, windup - .07), null, () => { if (swings.list.includes(s)) { sfx('unfinSwing'); play(m.sweep, x, z, { facing: ang, level: boss?.phase, overrides: { side, radius: m.range + .2, span: m.arcDeg * Math.PI / 180 } }); } });
    },
    // the third blow: down on one spot. (bx, bz) = where he stands: the scar lies along the blade
    drop(x, z, r, t, lvl, damage, ang) { looks.warnCircle(K.melee.third.look.warn, x, z, r, t, lvl); sfx('unfinLift'); drops.push({ x, z, r, t, damage, ang }); skin.flare(.4, t); },
    expose(seconds) { boss.exposed = Math.max(boss.exposed, seconds); looks.shine(K.freeHits.look, actorOf(boss), seconds); },
    // a huge blow is coming: a ring of fire runs in to his feet and gets there with the blow
    heave(t, wide) { const p = boss.g.position; looks.add(null, Math.max(.01, t - 1.5), null, () => { if (boss && !boss.dead) sfx('unfinHeave'); }); skin.flare(1.0, t); blaze.lay(s => { const a = rand(0, TAU), r = 1.1 + wide * Math.max(0, 1 - s / t) ** 1.4; return [p.x + Math.sin(a) * r, p.z + Math.cos(a) * r]; }, { rate: 95, size: .52, seconds: t * 1.2 }); },
    // one wide swing. n = the how-manieth of this move
    wide(x, z, ang, t, damage, side, lvl, n) {
      const q = K.Q, span = q.arcDeg[lvl - 1] * Math.PI / 180; play(q.look.warn, x, z, { facing: ang, level: lvl, overrides: { shape: 'cone', length: q.rangeM, span, duration: t } }); if (!n) { sfx('unfinDrag'); SHOW.heave(t, 3.4); }
      swipes.push({ x, z, ang, half: span / 2, t, damage, side, lvl }); looks.add(null, Math.max(.01, t - .08), null, () => { if (boss && !boss.dead) { sfx('unfinSwing', { volume: 1.2 }); play(q.look.sweep, x, z, { facing: ang, level: lvl, overrides: { side, radius: q.rangeM + .3, inner: 2.2, span, height: 1.9, duration: .74 } }); } });
    },
    stagger(seconds, rough) { if (rough) toast('He stumbles after his own sword'); SHOW.expose(seconds); },
    // Quench: the ways are the same in both browsers, because they are worked out from the same numbers
    quench(x, z, turn, lvl, sets) {
      const q = K.W, n = q.lines[lvl - 1], o = { x: mid().x, z: mid().z }; sfx('unfinLift'); SHOW.heave(q.windup, 3.0); drops.push({ x, z, r: 1.6, t: q.windup, damage: q.damage, sword: true });
      for (let k = 0; k < sets; k++) { const wait = q.windup + k * q.gap, warn = k ? q.gap + .15 : q.windup, ways = Array.from({ length: n }, (_, i) => seamPath(o, TILE, x, z, turn + (i + (k % 2) * .5) / n * TAU, q.lengthM));
        const show = () => { if (!boss || boss.dead) return; if (k) sfx('unfinSeams'); play(q.look.path, x, z, { overrides: { ways: ways.map(w => w.map(([a, b]) => [a - x, b - z])), hit: warn, speed: q.speed, width: q.width, length: q.lengthM + 1, burn: q.burnSeconds, duration: warn + q.lengthM / q.speed + q.burnSeconds } }); };
        if (wait - warn > .02) looks.add(null, wait - warn, null, show); else show(); for (const w of ways) cuts.push({ way: along(w), t: -wait, hit: false, tick: 0, k }); }
    },
    // Missing Piece: out along one way, back along the other. stop = the point where an anvil catches it (-1 = none), stopBack = on its way back
    aimPlate(x, z, ang, bulge, stop, lvl) {
      const q = K.E, w = throwPath(x, z, ang, q.lengthM, bulge), rel = l => l.map(([a, b]) => [a - x, b - z]); sfx('unfinTear'); skin.flare(.3, q.windup); if (mirrored) boss.act = { kind: 'E', t: 0 };
      throwing = { stage: 'aim', t: -q.windup, out: along(stop >= 0 ? w.out.slice(0, stop + 1) : w.out), back: along(w.back), stop: stop >= 0, hitOut: false, hitBack: false, spin: 0 };
      play(q.look.warn, x, z, { ground: true, overrides: { out: rel(throwing.out.pts), back: rel(w.back), apart: stop < 0 && bulge > 0, hit: q.windup, outFor: q.out, hang: q.hang, backFor: q.back, width: q.widthM, duration: q.windup + q.out + q.hang + q.back } });
    },
    stuck(x, z) { sfx('unfinAnvil'); env.shake(.35); toast('His plate is stuck in the anvil. Hit him'); play(K.E.look.caught, x, z, {}); blaze.puff(x, env.groundY(x, z) + 1.5, z, 22, { kind: 1, size: .06, speed: 6, up: 4, sec: .9 }); SHOW.expose(K.E.stuckSeconds); },
    caught() { sfx('unfinCatch'); throwing = null; props.stowPlate(); },
    // The Last Blow. t = seconds until the blast
    open(x, z, t, lvl, first) {
      roar = { x, z, t: -t, for: t, from: first ? .5 : 0, front: -1, hit: false, lvl }; skin.charge(t); sfx('unfinDoors'); looks.add(null, first ? .9 : .05, null, () => { if (roar) sfx('unfinRoar'); }); { const mine = roar; looks.play(K.R.look.mood, 0, 0, { actor: { position: { x: 0, y: 0, z: 0 }, get done() { return roar !== mine; } }, overrides: { color: [.10, .015, .03], strength: .46, fadeIn: .7, hold: t - .4, fadeOut: .7, duration: t + 1 } }); }   // gone at once when he chokes
      if (first) banner('The furnace opens. Get behind an anvil'); env.hint?.('unfinChoke', 'Hit the open furnace from the front, and he chokes on it');
    },
    blast(x, z) {
      sfx('unfinBlast'); env.shake(.7); if (roar) { roar.front = 0; roar.x = x; roar.z = z; } skin.rest(); skin.flare(.9, .05); play(K.R.look.wave, x, z, { overrides: { anvils: props.anvils.map(a => [a.x - x, a.z - z, a.cover]) } }); const c = chestAt(); blaze.puff(c.x, c.y, c.z, 34, { size: .7, speed: 7, up: 1.5, wide: .5 }); props.coolDown(1.3);
    },
    choke() {
      const e = boss, c = chestAt(); roar = null; skin.rest(); skin.gape(K.R.choke.seconds); props.coolDown(.35); sfx('unfinChoke'); env.shake(.4); play(K.R.look.cough, e.g.position.x, e.g.position.z, { overrides: { height: c.y - env.groundY(e.g.position.x, e.g.position.z) } }); blaze.puff(c.x, c.y, c.z, 26, { kind: 2, size: .55, speed: 3.4, up: 2.6, sec: .9 }); blaze.puff(c.x, c.y, c.z, 30, { kind: 1, size: .06, speed: 6, up: 4, sec: 1 });
      e.act = null; e.face = null; cue(e, null); e.stun = Math.max(e.stun, K.R.choke.seconds); looks.dizzy('bossDizzy', actorOf(e), K.R.choke.seconds); SHOW.expose(K.R.choke.seconds); banner('He chokes on his own fire!');
    },
    hitChest(n) { const c = chestAt(), f = boss.g.rotation.y; sfx('unfinCough', { volume: .6 + n * .1 }); blaze.puff(c.x + Math.sin(f) * .9, c.y, c.z + Math.cos(f) * .9, 5, { kind: 2, size: .5, speed: 1.4, up: 1.4, sec: 1 }); blaze.puff(c.x + Math.sin(f) * .9, c.y, c.z + Math.cos(f) * .9, 8, { kind: 1, size: .055, speed: 4, up: 2.5, sec: .7 }); },
    tired() { const e = boss; skin.gape(K.R.tiredSeconds); cue(e, null); e.stun = Math.max(e.stun, K.R.tiredSeconds); SHOW.expose(K.R.tiredSeconds); toast('He has burned himself out. Now'); },
  };
  const share = (name, ...a) => { env.share?.(name, a); return SHOW[name](...a); };
  function mirror(name, a) { if (!boss) return; mirrored = true; SHOW[name]?.(...a); }

  function start(e) {
    boss = e; props.build(); e.phase = 1; e.stance = 1; e.act = null; e.gcd = 1.2; e.rest = 0; e.melee = 0; e.exposed = 0; e.lift = 0; e.face = null; e.exposedMul = K.freeHits.damageTaken; e.warns = true;
    S.clear(); glanced = 0; e.cds = { ...K.firstUse, rush: 4, R: 99 }; pendingR = false; mirrored = false; blow = 0; skin.phase(1); props.seams(0); if (e.mdl) props.makePlate(e.mdl.body, e.mdl.body.children[0].scale.x);
    e.afterPose = pose(() => skin.doors, () => !plateAway()); enter(e);
  }

  // ---------- phases ----------
  function enterPhase(n) { const e = boss; if (!e || n === e.phase) return; if (K.R.castAtPhase.includes(n)) pendingR = true; share('phase', n); }
  function checkPhase() { const f = boss.hp / boss.max; if (boss.phase === 1 && f < K.phases.at[0]) enterPhase(2); if (boss.phase === 2 && f < K.phases.at[1]) enterPhase(3); }

  // ---------- the moves ----------
  // his sword lands `metres` beside the hero, k away from him: it must never hide the hero from the camera. Left or right is luck
  const beside = (metres, k) => Math.asin(Math.min(.6, metres / k)) * (rand(0, 1) < .5 ? -1 : 1);
  const names = () => boss.phase === 1 ? ['raw1', 'raw2', 'raw3'] : ['cut1', 'cut2', 'cut3'];
  function begin(kind, again = false) {
    const e = boss, p = prey(), x = e.g.position.x, z = e.g.position.z, lvl = e.phase, cd = s => s * K.cooldownScale[ph()], d = dist(x, z, p.x, p.z) || 1, ang = Math.atan2(p.x - x, p.z - z);
    if (kind === 'melee') {
      blow = again ? (blow + 1) % 2 : 0; share('cue', names()[blow], again ? K.melee.again : K.melee.windup); const a = swings.aim(e, p, again).map(r2); share('swing', ...a, blow ? -1 : 1);
      e.act = { kind, t: 0, x: a[0], z: a[1], ang: a[2], windup: a[3], end: a[3] + .3 }; e.face = a[2]; e.melee = K.melee.cooldown;
    } else if (kind === 'melee3') {
      const m = K.melee.third, k = Math.min(m.ahead, Math.max(m.near, d)), side = ang + beside(m.aside, k), tx = r2(x + Math.sin(side) * k), tz = r2(z + Math.cos(side) * k); blow = 1; share('cue', names()[2], m.windup); share('drop', tx, tz, m.radiusM, m.windup, lvl, m.damage, r2(side));
      e.act = { kind, t: 0, windup: m.windup, end: m.windup + (lvl === 1 ? .85 : .55) }; e.face = side; e.melee = K.melee.cooldown;
    } else if (kind === 'rush') {
      const m = K.melee.third, r = K.rush, w = per(r.windup), k = Math.min(r.far, d), tx = r2(x + Math.sin(ang) * k), tz = r2(z + Math.cos(ang) * k), go = Math.max(0, k - r.stop), sx = x + Math.sin(ang) * go, sz = z + Math.cos(ang) * go, ok = env.canStand(sx, sz); blow = 1;
      share('cue', names()[2], w); share('drop', tx, tz, m.radiusM, w, lvl, r.damage, r2(ang)); e.act = { kind, t: 0, x: ok ? sx : x, z: ok ? sz : z, windup: w, end: w + (lvl === 1 ? .85 : .55) }; e.face = ang; e.cds.rush = per(r.cooldown); e.melee = K.melee.cooldown;
    } else if (kind === 'Q') {
      // he steps in while the sword goes back
      const q = K.Q, rough = lvl === 1, w = rough ? q.windup : q.windup2, go = Math.max(0, d - q.reachM), step = Math.min(go, 3.6), sx = x + (p.x - x) / d * step, sz = z + (p.z - z) / d * step, ok = env.canStand(sx, sz), bx = r2(ok ? sx : x), bz = r2(ok ? sz : z), a = r2(Math.atan2(p.x - bx, p.z - bz));
      share('cue', rough ? 'Q' : 'Q2', w); share('wide', bx, bz, a, w, rough ? q.damage : q.damage2, 1, lvl, 0); if (!rough) share('wide', bx, bz, a, w + q.second, q.damage2, -1, lvl, 1);
      e.act = { kind, t: 0, x: bx, z: bz, windup: w, land: rough ? w : w + q.second, end: (rough ? w : w + q.second) + .12 + q.recover[ph()], rough }; e.face = a; e.cds.Q = cd(q.cooldown);
    } else if (kind === 'W') {
      const q = K.W, sets = q.sets[ph()], wild = lvl === 1 ? rand(-.25, .25) : 0; share('cue', 'W', q.windup); share('quench', r2(x + Math.sin(ang) * 1.3), r2(z + Math.cos(ang) * 1.3), r2(ang + wild), lvl, sets);
      e.act = { kind, t: 0, windup: q.windup, end: q.windup + Math.max(q.stuckSeconds, (sets - 1) * q.gap + .4) }; e.face = ang; e.cds.W = cd(q.cooldown);
    } else if (kind === 'E') {
      const q = K.E, bulge = q.bulge[ph()] * (rand(0, 1) < .5 ? -1 : 1), way = throwPath(r2(x), r2(z), r2(ang), q.lengthM, bulge), held = props.inTheWay(way.out, .35); share('cue', 'E', q.windup); share('aimPlate', r2(x), r2(z), r2(ang), bulge, held ? held[0] : -1, lvl);
      e.act = { kind, t: 0, stage: 'throw', stop: held }; e.face = ang; e.cds.E = cd(q.cooldown);
    } else if (kind === 'R') {
      const r = K.R; pendingR = false; share('cue', 'R', r.blast); share('open', r2(x), r2(z), r.blast, lvl, 1); e.act = { kind, t: 0, stage: 'open', blast: r.blast, hits: 0, hp: e.hp, n: 0 }; e.face = ang; e.cds.R = r.cooldown;
    }
  }
  function finish(e, open) { e.act = null; e.face = null; S.over(e, ph(), open); }

  function runAct(e, p, dt) {
    const a = e.act; a.t += dt;
    if (a.kind === 'melee' || a.kind === 'melee3') { if (a.kind === 'melee' && a.t < a.windup) swings.walk(a, p, dt); if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'rush') { if (a.t < a.windup * .82) { const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz), k = Math.min(1, 9 * dt / (l || 1)); p.x += dx * k; p.z += dz * k; } if (a.t >= a.end) finish(e); return false; }
    if (a.kind === 'Q') {
      if (a.t < a.windup * .8) { const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d > .05) { const k = Math.min(1, 5 * dt / d); p.x += dx * k; p.z += dz * k; } }
      if (a.t >= a.land + .12 && !a.open) { a.open = true; share('stagger', K.Q.recover[ph()], a.rough); } if (a.t >= a.end) finish(e, true); return false;
    }
    if (a.kind === 'W') { if (a.t >= a.windup && !a.open) { a.open = true; share('expose', a.end - a.windup); } if (a.t >= a.end) finish(e, true); return false; }
    if (a.kind === 'E') {
      const q = K.E;
      if (a.stage === 'throw') {
        if (a.stop && a.t >= q.windup + q.out * a.stop[0] / 22) { a.stage = 'stuck'; a.t = 0; share('stuck', r2(a.stop[1].x), r2(a.stop[1].z)); }
        else if (!a.stop && a.t >= q.windup + q.out + q.hang + q.back - .10 && !a.grab) { a.grab = true; share('cue', 'catch', .1); }
        else if (!a.stop && a.t >= q.windup + q.out + q.hang + q.back) { share('caught'); a.stage = 'end'; a.t = 0; }
      } else if (a.stage === 'stuck' && a.t >= q.stuckSeconds) { share('cue', 'catch', .1); share('caught'); finish(e, true); }
      else if (a.stage === 'end' && a.t >= .45) { finish(e); }
      return false;
    }
    if (a.kind === 'R') {
      const r = K.R, c = r.choke, pp = e.g.position;
      if (a.stage === 'open') {
        // the trick: every blow into the open furnace, from the front, chokes him a little
        if (a.t > (a.n ? .1 : r.open) && e.hp < a.hp - e.max * .0012 && heroes().some(h => Math.abs(turnTo(Math.atan2(h.x - pp.x, h.z - pp.z) - (e.face ?? 0))) < c.frontDeg * Math.PI / 360)) { a.hits++; share('hitChest', a.hits); if (a.hits >= c.hits) { share('choke'); S.clear(); e.act = null; e.gcd = c.seconds + K.pause[ph()]; return false; } } a.hp = e.hp;
        if (a.t >= a.blast) { share('blast', r2(pp.x), r2(pp.z)); a.stage = 'after'; a.t = 0; } return false;
      }
      if (a.stage === 'after') {
        const again = r.again; if (e.phase >= again.fromPhase && !a.n && a.t >= .75) {   // he steps aside: the shadows move with him
          const h = prey(), g = Math.atan2(h.x - pp.x, h.z - pp.z); let best = null; for (const o of [1.4, -1.4, 1.0, -1.0, 1.9, -1.9, 2.6]) { const x = pp.x + Math.sin(g + o) * again.metres, z = pp.z + Math.cos(g + o) * again.metres; if (env.canStand(x, z) && dist(x, z, mid().x, mid().z) < mid().r - 3) { best = [x, z]; break; } }
          a.n = 1; a.stage = 'step'; a.t = 0; a.to = best || [pp.x, pp.z]; e.face = null; share('cue', null, 0); return true; }
        if (a.t >= 1.0) { share('tired'); finish(e, true); e.gcd = r.tiredSeconds + K.pause[ph()]; } return false;
      }
      if (a.stage === 'step') { const [x, z] = a.to, d = dist(pp.x, pp.z, x, z), s = again_(dt); if (d > .15 && a.t < 1.4) { p.x += (x - pp.x) / d * Math.min(d, s); p.z += (z - pp.z) / d * Math.min(d, s); return true; }
        const h = prey(), t = r.again.blast; a.stage = 'open'; a.t = 0; a.blast = t; a.hits = 0; a.hp = e.hp; e.face = Math.atan2(h.x - pp.x, h.z - pp.z); share('cue', 'R2', t); share('open', r2(pp.x), r2(pp.z), t, e.phase, 0); return false; }
      return false;
    }
    if (a.t >= (a.end ?? 0)) finish(e); return false;
  }
  const again_ = dt => K.R.again.metres / K.R.again.stride * dt;

  function choose(e, d) {
    const c = e.cds; if (pendingR) return cuts.length || throwing ? null : 'R';
    if (c.W <= 0 && d < K.W.range) return 'W';
    if (c.rush <= 0 && d > K.rush.from) return 'rush';
    if (c.E <= 0 && d < K.E.range && d > K.E.minRange) return 'E';
    if (c.Q <= 0 && d < K.Q.range) return 'Q';
    return null;
  }
  function think(e, d, dx, dz, p, dt) {
    if (e !== boss) start(e);
    if (e.entering) return false;
    for (const k in e.cds) e.cds[k] -= dt;
    e.gcd -= dt; e.melee = Math.max(0, e.melee - dt); e.exposed = Math.max(0, e.exposed - dt); checkPhase();
    if (e.phase >= 2 && e.cds.R <= 0 && !pendingR && !e.act) pendingR = true;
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

  // ---------- fire on the floor ----------
  const inFire = (f, x, z) => { const d = dist(x, z, f.x, f.z); return d > f.r0 - .15 && d < f.r1 - .1 && Math.abs(turnTo(Math.atan2(x - f.x, z - f.z) - f.ang)) < f.half; };
  function update(dt) {
    const pp = P(), st = env.st; HERO_SPOT.value.set(pp.x, pp.y + 1, pp.z);
    looks.update(dt); skin.update(dt); props.update(dt); blaze.update(dt, boss || skin.stage || null, skin);
    if (mirrored && boss) boss.exposed = Math.max(0, boss.exposed - dt);
    if (!boss) return;
    { const glance = env.archer?.() && !(boss.exposed > 0); boss.takes = glance ? K.arrows : 1; if (glance && !boss.entering && (glanced += dt) > 4) env.hint?.('unfinArrows', 'Arrows glance off his iron. Save your best for when he is open'); }   // every browser its own hero
    props.quiet(swings.list.length || drops.length || swipes.length || throwing || cuts.some(c => c.t < .3));
    const safe = () => st.jump, on = boss.g.position; let floor = false;
    swings.update(dt, () => dmg(K.melee.damage));
    for (let i = drops.length - 1; i >= 0; i--) {   // the sword comes down on a spot
      const s = drops[i]; if ((s.t -= dt) > 0) continue; drops.splice(i, 1); const h = K.melee.third.look, y = env.groundY(s.x, s.z);
      if (s.sword) { sfx('unfinQuench'); env.shake(.5); play(K.W.look.land, s.x, s.z, { facing: 0, overrides: { radius: 1.6, length: 1.4 } }); play(h.splash, s.x, s.z, { overrides: { radius: 1.1, height: 2.4 } }); }
      else { const a = Math.atan2(s.x - on.x, s.z - on.z); sfx('unfinSlam'); env.shake(.36); play(h.land, s.x, s.z, { facing: s.ang ?? a, level: boss.phase, overrides: { radius: s.r, length: 4.6 } }); play(h.splash, s.x + Math.sin(a) * .5, s.z + Math.cos(a) * .5, { overrides: { radius: 1.5, height: 2.6 } }); }
      blaze.puff(s.x, y + .2, s.z, 16, { size: .38, speed: 3.4, up: 2.2, wide: .8 }); blaze.puff(s.x, y + .3, s.z, 18, { kind: 1, size: .055, speed: 5, up: 4.4, sec: .9 });
      if (dist(pp.x, pp.z, s.x, s.z) < s.r && !safe()) { env.hurt(dmg(s.damage)); env.knock(s.x, s.z, 1.4); ignite(1, dmg(K.R.tickDamage)); }
    }
    for (let i = swipes.length - 1; i >= 0; i--) {   // the wide swing
      const s = swipes[i], q = K.Q; if ((s.t -= dt) > 0) continue; swipes.splice(i, 1); env.shake(.3); const life = q.fire.seconds[s.lvl - 1];
      if (dist(pp.x, pp.z, s.x, s.z) < q.rangeM && Math.abs(turnTo(Math.atan2(pp.x - s.x, pp.z - s.z) - s.ang)) < s.half && !safe()) { env.hurt(dmg(s.damage)); env.knock(s.x, s.z, 1.2); ignite(1, dmg(K.R.tickDamage)); }
      for (let j = fires.length - 1; j >= 0; j--) if (dist(fires[j].x, fires[j].z, s.x, s.z) < 1) fires.splice(j, 1);   // the second cut lays new fire over the first
      const f = { x: s.x, z: s.z, ang: s.ang, half: s.half * .92, r0: q.fire.from, r1: q.rangeM, t: 0, life }; fires.push(f); sfx('unfinCrackle');
      play(q.look.burn, s.x, s.z, { facing: s.ang, overrides: { radius: f.r1, inner: f.r0, span: f.half * 2, duration: life } });
      blaze.lay(() => { if (!fires.includes(f)) return null; const a = f.ang + rand(-1, 1) * f.half * .97, r = f.r0 + .25 + (f.r1 - f.r0 - .5) * rand(0, 1); return [f.x + Math.sin(a) * r, f.z + Math.cos(a) * r]; }, { rate: 62 * f.half / 2, size: .50, seconds: life - .3 });
    }
    for (let i = fires.length - 1; i >= 0; i--) { const f = fires[i]; f.t += dt; if (f.t > f.life) { fires.splice(i, 1); continue; } if (f.t > .25 && f.t < f.life - .5 && inFire(f, pp.x, pp.z) && !safe() && !st.dodge) { floor = true; standT -= dt; if (standT <= 0) { standT = K.Q.fire.tick; env.hurt(dmg(K.Q.fire.damage), true); } } }
    for (let i = cuts.length - 1; i >= 0; i--) {   // Quench
      const s = cuts[i], q = K.W; s.t += dt; if (s.t < 0) continue; const front = s.t * q.speed, end = q.lengthM / q.speed + q.burnSeconds; if (s.t > end) { cuts.splice(i, 1); continue; }
      if (!s.lit) { s.lit = true; if (s.k) { const [x, z] = s.way.at(0); if (cuts.find(c => c.k === s.k) === s || cuts.filter(c => c.k === s.k).at(-1) === s) { sfx('unfinQuench', { volume: .7 }); env.shake(.2); play('unfinGush', x, z, { overrides: { radius: 1, height: 1.9, duration: .6 } }); } } blaze.lay(t => { const far = Math.min(s.way.length, t * q.speed), near = Math.max(0, (t - q.burnSeconds) * q.speed); return far <= near ? null : s.way.at(near + (far - near) * Math.sqrt(rand(0, 1))); }, { rate: 34, size: .42, seconds: end - .15 }); }
      const [m, off] = s.way.near(pp.x, pp.z); if (off > q.width || safe()) continue; const ago = s.t - m / q.speed;
      if (ago >= 0 && ago < .16 && !s.hit) { s.hit = true; if (!st.dodge) { env.hurt(dmg(q.damage)); ignite(q.burnSeconds, dmg(q.tickDamage)); } }
      else if (ago >= .16 && ago < q.burnSeconds * .8 && off < q.width * .62 && !st.dodge) { floor = true; standT -= dt; if (standT <= 0) { standT = q.tick; env.hurt(dmg(q.tickDamage), true); } }
    }
    if (throwing) flyPlate(dt, pp);
    if (roar) furnace(dt, pp);
    // his fire on the hero: every browser its own
    if (floor) { env.burn?.(K.Q.fire.damage * scale(), 0); }
    if (burning > 0) { env.burn?.(burnHurt, burning); burning -= dt; burnTick -= dt; if (burnTick <= 0) { burnTick = .5; if (!st.jump) env.hurt(burnHurt, true); } } else { burnTick = .5; burnHurt = 0; }
  }
  function flyPlate(dt, pp) {
    const w = throwing, q = K.E, st = env.st; w.t += dt; if (w.t < 0) return; if (w.stage === 'aim') { w.stage = 'fly'; sfx('unfinThrow'); env.shake(.2); } w.spin += dt * 17;
    const lift = 1.35, full = q.out * (w.stop ? w.out.length / q.lengthM : 1); let x, z, y = lift, back = false;
    if (w.t < full) { const u = w.t / full; [x, z] = w.out.at(w.out.length * (w.stop ? u : 1 - (1 - u) ** 1.7)); }
    else if (w.stop) { [x, z] = w.out.at(w.out.length); y = 1.55; w.spin = 1.2 + .06 * Math.sin(w.t * 30) * Math.max(0, 1 - (w.t - full) * 2); }
    else if (w.t < q.out + q.hang) { [x, z] = w.out.at(w.out.length); }
    else { back = true; const u = Math.min(1, (w.t - q.out - q.hang) / q.back); [x, z] = w.back.at(w.back.length * u ** 1.35); y = lift + 1.4 * Math.max(0, u - .7) / .3; }
    props.placePlate(x, env.groundY(x, z) + y, z, w.spin); { const g = props.plate?.g, fly = !w.stop || w.t < full, ox = w.px ?? x, oz = w.pz ?? z, dx = (x - ox) / Math.max(dt, .004), dz = (z - oz) / Math.max(dt, .004); w.px = x; w.pz = z; w.owe = (w.owe || 0) + dt * (fly ? 60 : 34); if (g) { const n = Math.floor(w.owe); w.owe -= n; blaze.cling(n, fly ? .42 : .34, .32, () => { const a = rand(0, TAU), r = rand(.1, .55); return (p, d) => { p.set(g.position.x + Math.sin(a) * r, g.position.y + .1, g.position.z + Math.cos(a) * r); d.set(-dx * .10, 1, -dz * .10); return 1; }; }); } }
    const live = w.stop ? w.t < full : w.t < q.out + q.hang + q.back - .06, key = back ? 'hitBack' : 'hitOut'; if (!live || w[key] || st.jump || st.dodge) return;
    if (dist(pp.x, pp.z, x, z) < q.widthM * .5 + .35) { w[key] = true; env.hurt(dmg(q.damage)); env.knock(x, z, q.knockback); env.shake(.25); sfx('unfinAnvil', { volume: .6 }); }
  }
  function furnace(dt, pp) {
    const r = roar, q = K.R; r.t += dt; if (r.front < 0) { const k = Math.max(0, Math.min(1, (r.t + r.for - r.from) / Math.max(.1, r.for - r.from))), p = boss.g.position; r.x = p.x; r.z = p.z; props.heat(p.x, p.z, Math.min(1, k * 1.4) * (.72 + .28 * k * k)); return; }
    r.front += q.speed * dt; const d = dist(pp.x, pp.z, r.x, r.z);
    if (!r.hit && d < r.front) { r.hit = true; if (props.inRoom(pp.x, pp.z) && !props.cold(r.x, r.z, pp.x, pp.z)) { env.hurt(dmg(q.damage), true); env.knock(r.x, r.z, 2.5); ignite(q.burnSeconds, dmg(q.tickDamage)); } }
    if (r.front > 34) roar = null;
  }

  function constrain() {}
  // the plate on its way back can come from outside the picture (js/hud/edgeMarks.js)
  const dangers = () => { const w = throwing; if (!w || w.stop || w.t < K.E.out + K.E.hang) return []; const u = Math.min(1, (w.t - K.E.out - K.E.hang) / K.E.back), [x, z] = w.back.at(w.back.length * u ** 1.35); return [{ key: w, x, z, sign: 'wave' }]; };

  function calm() { swipes.length = drops.length = fires.length = cuts.length = 0; throwing = roar = null; burning = 0; props.stowPlate(); props.coolDown(.3); swings.clear(); S.clear(); blaze.floors.length = 0; }
  function clear() { const was = boss; calm(); looks.clear(); skin.clear(was?.dying); if (!was?.dying) { blaze.clear(); props.clear(); } else props.seams(0); env.st.slowMul = 1; pendingR = false; if (was) { was.act = null; was.face = null; was.lift = 0; } boss = null; }

  const test = {
    setPhase(n) { if (!boss) return; const e = boss; e.hp = Math.max(1, Math.round(e.max * (n === 1 ? 1 : K.phases.at[n - 2] - .01))); if (n === 1) { e.phase = 2; share('phase', 1); pendingR = false; } else { if (e.phase >= n) e.phase = n - 1; enterPhase(n); pendingR = false; } },
    fire(kind) {
      if (!boss || boss.dead) return; const e = boss; e.act = null; e.face = null; calm(); e.stun = 0; e.gcd = 0; e.rest = 0; e.roar = 0; e.exposed = 0;
      if (kind === 'choke') { share('choke'); e.gcd = K.R.choke.seconds + 1; return; }
      if (kind === 'stuck') { const x = e.g.position.x, z = e.g.position.z, a = [...props.anvils].sort((a, b) => dist(a.x, a.z, x, z) - dist(b.x, b.z, x, z))[0]; if (!a) return; const ang = r2(Math.atan2(a.x - x, a.z - z)), held = props.inTheWay(throwPath(r2(x), r2(z), ang, K.E.lengthM, 0).out, .35); share('cue', 'E', K.E.windup); share('aimPlate', r2(x), r2(z), ang, 0, held ? held[0] : -1, e.phase); e.act = { kind: 'E', t: 0, stage: 'throw', stop: held }; e.face = ang; return; }
      if (kind === 'melee') { S.lead('melee', 0); begin('melee'); if (!ai) queue = ['melee', 'melee3']; return; } if (ai) S.lead(kind, ph()); begin(kind);
    },
    setAi(on) { ai = on; if (!on) S.clear(); }, get ai() { return ai; }, heal() { if (boss) boss.hp = boss.max; },
  };
  let queue = [];   // the test panel's chain of three, with his brain switched off
  const thinkAll = (e, ...a) => { const r = think(e, ...a); if (!ai && queue.length && !e.act && e.stun <= 0) begin(queue.shift(), true); return r; };

  // js/game/warmFight.js: his room is built and drawn once while the loading screen is up
  const warm = () => { const a = props.warm(), b = blaze.warm(); return () => { a(); b(); }; };
  const hazards = () => ({ K, swings, swipes, drops, fires, cuts, props, throwing, roar, inFire });
  return { start, warm, think: thinkAll, mirror, update, constrain, clear, test, props, dangers, hazards, skin, blaze, get boss() { return boss; } };
}
