// THE TOWER NOBODY FINISHED, playing side. One round room (js/data/land/redmoonRooms.js, id 'tower') that changes with every floor, and the foot with Mrs. Sill.
// Words and rules: js/data/tower/ · numbers: js/data/tower/play.js · each floor: js/tower/floor<N>.js · things: props.js · bodies: bodies.js · enemies: foes.js
//   const tower = createTower({ env, rooms, hands, story })    tower.update(dt) once a frame · tower.frame(cam, dt) before drawing · tower.fall() = he went down in here
// A FLOOR FILE: export default async T => ({ update(dt), greet(person, asking) -> scene, lost(), leave(), frame(cam, dt), ... all optional })
//   T.add(object, x, z, {y, yaw, s})   something in the room (local meters, middle 0,0)     T.block(x, z, w, d) / T.unblock(b)   what nobody walks through
//   T.person(id, x, z, face, body)     somebody of js/data/tower/people.js stands here      T.say(scene, then)   T.on(signal, fn)   a talk, and what it tells the floor
//   T.words(text, id | [x, h, z] | fn, options)   words over a head                         T.offer({at, r, name, run, when})      the button under the hero
//   T.open()  the way up opens   T.give(id)  something to take along   T.done()  this floor is behind him   T.later(s, fn)   T.tween(s, fn(k), then)
// Saved in hero.tower { floor: how far he may go, done: {n: 1}, bag: [ids], was: {name: 1}, last }
import * as THREE from 'three';
import { towerFloor } from '../kit/towerFloor.js';
import { ORDER, LOOKS, HATCH, ARRIVE, DOOR, MARKS } from '../data/tower/play.js';
import { FLOORS } from '../data/tower/floors.js';
import { createMarks, createBits, createShocks, inside } from '../fx/giantFx.js';
import { towerSfx } from '../audio/towerSounds.js';
import { giantSfx } from '../audio/giantSounds.js';
import { AT } from '../data/quests/redmoon/places.js';
import { PROPS, floorOf } from './props.js';
import { createTowerFoes } from './foes.js';
import { createWords } from './words.js';
import { createHabits } from './habits.js';

const PLAN = new Map(FLOORS.map(f => [f.n, f])), OLD = '~';
export function createTower({ env, rooms, hands, story, lift }) {
  const { scene, player, st, sfx } = env, P = player.position, room = rooms.room('tower'), base = new THREE.Group(), words = createWords(); base.name = 'tower';
  const marks = createMarks(scene, MARKS), bits = createBits(scene), shocks = createShocks(scene), talking = () => !!story.quests?.talking, foes = createTowerFoes({ env, talking });
  room.build = async () => ({ root: base, info: { lights: [], clips: {} }, clips: [] });
  const habits = createHabits({ st, player, enemies: env.enemies, hero: () => env.hero(), save: () => env.save() });
  let cur = null, clock = 0, was = false, after = [], back = null, waking = false, stoneFor = null, busy = false;
  const hero = () => env.hero(), mine = () => (hero().tower ??= { v: 1, floor: 1, done: {}, bag: [], was: {} }), keep = () => env.save();
  const next = n => ORDER[ORDER.indexOf(n) + 1] || null, before = n => ORDER[ORDER.indexOf(n) - 1] || 0;

  // ---------- one floor ----------
  function context(n) {
    const root = new THREE.Group(), T = { n, root, plan: PLAN.get(n), env, st, player, P, hands, foes, marks, bits, shocks, inside, words, story, habits, rooms, lift, room, sfx: name => sfx(name), tower: towerSfx, giant: giantSfx, save: keep, get mine() { return mine(); }, get again() { return !!mine().done[n]; }, get clock() { return clock; }, get talking() { return talking(); }, dead: false };
    const jobs = T.jobs = [], signals = T.signals = {}, offers = T.offers = [], people = T.people = new Map(), queue = T.queue = [];
    T.w = (x, z) => [room.x + x, room.z + z]; T.l = () => [P.x - room.x, P.z - room.z]; T.far = (x, z) => Math.hypot(P.x - room.x - x, P.z - room.z - z);
    T.add = (o, x = 0, z = 0, { y = 0, yaw = 0, s = 1 } = {}) => { o.position.set(x, y, z); o.rotation.y = yaw; if (s !== 1) o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) m.userData.painted = true; }); root.add(o); return o; };
    T.block = (x, z, w, d) => { const b = [x, z, w, d]; room.shape.blocks.push(b); return b; }; T.unblock = b => { const i = room.shape.blocks.indexOf(b); if (i >= 0) room.shape.blocks.splice(i, 1); };
    T.put = (name, x, z, o = {}) => { const g = T.add(PROPS[name](o), x, z, o); if (o.block) { const [w, d] = o.block; T.block(x, z, w, d); } return g; };
    T.person = (id, x, z, face = 0, body = null) => { const p = story.quests.book.people.get(id), [X, Z] = T.w(x, z), one = people.get(id) || { id, p }; one.body = body || one.body; p.at = [X, Z]; p.face = face; people.set(id, one);
      if (body && !one.own) { one.own = body.root; scene.add(body.root); body.root.position.set(X, 0, Z); body.root.rotation.y = face; story.quests.body(id, body.root, { walk: on => { one.on = on; } }); } one.state ??= 'idle'; one.k ??= 0; one.v ??= 0; return one; };
    T.move = (id, x, z, face) => { const p = people.get(id).p; p.at = T.w(x, z); if (face !== undefined) p.face = face; }; T.hide = (id, on = true) => { people.get(id).away = on; };
    T.where = id => { const o = people.get(id); return o?.own ? [o.own.position.x - room.x, o.own.position.z - room.z] : [o.p.at[0] - room.x, o.p.at[1] - room.z]; };
    T.say = (id, then) => { after.push(then || null); story.quests.tell([{ type: 'scene', id }]); }; T.on = (s, f) => { signals[s] = f; }; T.then = f => { talking() ? after.push(f) : f(); };
    T.words = (text, who, o = {}) => { const h = o.h ?? (typeof who === 'string' ? (story.quests.book.people.get(who)?.head || 1.5) + .35 : 0); return words.say(text, typeof who === 'function' ? who : typeof who === 'string' ? () => { const [x, z] = T.where(who); return [room.x + x, h, room.z + z]; } : () => [room.x + who[0], who[1], room.z + who[2]], { key: typeof who === 'string' ? who : undefined, ...o }); };
    T.wordsOff = () => words.clear(); T.offer = o => { offers.push(o); return o; }; T.later = (s, fn) => { const q = { t: s, fn }; queue.push(q); return q; }; T.stop = q => { const i = queue.indexOf(q); if (i >= 0) queue.splice(i, 1); };
    T.tween = (s, f, then) => { jobs.push({ t: 0, s, f, then }); }; T.each = f => { jobs.push({ each: f }); };
    T.hurt = (share, { from = null, push = 0, jump = false, dodge = true } = {}) => { if (st.dead || talking() || (dodge && st.dodge) || (jump && st.jump)) return false; env.hurt(Math.max(1, Math.round(st.maxHp * share / (1 - (st.dr || 0))))); if (push && from) T.shove(P.x - from[0], P.z - from[1], push); return true; };
    T.shove = (dx, dz, m) => { const d = Math.hypot(dx, dz) || 1; for (let i = 0; i < 8; i++) { const x = P.x + dx / d * m / 8, z = P.z + dz / d * m / 8; if (!T.free(x, z)) break; P.x = x; P.z = z; } };
    T.free = (x, z) => lift.H.clearAt(x, z) > .05; T.foe = o => { const [x, z] = T.w(o.x, o.z); return foes.make({ ...o, x, z }); }; T.mark = m => marks.add(m);
    T.open = quiet => { if (T.way) { T.way.on = true; if (!quiet) towerSfx('doorUp'); } }; T.shut = () => { if (T.way) T.way.on = false; };
    T.give = id => { const m = mine(); if (!m.bag.includes(id)) { m.bag.push(id); keep(); return true; } return false; };
    T.done = () => { const m = mine(), first = !m.done[n]; m.done[n] = 1; m.last = Math.max(m.last || 0, n); const u = next(n); if (u && u > m.floor) m.floor = u; if (first) { m.fresh = [...new Set([...(m.fresh || []), n])]; } keep(); return first; };
    T.hush = s => { st.frozen = Math.max(st.frozen, s); }; T.up = () => goTo(next(n)); T.turn = turn => { const d = turn - player.rotation.y; player.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)); };
    return T;
  }
  function strip() {
    if (!cur) return; const T = cur; T.dead = true; T.floor?.leave?.(); foes.clear(); marks.clear(); bits.clear(); shocks.clear(); words.clear(); hands.clear(); after = [];
    for (const o of T.people.values()) o.own?.removeFromParent(); T.root.removeFromParent(); T.root.traverse(o => { if (o.isMesh && o.userData.mine) { o.geometry.dispose(); } });
    room.shape.blocks = []; room.shape.heights = null; room.shape.round = 11.4; room.shape.walk = [-11.4, -11.4, 11.4, 11.4]; rooms.focus = null; room.name = 'The Tower Nobody Finished'; cur = null;
  }
  async function load(n) {
    strip(); room.shape.blocks = []; const T = cur = context(n), L = LOOKS[n]; room.name = PLAN.get(n).name; room.look = L.light; room.open_ = !!L.high; room.lean = .12; room.lamps = []; room.halo = null; base.add(T.root);
    if (L.shell) {
      const S = await towerFloor({ look: L.shell, level: n, windows: L.windows || [-1], up: false, down: false, clouds: n > 3 && !L.high, colors: L.colors, skip: L.skip }), g = S.group; g.scale.set(1.41, 1.16, 1.41); if (L.bricks) g.traverse(o => { if (o.isMesh && o.material.name === 'names') o.material.color.setRGB(...L.bricks); }); T.root.add(g); T.shell = g; T.mixers = S.mixers;
      room.lamps = S.lights.map(([x, y, z]) => [room.x + x * 1.41, y * 1.16, room.z + z * 1.41]); if (L.floor) T.root.add(floorOf(L.floor));
      T.hatch = T.put('hatch', ...HATCH); if (next(n)) { const o = T.put('way', ...DOOR, L.way || {}); T.way = { o, k: 0, on: false }; T.barrier = T.block(DOOR[0], DOOR[1] - .5, 3.6, 1); if (next(n) !== n + 1) T.put('soon', -3.1, -10.7, { n: next(n) === n + 2 ? n + 1 : `${n + 1} to ${next(n) - 1}`, yaw: .28 }); }
    }
    T.floor = await (await fetchFloor(n)).default(T) || {}; return T;
  }
  // A browser remembers a file that didn't arrive and never asks for it again: so a second try needs another name, or the floor stays empty for the rest of the visit
  async function fetchFloor(n) { for (let i = 0; ; i++) try { return await (i ? import(`./floor${n}.js?again=${Date.now()}`) : import(`./floor${n}.js`)); } catch (e) { if (i > 2) throw e; await new Promise(r => setTimeout(r, 350 * (i + 1))); } }

  // ---------- up and down ----------
  async function goTo(n) { if (!n || rooms.moving || busy) return; busy = true; try { if (rooms.here === room) await rooms.change(async () => { await load(n); env.travelTo(...cur.w(...(cur.floor.arrive || ARRIVE))); player.rotation.y = Math.PI; }, { hold: .3 }); else { await load(n); await rooms.go('tower', { at: cur.w(...(cur.floor.arrive || ARRIVE)) }); player.rotation.y = Math.PI; } if (!cur?.floor) throw new Error('floor ' + n + ' is empty'); cur.floor.enter?.(); } catch (e) { console.warn('tower:', e.message); strip(); env.toast('The stairs are stuck. Try again in a moment'); if (rooms.here === room) await rooms.go(null); } finally { busy = false; } }
  async function leave() { await rooms.go(null); }
  function choose() {                                   // at the door: with several floors behind him he may pick one
    const m = mine(), open = ORDER.filter(n => n <= m.floor); if (open.length < 2) return goTo(1); const S = story.quests.book.scenes;
    S.set(OLD, { id: OLD, lines: [{ who: 'sill', text: 'Which floor, dear? It’s the same stairs.' }], choices: [...open].reverse().map(n => ({ text: `${n}. ${PLAN.get(n).name}${m.done[n] ? '' : n === 1 ? '' : ' (new)'}`, do: { signal: 'floor' + n } })) }); story.quests.tell([{ type: 'scene', id: OLD }]);
  }
  room.start = () => { const n = +new URLSearchParams(location.search).get('floor') || 1, h = hero(); (h.story ??= {}).picks ??= {}; h.story.picks['tower.stone'] ??= 'mine'; const m = mine(); m.floor = Math.max(m.floor, ORDER.includes(n) ? n : 1); for (const f of ORDER) if (f < n) { const c = PLAN.get(f).carry; if (c && !m.bag.includes(c)) m.bag.push(c); } goTo(ORDER.includes(n) ? n : 1); };      // test link: &room=tower&floor=4
  room.exit = { name: 'Down to Mrs. Sill', run: leave };
  rooms.offer('tower', { find(x, z) { if (!cur || st.jump || (hands.held && !cur.floor.held)) return null; let best = null, m = 9; for (const o of cur.offers) { if (o.when && !o.when()) continue; const at = typeof o.at === 'function' ? o.at() : o.at, d = Math.hypot(x - room.x - at[0], z - room.z - at[1]); if (d < (o.r || 1.6) && d < m) { m = d; best = { d, offer: { name: typeof o.name === 'function' ? o.name() : o.name, run: o.run } }; } } return best; } });

  // ---------- the foot: Mrs. Sill ----------
  const picks = () => hero().story?.picks || {};
  function sill(asking) {
    const m = mine(); if (!picks()['tower.stone']) return 'tower.foot'; if (picks()['tower.wall'] && !m.was.top) return asking ? 'tower.foot.top' : (m.was.top = 1, 'tower.foot.top');
    if (m.letter && !m.was.letter) return asking ? 'tower.foot.letter' : (m.was.letter = 1, 'tower.foot.letter');
    const list = (m.fresh || []).filter(n => story.quests.book.scenes.has('tower.foot.down' + n)); if (list.length) { const n = Math.max(...list); if (!asking) { m.fresh = []; keep(); } return 'tower.foot.down' + n; }
    if (!asking && !m.was.back && m.floor === 1 && m.last) { m.was.back = 1; return 'tower.foot.again'; } return null;
  }
  story.guests = {
    greet(p, asking) { if (p.floor === undefined) return null; if (p.floor === 0) return sill(asking); return cur && p.floor === cur.n ? cur.floor?.greet?.(p, asking) || null : null; },
    away: p => p.floor === undefined || p.floor === 0 ? false : !(cur && rooms.here === room && cur.people.has(p.id) && !cur.people.get(p.id).away),
    seat: () => cur && rooms.here === room ? cur.floor?.seat?.() || 0 : 0,      // he sits, this high above the floor (js/land/story.js)
    hear(e) { if (e.type !== 'signal') return; if (e.name === 'stone') { mine(); keep(); } else if (e.name === 'cookie') { mine().cookie = 1; keep(); } else if (/^floor\d/.test(e.name)) after.push(() => goTo(+e.name.slice(5))); else cur?.signals[e.name]?.(); },
  };
  // the stone on his back, for everybody to see, from the first talk until it's in the wall
  function carryStone() { const on = !!hero()?.story?.picks?.['tower.stone'] && !mine().laid; if (on === !!stoneFor) return; if (on) { stoneFor = PROPS.stone(); stoneFor.scale.setScalar(.8); stoneFor.position.set(0, .98, -.31); stoneFor.rotation.set(-.12, 0, .05); stoneFor.userData.keep = true; stoneFor.traverse(o => { o.userData.painted = o.userData.keep = true; }); player.add(stoneFor); } else { stoneFor.removeFromParent(); stoneFor = null; } }

  const api = {
    get on() { return !!cur && rooms.here === room; }, get cur() { return cur; }, get n() { return cur?.n || 0; }, goTo, load, words, foes, leave, choose,
    update(dt) {
      if (!hero()) return; clock += dt; habits.update(dt); carryStone(); room.run = picks()['tower.stone'] ? choose : null;
      const now = talking(); if (was && !now) { const list = after; after = []; for (const f of list) f?.(); } was = now;
      if (rooms.here !== room) { if (cur && !rooms.moving && !busy && !back) { back = setTimeout(() => { back = null; if (rooms.here !== room && !rooms.moving && !busy) strip(); }, 600); } return; }
      if (!cur) return; const T = cur; foes.update(dt); marks.update(dt); bits.update(dt); shocks.update(dt);
      for (const m of T.mixers || []) m.update(dt); for (const q of [...T.queue]) if ((q.t -= dt) <= 0) { T.stop(q); q.fn(); if (T.dead) return; }
      for (const j of [...T.jobs]) { if (j.each) { j.each(dt); continue; } j.t += dt; const k = Math.min(1, j.t / j.s); j.f(k); if (k >= 1) { T.jobs.splice(T.jobs.indexOf(j), 1); j.then?.(); } if (T.dead) return; }
      for (const o of T.people.values()) { o.v += ((o.on ? 1 : 0) - o.v) * Math.min(1, dt * 10); o.body?.pose?.(o.state, o.k, o.v, clock, o); }
      if (T.way) { const w = T.way; w.k += Math.max(-dt * 2, Math.min(dt * 1.6, (w.on ? 1 : 0) - w.k)); w.o.userData.open(w.k * w.k * (3 - 2 * w.k)); if (w.k > .8 && !now && !rooms.moving && T.far(DOOR[0], DOOR[1] + 1) < .95 && !hands.held) { w.on = false; T.up(); return; } }
      T.floor?.update?.(dt);
    },
    frame(cam, dt) { if (cur && rooms.here === room) { cur.floor?.frame?.(cam, dt); cam.updateMatrixWorld(); words.frame(cam, dt); } },
    // he went down: nobody dies in here. It gets dark, and he wakes up by the hatch
    fall() {
      if (!cur || rooms.here !== room) return false; if (waking) return true; waking = true; st.hp = 1; st.frozen = 1.6; st.invuln = 6; st.jump = st.dodge = null; sfx('land'); env.shake(.5); const T = cur;
      setTimeout(async () => { await rooms.change(() => { foes.clear(); marks.clear(); words.clear(); T.jobs.length = T.queue.length = 0; T.floor.lost?.(); const at = T.floor.wake || [HATCH[0] + 1.9, HATCH[1] - .7]; env.travelTo(...T.w(...at)); st.hp = st.maxHp; st.frozen = 0; player.rotation.y = Math.PI; }, { sound: null, hold: .8 }); waking = false; if (!T.dead) T.floor.woke?.(); }, 1100); return true;
    },
    reset() { strip(); },
  };
  return api;
}
