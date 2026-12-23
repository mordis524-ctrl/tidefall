// THE BODY AND RULES every Redmoon giant shares (longlegsArch.js, oldVinegar.js, shepherd.js). A fight file only says what its giant does.
//   clips     plays the giant's own clips: play('stomp', { rate }), then('idle')
//   parts     the places you can hit (a foot, a face, a tap). Each one is a small unseen enemy in the game's list, so aiming,
//             abilities, minions and pets all find it by themselves; what it loses, the giant loses. The body itself can't be hit and blocks nobody.
//   moves     are written as generators: `yield` = wait for the next frame, `yield* wait(1)` = one second
//   states    asleep -> waking -> fight -> home (you left: it walks back and mends) -> asleep · dying -> remains
//   co-op     two players see one giant (js/boss/giantsTogether.js). For that a fight file starts its moves by name from its table G.moves:
//             G.start('Q'), never G.run(slams()). It aims at G.aim (whom the giant goes for) and hurts env.player (this browser's own hero),
//             throws dice that both must see with G.rnd(), and asks G.ask() when the rest of a move depends on what happened to somebody.
// All rules are flat (x, z). Damage is a share of the health of a Warrior of the giant's own level, so an easy hero can't shrug it off.
import * as T from 'three';
import { createMarks, createPools, createBits, createShocks, giantSkin, inside } from '../fx/giantFx.js';
import { giantSfx } from '../audio/giantSounds.js';
import { coop } from '../coop/state.js';
import * as two from './giantsTogether.js';

export const turnTo = (a, b, most) => { let d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-most, Math.min(most, d)); };
export const warriorHealth = level => 200 + 25 * (level - 1);   // js/data/classStats.js, warrior
export const pick = (table, roll) => { for (const k of ['legendary', 'epic', 'rare']) { if (roll < (table[k] || 0)) return k; roll -= table[k] || 0; } return null; };

function clipPlayer(mdl) {
  const { mixer, acts } = mdl, layers = []; mixer.stopAllAction(); let now = null, queue = [];
  function play(name, { rate = 1, fade = .16, from = 0, loop = !!acts[name]?.loops, keep = false } = {}) {
    const a = acts[name]; if (!a) return; if (keep && now?.name === name) { now.a.setEffectiveTimeScale(rate); return; }
    let l = layers.find(o => o.a === a); if (!l) layers.push(l = { a, w: 0 }); else if (now === l) { l.w = 1; }
    a.reset(); a.setLoop(loop ? T.LoopRepeat : T.LoopOnce, loop ? Infinity : 1); a.clampWhenFinished = true; a.time = from; a.setEffectiveTimeScale(rate); a.setEffectiveWeight(l.w); a.play(); l.name = name; l.fade = fade; now = l; queue = [];
  }
  return { play, then(name, o) { queue.push([name, o]); }, get name() { return now?.name; }, get time() { return now?.a.time ?? 0; }, rate(r) { now?.a.setEffectiveTimeScale(r); }, long: n => acts[n].getClip().duration,
    update(dt) {
      if (queue.length && now && now.a.time >= now.a.getClip().duration - .03) { const [n, o] = queue.shift(), rest = queue; play(n, o); queue = rest; }
      for (let i = layers.length - 1; i >= 0; i--) { const l = layers[i]; l.w = Math.max(0, Math.min(1, l.w + dt / (now.fade || .16) * (l === now ? 1 : -1))); if (l !== now && l.w <= 0) { l.a.stop(); layers.splice(i, 1); continue; } }
      const sum = layers.reduce((s, l) => s + l.w, 0) || 1; for (const l of layers) l.a.setEffectiveWeight(l.w / sum); mixer.update(dt);
    } };
}

// A foe in the game's list with no body of its own: only a place, a size and health.
export function bareFoe(env, type, def, name) {
  const g = new T.Group(); g.name = name; env.scene.add(g); def = { dmg: 0, xp: 0, spd: [0, 0], atkCd: 9, reach: 0, kbMul: 0, ownMoves: true, steady: true, tier: 'normal', ...def };
  const p = { type, soulOf: '', def, g, fg: { scale: { x: 1 }, position: { y: 1 } }, bw: 0, hp: def.hp, max: def.hp, spd: 0, atk: 9, melee: 9, stun: 0, kb: new T.Vector3(), dead: 0, spawn: .999, ph: 0, aim: 0, flip: 0, pooled: false, own: true/* CO-OP: never sent to a friend as an enemy */ }; env.enemies.push(p); return p;
}
export function createGiant(env, spec, e, mdl, info) {
  const L = spec.look, me = env.player.position/* this browser's own hero */, hero = coop.on ? { x: me.x, z: me.z } : me/* whom it goes for */, power = warriorHealth(spec.level), g = e.g;
  for (const [k, c] of Object.entries(info.clips)) if (mdl.acts[k]) mdl.acts[k].loops = c.loop;
  const clips = clipPlayer(mdl), marks = createMarks(env.scene, L.marks), pools = createPools(env.scene, L.pools), bits = createBits(env.scene), shocks = createShocks(env.scene), skin = giantSkin(mdl.body, spec.window || { on: false });
  const parts = [], bones = {}, tmp = new T.Vector3(), slide = { x: 0, z: 0, px: me.x, pz: me.z };
  const G = { env, spec, e, g, clips, marks, pools, bits, shocks, skin, state: 'asleep', phase: 1, act: null, t: 0, hp: spec.hp, face: spec.face || 0, moving: 0, notice: 0, cd: {}, aim: hero, follows: two.isGuest(), rnd: Math.random, slow: 1, heard: {}, moves: {} };
  e.max = e.hp = spec.hp; e.face = G.face; g.rotation.y = G.face;

  // ---- places ----
  G.bone = name => (bones[name] ??= mdl.body.getObjectByName(name)).getWorldPosition(tmp).clone();
  G.at = (side, fwd) => { const s = Math.sin(G.face), c = Math.cos(G.face); return [g.position.x + side * c + fwd * s, g.position.z - side * s + fwd * c]; };
  G.local = (x, z) => { const dx = x - g.position.x, dz = z - g.position.z, s = Math.sin(G.face), c = Math.cos(G.face); return [dx * c - dz * s, dx * s + dz * c]; };
  G.far = () => Math.hypot(hero.x - g.position.x, hero.z - g.position.z); G.toHero = () => Math.atan2(hero.x - g.position.x, hero.z - g.position.z);
  G.sfx = giantSfx; G.toast = s => env.toast(s); G.shake = v => env.shake(v);

  // ---- hurting the hero ----
  const safeNow = () => env.st.dodge || env.st.dead;
  let spared = 0; const casts = {};   // spec.mercy: seconds after a blow in which no other one lands · spec.gentle {casts, slower}: the first casts of every move come slower
  const soft = name => spec.gentle && (casts[name] = (casts[name] || 0) + 1) <= spec.gentle.casts ? spec.gentle.slower : 1;
  G.hurt = (share, from, push = 0) => { if (safeNow() || G.t < spared) return false; spared = G.t + (spec.mercy || 0); env.hurt(Math.round(power * share)); if (push && from) G.push(me.x - from[0], me.z - from[1], push); return true; };
  G.push = (dx, dz, m) => { const d = Math.hypot(dx, dz) || 1; for (let i = 0; i < 6; i++) { const x = me.x + dx / d * m / 6, z = me.z + dz / d * m / 6; if (!env.canStand(x, z)) break; me.x = x; me.z = z; } };
  // a warning that hurts when it lands. jump: true = a jump clears it
  G.warn = m => { G.sfx(m.sound || 'giantWarn'); return marks.add({ ...m, land(mk) { m.land?.(mk); if (m.share && inside(mk, me.x, me.z) && !(m.jump && env.st.jump)) G.hurt(m.share, [mk.x, mk.z], m.push ?? 1.2); } }); };
  G.inside = inside;

  // ---- places you can hit ----
  G.part = (id, { size = 1.6, height = 1, at, on = () => true, mul = () => 1, hit } = {}) => {
    const big = 1e7, p = bareFoe(env, e.type, { name: spec.name, hp: big, size, level: spec.level, giantPart: true }, 'part:' + id); p.fg.position.y = height; p.giant = G; p.giantPart = id;
    p.valeThink = pos => { const [x, z] = at(); pos.x = x; pos.z = z; p.stun = 0; p.kb.set(0, 0, 0); p.slowT = 0; const open = !e.dead && G.state !== 'dying' && G.state !== 'remains' && on(); p.live = open; if (!open) p.spawn = .999; return false; };
    parts.push({ id, p, mul, hit, height, big }); return p;
  };
  function gather() {   // what the parts lost since the last frame, the giant loses
    for (const q of parts) { const lost = q.big - q.p.hp; if (lost <= 0) continue; q.p.hp = q.big; q.p.dead = 0; if (G.follows) two.hit(spec.id, q.id, lost); const d = lost * q.mul(); const at = q.p.g.position; skin.hit(at.x, q.height, at.z, .55); q.hit?.(d); if (G.follows) continue;
      if (G.state === 'asleep' || G.state === 'stirring') G.wake?.(true); if (G.state === 'home') { G.state = 'fight'; G.act = null; }
      G.hp = Math.max(0, G.hp - d); e.hp = Math.max(1, G.hp); if (G.hp <= 0 && G.state !== 'dying') G.die(); }
  }

  // ---- moves ----
  // things that happen in both browsers: the host does them and tells, a guest does them when told
  const told = {}, both = (name, fn) => { told[name] = fn; G[name] = (...a) => { if (G.follows) return; two.tell(spec.id, name, ...a); fn(...a); }; };
  both('begin', (name, args, seed, slow) => { if (!G.moves[name]) return; G.rnd = seed === null ? Math.random : two.dice(seed); G.slow = slow; G.heard = {}; G.run(G.moves[name](...args), G.names?.[name] || name); });
  G.start = (name, ...args) => { if (!G.follows) G.begin(name, args, coop.on ? Math.random() * 1e9 | 0 : null, soft(name)); };
  G.ask = function* (key, answer) { if (!G.follows) { const v = answer(); two.tell(spec.id, 'heard', key, v); return v; } let t = 0; while (G.heard[key] === undefined && t < 1.5) { t += G.dt; yield; } return G.heard[key]; };
  G.hear = (what, a) => { if (what === 'heard') G.heard[a[0]] = a[1]; else told[what]?.(...a); };
  G.run = (gen, name) => { G.act?.end?.(); G.act = { gen, name }; };
  G.stop = () => { G.act = null; marks.clear(); };
  const step = dt => { if (!G.act) return; G.dt = dt; const a = G.act; if (a.gen.next().done && G.act === a) G.act = null; };
  G.wait = function* (s, each) { let t = 0; while (t < s) { t += G.dt; each?.(Math.min(1, t / s), G.dt); yield; } };
  G.turn = (to, speed) => { G.face = turnTo(G.face, to, speed * G.dt); };
  G.go = (speed, face = G.face) => { const d = speed * G.dt, x = G.pos.x + Math.sin(face) * d, z = G.pos.z + Math.cos(face) * d; if (!env.canStand(x, z)) return false; G.pos.x = x; G.pos.z = z; G.moving = .12; return true; };
  G.open = (seconds, mul) => { e.exposed = seconds; G.openMul = mul; };                             // gold time: free hits

  // ---- wet ground makes you slide: you keep a share of how you were moving ----
  function slip(dt) {
    const s = slide, vx = (me.x - s.px) / Math.max(dt, 1e-3), vz = (me.z - s.pz) / Math.max(dt, 1e-3), wet = !env.st.jump && !env.st.dodge && Math.hypot(vx, vz) < 14 && pools.under(me.x, me.z);
    if (wet && !env.st.dead) { const k = Math.min(1, dt * spec.slip.grip); s.x += (vx - s.x) * k; s.z += (vz - s.z) * k; const mx = (s.x - vx) * spec.slip.share * dt, mz = (s.z - vz) * spec.slip.share * dt; if (env.canStand(me.x + mx, me.z + mz)) { me.x += mx; me.z += mz; } } else { s.x = vx; s.z = vz; }
    s.px = me.x; s.pz = me.z;
  }

  // ---- states ----
  both('die', () => {
    if (G.state === 'dying') return; G.state = 'dying'; G.act = null; marks.clear(); e.exposed = 0; env.bar(null); clips.play('death', { fade: .2 }); G.onDeath?.(); G.deadFor = 0;
  });
  both('leave', () => { G.act = null; marks.clear(); e.exposed = 0; G.state = 'home'; env.bar(null); G.toast(spec.words.bored); });
  both('newPhase', n => { G.phase = n; G.onPhase?.(n); });
  // CO-OP: awake now, with health for as many as have come
  G.grow = () => { if (G.follows || !coop.on) return; const k = two.health(), was = G.hp / spec.hp; spec.hp = Math.round((G.base ??= spec.hp) * k); e.max = spec.hp; G.hp = e.hp = Math.round(spec.hp * was); };
  G.startFight = () => { G.grow(); G.state = 'fight'; G.act = null; G.phase = 1; env.bar(e, 'Lv ' + spec.level + '  ·  ' + spec.name, spec.phases); };
  function phases() { const k = G.hp / spec.hp, n = 1 + spec.phases.filter(p => k <= p).length; if (n > G.phase) G.newPhase(n); }
  const homeward = () => Math.hypot(spec.at[0] - g.position.x, spec.at[1] - g.position.z);
  G.lost = () => (coop.on ? !coop.heroes().length : env.st.dead) || env.haven?.(hero.x, hero.z) || Math.hypot(hero.x - spec.at[0], hero.z - spec.at[1]) > spec.leash;

  // One frame. pos = where the game will put the giant (it changes pos.x, pos.z); true = it is walking
  // CO-OP, the guest: everything as the host sees it, a moment later
  const stand = { x: 0, z: 0 }; let apart = 0;
  function follow(pos, dt) {
    const P = two.picture(spec.id); G.dt = dt; G.t += dt; e.stun = 0; e.kb.set(0, 0, 0); if (!e.dead) e.spawn = .999; G.moving = Math.max(0, G.moving - dt); gather(); if (e.exposed > 0) e.exposed -= dt;
    const put = () => { if (!P) return; if (G.state !== 'dying' && G.state !== 'remains') { pos.x = P.x; pos.z = P.z; G.face = P.face; } stand.x = P.x; stand.z = P.z; }; put(); G.pos = stand;
    if (P) { hero.x = P.tx; hero.z = P.tz; G.phase = P.phase; spec.hp = e.max = P.max; G.hp = P.hp; e.hp = Math.max(1, P.hp);
      // a guest who comes late, or missed something: after a second of disagreeing the host is right
      const busy = s => s === 'waking' || s === 'stirring' ? 'asleep' : s; apart = busy(P.state) === busy(G.state) ? 0 : apart + dt;
      if (apart > 1) { apart = 0; if (P.state === 'dying' || P.state === 'remains') { G.act = null; marks.clear(); env.bar(null); G.state = 'remains'; clips.play('death', { from: clips.long('death') - .05 }); } else if (P.state === 'fight') { G.act = null; G.state = 'fight'; clips.play('idle', { fade: .3 }); } else if (P.state === 'home') { G.state = 'home'; env.bar(null); } else if (P.state === 'asleep') told.sleep(); } }
    if (G.state === 'fight') { env.bar(e, 'Lv ' + spec.level + '  ·  ' + spec.name, spec.phases); step(dt); }
    else if (G.state === 'dying') { G.deadFor += dt; G.dying?.(dt); if (G.deadFor > clips.long('death') + .3) { G.state = 'remains'; G.fell?.(); } }
    else if (G.state === 'home') { if (P && Math.hypot(P.x - spec.at[0], P.z - spec.at[1]) > 1.3) clips.play('walk', { keep: true, rate: 1.4 }); }
    else if (G.state !== 'remains') { G.rest(dt); step(dt); }
    put(); e.face = G.face; return false;
  }
  let prey = null; const choose = () => { prey = two.target(G, prey) || prey; if (prey) { hero.x = prey.x; hero.z = prey.z; } };   // CO-OP, the host: he keeps his mind on one hero until a move is over
  const track = () => { const now = prey && coop.heroes().find(h => !!h.friend === !!prey.friend); if (now && G.act) { prey = now; hero.x = now.x; hero.z = now.z; } else choose(); };
  G.think = (pos, dt) => {
    if (G.follows) return follow(pos, dt); if (coop.on) track();
    G.pos = pos; G.dt = dt; G.t += dt; e.stun = 0; e.kb.set(0, 0, 0); if (!e.dead) e.spawn = .999;     // .999: the body itself is never a target
    for (const k in G.cd) G.cd[k] -= dt; G.moving = Math.max(0, G.moving - dt); gather(); if (e.exposed > 0) e.exposed -= dt;
    if (G.state === 'fight') { env.bar(e, 'Lv ' + spec.level + '  ·  ' + spec.name, spec.phases); if (G.lost()) G.leave(); else { phases(); if (!G.act) G.think1(); step(dt); } }
    else if (G.state === 'dying') { G.deadFor += dt; G.dying?.(dt); if (G.deadFor > clips.long('death') + .3) { G.state = 'remains'; G.fell?.(); } }
    else if (G.state === 'home') { G.hp = Math.min(spec.hp, G.hp + spec.hp * spec.mend * dt); e.hp = G.hp; if (!G.act && G.far() < spec.wake && !G.lost()) { G.startFight(); } else if (homeward() > 1.2) { G.turn(Math.atan2(spec.at[0] - pos.x, spec.at[1] - pos.z), spec.turn); G.go(spec.pace * 1.4); clips.play('walk', { keep: true, rate: 1.4 }); } else { G.turn(spec.face || 0, spec.turn); if (Math.abs(Math.sin((G.face - (spec.face || 0)) / 2)) < .03) G.sleep(); } }
    else { G.rest(dt); step(dt); }
    e.face = G.face; return G.moving > 0;
  };
  both('sleep', () => { G.state = 'asleep'; G.notice = 0; G.hp = spec.hp; e.hp = spec.hp; G.act = null; clips.play('asleep', { fade: 1.1 }); G.onSleep?.(); });
  // Every frame, also when it lies dead: bodies, water, dust
  G.update = dt => { clips.update(dt); G.draw?.(dt); marks.update(dt); pools.update(dt); bits.update(dt); shocks.update(dt); slip(dt); skin.update(dt, env.camera, me, G.covers?.() ?? false); };
  G.dispose = () => { G.act = null; env.bar(null); marks.clear(); pools.clear(); bits.dispose(); shocks.clear(); G.undraw?.(); for (const q of parts) { q.p.dead = 1; const i = env.enemies.indexOf(q.p); if (i >= 0) env.enemies.splice(i, 1); q.p.g.removeFromParent(); } parts.length = 0; };
  G.parts = parts; clips.play('asleep'); return G;
}
