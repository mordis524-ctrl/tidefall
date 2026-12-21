// RUNS (Dec 21): shuffled hand-made rooms. Given a run from js/data/runs.js and a seed, picks one room per slot of the
// run's `plan` from its `pool` (never the same room twice), sets each room's level and enemy counts from its slot
// (difficulty comes from where a room sits, not from the room), chooses each room's swing from the run's range and
// lays the run out to check that no two rooms cross. If they do, it rerolls the swings, then the rooms. The result is
// a normal run with a plain `rooms` list (+ `seed`), so js/runs/runLayout.js and the director work as before.
// Same run + same seed = the same rooms in the same places (?seed=123 replays a layout).
// Pure: no three.js, no DOM (runSeed reads the page address only when there is one).
import { SLOT_RULES } from '../data/runs.js';
import { layoutRun, inPoly, polyEdgeDist } from './runLayout.js';

function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

// One seed per page load: ?seed=123 if given, else a fresh one (each trip into a zone reloads the page, so each run
// gets new rooms). Every zone file and main.js ask here, so they all agree.
let SEED = null;
export function runSeed() {
  if (SEED !== null) return SEED;
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('seed') : null;
  SEED = q !== null && q !== '' && Number.isFinite(+q) ? Math.abs(Math.floor(+q)) % 2147483647 : Math.floor(Math.random() * 1e9);
  return SEED;
}

// A room as it plays in slot `level` (1 = first room): waves capped, heavy enemies held back early, counts adjusted.
export function slotRoom(def, level, run) {
  const out = { ...def, level };
  if (!def.waves) return out;
  const heavy = run.heavy || {}, cap = SLOT_RULES.maxWaves[level] ?? def.waves.length, extra = SLOT_RULES.extra[level] ?? SLOT_RULES.extra.at(-1) ?? 0;
  out.waves = def.waves.slice(0, Math.max(1, cap)).map(w => {
    const kept = Object.entries(w.mix).filter(([t]) => (heavy[t] || 0) <= level);
    return { ...w, mix: kept.length ? Object.fromEntries(kept) : w.mix, count: Math.max(3, w.count + extra) };
  });
  return out;
}

// The classic run (no seed): the rooms named in run.classic, in that order, with their own swings. Old custom zones
// saved from the builder before shuffling was added carry no seed and keep playing this layout.
function classicRun(run) {
  const all = Object.values(run.pool).flat();
  const rooms = run.classic.map((name, i) => all.find(r => r.name === name) || all[i]), types = rooms.map(d => d.type);
  return { ...run, seed: null, rooms: [...rooms.map((d, i) => slotRoom({ ...d, swing: d.swing ?? 0 }, levelOf(types, i), run)), { ...run.boss }] };
}
// Slot level: fight rooms count up from 1; the elite room is the next number; the treasure room keeps the elite's level.
function levelOf(types, i) {
  let lvl = 0;
  for (let k = 0; k <= i; k++) if (types[k] !== 'treasure') lvl++;
  return Math.max(1, lvl);
}

// True when the laid-out rooms cross, crowd each other, reach back past the boss door, leave the zone's bounds or
// touch one of the run's `avoid` circles ([x, z, r]: fixed zone pieces such as the keep's wreck).
export function crossed(L, run) {
  const rooms = L.rooms.filter(R => R.poly), door = run.boss.door || [0, 15], gap = run.gap ?? 3, maxX = run.maxX ?? 40;
  const near = (P, Q, m) => P.some(([x, z]) => inPoly(x, z, Q) || polyEdgeDist(x, z, Q) < m);
  for (const R of rooms) {
    if (R.poly.some(([x, z]) => z < door[1] + 3 || Math.abs(x) > maxX)) return 'bounds';
    for (const [ax, az, ar] of run.avoid || []) if (inPoly(ax, az, R.poly) || polyEdgeDist(ax, az, R.poly) < ar) return 'avoid';
  }
  for (let a = 0; a < rooms.length; a++) for (let b = a + 1; b < rooms.length; b++) {
    const m = b === a + 1 ? .8 : gap;       // neighbours only must not touch; others keep a clear gap of sea, lava or ice
    if (near(rooms[a].poly, rooms[b].poly, m) || near(rooms[b].poly, rooms[a].poly, m)) return 'rooms';
  }
  // corridor k joins room k and room k + 1; it must stay clear of every other room
  for (let k = 0; k < L.corridors.length; k++) for (const R of rooms) {
    if (R.i === k || R.i === k + 1) continue;
    if (near(L.corridors[k], R.poly, 1.5) || near(R.poly, L.corridors[k], 1.5)) return 'corridor';
  }
  return '';
}

const cache = new Map();
export function pickRun(run, seed) {
  if (!run || !run.pool) return run;                // an old-style run with a fixed rooms list
  if (seed === null || seed === undefined) return classicRun(run);
  const key = run.id + ':' + seed;
  if (cache.has(key)) return cache.get(key);
  const r = rand(hash(run.id) ^ Math.imul(seed + 1, 2654435761)), [s0, s1] = run.swing || [14, 30];
  let out = null;
  for (let pickTry = 0; pickTry < 12 && !out; pickTry++) {
    // ---- rooms: one per slot, no repeats ('fight|horde' = either; '?' = only sometimes) ----
    const used = new Set(), rooms = [];
    for (const slot of run.plan) {
      if (slot === 'boss') continue;
      const optional = slot.endsWith('?'), kinds = slot.replace('?', '').split('|');
      if (optional && r() >= (run.optional ?? .5)) continue;
      const choices = kinds.flatMap(k => (run.pool[k] || []).filter(d => !used.has(d)));
      if (!choices.length) continue;
      // no two rooms of the same shape back to back when there is another choice
      const prev = rooms.at(-1), fresh = choices.filter(d => !prev || d.layout !== prev.layout), list = fresh.length ? fresh : choices;
      // run.weights: how likely each kind is per room (horde 2 = a horde room comes up about as often as in the old runs)
      const w = d => run.weights?.[d.type] ?? 1, total = list.reduce((a, d) => a + w(d), 0);
      let roll = r() * total, d = list[list.length - 1];
      for (const c of list) { roll -= w(c); if (roll <= 0) { d = c; break; } }
      used.add(d); rooms.push(d);
    }
    const types = rooms.map(d => d.type);
    // ---- swings: alternate sides most of the time (a snaking path), reroll until nothing crosses ----
    for (let swingTry = 0; swingTry < 24 && !out; swingTry++) {
      let side = r() < .5 ? -1 : 1;
      const placed = rooms.map((d, i) => {
        const fixed = d.type === 'treasure' ? 0 : null;       // the treasure room sits straight in front of the boss door
        if (i > 0 && r() < (run.turnBack ?? .8)) side = -side;
        // a room's `turn` caps the corridor at both of its doors: its own swing (way out) and the room before's (way in)
        const cap = Math.min(s1, d.turn ?? 90, rooms[i + 1]?.turn ?? 90), lo = Math.min(s0, cap * .5);
        const swing = fixed ?? Math.round(side * (lo + r() * (cap - lo)));
        return slotRoom({ ...d, swing }, levelOf(types, i), run);
      });
      const cand = { ...run, seed, rooms: [...placed, { ...run.boss }] };
      if (!crossed(layoutRun(cand), run)) out = cand;
    }
  }
  out ||= classicRun(run);                           // safety net only: tools/check-runs.mjs tries 200 seeds per run
  cache.set(key, out);
  return out;
}
