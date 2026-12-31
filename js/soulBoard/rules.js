// THE SOUL BOARD, its rules, nothing drawn and no page needed: who has joined, who comes along, which upgrades are in. One state per player.
//   state = { joined: [ids], left: id | null, right: id | null, filled: { id: [0, 2, 1] }, memories: 4, told: false }          plain data, goes into the save as it is (hero.soulBoard)
//   filled: one number for each spot: 0 = empty, 1 = the first of its two upgrades, 2 = the second.   told = he has read that memories only come out on his boat
// `soul` = its entry in js/data/soulBoard.js.   The fight asks `upgraded(state, 'nell', 'tide')`
import { COSTS, SOULS, SPOTS } from '../data/soulBoard.js';

export const freshBoard = () => ({ joined: [], left: null, right: null, filled: {}, memories: 0, told: false });
// What a save holds, made whole: a hero from before the board gets an empty one, and whatever is broken in it is put right. A soul this version doesn't know stays as it is.
export function tidyBoard(was) {
  const st = freshBoard(); if (!was || typeof was !== 'object') return st; st.joined = [...new Set(Array.isArray(was.joined) ? was.joined.filter(id => typeof id === 'string') : [])]; st.told = !!was.told; st.memories = Math.max(0, Math.floor(+was.memories || 0));
  for (const side of ['left', 'right']) if (st.joined.includes(was[side]) && st.left !== was[side]) st[side] = was[side];
  for (const id in was.filled || {}) { const f = SPOTS.map((_, i) => +was.filled[id]?.[i] || 0).map(v => v === 1 || v === 2 ? v : 0); if (f.some(Boolean)) st.filled[id] = f; } return st;
}
export const picksOf = (st, id) => SPOTS.map((_, i) => st.filled[id]?.[i] || 0);
export const countOf = (st, id) => picksOf(st, id).filter(Boolean).length;
export const upgraded = (st, id, key) => { const s = SOULS.find(q => q.id === id); return !!s && picksOf(st, id).some((v, i) => v && s.spots[i][v - 1].key === key); };
// Spots with a price of their own always cost that. The others get dearer one after the other: 1, 2, 3
const own = (soul, i) => soul.price?.[i] || 0, rising = (st, soul) => picksOf(st, soul.id).filter((v, i) => v && !own(soul, i)).length;
export const costOf = (st, soul, spot) => own(soul, spot) || (soul.costs || COSTS)[rising(st, soul)] || 0;
// What comes back out of a filled spot: everything that was paid, in whatever order they are taken out
export const worthOf = (st, soul, spot) => picksOf(st, soul.id)[spot] ? own(soul, spot) || (soul.costs || COSTS)[rising(st, soul) - 1] || 0 : 0;
// 'ok', 'missing' (not enough memories), 'full' (this spot has one), 'unknown' (not joined)
export function canFill(st, soul, spot) { if (!soul || !st.joined.includes(soul.id) || !(spot in SPOTS)) return 'unknown'; if (picksOf(st, soul.id)[spot]) return 'full'; return st.memories >= costOf(st, soul, spot) ? 'ok' : 'missing'; }
export function fill(st, soul, spot, pick = 1) { const why = canFill(st, soul, spot), cost = soul ? costOf(st, soul, spot) : 0; if (why !== 'ok' || pick !== 1 && pick !== 2) return { ok: false, why, cost }; const f = picksOf(st, soul.id); f[spot] = pick; st.filled[soul.id] = f; st.memories -= cost; return { ok: true, cost, count: countOf(st, soul.id) }; }
// Out again, and the whole price comes back. WHERE it is allowed (only on his boat) is asked by index.js
export function takeOut(st, soul, spot) { const back = worthOf(st, soul, spot); if (!back) return { ok: false, back: 0 }; const f = picksOf(st, soul.id); f[spot] = 0; if (f.some(Boolean)) st.filled[soul.id] = f; else delete st.filled[soul.id]; st.memories += back; return { ok: true, back, count: countOf(st, soul.id) }; }
// The other upgrade of the same spot, for free. Also only on the boat
export function swap(st, soul, spot) { const f = picksOf(st, soul.id); if (!f[spot]) return false; f[spot] = 3 - f[spot]; st.filled[soul.id] = f; return true; }
export function join(st, id) { if (st.joined.includes(id)) return false; st.joined.push(id); if (!st.left) st.left = id; else if (!st.right) st.right = id; return true; }
// Take a soul along on one side. It can't be on both: then the two change places. The same side again puts it down.
export function take(st, id, side) {
  if (!st.joined.includes(id)) return false; const other = side === 'left' ? 'right' : 'left';
  if (st[side] === id) { st[side] = null; return 'down'; } if (st[other] === id) st[other] = st[side]; st[side] = id; return 'up';
}
export const fusionOf = (souls, a, b) => { const A = souls.find(s => s.id === a), B = souls.find(s => s.id === b); return A && B && (A.with?.[b] || B.with?.[a]) || null; };
export const partnersOf = (souls, id) => souls.filter(s => s.id !== id && fusionOf(souls, s.id, id)).map(s => s.id);
