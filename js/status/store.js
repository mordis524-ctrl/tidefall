// WHO HAS WHICH BUFF OR STATUS EFFECT RIGHT NOW: hero, friend, enemies and bosses. One line for a source, from any file of the game:
//
//   import { status, HERO } from '../status/store.js';
//   status.set(HERO, 'chill', { seconds: 2.2, slow: .45, from: e.def.name });
//
//   status.set(who, id, o)     who = HERO, FRIEND or an enemy (bosses too), id = a line in js/data/statuses.js
//     o.seconds   how long it lasts; it counts down by itself. Set it again and the longer time counts.
//     o.left      instead: a function that reads the seconds left from the source's own timer (0 = over)
//     o.on        instead, or as well: a function that says whether it still holds (a shield that can break)
//     o.hold      lasts only while you keep calling set (ground you stand on): no time is shown
//     o.stacks    a number on the icon (or a function). o.of = out of how many
//     o.from      where it comes from, in words. Two sources of one status are two parts of the same icon.
//     o.look      0 = icon only, nothing on the body
//     anything else is a number for its sentence (slow, mul, amount, hurt...): a plain value or a function
//   status.clear(who, id, from)   over before its time (without `from`: every source of it)
//   status.list(who)              what the row shows, most important first
//
// This only REMEMBERS and tells. It never changes a fight: the rules stay with their source.
// No page or drawing code and no game imports, so any file (and a co-op server) may use it.
import { STATUSES } from '../data/statuses.js';

export const HERO = { hero: true }, FRIEND = { friend: true };
const KEEP = .25;   // a `hold` status ends this long after the last call
const read = v => typeof v === 'function' ? v() : v;
const OWN = new Set(['seconds', 'left', 'on', 'hold', 'stacks', 'of', 'from', 'look', 'told']);

const all = new Map();   // who -> Map(id -> { id, age, parts: Map(from -> part) })
const heard = [];
const over = p => (p.on && !p.on()) || !(timeOf(p) > 0);
const timeOf = p => p.read ? p.read() || 0 : p.time;

function set(who, id, o = {}) {
  const def = STATUSES[id]; if (!def || !who || who.dead) return;
  let mine = all.get(who); if (!mine) all.set(who, mine = new Map());
  let s = mine.get(id); if (!s) mine.set(id, s = { id, age: 0, parts: new Map() });
  const from = o.from || '', was = s.parts.get(from), p = was || { time: 0, total: 0 };
  p.read = typeof o.left === 'function' ? o.left : null; p.on = o.on || null; p.hold = !!o.hold; p.stacks = o.stacks; p.of = o.of; p.look = o.look; p.told = !!o.told;
  p.time = o.hold ? KEEP : o.left ? 0 : o.seconds > 0 ? Math.max(was && !was.hold && was.time < 1e8 ? was.time : 0, o.seconds) : 1e9;
  p.n = Object.fromEntries(Object.entries(o).filter(([k]) => !OWN.has(k)));
  const left = timeOf(p); if (!was || left > p.total) p.total = left;
  if (over(p)) { if (!was) { if (!s.parts.size) mine.delete(id); } else s.parts.delete(from); return; }
  s.parts.set(from, p); for (const f of heard) f(who, id, p, from, !was);
}
function clear(who, id, from) {
  const mine = all.get(who), s = mine?.get(id); if (!s) return;
  if (from !== undefined) s.parts.delete(from); else s.parts.clear();
  if (!s.parts.size) mine.delete(id);
}
// One status as everybody sees it: its parts taken together.
function shape(s) {
  const def = STATUSES[s.id], parts = [...s.parts], out = { id: s.id, def, age: s.age, from: parts.map(([f]) => f).filter(Boolean), left: 0, total: 0, stacks: 0, of: 0, look: 0, n: {} };
  let top = -1;
  for (const [, p] of parts) {
    const left = p.hold || timeOf(p) > 1e6 ? Infinity : timeOf(p); if (left > out.left) { out.left = left; out.total = p.hold ? Infinity : p.total; }
    out.stacks = Math.max(out.stacks, read(p.stacks) || 0); out.of = Math.max(out.of, p.of || 0); out.look = Math.max(out.look, p.look ?? 1);
    const n = Object.fromEntries(Object.entries(p.n).map(([k, v]) => [k, read(v)]));
    if (def.sum) { const add = (out.n[def.sum] || 0) + (n[def.sum] || 0); out.n = { ...out.n, ...n, [def.sum]: add }; }   // shields add up
    else { const v = def.best ? n[def.best] || 0 : left === Infinity ? 1e9 : left; if (v > top) { top = v; out.n = n; } }   // of everything else the strongest counts
  }
  return out;
}
export const status = {
  set, clear,
  has(who, id, from) { const s = all.get(who)?.get(id); return !!s && (from === undefined || s.parts.has(from)); },
  // seconds left of one status (Infinity = no end known, 0 = not there)
  left(who, id) { const s = all.get(who)?.get(id); return s ? shape(s).left : 0; },
  list(who) { const mine = all.get(who); return mine?.size ? [...mine.values()].map(shape).sort((a, b) => b.def.weight - a.def.weight || b.age - a.age) : []; },
  // everybody who has something on them
  *everyone() { for (const [who, mine] of all) if (mine.size) yield who; },
  forget(who) { all.delete(who); },
  reset() { all.clear(); },
  onSet(f) { heard.push(f); },
  tick(dt) {
    for (const [who, mine] of all) {
      if (who.dead) { all.delete(who); continue; }
      for (const [id, s] of mine) {
        s.age += dt;
        for (const [from, p] of s.parts) { if (!p.read && p.time < 1e8) p.time -= dt; if (over(p)) s.parts.delete(from); }
        if (!s.parts.size) mine.delete(id);
      }
      if (!mine.size) all.delete(who);
    }
  },
};
globalThis.tfStatus = { status, HERO, FRIEND };   // for automated checks
