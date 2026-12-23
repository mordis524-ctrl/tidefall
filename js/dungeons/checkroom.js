// JUST FOR NOW, the dungeon under the market, playing side: hooks and gates, things that hang from ropes, who waits where, and the way through.
// Rooms and why: js/data/dungeons/checkroom.js, docs/design/redmoon-dungeon.md · rope rules: line.js · holding things: hands.js · enemies: checkFoes.js, checkBosses.js
// The rooms stand in the land's room list (js/data/land/redmoonRooms.js, ids 'check.<room>'), so walls, doors, light and camera come from js/land/rooms.js.
//   const dungeon = createCheckroom({ env, rooms, hands, story })     dungeon.update(dt) once per frame     dungeon.fall() = the hero went down in here
import * as THREE from 'three';
import { ROOMS, LINE, FACTS } from '../data/dungeons/checkroom.js';
import { HORNS } from '../data/dungeons/checkroomFoes.js';
import { createLine } from './line.js';
import { createFoes } from './checkFoes.js';
import { grayLoad } from './grayRoom.js';
import { warm } from './checkBodies.js';
import { createMarks, inside } from '../fx/giantFx.js';
import { createNodes } from './checkNodes.js';

const PLAN = new Map(ROOMS.map(r => [r.id, r])), PASS = 1.15, HANG = 4.6, COLORS = { ink: '#1a1230', danger: '#ff5a4a', edge: '#ffd2a0', safe: '#4ad0b0', safeEdge: '#c9fff0' };
export function createCheckroom({ env, rooms, hands, on = () => true }) {
  const { scene, player, st, sfx } = env, P = player.position, marks = createMarks(scene, COLORS); let hit = null; import('../game/index.js').then(m => { hit = m.damageEnemy; });
  let line = null, cur = null, room = null, pull = null, away = true, clock = 0, horn = 6, run = {}, queue = [];
  const hero = () => env.hero(), mine = () => (hero().checkroom ??= { done: {}, line: null, last: 'counter', loops: 0 });
  const done = f => { const k = FACTS[f], h = hero(); (h.story ??= {}).done ??= {}; if (!h.story.done[k]) { h.story.done[k] = 1; env.save(); } };
  const node = n => rooms.node('check.' + cur, n), at = (x, z) => [room.x + x, room.z + z], here = ([x, z]) => Math.hypot(P.x - room.x - x, P.z - room.z - z);
  const later = (s, fn) => queue.push({ t: s, fn, room: cur });
  function begin() { line = createLine(ROOMS, LINE); const m = mine(); if (m.done.hoist) { m.line = null; } line.load(m.line); }
  const keep = () => { const m = mine(); m.line = line.save(); m.last = cur; env.save(); };

  // ---------- gates ----------
  const gateNode = g => node('gate_' + g.id), gateLift = g => rooms.room('check.' + cur).info?.moves?.['gate_' + g.id];
  function showGates(dt) {
    for (const g of PLAN.get(cur).gates) {
      const o = gateNode(g); if (!o) continue; const id = g.same || g.id, u = o.userData, to = line.open(id) ? 1 : pull?.gate === id ? pull.t / LINE.pull * .8 : 0, mv = gateLift(g); u.home ||= { y: o.position.y, z: o.rotation.z }; u.k ??= to;
      const was = u.k; u.k += Math.max(-dt / LINE.drop, Math.min(dt / (pull ? .1 : .5), to - u.k)); if (was > .06 && u.k <= .06 && to === 0) { sfx('slam'); env.shake(.22); }
      if (mv?.turnZ) o.rotation.z = u.home.z + mv.turnZ * u.k; else o.position.y = u.home.y + (mv?.y ?? 2.5) * u.k; if (mv?.hide) o.visible = u.k < .96;
    }
    for (const c of PLAN.get(cur).cleats) { const on = line.held(c.id), a = node(`rope_${c.id}_tight`), b = node(`rope_${c.id}_slack`), busy = pull?.hook === c.id; if (a) a.visible = on || busy; if (b) b.visible = !on && !busy; if (a && busy) a.position.x = Math.sin(clock * 50) * .012; else if (a) a.position.x = 0; }
    walls(dt);
  }
  // the rolling shelves of Long-Term: a gap opens where the rope holds one
  function walls(dt) {
    const plan = PLAN.get(cur); if (!plan.walls) return; const shape = room.shape; shape.fixed ||= [...shape.blocks]; const list = [...shape.fixed];
    for (const w of plan.walls) { const o = node('wall_' + w.id), open = line.open(w.id) || run.wide, half = plan.size[0] / 2; w.k = (w.k ?? 0) + Math.max(-dt / .5, Math.min(dt / .8, (open ? 1 : 0) - (w.k ?? 0)));
      const plug = o?.getObjectByName('plug'); if (plug) plug.visible = w.k < .5; else if (o) o.position.x = Math.sign(w.gap) * -2.6 * w.k;
      const ends = node('ends_' + w.id); w.s = Math.max(0, Math.min(1, (w.s ?? 0) + (run.wide ? dt / 1.1 : -1))); for (const q of [o, ends]) if (q) q.position.y = -3.6 * w.s * w.s;      // the whole lot goes down through the floor for the Head Porter
      if (run.wide) continue; const a = -half, b = w.gap - 1.3, c = w.gap + 1.3; if (w.k < .5) list.push([0, w.z, half * 2, .8]); else { if (b > a) list.push([(a + b) / 2, w.z, b - a, .8]); if (half > c) list.push([(c + half) / 2, w.z, half - c, .8]); } }
    shape.blocks = list;
  }
  function changed(list) {
    for (const id of list) { const mineToo = PLAN.get(cur).gates.some(g => (g.same || g.id) === id); if (!mineToo) sfx(line.open(id) ? 'door_open' : 'slam'); }
    if (list.includes(line.last) && line.open(line.last)) letGo(); for (const id of list) if (line.open(id)) fire(id + ' open'); keep();
  }
  function letGo() { done('letGo'); st.frozen = Math.max(st.frozen, .4); env.shake(.3); [...Array(7)].forEach((_, i) => later(1 + i * .42, () => { sfx('slam'); env.shake(.3 - i * .035); })); }      // bang. bang. bang. further and further away
  // hooks: hold still and haul; a blow makes him lose the rope
  function haul(c) { pull = { hook: c.id, gate: line.hooks.get(c.id).of, t: 0, hp: st.hp, at: at(...c.at) }; sfx('turn'); fire('pull ' + c.id); player.rotation.y = Math.atan2(pull.at[0] - P.x, pull.at[1] - P.z); }
  function tickPull(dt) {
    if (!pull) return; st.frozen = Math.max(st.frozen, .06); pull.t += dt; pull.creak = (pull.creak || 0) - dt; if (pull.creak < 0) { pull.creak = .36; sfx('cardTick'); }
    if (st.hp < pull.hp - 1 || st.dead) { pull = null; sfx('poof'); return; }
    if (pull.t >= LINE.pull) { const h = pull.hook; pull = null; sfx('pickup'); changed(line.pull(h)); }
  }

  // ---------- what hangs up there ----------
  function hang() {
    run.loads = (PLAN.get(cur).loads || []).filter(l => l.cord).map(l => { const o = node('load_' + l.id) || grayLoad(l.what); if (!o.parent) { o.position.set(room.x + l.at[0], HANG, room.z + l.at[1]); rooms.room('check.' + cur).root.parent.add(o); o.userData.mine = true; }
      const base = o.userData.mine ? 0 : o.userData.base ??= o.position.y; return l.over ? { ...l, o, h: l.rest, state: 'down', t: 0, n: 1, base } : { ...l, o, h: HANG, state: 'up', t: 0, n: 0, base }; });
  }
  function tickLoads(dt) {
    for (const l of run.loads || []) {
      if (l.state === 'falling') { l.t += dt; l.h = Math.max(l.rest || 0, HANG * (1 - (l.t / .42) ** 2)); if (l.t >= .42) { l.h = l.rest || 0; l.state = 'down'; l.n++; crash(l); } }
      else if (l.state === 'rising') { l.h += dt * HANG / 2.6; if (l.h >= HANG) { l.h = HANG; l.state = 'up'; sfx('pickup'); } }
      l.o.position.y = (l.o.userData.mine ? 0 : l.base - HANG) + l.h; if (l.state === 'up') l.o.rotation.y += dt * .12; if (l.over) l.o.rotation.z = .09 * Math.max(0, 1 - (l.h - l.rest) * 2);      // the bathtub doesn't stand quite straight: there's something under it
      const c = node('cord_' + l.id), ci = c && room.info?.cords?.[l.id]; if (ci) c.scale.y = (ci.length + HANG - l.h) / ci.length;      // the white rope runs out over its wheel
      const f = room.shape; f.fixed ||= [...f.blocks]; l.block ||= [...l.at, 1.7, 1.3]; const on = f.blocks.includes(l.block); if (l.over && !l.box) f.blocks.push(l.box = [...l.at, 1.2, .8]); const low = l.h < .4 + (l.rest || 0); if (low && !on && here(l.at) > 1.5) f.blocks.push(l.block); else if (!low && on) f.blocks.splice(f.blocks.indexOf(l.block), 1);
    }
  }
  function crash(l) {
    const [x, z] = at(...l.at); sfx('slam'); env.shake(.55); for (let i = 0; i < 5; i++) env.puff(x + Math.sin(i * 1.26) * l.r * .7, z + Math.cos(i * 1.26) * l.r * .7);
    for (const e of [...env.enemies]) if (!e.dead && Math.hypot(e.g.position.x - x, e.g.position.z - z) < l.r + .3) { e.crushed = true; hit?.(e, st.dmg * 7, { x, z }, 9, 1.2, false, null, 'heavy'); }
    if (Math.hypot(P.x - x, P.z - z) < l.r && !st.dodge && !st.jump) env.hurt(Math.round(st.maxHp * .3));
    if (l.floor === 'boards' && l.n === 1) { env.puff(x, z); const c = node('cracks'); if (c) c.visible = true; } if (l.floor === 'boards' && l.n >= 2 && !line.open('S2')) { changed(line.latch('S2')); sfx('crit'); }
  }

  // ---------- lids, drawers, signs, the bathtub's chest, and the tortoise ----------
  const nodes = createNodes({ env, rooms, hands, mine, keep, at, get: { get cur() { return cur; }, get loads() { return run.loads; }, get boss() { return run.boss; } } });
  // ---------- who waits where ----------
  const foes = createFoes({ env, hands, marks, inside, api: { get room() { return room; }, get plan() { return PLAN.get(cur); }, line: () => line, at, slip: hook => { sfx('slam'); changed(line.unhook(hook)); }, later, boss: () => run.boss, box: (x, z) => nodes.porterLeft(x, z) } });
  function fire(when) {
    const all = PLAN.get(cur).waves || []; for (const w of all) { const key = cur + ':' + w.when; if (w.when !== when || run.fired.has(key) || mine().done[key]) continue; run.fired.add(key); if (w.boss) { boss(w.boss, key); continue; }
      let i = 0; const total = Object.values(w.foes).reduce((a, b) => a + b, 0); for (const [kind, n] of Object.entries(w.foes)) for (let k = 0; k < n; k++) { const j = i++; const box = key === 'heavy:clear' && kind === 'porter' && !k && !mine().done.lettuce && !mine().box; later(.25 + j * .16, () => foes.spawn(kind, ...spotFor(kind, j, total), key, box ? { box } : {})); } run.waiting = key; run.count = .6 + total * .16; }
  }
  function spotFor(kind, i, n) { const s = room.shape.spots, c = s.coats; if (kind === 'hangerOn' && Array.isArray(c?.[0]) && i < c.length) { const o = node('coat' + i); if (o) o.visible = false; return at(c[i][0], c[i][1] + .8); }
    const [w, d] = PLAN.get(cur).size, walls = PLAN.get(cur).walls?.map(q => q.z), z0 = P.z - room.z, lo = Math.max(-d / 2 + 1.2, ...(walls || []).filter(q => q < z0).map(q => q + .9)), hi = Math.min(d / 2 - 1.2, ...(walls || []).filter(q => q > z0).map(q => q - .9));      // between shelves: in his lane, never behind one
    for (let k = 0; k < 40; k++) { const x = (Math.random() - .5) * (w - 2.4), z = lo + Math.random() * (hi - lo), [X, Z] = at(x, z); if (env.canStand(X, Z) && Math.hypot(X - P.x, Z - P.z) > 4.5) return [X, Z]; } return at(0, 0); }
  function boss(id, key) { import('./checkBosses.js').then(m => { run.boss = m.start(id, { env, hands, marks, inside, foes, room, at, plan: PLAN.get(cur), later, hit: (...a) => hit(...a), run, node, grayLoad, won() { mine().done[key] = 1; run.boss = null; if (id === 'headPorter') { done('longTerm'); changed(line.latch('H0')); } else { done('hoist'); } keep(); } }); }).catch(e => console.warn('boss', e)); }
  function tickWave(dt) {
    if (run.count > 0) run.count -= dt; if (!run.waiting || run.count > 0 || foes.alive()) return; const key = run.waiting; run.waiting = null; mine().done[key] = 1; const [x, z] = [P.x, P.z];
    if (!foes.alive()) { fire('clear'); if (!run.waiting) { env.reward({ gold: [10, 18] }, x, z); keep(); } }
  }

  // ---------- from room to room ----------
  function arrive(id) {
    if (cur) leaveRoom(hands.held?.lettuce); cur = id; room = rooms.room('check.' + id); if (!line) { begin(); warm(); } run = { fired: new Set(), loads: null }; hang(); nodes.arrive(); horn = 3; pull = null;
    const m = mine(); if (id !== 'nook1' && id !== 'nook2') m.last = id;
    if (id === 'counter') changed(line.latch('flap')); if (id === 'porch' || id === 'heavy') done('small'); if (id === 'animals') { done('heavy'); st.hp = st.maxHp; }
    later(.3, () => fire('enter')); keep();
  }
  function leaveRoom(carry) { foes.clear(); marks.clear(); nodes.leave(); run.boss?.stop?.(); for (const l of run.loads || []) if (l.o.userData.mine) l.o.removeFromParent(); if (room.shape.fixed) { room.shape.blocks = room.shape.fixed; room.shape.fixed = null; } if (!carry) hands.clear(); queue = []; }
  function through(g) {
    const to = PLAN.get(g.to), id = g.same || g.id, back = to.gates.find(o => (o.same || o.id) === id), [w, d] = to.size, r2 = rooms.room('check.' + to.id); let [x, z] = back.at; const side = Math.abs(Math.abs(x) - w / 2) < .3, end = Math.abs(Math.abs(z) - d / 2) < .7; if (side) x -= Math.sign(x) * 1.7; else if (end || to.round) z -= Math.sign(z) * 1.9; else z += 2.9;
    away = false; rooms.go('check.' + to.id, { at: [r2.x + x, r2.z + z], sound: 'turn' });
  }
  function tickDoors() {
    let close = false; for (const g of PLAN.get(cur).gates) { if (here(g.at) > PASS + .5) continue; close = true; if (away && here(g.at) < PASS && line.open(g.same || g.id) && !hands.held?.keepHere && !run.boss?.on && !rooms.moving) { through(g); return; } }
    if (!close) away = true;
  }
  // ---------- what the button under the hero says ----------
  for (const r of ROOMS) rooms.offer('check.' + r.id, { find(x, z) {
    if (cur !== r.id || pull) return null; if (run.boss?.on) return run.boss.offer?.(x, z) || null; if (hands.held) return nodes.held(x, z); let best = null, m = 1.75; const see = (p, name, fn) => { const d = here(p); if (d < m) { m = d; best = { d, offer: { name, run: fn } }; } };
    for (const c of r.cleats) { const on = line.held(c.id); see(c.at, on ? 'Unhook the rope' : 'Pull the rope', () => on ? (sfx('pickup'), changed(line.unhook(c.id))) : haul(c)); }
    for (const l of run.loads || []) if (l.state === 'up') see(l.cord, 'Let it drop', () => { l.state = 'falling'; l.t = 0; sfx('swing'); }); else if (l.state === 'down') see(l.cord, 'Pull it up', () => { l.state = 'rising'; sfx('turn'); });
    for (const g of r.gates) if (g.kind === 'latch' && g.how === 'push' && !line.open(g.same || g.id)) see(g.at, 'Push the gate open', () => { sfx('door_open'); changed(line.latch(g.same || g.id)); });
    for (const p of r.props) if (p.what === 'chest' && !mine().done['chest ' + r.id] && (!p.under || run.loads?.find(l => l.id === p.under)?.h > 3.4)) see(p.at, 'Open the chest', () => { mine().done['chest ' + r.id] = 1; sfx('victory'); env.reward({ gold: [40, 70], potions: 1, weapon: { rare: .6, epic: .2, legendary: .03 } }, ...at(...p.at)); keep(); });
    nodes.offers(see); return best; } });
  // Tibby's jump rope: the second loop, once she has told her story
  function gifts() { const step = hero().quests?.['redmoon.justForNow']?.step; if (cur !== 'animals' || line.S.loops > LINE.loops || !step || ['start', 'small', 'heavy', 'animals'].includes(step)) return; line.more(1); changed(line.latch('E0')); sfx('soulChime'); env.toast('Tibby’s jump rope: you can hold two gates now'); keep(); }

  const api = {
    get on() { return !!cur; }, get room() { return cur; }, get line() { return line; }, foes, marks, fire, arrive,
    update(dt) {
      const id = rooms.here?.dungeon || null; if (id !== cur && !rooms.moving) { if (id) arrive(id); else { leaveRoom(); cur = room = null; line = null; return; } } if (!cur) return;
      clock += dt; for (const q of [...queue]) if ((q.t -= dt) <= 0) { queue.splice(queue.indexOf(q), 1); if (q.room === cur) q.fn(); }
      tickPull(dt); showGates(dt); tickLoads(dt); nodes.update(dt); foes.update(dt); run.boss?.update(dt); marks.update(dt); tickWave(dt); gifts(); tickDoors();
      if (cur === 'longTerm') { const z = P.z - room.z, lane = z > 4.6 ? 'l1' : z > .8 ? 'l2' : z > -3 ? 'l3' : 'l4'; fire('lane ' + lane); }
      const words = HORNS[cur]; if (words && (horn -= dt) < 0) { horn = 16 + Math.random() * 12; run.horn = ((run.horn ?? -1) + 1) % words.length; env.toast('“' + words[run.horn] + '”'); }
    },
    // he went down in here: somebody finds him and puts him back where he belongs
    fall() { if (!cur || api.waking) return !!cur; api.waking = true; st.hp = 1; st.frozen = 2.2; st.invuln = 4; const back = cur; hands.clear(); sfx('land'); setTimeout(async () => { leaveRoom(); cur = null; st.hp = Math.round(st.maxHp * .6); const r = rooms.room('check.' + back); env.travelTo(...r.inner); arrive(back); env.toast('Somebody found you on the floor and put you back where you belong'); api.waking = false; }, 1500); return true; },
    reset() { if (cur) { leaveRoom(); cur = room = null; line = null; } },
  };
  return api;
}
