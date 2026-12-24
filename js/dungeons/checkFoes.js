// WHO'S IN THE CHECKROOM: the brains of its five creatures. What they do and why: js/data/dungeons/checkroomFoes.js. Bodies: checkBodies.js.
// Each one is an ordinary enemy of the game (health, hits, gold, experience) with its own `valeThink`, like the giants and the story fights.
import { ENEMIES } from '../data/enemies.js';
import { enemyStats } from '../scaling.js';
import { FOES, BARKS } from '../data/dungeons/checkroomFoes.js';
import { body, crate, string } from './checkBodies.js';

const BASE = 'sailor', turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function createFoes({ env, hands, marks, inside, api }) {
  const { player, st, scene, enemies, sfx } = env, P = player.position, live = []; let clock = 0, stuck = 0;
  const base = () => ENEMIES[BASE], level = () => Math.max(20, st.lvl);
  const coats = () => live.filter(f => f.kind === 'hangerOn' && f.state === 'on').length;
  const hurt = (f, k = 1) => { if (st.dodge || st.dead) return false; env.hurt(Math.max(1, Math.round(f.dmg * k))); return true; };
  const floored = s => { st.frozen = Math.max(st.frozen, s); env.shake(.25); };

  function spawn(kind, x, z, wave, extra = {}) {
    const F = FOES[kind], b = base(), stats = enemyStats(b, level()), def = { ...b, ...stats, name: F.name, hp: Math.max(8, Math.round(stats.hp * F.hp / b.hp)), boss: false, ranged: false, ownMoves: true, steady: true, kbMul: F.kbMul ?? 1, size: undefined, light: true /* favors stop him like anybody else (js/favors/sway.js) */ };
    const e = env.local(BASE, x, z, def), B = body(kind), dmg = stats.dmg * F.dmg / b.dmg; e.story = true; e.spawn = 1; e.g.scale.setScalar(1); e.g.traverse(o => { if (o.isMesh && !o.isSprite) o.visible = false; }); if (e.mdl) e.mdl.body.visible = false; e.g.add(B.root);
    const f = { kind, F, e, B, dmg, wave, state: 'walk', t: 0, cd: .6 + Math.random() * 1.4, face: 0, spd: F.spd[0] + Math.random() * (F.spd[1] - F.spd[0]), k: 0, ...extra }; live.push(f);
    e.valeThink = (p, dt) => { const v = THINK[kind](f, p, dt); f.t += dt; f.v = (f.v ?? 0) + ((v ? 1 : 0) - (f.v ?? 0)) * Math.min(1, dt * 10); B.pose(f.state, Math.min(1, f.k), f.v, clock + f.spd); e.g.rotation.y = e.face = f.face; return false; };
    if (kind === 'porter') { f.trunks = 7; def.yields = () => { thanks(f); return true; }; if (f.box) { f.top = crate('lettuce'); f.top.position.set(0, 2.42, .05); B.root.add(f.top); } }      // on his cap, so that he can't put it down either
    if (kind === 'looseEnds' && !extra.twin) { const o = spawn(kind, x + 1.6, z, wave, { twin: f }); f.twin = o; f.rope = string(scene); }
    env.puff(x, z); return f;
  }
  const to = (f, p, tx, tz, s, dt) => { const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz) || 1; f.face = turn(f.face, Math.atan2(dx, dz), dt * 9); if (d < .12) return false; p.x += dx / d * s * dt; p.z += dz / d * s * dt; return true; };
  const set = (f, s) => { f.state = s; f.t = 0; f.k = 0; }, far = p => Math.hypot(P.x - p.x, P.z - p.z), aim = p => Math.atan2(P.x - p.x, P.z - p.z);

  // the big ones bring their own brain (checkBosses.js)
  function make(kind, x, z, { name, hp, hits, dmg, body: B, think }) {
    const F = FOES[kind] || {}, b = base(), stats = enemyStats(b, level()), def = { ...b, ...stats, name: name || F.name, hp: Math.max(Math.round(stats.hp * (hp ?? F.hp) / b.hp), Math.round((hits ?? F.hits ?? 0) * st.dmg)), boss: false, ranged: false, ownMoves: true, steady: true, kbMul: 0, spd: [0, 0], xp: Math.round((stats.xp || 12) * 6) };
    const e = env.local(BASE, x, z, def); e.story = true; e.spawn = 1; e.g.scale.setScalar(1); e.g.traverse(o => { if (o.isMesh && !o.isSprite) o.visible = false; }); if (e.mdl) e.mdl.body.visible = false; if (B) e.g.add(B.root);
    const f = { kind, F, e, B, dmg: stats.dmg * (dmg ?? 16) / b.dmg, big: true, state: 'walk', t: 0, k: 0, face: 0 }; live.push(f); def.yields = () => { f.gone?.(); return true; };
    e.valeThink = (p, dt) => { const v = think(f, p, dt); f.v = (f.v ?? 0) + ((v ? 1 : 0) - (f.v ?? 0)) * Math.min(1, dt * 8); B?.pose(f.state, f.k, f.v, clock, f); e.g.rotation.y = e.face = f.face; return false; }; return f;
  }

  const THINK = {
    // jumps on you and hangs there. It hardly hurts, it slows. One dodge shakes them all off
    hangerOn(f, p, dt) {
      const e = f.e, d = far(p); f.cd -= dt; if (e.stun > 0 && f.state !== 'on') return false;
      if (f.state === 'walk') { if (d < 3.4 && f.cd < 0 && coats() < 4) { set(f, 'wind'); sfx('cardTick'); } return to(f, p, P.x, P.z, d < 2 ? f.spd * .3 : f.spd, dt); }
      if (f.state === 'wind') { f.k = f.t / .7; f.face = turn(f.face, aim(p), dt * 8); if (f.t > .7) { set(f, 'leap'); f.from = [p.x, p.z]; f.goal = [P.x, P.z]; sfx('jump'); } return false; }
      if (f.state === 'leap') { const k = Math.min(1, f.t / .34), dx = f.goal[0] - f.from[0], dz = f.goal[1] - f.from[1], l = Math.hypot(dx, dz) || 1, r = Math.min(l, 3.4); p.x = f.from[0] + dx / l * r * k; p.z = f.from[1] + dz / l * r * k; e.lift = Math.sin(k * 3.14) * .9; if (k >= 1) { e.lift = 0; if (far(p) < 1.05 && !st.dodge && !st.jump) { set(f, 'on'); f.seat = coats(); hurt(f, .8); } else { set(f, 'floor'); f.long = 1.1; } } return false; }
      if (f.state === 'on') { const a = player.rotation.y + 2.2 + f.seat * .75; p.x = P.x + Math.sin(a) * .42; p.z = P.z + Math.cos(a) * .42; e.lift = .25; f.face = a + 3.14; if (st.dodge) { set(f, 'floor'); f.long = 2; e.lift = 0; p.x += Math.sin(a) * 1.6; p.z += Math.cos(a) * 1.6; e.exposed = 2; sfx('dodge'); } return false; }
      if (f.state === 'floor') { if (f.t > f.long) { set(f, 'walk'); f.cd = 1.6; } return false; } return false;
    },
    // open it's a shield, closed a spear. Hit it hard from behind and it turns inside out
    insideOut(f, p, dt) {
      const e = f.e, d = far(p), a = aim(p); f.cd -= dt; e.def.frontArmor = f.state === 'open' || f.state === 'spin' ? .08 : 0;
      if (e.def.frontArmor && e.hp < f.last) { const lost = f.last - e.hp, behind = Math.cos(a - f.face) < .25; if ((behind && lost > e.max * .04) || lost > e.max * .22) { set(f, 'flipped'); e.def.frontArmor = 0; e.exposed = 4; e.exposedMul = 2; sfx('poof'); } } f.last = e.hp;
      if (f.state === 'flipped') { if (f.t > 4) { set(f, 'walk'); f.cd = .8; } return false; } if (e.stun > 0) return false;
      if (f.state === 'walk') { if (f.cd < 0 && d < 5.2) { f.next = f.next === 'poke' ? 'open' : 'poke'; if (f.next === 'poke') { set(f, 'wind'); f.face = a; f.m = marks.add({ shape: 'lane', x: p.x, z: p.z, len: 5, width: 1.1, face: a, wind: .8 }); sfx('turn'); } else { set(f, 'open'); sfx('swing'); } return false; } return to(f, p, P.x, P.z, d < 3 ? 0 : f.spd, dt); }
      if (f.state === 'wind') { f.k = f.t / .8; if (f.t > .8) { set(f, 'poke'); sfx('swing'); if (inside(f.m, P.x, P.z, .3) && !st.jump) hurt(f); } return false; }
      if (f.state === 'poke') { const s = 20 * Math.max(0, 1 - f.t / .22); p.x += Math.sin(f.face) * s * dt; p.z += Math.cos(f.face) * s * dt; if (f.t > .55) { set(f, 'walk'); f.cd = .9; } return false; }
      if (f.state === 'open') { f.face = turn(f.face, a, dt * 2.6); if (f.t > 1.5) { set(f, 'spin'); f.hit = 0; f.m = marks.add({ shape: 'circle', x: p.x, z: p.z, r: 2.7, wind: 1, stay: 1.9, move: () => [p.x, p.z] }); } return to(f, p, P.x, P.z, d > 2.4 ? f.spd * .7 : 0, 0) && false; }
      if (f.state === 'spin') { f.hit -= dt; if (f.t > 1) { if (d < 2.7 && f.hit < 0 && !st.jump) { f.hit = .7; if (hurt(f, .55)) { P.x += Math.sin(a) * .5; P.z += Math.cos(a) * .5; } } to(f, p, P.x, P.z, 1.5, dt); f.face += dt * 9; } if (f.t > 2.9) { set(f, 'walk'); f.cd = 1.4; } return false; } return false;
    },
    // hit the trunks, not the man. When his arms are empty he says thank you and goes home
    porter(f, p, dt) {
      const e = f.e, d = far(p), a = aim(p); f.cd -= dt; if (f.state === 'thanks') return leave(f, p, dt);
      const left = Math.ceil(e.hp / e.max * 7); while (f.trunks > left && f.trunks > 0) shed(f, p);
      if (e.stun > 0 && f.state === 'walk') return false; const quick = 1 + (7 - f.trunks) * .1;
      if (f.state === 'walk') { if (f.cd < 0 && d < 4.2) { if (d < 2.3 && f.trunks > 0 && !hands.held && Math.random() < .55) { set(f, 'offer'); bark(f, 0); } else { set(f, 'wind'); f.face = a; f.m = marks.add({ shape: 'lane', x: p.x, z: p.z, len: 4.8, width: 1.7, face: a, wind: 1 }); sfx('turn'); } return false; } return to(f, p, P.x, P.z, d < 1.6 ? 0 : f.spd * quick, dt); }
      if (f.state === 'wind') { f.k = f.t; if (f.t > 1) { set(f, 'bump'); f.hit = false; sfx('swing'); } return false; }
      if (f.state === 'bump') { const s = 4.2 / .5; if (f.t < .5) { p.x += Math.sin(f.face) * s * dt; p.z += Math.cos(f.face) * s * dt; if (!f.hit && d < 1.25 && !st.jump) { f.hit = true; if (hurt(f)) floored(.55); } } else if (f.t > 1) { set(f, 'walk'); f.cd = 1.5; } return false; }
      if (f.state === 'offer') { f.k = f.t / 1.2; f.face = turn(f.face, a, dt * 3); if (f.t > 1.2) { if (d < 2.2 && Math.cos(a - f.face) > .4 && !st.dodge && !hands.held) { shed(f, p, true); give('trunk', f); } set(f, 'walk'); f.cd = 2; } return false; } return false;
    },
    // she likes rope first, then coats. She doesn't care about you
    moth(f, p, dt) {
      const e = f.e, L = api.line(); f.cd -= dt; if (e.stun > 0) { f.hook = null; if (f.state === 'gnaw') set(f, 'walk'); return false; }
      const hooks = (api.plan.cleats || []).filter(c => L.held(c.id) && !c.hooked && !c.sign), c = hooks[0];
      if (c) { const [x, z] = api.at(...c.at); if (Math.hypot(x - p.x, z - p.z) < .7) { if (f.state !== 'gnaw') { set(f, 'gnaw'); sfx('cardTick'); } f.k = f.t / 8; if ((f.nib = (f.nib || 0) - dt) < 0) { f.nib = .8; env.puff(x, z); sfx('cardTick'); } if (f.t > 8) { set(f, 'walk'); api.slip(c.id); } return false; } if (f.state === 'gnaw') set(f, 'walk'); return to(f, p, x, z, f.spd, dt); }
      const coat = live.find(o => o.kind === 'hangerOn' && !o.e.dead && o.state === 'on'); if (coat && f.state === 'walk') { if (far(p) < 1) { coat.e.hp = 0; env.puff(p.x, p.z); drop(coat); f.cd = 2; sfx('pickup'); } return to(f, p, P.x, P.z, f.spd, dt); }
      const d = far(p); if (f.state === 'gnaw') set(f, 'walk');
      if (f.state === 'walk') { if (d < 3.6 && f.cd < 0) { set(f, 'wind'); f.face = aim(p); f.m = marks.add({ shape: 'cone', x: p.x, z: p.z, r: 4, half: .5, face: f.face, wind: .8 }); return false; } const a = clock * .7 + f.spd * 9; return to(f, p, P.x + Math.sin(a) * 3, P.z + Math.cos(a) * 3, f.spd * .8, dt); }
      if (f.state === 'wind') { f.k = f.t / .8; if (f.t > .8) { if (inside(f.m, P.x, P.z) && !st.dodge) { hurt(f, .8); hands.slow('dust', .35, 2); } sfx('poof'); env.puff(p.x + Math.sin(f.face) * 2, p.z + Math.cos(f.face) * 2); set(f, 'walk'); f.cd = 3; } return false; } return false;
    },
    // two balls of string on one string: they run past you, left and right
    looseEnds(f, p, dt) {
      const o = f.twin, lead = !!f.rope; if (!o || o.e.dead) { if (lead) f.rope.off(); drop(f); return false; } const q = o.e.g.position; if (lead) f.rope.set(p, q, f.state === 'run' ? .3 : .22);
      if (!lead) { if (o.state === 'walk') return to(f, p, q.x + Math.cos(o.face) * 1.6, q.z - Math.sin(o.face) * 1.6, f.spd * 1.1, dt); if (o.state === 'wind') { f.state = 'wind'; f.k = o.k; return to(f, p, o.line[2], o.line[3], f.spd * 1.4, dt); } f.state = 'run'; f.face = o.face; p.x += Math.sin(o.face) * o.run * dt; p.z += Math.cos(o.face) * o.run * dt; if (o.t > .85) f.state = 'walk'; return true; }
      f.cd -= dt; const d = far(p);
      if (f.state === 'walk') { if (f.cd < 0 && d < 6.5) { set(f, 'wind'); f.face = aim(p); const s = Math.cos(f.face) * 2.4, c = -Math.sin(f.face) * 2.4; f.line = [p.x - s, p.z - c, p.x + s, p.z + c]; f.m = marks.add({ shape: 'lane', x: p.x, z: p.z, len: 9, width: 4.8, face: f.face, wind: .85 }); sfx('comboReady'); } return to(f, p, P.x, P.z, d < 4 ? -f.spd * .5 : f.spd, dt); }
      if (f.state === 'wind') { f.k = f.t / .85; if (f.t > .85) { set(f, 'run'); f.run = 11; f.hit = false; sfx('dodge'); } const s = to(f, p, f.line[0], f.line[1], f.spd * 1.4, dt); f.face = f.m.face; return s; }
      if (f.state === 'run') { p.x += Math.sin(f.face) * f.run * dt; p.z += Math.cos(f.face) * f.run * dt; const hits = (x, z) => { const vx = q.x - p.x, vz = q.z - p.z, l = vx * vx + vz * vz || 1, k = Math.max(0, Math.min(1, ((x - p.x) * vx + (z - p.z) * vz) / l)); return Math.hypot(p.x + vx * k - x, p.z + vz * k - z) < .55; };
        if (!f.hit && hits(P.x, P.z) && !st.jump && !st.dodge) { f.hit = true; if (hurt(f)) floored(.9); } for (const w of live) if (w.kind === 'porter' && w.trunks > 0 && w.state !== 'thanks' && hits(w.e.g.position.x, w.e.g.position.z)) { while (w.trunks > 0) shed(w, w.e.g.position); thanks(w); }
        if (f.t > .85) { set(f, 'walk'); f.cd = 2.2; } return true; } return false;
    },
  };
  function give(what, f) { hands.take({ name: what, mesh: crate(what), slow: what === 'lettuce' ? .7 : .5, lettuce: what === 'lettuce', hits: (x, z) => live.some(o => !o.e.dead && Math.hypot(o.e.g.position.x - x, o.e.g.position.z - z) < 1) || !!api.boss()?.thrown?.(x, z), onThrow(x, z) { land(x, z); api.boss()?.hitBy?.(x, z); } }); if (!told) { told = true; env.toast('Your hands are full. Any attack throws it, dodge puts it down'); } }
  function land(x, z) { sfx('slam'); env.shake(.3); env.puff(x, z); import('../game/index.js').then(({ damageEnemy }) => { for (const e of [...env.enemies]) if (!e.dead && Math.hypot(e.g.position.x - x, e.g.position.z - z) < 1.9) damageEnemy(e, st.dmg * 4.5, { x, z }, 6, .8, false, null, 'heavy'); }); }
  function shed(f, p, quiet) { f.trunks--; f.B.loads(f.trunks); if (quiet) return; const m = crate(), a = Math.random() * 6.3; m.position.set(p.x, .4 + f.trunks * .3, p.z); scene.add(m); bits.push({ m, t: 0, y: m.position.y, vx: Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4 }); sfx('block'); }
  function thanks(f) { if (f.state === 'thanks') return; while (f.trunks > 0) shed(f, f.e.g.position); set(f, 'thanks'); f.e.hp = 1; f.e.calm = true; f.e.def.xp && env.game.xp(f.e.def.xp); env.gold(Math.round(6 + Math.random() * 8)); if (f.box) { f.top.removeFromParent(); f.box = false; const p = f.e.g.position; api.box(p.x + .9, p.z + .3); } else bark(f, 3); sfx('soulChime'); if (st.target === f.e) st.target = null; }
  function leave(f, p, dt) { f.e.stun = 0; f.e.hp = f.e.max; f.e.spawn = .99; if (f.t < 1.4) { f.face = turn(f.face, aim(p), dt * 4); return false; } if (f.t > 4.2) { drop(f); return false; } p.z -= 1.6 * dt; f.face = turn(f.face, Math.PI, dt * 4); f.e.g.scale.setScalar(Math.max(.01, 1 - Math.max(0, f.t - 3.4) / .8)); return true; }
  let quietFor = 0; function bark(f, i) { if (quietFor > 0 && i !== 3) return; quietFor = 5; env.toast('“' + BARKS.porter[i] + '”'); }
  function drop(f) { const i = enemies.indexOf(f.e); if (i >= 0) enemies.splice(i, 1); f.e.dead = 1; f.e.g.removeFromParent(); f.rope?.off(); const j = live.indexOf(f); if (j >= 0) live.splice(j, 1); if (st.target === f.e) st.target = null; }
  // one last small moment of its own (a coat folds itself up): the body leaves the enemy, which the game takes away at once
  const bows = []; function bow(f) { if (!f.B?.fall) return; const r = f.B.root, g = f.e.g; r.position.copy(g.position); r.position.y = 0; r.rotation.y = f.face; r.scale.setScalar(1); scene.add(r); bows.push({ B: f.B, t: 0 }); f.B.fall(0); }
  const bits = []; let told = false;
  return {
    spawn, make, drop, live, land, give, alive: () => live.filter(f => !f.big && !f.e.dead && f.state !== 'thanks').length,
    update(dt) {
      clock += dt; quietFor -= dt; hands.slow('coats', coats() * .12);
      for (let i = live.length - 1; i >= 0; i--) { const f = live[i]; if (f.e.dead) { f.rope?.off(); bow(f); live.splice(i, 1); } }
      for (let i = bows.length - 1; i >= 0; i--) { const q = bows[i]; q.t += dt; if (!q.B.fall(q.t)) { q.B.root.removeFromParent(); bows.splice(i, 1); } }
      for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; b.y = Math.max(0, b.y - dt * b.t * 9); if (b.y > 0) { b.m.position.x += b.vx * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 5; } b.m.position.y = b.y; if (b.t > 3) b.m.scale.setScalar(Math.max(.01, 1 - (b.t - 3) * 2)); if (b.t > 3.5) { b.m.removeFromParent(); bits.splice(i, 1); } }
    },
    clear() { while (live.length) drop(live.at(-1)); for (const b of bits.splice(0)) b.m.removeFromParent(); for (const q of bows.splice(0)) q.B.root.removeFromParent(); hands.slow('coats', 0); hands.slow('dust', 0); },
  };
}
