// THE TWO BIG ONES IN THE CHECKROOM: the Head Porter, who has to be told that he can put things down, and Everything on Hold, a crane that nobody can stop.
// What they do and why: js/data/dungeons/checkroomFoes.js. Started by js/dungeons/checkroom.js:  start(id, kit) -> { update(dt), stop(), on, offer(x, z) }
import * as THREE from 'three';
import { FOES, BARKS } from '../data/dungeons/checkroomFoes.js';
import { body, crate } from './checkBodies.js';

const pickOne = a => a[Math.floor(Math.random() * a.length)], turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function start(id, kit) { return id === 'headPorter' ? headPorter(kit) : onHold(kit); }

// three strips across the room, each with one lit gap
function strips(kit, zs, wind, dmg, hurt) {
  const { marks, room, plan, env } = kit, P = env.player.position, half = plan.size[0] / 2;
  for (const { z, gap } of zs) for (const [a, b] of gap == null ? [[-half, half]] : [[-half, gap - 1.5], [gap + 1.5, half]]) if (b - a > .4) marks.add({ shape: 'lane', x: room.x + a, z: room.z + z, len: b - a, width: 2, face: Math.PI / 2, wind, land(m) { env.sfx('swing'); env.shake(.18); const u = P.x - room.x, v = P.z - room.z; if (u > a && u < b && Math.abs(v - z) < 1.15 && !env.st.jump) hurt(dmg); } });
}

function headPorter(kit) {
  const { env, hands, marks, inside, foes, room, at, plan, run } = kit, { player, st, sfx } = env, P = player.position, F = FOES.headPorter; run.wide = true; sfx('door_open'); env.shake(.4);
  const f = foes.make('headPorter', ...at(0, -5.6), { body: body('headPorter'), think, bar: true }), e = f.e; let phase = 1, wait = 1.8, act = null, t = 0, side = 1, over = false; env.bar(e, F.name, [.6, .25]); env.sfx('boss');
  const say = i => env.toast('“' + BARKS.headPorter[i] + '”'), hurt = k => { if (!st.dodge) env.hurt(Math.round(f.dmg * k)); }, floored = s => { st.frozen = Math.max(st.frozen, s); };
  const MOVES = {
    shift(p, k) { if (k === 0) { side = Math.random() < .5 ? 1 : -1; f.side = side; const a = f.face + side * .9; act.m = marks.add({ shape: 'circle', x: p.x + Math.sin(a) * 2.4, z: p.z + Math.cos(a) * 2.4, r: 3.2, wind: 1.1, land(m) { sfx('slam'); env.shake(.45); env.puff(m.x, m.z); if (inside(m, P.x, P.z) && !st.jump) hurt(1); } }); sfx('giantWarn'); } return t < 1.6; },
    hand(p, k) { if (k === 0) { say(0); act.to = [P.x, P.z]; const a = Math.atan2(P.x - p.x, P.z - p.z), d = Math.min(11, Math.hypot(P.x - p.x, P.z - p.z) + 1.5); f.face = a; act.m = marks.add({ shape: 'lane', x: p.x, z: p.z, len: d, width: 1.3, face: a, wind: 1.2, land(m) { sfx('swing'); const c = crate(); env.scene.add(c); act2.push({ c, t: 0, a, d, x: p.x, z: p.z }); if (inside(m, P.x, P.z) && !st.dodge) { if (hands.held) { hands.drop(true); hurt(.8); floored(1); } else foes.give('trunk'); } } }); } return t < 1.7; },
    roll(p, k) { if (k === 0) { sfx('comboReady'); const zs = [5.4, 1.6, -2.2].map(z => ({ z, gap: (Math.random() - .5) * 17 })), n = phase > 1 ? 2 : 1; for (let i = 0; i < n; i++) kit.later(i * .9, () => strips(kit, [zs[(Math.floor(P.z - room.z + 9) + i) % 3], zs[i]], 1.5, .9, hurt)); } return t < 1.8 + (phase > 1 ? .9 : 0); },
  };
  const act2 = [];
  function think(_, p, dt) {
    if (over) return walkOff(p, dt); const d = Math.hypot(P.x - p.x, P.z - p.z), share = e.hp / e.max; e.stun = 0; env.bar(e, F.name, [.6, .25]);
    if (phase === 1 && share < .6) { phase = 2; f.B.phase(2); sfx('slam'); env.shake(.5); say(2); } if (phase === 2 && share < .25) { phase = 3; f.B.phase(3); act = null; marks.clear(); f.state = 'offer'; sfx('soulChime'); say(0); }
    if (phase === 3) { f.k = Math.min(1, (f.k || 0) + dt); f.face = turn(f.face, Math.atan2(P.x - p.x, P.z - p.z), dt * 2); return false; }        // he only holds it out. What you do is up to you
    if (act) { t += dt; f.state = act.id === 'shift' ? 'wind' : act.id === 'hand' ? 'offer' : 'whistle'; f.k = Math.min(1, t / 1.1); if (!MOVES[act.id](p, 1)) { act = null; f.state = 'walk'; wait = phase > 1 ? .9 : 1.4; } return false; }
    wait -= dt; f.face = turn(f.face, Math.atan2(P.x - p.x, P.z - p.z), dt * 3); if (wait < 0) { const id = d < 4.4 && Math.random() < .55 ? 'shift' : pickOne(['hand', 'roll', d < 5 ? 'shift' : 'hand']); act = { id }; t = 0; MOVES[id](p, 0); return false; }
    if (d > 2.6) { const s = (phase > 1 ? 2.5 : 1.8) * dt; p.x += (P.x - p.x) / d * s; p.z += (P.z - p.z) / d * s; return true; } return false;
  }
  function finish() { if (over) return; over = true; t = 0; marks.clear(); env.bar(null); f.state = 'thanks'; e.hp = 1; e.calm = true; if (st.target === e) st.target = null; hands.drop(true); say(3); sfx('soulChime'); env.reward({ gold: [70, 110], stones: 2, potions: 2 }, P.x, P.z); kit.later(4.4, () => { foes.drop(f); api.on = false; kit.won(); }); }
  function walkOff(p, dt) { t += dt; e.stun = 0; e.spawn = .99; if (t > 1.8) p.z -= dt * 1.2; f.face = turn(f.face, t > 1.8 ? Math.PI : 0, dt * 3); return t > 1.8; }
  f.gone = finish;                                                       // hitting him to the very end works too
  const api = { on: true,
    offer(x, z) { const p = e.g.position; if (phase !== 3 || over) return null; const d = Math.hypot(x - p.x, z - p.z); return d < 3 ? { d, offer: { name: 'Take the bed', run: finish } } : null; },
    thrown(x, z) { const p = e.g.position; return !over && Math.hypot(p.x - x, p.z - z) < 1.8; },
    update(dt) { for (let i = act2.length - 1; i >= 0; i--) { const c = act2[i]; c.t += dt; const k = Math.min(1, c.t / .3); c.c.position.set(c.x + Math.sin(c.a) * c.d * k, 1.6 * (1 - k) + .3, c.z + Math.cos(c.a) * c.d * k); c.c.rotation.x += dt * 8; if (k >= 1) { c.c.removeFromParent(); act2.splice(i, 1); } } },
    stop() { env.bar(null); for (const c of act2.splice(0)) c.c.removeFromParent(); run.wide = false; } };
  return api;
}

function onHold(kit) {
  const { env, hands, marks, inside, foes, room, at, plan, later, grayLoad, node } = kit, { player, st, sfx, scene } = env, P = player.position, F = FOES.onHold, mid = at(0, -2.4), UP = 5.4;
  const root = new THREE.Group(), red = new THREE.MeshToonMaterial({ color: '#d3273c' }), wood = new THREE.MeshToonMaterial({ color: '#9a6a44' }); root.position.set(mid[0], 0, mid[1]); scene.add(root);
  const crane = node('crane') || (() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(.3, .4, 4, 10), wood); m.position.y = 6; g.add(m); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, 8).translate(0, 0, 4), wood); b.position.y = 7.4; b.rotation.y = i * Math.PI / 2; g.add(b); } g.traverse(o => { o.userData.painted = true; }); root.add(g); return g; })();
  const arms = plan.loads.map((l, i) => { const n = node('load_' + l.id), o = n ? n.clone() : grayLoad(l.what), rope = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 6).translate(0, .5, 0), red); rope.userData.painted = true; o.visible = true; scene.add(o, rope);
    const f = foes.make('load', ...at(...l.at), { name: { wardrobe: 'The Wardrobe', bathtub: 'The Bathtub', piano: 'The Piano', grandfatherClock: 'The Clock' }[l.what], hp: F.hp / 4, hits: F.hits / 4, dmg: 13, think: (g, p, dt) => { g.e.stun = 0; g.e.kb.set(0, 0, 0); return false; } });
    f.e.spawn = .5; f.e.g.visible = false; const a = { l, i, o, rope, f, a: i * Math.PI / 2, r: 6.6, h: UP, state: 'up', t: 0, x: 0, z: 0 }; f.gone = () => settle(a); return a; });
  const web = on => { const a = node('web_tight'), b = node('web_slack'); if (a) a.visible = on; if (b) b.visible = !on; }; web(true);      // all the ropes of the building come together above his desk
  let wait = 2.6, spin = 0, last = null, tug = null, over = false, speech = 0; const left = () => arms.filter(a => a.state !== 'done'), phase = () => left().length > 2 ? 1 : 2;
  const say = s => { env.toast('“' + s + '”'); }, hurt = k => { if (!st.dodge && !st.dead) env.hurt(Math.round(arms[0].f.dmg * k)); };
  function bar() { const hp = arms.reduce((s, a) => s + (a.state === 'done' ? 0 : a.f.e.hp), 0), max = arms.reduce((s, a) => s + a.f.e.max, 0); env.bar({ hp, max, def: {} }, F.name, [.75, .5, .25]); }
  function settle(a) { if (a.state === 'done') return; a.state = 'done'; a.h = 0; sfx('soulChime'); env.toast('Picked up'); foes.drop(a.f); a.rope.visible = false; if (!left().length) later(1.6, lastRope); else if (left().length === 2) { say('MIND your HEAD!'); later(1.6, () => say('Sorry! Sorry. Mind your head.')); } }
  const MOVES = {
    drop(a) { const [x, z] = reach(P.x, P.z); a.state = 'aim'; a.t = 0; a.goal = [x, z]; if (speech <= 0) { speech = 7; say(phase() > 1 ? 'MIND your HEAD!' : 'Mind your head, please.'); } marks.add({ shape: 'circle', x, z, r: a.l.r, wind: 1.1, land: m => { land(a); if (inside(m, P.x, P.z)) hurt(1); } }); },
    swing(a) { const face = Math.atan2(P.x - mid[0], P.z - mid[1]); a.state = 'swing'; a.t = 0; a.face = face; sfx('turn'); marks.add({ shape: 'cone', x: mid[0], z: mid[1], r: 12.5, half: .62, face, wind: 1.05, land: m => { sfx('swing'); env.shake(.3); if (inside(m, P.x, P.z) && !st.jump) hurt(.9); } }); },
    sort() { sfx('comboReady'); const o = Math.random() * 2; strips(kit, [-7 + o, -1 + o, 5 + o].map(z => ({ z })), 1.4, .8, hurt); },
    please() { if (hands.held) return MOVES.sort(); say('Would somebody hold this?'); foes.give('crate'); },
  };
  const reach = (x, z) => { let dx = x - mid[0], dz = z - mid[1]; const d = Math.hypot(dx, dz) || 1, r = Math.max(3.4, Math.min(10.5, d)); return [mid[0] + dx / d * r, mid[1] + dz / d * r]; };
  function land(a) { if (a.state === 'done') return;/* picked up while it was still on its way (a burn, a poison): it must never hang itself up again */ a.state = 'down'; a.t = 0; a.h = 0; [a.x, a.z] = a.goal; sfx('slam'); env.shake(.55); env.puff(a.x, a.z); const g = a.f.e; g.g.position.set(a.x, 0, a.z); g.spawn = 1; g.g.visible = true; g.exposed = 3.4; g.exposedMul = 1; }
  function lastRope() { env.bar(null); marks.clear(); hands.drop(true); say('HOLD this!'); sfx('swing'); const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 1, 8).rotateX(Math.PI / 2), red.clone()); m.userData.painted = true; scene.add(m); tug = { t: 0, m, told: false }; hands.take({ name: 'rope', slow: .3, throws: false, puts: true, keepHere: true, onDown: () => win() }); }
  function win() { if (over) return; over = true; const quick = tug.t < 25; tug.m.removeFromParent(); tug = null; sfx('door_hands'); env.shake(.5); web(false); arms.forEach((a, i) => later(.5 + i * .4, () => { sfx('slam'); env.shake(.25); })); if (!quick) st.hp = Math.max(1, Math.round(st.maxHp * .08)); later(2.6, () => { env.reward({ gold: [120, 180], stones: 3, potions: 2, weapon: { rare: .55, epic: .35, legendary: .08 } }, P.x, P.z + 1.5); env.landWeapon?.('redmoon', 'onHold', Math.max(24, st.lvl), P.x - 1.6, P.z + 1.5, !env.hero().loot?.onHold?.wins); const book = env.hero().loot.onHold; book.wins = (book.wins || 0) + 1; api.on = false; kit.won(); }); }
  function pull(dt) {
    tug.t += dt; const dx = mid[0] - P.x, dz = mid[1] - P.z, d = Math.hypot(dx, dz) || 1, away = env.game.G.moving && (Math.sin(player.rotation.y) * dx + Math.cos(player.rotation.y) * dz) < 0, s = (away ? 3.4 : 2.1) * dt; if (d > 2.6) { P.x += dx / d * s; P.z += dz / d * s; }
    tug.m.position.set((mid[0] + P.x) / 2, 1.5, (mid[1] + P.z) / 2); tug.m.rotation.y = Math.atan2(dx, dz); tug.m.scale.set(1 + Math.sin(tug.t * 40) * .15, 1, d); tug.m.material.emissive.set('#ff2030').multiplyScalar(Math.min(1, tug.t / 14)); tug.hurt = (tug.hurt || 0) - dt; if (tug.hurt < 0) { tug.hurt = .8; st.hp = Math.max(Math.round(st.maxHp * .08), st.hp - st.maxHp * (away ? .06 : .03)); sfx('cardTick'); }
    if (tug.t > 12 && !tug.told) { tug.told = true; env.toast('“LET GO of it!”'); sfx('comboReady'); } if (tug.t > 25) { hands.drop(true); win(); }
  }
  const api = { on: true, get tug() { return !!tug; },
    offer: () => tug ? { d: 0, offer: { name: 'Let go', run: () => hands.drop() } } : null,
    thrown: (x, z) => left().some(a => a.state === 'up' && Math.hypot(a.x - x, a.z - z) < 2) ,
    hitBy(x, z) { const a = left().find(a => a.state === 'up' && Math.hypot(a.x - x, a.z - z) < 2.6); if (a) { a.goal = [a.x, a.z]; land(a); a.long = 5; } },
    update(dt) {
      speech -= dt; spin += dt * .16 * (phase() > 1 ? 1.6 : 1); if (!over) crane.rotation.y = spin; if (tug) { pull(dt); }
      for (const a of arms) {
        a.t += dt; const ang = a.a + spin, hx = mid[0] + Math.sin(ang) * a.r, hz = mid[1] + Math.cos(ang) * a.r;
        if (a.state === 'up') { a.x += (hx - a.x) * Math.min(1, dt * 3); a.z += (hz - a.z) * Math.min(1, dt * 3); if (a.t < .1 && !a.x) { a.x = hx; a.z = hz; } a.h += (UP + Math.sin(spin * 9 + a.i) * .12 - a.h) * Math.min(1, dt * 2.4); }
        else if (a.state === 'aim') { const k = Math.min(1, a.t / .8); a.x += (a.goal[0] - a.x) * Math.min(1, dt * 7); a.z += (a.goal[1] - a.z) * Math.min(1, dt * 7); a.h = a.t < .85 ? UP : Math.max(0, UP * (1 - ((a.t - .85) / .25) ** 2)); }
        else if (a.state === 'down') { if (a.t > (a.long || 3.5)) { a.long = 0; a.state = 'up'; a.t = 1; a.f.e.spawn = .5; a.f.e.g.visible = false; if (st.target === a.f.e) st.target = null; sfx('turn'); } }
        else if (a.state === 'swing') { const k = Math.min(1, Math.max(0, (a.t - .8) / .45)), g = a.face - 1.1 + 2.2 * k; a.x += (mid[0] + Math.sin(g) * 7.5 - a.x) * Math.min(1, dt * 12); a.z += (mid[1] + Math.cos(g) * 7.5 - a.z) * Math.min(1, dt * 12); a.h += ((k > 0 ? .7 : 2.4) - a.h) * Math.min(1, dt * 9); if (a.t > 1.6) a.state = 'up'; }
        a.o.position.set(a.x, a.h, a.z); a.o.rotation.y += dt * (a.state === 'up' ? .3 : 0); if (a.state !== 'done') { const top = 7.4; a.rope.position.set(a.x, a.h + 1.4, a.z); a.rope.scale.y = Math.max(.1, top - a.h - 1.4); }
      }
      if (over || tug || !left().length) return; bar(); wait -= dt; if (wait > 0) return; const free = left().filter(a => a.state === 'up'); if (!free.length) { wait = .4; return; }
      const list = ['drop', 'drop', 'swing', 'sort', ...(phase() > 1 ? ['please'] : [])].filter(m => m !== last || m === 'drop'), m = pickOne(list); last = m; const a = pickOne(free); MOVES[m](a); wait = phase() > 1 ? 1.9 : 2.7; if (phase() > 1 && m === 'drop' && free.length > 1) later(.7, () => { const b = left().find(o => o.state === 'up' && o !== a); if (b && !over) MOVES.drop(b); });
    },
    stop() { env.bar(null); root.removeFromParent(); for (const a of arms) { a.o.removeFromParent(); a.rope.removeFromParent(); } tug?.m.removeFromParent(); tug = null; } };
  return api;
}
