// THE REDMOON COAST'S OWN CREATURES, the part they share: bodies, states, warnings, what they leave on the ground, and two players.
// Numbers: js/data/land/redmoonFoes.js · one brain each: brains.js · bodies: bodies.js · birds, stones and juice: leftovers.js
// They are ordinary enemies of the game (levels, elites, rares, stuns, pushes, slows, loot, camps that sleep: js/bellwake/calm.js), only their
// body and their brain are their own. The game asks G.vale.foes:
//   body(type) in makeEnemy · think(e, p, dt, mt) in updateEnemies (the host) · e.mdl.play(e, dt) when it is drawn · pace() how fast the hero may walk
//   update(dt) once a frame · clear() · ready() all pictures are here · hear() and nudge() = co-op, see below
// A creature is always in one state. `go(f, state, a)` starts one, here and in the friend's browser ("does" in js/game/coopFoes.js). What a state
// does to a hero is worked out in that hero's own browser (K.on and K.tick), so a blow is always judged by what he sees. What only the
// friend can notice (he walked through a gate) comes back as a "nudge".
import * as THREE from 'three';
import { collide, walkable } from '../../world.js';
import { coop } from '../../coop/state.js';
import { camera } from '../../core.js';
import { createBits, createMarks, createPools, createShocks, inside } from '../../fx/giantFx.js';
import { REDMOON_FOES } from '../../data/land/redmoonFoes.js';
import { BLOOM_FOES } from '../../data/land/bloomFoes.js';   // BLOOM:
import { body, warm } from './bodies.js';
import { createLeftovers } from './leftovers.js';
import { BRAINS as WILD } from './brains.js';
import { BLOOM_BRAINS } from './bloomBrains.js';   // BLOOM: two lands, one set of rules
import { VALE_FOES } from '../../data/land/newvale/foes.js';   // VALELIFE:
import { VALE_BRAINS } from './valeBrains.js';
import { RAIDER_FOES } from '../../data/raiders.js'; import { RAIDER_BRAINS } from './raiderBrains.js'; import { createHarpoons } from './harpoon.js'; import { heightOn } from '../lift.js'; import { valeScene } from './valeBodies.js';   // RAID:
import { bloomTools } from './bloomLeft.js';   // BLOOM:
import { WANDER_BRAINS } from './wanderBrains.js';   // PEACE: Bellwake's, who only fight back
import { WANDER_FOES } from '../../data/wanderers.js'; import { DAY_FOES } from '../../data/dayOne/crabs.js'; import { DAY_BRAINS } from '../../evershore/dayOne/crabs.js';   // THREEDAYS
import { NEW } from '../../data/newLooks.js';
import { CRAB_FOES } from '../../data/rockCrab.js'; const { CRAB_BRAINS = {} } = NEW.rockCrab ? await import('../../evershore/crabFight/crabs.js') : {};   // ROCKCRAB
import { createTells } from './tells.js';   // BLOWS: clear blows for the camera behind the hero

const BRAINS = { ...WILD, ...BLOOM_BRAINS, ...WANDER_BRAINS, ...VALE_BRAINS, ...RAIDER_BRAINS, ...DAY_BRAINS, ...CRAB_BRAINS }, FOES = { ...REDMOON_FOES, ...BLOOM_FOES, ...WANDER_FOES, ...VALE_FOES, ...RAIDER_FOES, ...DAY_FOES, ...CRAB_FOES }, OWN = { homeIsland: { ...(NEW.threeDays ? DAY_FOES : {}), ...(NEW.rockCrab ? CRAB_FOES : {}) }, bloomland: BLOOM_FOES, bellwake: WANDER_FOES, newBellwake: NEW.villageRaid ? { ...VALE_FOES, ...RAIDER_FOES } : VALE_FOES, keepCrew: RAIDER_FOES /* KEEPCREW */ };   // BLOOM: PEACE: OWN = lands whose creatures are drawn once under the loading screen

const harpoonSource = () => valeScene('harpooner').catch(() => null);   // RAID:
const COLORS = { ink: '#1a1230', danger: '#ff5a4a', edge: '#ffd2a0', safe: '#4ad0b0', safeEdge: '#c9fff0' };   // the warning colors of the whole game
function pebbles(scene) { const geo = new THREE.IcosahedronGeometry(.24, 1), mat = new THREE.MeshToonMaterial({ color: '#8d84a0' }), all = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.position.y = -60; m.userData.busy = false; scene.add(m); return m; }); return () => { const m = all.find(m => !m.userData.busy) || all[0]; m.userData.busy = true; return { at(x, y, z, a) { m.position.set(x, y, z); m.rotation.set(a, a * .7, 0); }, off() { m.userData.busy = false; m.position.y = -60; } }; }; }
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v, turn = (a, b, m) => a + Math.max(-m, Math.min(m, Math.atan2(Math.sin(b - a), Math.cos(b - a))));
export function createWildFoes(env, { water = () => null, land = 'redmoon' } = {}) {   // BLOOM: land = whose creatures: only their pictures are loaded
  const { scene, player, st, enemies, sfx } = env, P = player.position, live = new Map(); let I = null, clock = 0, here = false;
  import('../../game/index.js').then(m => { I = m; }); warm(land).then(() => { here = true; });
  const loud = NEW.clearBlows && NEW.openCamera && (land === 'bloomland' || land === 'newBellwake' || land === 'keepCrew' || NEW.rockCrab && land === 'homeIsland' /* ROCKCRAB */), marks = createMarks(scene, { ...COLORS, quiet: loud /* QUIET FOES: only where the body says it */ }), bits = createBits(scene, 160), shocks = createShocks(scene), pools = createPools(scene, { deep: '#4a1470', body: '#8a35ae', foam: '#f3c4ff' });
  const shoves = [], slows = new Map(), bows = [], strange = new Set();
  const W = { env, st, P, sfx, marks, bits, shocks, pools, enemies, scene, water, body, coop, inside, get I() { return I; }, get clock() { return clock; }, live,
    puff: (x, z) => env.puff(x, z), shake: v => env.shake(v), to, turn, go, sign, strike, blow, hurt, shove, slowHero, nudge: say, far: (f, x, z) => Math.hypot(f.e.g.position.x - x, f.e.g.position.z - z), fits,
    host: () => !coop.guest, start: f => !I || I.mayStart(f.e), minions: () => coop.guest || !I ? [] : I.minions.rules.list.filter(m => !m.dead && !(m.rise > 0)) };
  if (land === 'newBellwake') W.stone = pebbles(scene);   // VALELIFE: what the pelican spits, made beforehand
  if (NEW.villageRaid && land === 'newBellwake' || land === 'keepCrew') { W.height = heightOn; harpoonSource().then(s => { if (s) W.harpoons = createHarpoons(scene, s); }); }   // RAID: her harpoon is an object of its own
  const left = W.left = createLeftovers(W), more = land === 'bloomland' ? bloomTools(W) : null;   // BLOOM: seeds, and nothing new to build in the middle of a fight

  const tells = loud ? createTells(W) : null; W.eye = camera;   // BLOWS:

  // ---------- one creature ----------
  function rec(e) {
    let f = live.get(e); if (f) return f;
    f = { e, kind: e.type, K: BRAINS[e.type], B: e.mdl.own, state: 'walk', t: 0, k: 0, long: 1, v: 0, cd: .5 + Math.random() * .9, face: e.face ?? e.g.rotation.y, ph: Math.random() * 9, a: {}, base: FOES[e.type].size,
      get big() { return (e.def.size || 1) / this.base; } };
    f.K.birth?.(f, W); live.set(e, f); return f;
  }
  // its body, made in makeEnemy before the enemy itself exists. mixer and acts are empty: nothing here plays a clip
  function make(type) { const own = body(type); return { body: own.root, own, acts: {}, mixer: { update() {}, stopAllAction() {} }, play }; }
  function apply(f, state, a = {}) {
    if (state[0] === '+') { f.K.signs[state.slice(1)](f, a, W); return; }
    f.K.off?.[f.state]?.(f, W); if (f.m && !f.m.gone) f.m.stop(); f.was = f.state; f.state = state; f.t = 0; f.k = 0; f.a = a; f.m = null; f.long = 1; f.K.on?.[state]?.(f, a, W); const slow = tells?.slower(f); if (slow) f.long = slow;
  }
  const plain = a => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, k === 'on' ? v?.nid : r2(v)]));
  function go(f, state, a = {}) { apply(f, state, a); if (coop.host) coop.tellFoe('does', f.e, state, plain(a)); }
  function sign(f, what, a = {}) { go(f, '+' + what, a); }                              // something besides its state: a stone more or less
  // how fast and which way he really goes, measured on the ground, and whether he stands in the sea
  function pace(f, dt) { const p = f.e.g.position, dx = p.x - (f.wasX ?? p.x), dz = p.z - (f.wasZ ?? p.z), v = Math.min(9, Math.hypot(dx, dz) / dt); f.wasX = p.x; f.wasZ = p.z; if (v > .05) f.way = Math.atan2(dx, dz); f.way ??= f.face; f.mps = (f.mps || 0) + ((v < 8.9 && !(f.e.stun > 0) ? v : 0) - (f.mps || 0)) * Math.min(1, dt * 14); f.wet = !!W.height && W.height(p.x, p.z) < -.12 && !(land === 'keepCrew' && f.kind === 'hauler' && NEW.haulerBack)/* the halls of the Keep lie deep, but they are dry: there he walks (HAULERBACK) */; }
  // every frame it is drawn, in both browsers
  function play(e, dt) {
    const f = rec(e); if (e.calm && f.state !== 'walk') apply(f, 'walk'); if (e.calm) { f.K.calm?.(f, dt, W); f.face = e.face; }
    f.t += dt; f.k = Math.min(1, f.t / f.long); f.K.tick?.(f, dt, W);
    f.v += ((e.mv && !(e.stun > 0) ? Math.min(1.25, (e.spd || 2) / 2.6 + .15) : 0) - f.v) * Math.min(1, dt * 9);
    if (e.def.raider && dt > 0) pace(f, dt);   // RAID: his feet follow the ground
    const mood = e.calm?.mood;/* PEACE: what it does while nobody bothers it */ f.B.pose(mood || (f.state === 'walk' && f.v < .04 ? 'idle' : f.state), mood ? e.calm.k ?? f.k : f.k, f.v, clock + f.ph, f); if (e.stun > .5 && !f.K.firm?.(f)) f.B.man.rotation.z += Math.sin(clock * 9) * .10; if (!mood) tells?.body(f, dt);          // BLOWS:
  }
  // the host's brain. mt = who it goes for (js/game/enemyUpdate.js): a copy, a minion, the friend, or null = our own hero
  function think(e, p, dt, mt) {
    const f = rec(e), T = mt ? { x: mt.x, z: mt.z, jump: !!(mt.friend && mt.jump), friend: !!mt.friend, decoy: !!mt.decoy, minion: mt.friend || mt.decoy ? null : mt } : { x: P.x, z: P.z, jump: !!st.jump, hero: true };
    if (!I) return false; if (f.face == null) f.face = e.g.rotation.y; f.cd -= dt;
    if (e.stun > 0 && !f.K.firm?.(f)) { if (f.K.breaks?.includes(f.state)) { go(f, 'walk'); f.cd = Math.max(f.cd, .7); tells?.broken(f); } e.face = f.face; return false; }
    const moved = f.K.think(f, p, dt, T, Math.hypot(T.x - p.x, T.z - p.z), W); e.face = f.face; return !!moved;
  }
  function to(f, p, x, z, s, dt, spin = 8) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); f.face = turn(f.face, Math.atan2(dx, dz) + (s < 0 ? Math.PI : 0) * 0, dt * spin); if (d < .12 || !s) return false; if (f.e.queued && s > 0 && f.state === 'walk' && Math.hypot(x - P.x, z - P.z) < .6) return false;/* he waits behind somebody: room() in js/openCamera/fight.js */ const q = Math.min(1, Math.abs(s) * dt / d) * Math.sign(s); p.x += dx * q; p.z += dz * q; return true; }

  // ---------- what a blow does, to the hero of this browser and (host only) to minions ----------
  function hurt(f, k = 1) { if (st.dead || !I) return false; const open = !st.dodge && !(st.invuln > 0); I.hurtPlayer(Math.max(1, Math.round(f.e.def.dmg * k)), f.e); return open; }
  function strike(f, m, k = 1, { push, stop, pad = .2 } = {}) {
    let hit = false; if (!st.jump && inside(m, P.x, P.z, pad)) { hit = hurt(f, k); if (hit && push) shove(m.face ?? Math.atan2(P.x - m.x, P.z - m.z), push); if (hit && stop) st.frozen = Math.max(st.frozen || 0, stop); }
    for (const o of W.minions()) if (inside(m, o.x, o.z, pad)) I.minions.hurt(o, Math.round(f.e.def.dmg * k), f.e); return hit;
  }
  function blow(f, T, k = 1) { const d = Math.max(1, Math.round(f.e.def.dmg * k)); if (T.decoy) return; if (T.friend) coop.strike(f.e, d); else if (T.minion) I.minions.hurt(T.minion, d, f.e); else hurt(f, k); }
  function shove(face, m, s = .28) { shoves.push({ x: Math.sin(face) * m / s, z: Math.cos(face) * m / s, t: s }); }
  function slowHero(id, share, s) { slows.set(id, { share, t: s }); }
  function say(f, what) { if (coop.guest) { if (f.e.nid) coop.tell('nudge', f.e.nid, what); } else f.K.nudge?.(f, what, W); }
  function fits(root, was, k) { root.scale.set(was[0] * k[0], was[1] * k[1], was[2] * k[2]); }

  // THE END OF AN ORDINARY ENEMY (the owner, Dec 27, and before that Dec 22): no lying down, no falling over. He swells for a blink and is smoke. The bodies' own `fall` isn't played any more,
  // what a brain leaves behind in `last` (birds, juice, feathers) still flies. Bosses keep their deaths.
  const GONE = .17, SMOKE = ['#ffffff', '#efe6fa', '#d3c4ec'];
  function smoke(f) { const p = f.e.g.position, z = Math.max(.7, Math.min(1.7, (f.e.def.tall || 1.4) * f.e.g.scale.x / 1.4)), h = .45 * z; bits.spray('dust', p.x, h, p.z, 9, SMOKE, { speed: 2.6 * z, up: 1.3 * z, size: .95 * z, life: .62, pull: .3, spread: .5 * z }); bits.spray('dust', p.x, h * 2, p.z, 4, SMOKE, { speed: .9 * z, up: 2.3 * z, size: .7 * z, life: .8, pull: 0, spread: .3 * z }); }
  function bow(f) {                                                                  // the body for its last blink, when the enemy itself is already gone
    const r = f.B.root, g = f.e.g, s = r.scale.clone(); r.position.copy(g.position); r.position.y = 0; r.rotation.y = f.face ?? g.rotation.y; r.scale.copy(s); scene.add(r); bows.push({ B: f.B, t: 0, s: s.clone() }); smoke(f);
  }
  function gone(f, died) { live.delete(f.e); if (f.m && !f.m.gone) f.m.stop(); f.K.off?.[f.state]?.(f, W); f.K.last?.(f, W, died); if (died && f.B.fall && Math.hypot(f.e.g.position.x - P.x, f.e.g.position.z - P.z) < 40) bow(f); else f.B.free(); }
  let tried = null, bodiesOnce = [];                                                                 // BLOOM:
  function update(dt) {
    clock += dt; if (tried && (tried.t -= dt) < 0) { I.tryOn(tried, false); tried = null; }
    for (const [e, f] of live) if (e.dead) gone(f, true); else if (!enemies.includes(e)) gone(f, false);
    for (let i = bows.length - 1; i >= 0; i--) { const q = bows[i]; q.t += dt; const k = q.t / GONE, up = k < .35 ? 1 + .10 * k / .35 : 1.10 * (1 - (k - .35) / .65); q.B.root.scale.copy(q.s).multiplyScalar(Math.max(.01, up)); if (k >= 1) { q.B.root.removeFromParent(); q.B.free(); bows.splice(i, 1); } }
    for (let i = shoves.length - 1; i >= 0; i--) { const s = shoves[i], n = { x: P.x + s.x * dt, z: P.z + s.z * dt }; collide(n, .45); if (!st.dead && !st.jump && walkable(n.x, n.z, P.x, P.z)) { P.x = n.x; P.z = n.z; } if ((s.t -= dt) <= 0) shoves.splice(i, 1); }
    for (const [id, s] of slows) if ((s.t -= dt) <= 0) slows.delete(id);
    left.update(dt); more?.update(dt); marks.update(dt); bits.update(dt); shocks.update(dt); pools.update(dt); tells?.update(dt);
  }
  return {
    body: make, think, update, live, marks, left, W, ready: () => here, nudge(e, what) { rec(e).K.nudge?.(rec(e), what, W); },
    hear(e, state, a, foeOf) { if (a?.on != null) a.on = foeOf(a.on); apply(rec(e), state, a || {}); },
    // BLOOM: js/game/warmFight.js draws one of each under the loading screen, plain and in the paint of a status, so the first fire in a fight builds nothing
    plain: () => bodiesOnce, waiting: () => !!OWN[land] && (!here || !I), warm() { if (!OWN[land]) return []; for (const k of ['leaf', 'chip', 'dust']) bits.spray(k, P.x, -50, P.z, 1, '#fff', { speed: 0, up: 0, pull: 0, life: 6, floor: -60 /* without it they came up to his feet and lay there for 6 seconds */ }); bits.update(0);/* one of each, deep under the ground: the first puff in a walk builds nothing */ const kinds = Object.keys(OWN[land]), one = kinds.map(k => body(k).root), two = kinds.map(k => body(k).root); I.tryOn(two, true); tried = two; two.t = 1.5; bodiesOnce = one; return [...one, ...two]; },
    pace() { let k = 1; for (const s of slows.values()) k *= 1 - s.share; return Math.max(.45, k); },
    clear() { for (const f of [...live.values()]) gone(f, false); for (const q of bows.splice(0)) { q.B.root.removeFromParent(); q.B.free(); } shoves.length = 0; slows.clear(); strange.clear(); left.clear(); marks.clear(); bits.clear(); shocks.clear(); pools.clear(); more?.clear(); W.harpoons?.clear(); tells?.clear(); },
  };
}
