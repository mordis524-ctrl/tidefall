// ORDINARY ENEMIES for photo mode: a stand-in with the same body takes the place of the one the owner clicked, so his camp never notices anything.
// What he can do is found by asking his own brain (js/land/foes/*Brains.js): "the hero stands so far away, and you have rested long enough: what do you start?" Whatever it answers is an attack,
// with the distance it works from. So a new enemy needs nothing here.
// Every kind of actor has the same outside (js/photo/acts/index.js):
//   e, name, home { x, z, face }, moves [{ id, name, kind: 'attack' | 'also', lo, hi }], reach(move) -> [lo, hi] | null
//   reset(hard) back to his place    prep(move, hard) -> seconds he needs first    fire(move, spot)    tick(dt)    busy()    end()
import { Color } from 'three';
import { ENEMIES } from '../../data/enemies.js';
import { ACT, NAMES, SAY } from '../../data/photoActs.js';

const S = Math.sin, C = Math.cos, nothing = () => false;
export const title = s => (s = String(s).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ').toLowerCase().trim(), s[0].toUpperCase() + s.slice(1));
export const nameOf = (type, id, other) => { const own = NAMES[type]?.[id]; if (own !== undefined) return own; const any = NAMES.any[id]; if (any !== undefined) return any; return title(other || id); };

// asks the brain K of the creature f. T = where the hero would be. -> [[state, arguments]]
function ask(f, K, W, from, d, dir, set, keep = false) {
  const said = [], w = Object.create(W), me = keep ? f : Object.create(f); for (const k of ['sfx', 'strike', 'hurt', 'blow', 'nudge', 'shove', 'shake', 'sign', 'slowHero']) Object.defineProperty(w, k, { value: nothing });
  Object.defineProperty(w, 'start', { value: () => true }); Object.defineProperty(w, 'go', { value: (q, state, a = {}) => { if (state !== 'walk' && state[0] !== '+') said.push([state, a]); } });
  if (!keep) { Object.defineProperty(me, 'state', { value: 'walk', writable: true }); Object.defineProperty(me, 'a', { value: { ...f.a }, writable: true }); } Object.assign(me, set, { face: dir });
  try { K.think(me, { x: from.x, z: from.z }, 1 / 60, { x: from.x + S(dir) * d, z: from.z + C(dir) * d, jump: false, hero: true }, d, w); } catch { /* a brain that wants more than this says nothing */ }
  return said;
}
const clocks = f => ['cd', 'next', ...Object.keys(f).filter(k => /^next./.test(k) && typeof f[k] === 'number')];          // the countdowns between two attacks
function learn(f, K, W, from) {
  const found = new Map(), T = clocks(f), sets = [Object.fromEntries(T.map(k => [k, -1])), ...T.map(k => Object.fromEntries(T.map(q => [q, q === k ? -1 : 9])))], [a, b, by] = ACT.probe;
  for (let turn = 0; turn < 2; turn++) for (let d = a; d <= b; d += by) for (const set of sets) for (const [state] of ask(f, K, W, from, d, from.face, set)) { const q = found.get(state) || { state, lo: d, hi: d, set }; q.lo = Math.min(q.lo, d); q.hi = Math.max(q.hi, d); found.set(state, q); }
  return [...found.values()];
}
// "wind" says nothing: what comes after it?
function after(f, K, W, from, state) { const w = Object.create(W); let next = null; Object.defineProperty(w, 'go', { value: (q, s) => { next ??= s; } }); Object.defineProperty(w, 'sfx', { value: nothing }); const me = Object.create(f); for (const [k, v] of [['state', state], ['t', 99], ['a', { x: from.x, z: from.z, face: from.face, fx: from.x, fz: from.z }]]) Object.defineProperty(me, k, { value: v, writable: true }); try { K.think(me, { x: from.x, z: from.z }, 1 / 60, { x: from.x + 3, z: from.z, hero: true }, 3, w); } catch { /* fine */ } return next && next !== 'walk' ? next : state; }

export function foeActor({ game, foes }, was) {
  const { G, scene, enemies } = game, puppet = !!was.def.puppet && !!foes(), home = { x: was.g.position.x, z: was.g.position.z, face: was.face ?? was.g.rotation.y };
  const hold = { step: () => false, group: [], camp: {}, deaf: 1e9, job: 'guard', a: 0, r: 0 }; let e = null, walk = 0, died = 0, learned = null, shot = 0;
  const rec = () => { const F = foes(); let f = F.live.get(e); if (!f) { e.mdl.play(e, 0); f = F.live.get(e); } return f; };
  function make() {
    game.makeEnemy(was.type, home.x, home.z); e = enemies.at(-1); if (was.elite) game.elites.makeElite(e, { traits: was.elite.traits, quiet: true }); e.spawn = 1; e.g.scale.setScalar(1); e.photo = true; still(); was.coat = e; died = 0; e.g.rotation.y = e.face = home.face; for (const c of e.g.children) if (c.isSprite) c.visible = false; api.e = e; if (puppet) rec();
  }
  function still() { e.calm = { ...hold, group: [e], seenHp: e.hp, mood: was.calm?.mood }; e.lure = null; e.stun = 0; e.kb.set(0, 0, 0); }
  function drop() { const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); game.clearAim(e); e.g.removeFromParent(); e.dead ||= 1; if (e.elite) { e.elite.glow?.removeFromParent(); } }
  const api = {
    e: null, home, name: was.def.name || ENEMIES[was.type]?.name || title(was.type), moves: [], stages: 1, puppet,
    reach: m => m.lo === undefined ? null : [m.lo, m.hi],
    reset(hard) {
      if (e.dead || died || !enemies.includes(e)) { drop(); make(); return; }
      if (puppet) { const f = rec(), W = foes().W; if (f.state !== 'walk') W.go(f, 'walk'); if (hard) { f.K.last?.(f, W, false); foes().marks.clear(); W.bits.clear(); W.shocks.clear(); } f.face = home.face; f.v = 0; e.lift = 0; if (f.tell) f.tell = null; }
      game.clearAim(e); e.aim = 0; e.swing = 0; still(); walk = 0; shot = 0; e.g.position.x = home.x; e.g.position.z = home.z; e.face = e.g.rotation.y = home.face;
    },
    prep: () => 0,
    fire(m, spot) {
      const dx = spot.x - home.x, dz = spot.z - home.z, d = Math.hypot(dx, dz), dir = d > .05 ? Math.atan2(dx, dz) : home.face; e.face = e.g.rotation.y = dir;
      if (m.id === 'die') { died = .001; e.calm = null; e.hp = 0; game.sfx('poof'); game.burst(home.x, 1, home.z, new Color(.6, 2, 1.8), 8); if (!puppet) game.poof(home.x, home.z, 1); e.dead = .001; return; }
      if (m.id === 'walk') { walk = ACT.walk; if (puppet) { e.calm = null; rec().face = dir; } else e.calm = { ...hold, group: [e], step(q, p, dt) { p.x += S(dir) * q.spd * dt; p.z += C(dir) * q.spd * dt; q.face = dir; return true; } }; return; }
      if (puppet) {
        const f = rec(), W = foes().W; f.state = 'walk'; f.t = 0; let said = []; for (let n = 0; n < 12 && !said.length; n++) said = ask(f, f.K, W, home, Math.max(.3, d), dir, m.set, true).filter(q => q[0] === m.state);          // the real one now, so that whatever he notes down for himself is there
        e.calm = null; f.face = dir; W.go(f, m.state, said[0]?.[1] || { x: home.x, z: home.z, face: dir }); return;
      }
      // the simple ones (sailors, skeletons, gunners): the game's own rules, with a lure instead of a hero
      e.calm = null; e.face = null; e.stun = 0; e.atk = 0; e.up = 9; shot = .7; e.lure = { x: spot.x, z: spot.z, t: 9 }; if (e.def.ranged) { game.startAim(e, spot); }
    },
    tick(dt) {
      was.g.visible = false; was.staged = true; if (died) { died += dt; return; }
      if (walk > 0) { walk -= dt; if (puppet) { const f = rec(); for (const k of clocks(f)) f[k] = 9; if (f.state !== 'walk') foes().W.go(f, 'walk'); } if (walk <= 0) { e.face = e.g.rotation.y; still(); } return; }
      if (e.calm) return; if (puppet) { if (rec().state === 'walk') { e.face = rec().face; still(); } return; }
      if (e.def.ranged ? !(e.aim > 0) : e.atk > 0) { shot -= dt; e.lure = e.lure && { ...e.lure, t: 9 }; e.atk = Math.max(e.atk, .5); if (shot <= 0) { e.face = e.g.rotation.y; still(); } }
    },
    busy: () => died ? died < .9 : walk > 0 || !e.calm,
    // where the brain thinks the hero is, for a walk: far ahead, so he goes straight on
    target: (m, spot) => m.id === 'walk' ? { x: home.x + (spot.x - home.x) / (Math.hypot(spot.x - home.x, spot.z - home.z) || 1) * 25, z: home.z + (spot.z - home.z) / (Math.hypot(spot.x - home.x, spot.z - home.z) || 1) * 25 } : spot,
    end() { drop(); was.coat = null; was.staged = false; was.g.visible = true; },
  };
  make(); was.g.visible = false; was.staged = true;
  if (puppet) {
    const f = rec(), W = foes().W; learned = learn(f, f.K, W, home); for (const q of learned) { const next = after(f, f.K, W, home, q.state), name = nameOf(was.type, q.state, next); if (name) api.moves.push({ id: q.state, state: q.state, set: q.set, name, kind: 'attack', lo: q.lo, hi: q.hi }); }
  } else api.moves.push(e.def.ranged ? { id: 'shot', name: nameOf(was.type, 'shot', SAY.shot), kind: 'attack', lo: 2, hi: 16 } : { id: 'hit', name: nameOf(was.type, 'hit', SAY.hit), kind: 'attack', lo: .5, hi: Math.max(.8, e.def.reach * .85) });
  api.moves.push({ id: 'walk', name: SAY.walk, kind: 'also' }, { id: 'die', name: SAY.die, kind: 'also' });
  return api;
}
