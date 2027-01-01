// ENEMY ATTACKS IN PHOTO MODE (docs/PHOTO.md). The owner locks the camera on somebody and plays what he can do, once or over and over, slowly, or a small step at a time. Nothing takes damage.
//   const acts = createActs({ game, clock, O, L, floor, sim })      js/photo/index.js
//   acts.lock(who)   who = { e } or { orren: true }      acts.free()      acts.play(id)      acts.again()      acts.back()      acts.aim(x, z)
//   acts.step(dt)    once at the start of a picture      acts.spot       where enemies and effects think the hero stands, null = nobody is locked
// How: the real brain runs, and the hero's place is the spot the owner picked. The hero himself is rolling (st.dodge) all the time, so every blow misses him.
// Time can't run backward. "Step back" puts everybody back, throws the same dice and runs the attack again, unseen and silent, up to a moment before.
import { ACT, SAY } from '../../data/photoActs.js';
import { swapDice } from '../../core.js';
import { hush } from '../../audio.js';
import { foeActor } from './foes.js';
import { kitActor, walkerActor } from './giants.js';
import { bossActor } from './bosses.js';

const ROLL = { t: 0, photo: true };
export function createActs({ game, clock, floor, sim, orren, rooms, clear, changed }) {
  const { G, st } = game; let who = null, move = null, last = null, state = 'rest', t = 0, wait = 0, tail = 0, repeat = false, spot = null, own = false, seed = 1, dirty = false, guard = null, end = 0;

  // ---------- the same dice for the same attack ----------
  let n = 0; const roll = () => { n = (n + 0x6D2B79F5) | 0; let q = Math.imul(n ^ n >>> 15, 1 | n); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
  function dice(from, f) { n = from | 0; const a = Math.random, b = swapDice(roll); Math.random = roll; try { return f(); } finally { Math.random = a; swapDice(b); } }

  // ---------- who ----------
  function actorFor(e) {
    if (e.def.boss && game.BRAINS[e.type]?.test) return bossActor(rooms.boss(e), e);
    if (e.brain?.moves && e.brain.clips) return kitActor({ game, host: G.vale.giants }, e);
    const live = G.vale?.giants?.brains?.().find(q => q.e === e); if (live?.brain?.solo) return walkerActor({ game, brain: live.brain }, e);
    if (e.valeThink || e.def.giant) return null; return foeActor({ game, foes: () => G.vale?.foes || G.crew }, e);
  }
  const face = () => who.home.face;
  function between(d) { spot = { x: who.home.x + Math.sin(face()) * d, z: who.home.z + Math.cos(face()) * d }; }          // straight in front of him
  function lock(e) {
    if (who?.e === e) return; free(); const a = actorFor(e); if (!a) return; who = a; last = null; own = false; between(ACT.aim); state = 'rest'; changed();
  }
  function free() { if (!who) return; const w = who; stop(); w.end(); who = null; spot = null; move = last = null; st.dodge = null; clear(); changed(); }
  const able = m => !m.room || !who.inRoom || who.inRoom();

  // ---------- playing ----------
  const aimed = m => { const r = who.reach(m), h = who.home; if (!r) return spot; const dx = spot.x - h.x, dz = spot.z - h.z, d = Math.hypot(dx, dz) || .01, want = own ? Math.max(r[0], Math.min(r[1], d)) : r[0] + (r[1] - r[0]) * .6; return { x: h.x + dx / d * want, z: h.z + dz / d * want }; };
  let goal = null;
  function stop() { state = 'rest'; move = null; goal = null; }          // goal too: the next one would aim at the old one's place, and a boss far from it is taken away by his land
  function play(id, hard = false) {
    const m = who?.moves.find(m => m.id === id); if (!m || !able(m)) return false; if (clock.still && !hard) clock.freeze(false); hard ||= dirty;
    if (hard) clear(); who.reset(hard); if (last !== m || !seed) seed = 1 + Math.floor(Math.random() * 1e9); last = move = m; t = 0; wait = who.prep(m, hard); state = 'prep'; tail = 0; dirty = true; goal = aimed(m); put(); if (wait <= 0) fire(); changed(); return true;
  }
  function fire() { state = 'on'; t = 0; goal = aimed(move); goal = who.target?.(move, goal) || goal; put(); dice(seed, () => who.fire(move, goal)); }
  // the hero's place for everybody who asks
  function put() { const q = goal || spot, P = game.player.position; if (!q) return; P.x = q.x; P.z = q.z; st.dodge = ROLL; st.jump = null; st.dead = false; st.frozen = 0; st.slowMul = 1; }
  function tick(dt) {
    if (!who) return; put(); if (state === 'rest' || !move) return; if (state === 'prep') { if (who.tick) who.tick(dt); if ((wait -= dt) <= 0) fire(); return; }
    t += dt; who.tick(dt); if (state === 'on') { if (who.busy()) tail = move.tail ?? ACT.tail; else if ((tail -= dt) <= 0) { state = 'done'; dirty = false; end = t; tail = ACT.gap; changed(); } return; }
    if (state === 'done' && repeat && (tail -= dt) <= 0) { const id = move.id; play(id); }
  }
  // ---------- a little back: from the start, unseen, to a moment before ----------
  function back(by = ACT.step) {
    if (!who || !last) return false; const to = Math.max(.02, (state === 'on' ? t : state === 'done' ? Math.min(t, end) : 0) - by), m = last; if (state === 'prep') return false; clock.freeze(true);
    hush(true); try {
      dirty = true; play(m.id, true); let k = 0; const most = 60 * 40; const run = () => { clock.push(ACT.sim * 1000); tick(ACT.sim); dice(seed + ++k * 7919, () => sim(ACT.sim)); }; while (state === 'prep' && k < most) run(); while (t < to - 1e-4 && state === 'on' && k < most) run();
    } finally { hush(false); } changed(); return true;
  }
  const api = {
    lock, free, play, back, get who() { return who; }, get spot() { return who ? goal || spot : null; }, get picked() { return who ? spot : null; }, get own() { return own; }, get state() { return state; }, get t() { return t; }, get move() { return move; }, get last() { return last; }, able,
    again() { if (who && last) { seed = 0; play(last.id, state === 'on'); } }, get repeat() { return repeat; }, set repeat(v) { repeat = v; if (v && who && last && state !== 'on' && state !== 'prep') play(last.id); changed(); },
    stage(n) { if (!who || who.stages < n) return; who.setStage?.(n); changed(); if (last) play(last.id); },
    aim(x, z) { if (!who) return; spot = { x, z }; own = true; if (state === 'rest' || state === 'done') goal = null; changed(); },
    step(dt) { tick(dt); }, seen: e => who && e === who.e ? goal || spot : null,
    get name() { return who?.name; },
  };
  return api;
}
