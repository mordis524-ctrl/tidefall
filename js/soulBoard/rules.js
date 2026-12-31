// THE SOUL BOARD, its rules, nothing drawn and no page needed: who has joined, who comes along, which upgrades are in. One state per player.
//   state = { joined: [ids], left: id | null, right: id | null, filled: { id: [0, 2, 1] }, last: { id: [0, 0, 1] }, memories: 4, told: false }          plain data, goes into the save as it is (hero.soulBoard)
//   filled: one number for each spot: 0 = empty, 1 = the first of its two upgrades, 2 = the second.   last: the third row, the same way: 0 = nothing, 1 or 2 = which one of the `next` of the upgrade in `filled`. Never without that upgrade
//     told = he has read that memories only come out on his boat
// `soul` = its entry in js/data/soulBoard.js.   The fight asks `upgraded(state, 'nell', 'tide')`, also for the third row, and `numbersOf('nell', 'rough').n` for the numbers players read
import { COSTS, LATER, SOULS, SPOTS } from '../data/soulBoard.js';

export const freshBoard = () => ({ joined: [], left: null, right: null, filled: {}, last: {}, memories: 0, told: false });
// What a save holds, made whole: a hero from before the board gets an empty one, and whatever is broken in it is put right. A soul this version doesn't know stays as it is.
export function tidyBoard(was) {
  const st = freshBoard(); if (!was || typeof was !== 'object') return st; st.joined = [...new Set(Array.isArray(was.joined) ? was.joined.filter(id => typeof id === 'string') : [])]; st.told = !!was.told; st.memories = Math.max(0, Math.floor(+was.memories || 0));
  for (const side of ['left', 'right']) if (st.joined.includes(was[side]) && st.left !== was[side]) st[side] = was[side];
  for (const id in was.filled || {}) { const f = SPOTS.map((_, i) => +was.filled[id]?.[i] || 0).map(v => v === 1 || v === 2 ? v : 0); if (f.some(Boolean)) st.filled[id] = f; }
  for (const id in was.last || {}) { const s = SOULS.find(q => q.id === id), l = SPOTS.map((_, i) => { const v = +was.last[id]?.[i], p = st.filled[id]?.[i]; return p && (v === 1 || v === 2) && (!s || s.spots[i][p - 1].next?.[v - 1]) ? v : 0; }); if (l.some(Boolean)) st.last[id] = l; } return st;
}
export const picksOf = (st, id) => SPOTS.map((_, i) => st.filled[id]?.[i] || 0);
export const lastOf = (st, id) => SPOTS.map((_, i) => st.last?.[id]?.[i] || 0);
export const countOf = (st, id) => picksOf(st, id).filter(Boolean).length;
export const upgraded = (st, id, key) => { const s = SOULS.find(q => q.id === id), l = lastOf(st, id); return !!s && picksOf(st, id).some((v, i) => { const o = v && s.spots[i][v - 1]; return o && (o.key === key || !!l[i] && o.next?.[l[i] - 1]?.key === key); }); };
// The numbers of a power ('passive', 'ability', 'ultimate') or an upgrade (its key): { n, sec, was }
export const numbersOf = (id, key) => { const s = SOULS.find(q => q.id === id); if (!s) return {}; for (const [i, k] of SPOTS.entries()) { const P = s[k]; if (k === key) return { n: P.n, sec: P.sec }; for (const o of s.spots[i]) { if (o.key === key) return { n: o.n, sec: o.sec, was: o.was ?? P.n }; for (const q of o.next || []) if (q.key === key) return { n: q.n, sec: q.sec, was: q.was ?? o.n }; } } return {}; };
// Its words with the numbers in them. from = what it grows out of
export const wordsOf = (text, o, from) => String(text ?? '').replace(/\{(n|sec|was)\}/g, (_, k) => k === 'was' ? o.was ?? from?.n : o[k]);
// Spots with a price of their own always cost that. The others get dearer one after the other: 1, 2, 3
const own = (soul, i) => soul.price?.[i] || 0, rising = (st, soul) => picksOf(st, soul.id).filter((v, i) => v && !own(soul, i)).length;
export const costOf = (st, soul, spot) => own(soul, spot) || (soul.costs || COSTS)[rising(st, soul)] || 0;
// What comes back out of a filled spot: everything that was paid, in whatever order they are taken out
// The third row has its own prices, one after the other: 2, 3, 4
const grown = (st, soul) => lastOf(st, soul.id).filter(Boolean).length;
export const laterCost = (st, soul) => (soul.later || LATER)[grown(st, soul)] || 0;
export const laterWorth = (st, soul, spot) => lastOf(st, soul.id)[spot] ? (soul.later || LATER)[grown(st, soul) - 1] || 0 : 0;
// With the third row that hangs on it: without its upgrade it can't stay
const alone = (st, soul, spot) => picksOf(st, soul.id)[spot] ? own(soul, spot) || (soul.costs || COSTS)[rising(st, soul) - 1] || 0 : 0;
export const worthOf = (st, soul, spot) => alone(st, soul, spot) + laterWorth(st, soul, spot);
// 'ok', 'missing' (not enough memories), 'full' (this spot has one), 'unknown' (not joined)
export function canFill(st, soul, spot) { if (!soul || !st.joined.includes(soul.id) || !(spot in SPOTS)) return 'unknown'; if (picksOf(st, soul.id)[spot]) return 'full'; return st.memories >= costOf(st, soul, spot) ? 'ok' : 'missing'; }
export function fill(st, soul, spot, pick = 1) { const why = canFill(st, soul, spot), cost = soul ? costOf(st, soul, spot) : 0; if (why !== 'ok' || pick !== 1 && pick !== 2) return { ok: false, why, cost }; const f = picksOf(st, soul.id); f[spot] = pick; st.filled[soul.id] = f; st.memories -= cost; return { ok: true, cost, count: countOf(st, soul.id) }; }
// Out again, and the whole price comes back. WHERE it is allowed (only on his boat) is asked by index.js
export function takeOut(st, soul, spot) { const back = worthOf(st, soul, spot); if (!back) return { ok: false, back: 0 }; const f = picksOf(st, soul.id); f[spot] = 0; if (f.some(Boolean)) st.filled[soul.id] = f; else delete st.filled[soul.id]; setLast(st, soul, spot, 0); st.memories += back; return { ok: true, back, count: countOf(st, soul.id) }; }
// The other upgrade of the same spot, for free. Also only on the boat. What hung on the first one in the third row comes out, its price comes back
export function swap(st, soul, spot) { const f = picksOf(st, soul.id); if (!f[spot]) return false; const back = laterWorth(st, soul, spot); setLast(st, soul, spot, 0); st.memories += back; f[spot] = 3 - f[spot]; st.filled[soul.id] = f; return true; }
// ---- the third row. from = 1 or 2, the upgrade it hangs on
function setLast(st, soul, spot, v) { const l = lastOf(st, soul.id); l[spot] = v; st.last ??= {}; if (l.some(Boolean)) st.last[soul.id] = l; else delete st.last[soul.id]; }
// 'ok', 'locked' (its upgrade isn't in), 'missing', 'full', 'unknown'
export function canGrow(st, soul, spot, from) { if (!soul || !st.joined.includes(soul.id) || !(spot in SPOTS) || !soul.spots[spot][from - 1]?.next?.length) return 'unknown'; if (picksOf(st, soul.id)[spot] !== from) return 'locked'; if (lastOf(st, soul.id)[spot]) return 'full'; return st.memories >= laterCost(st, soul) ? 'ok' : 'missing'; }
export function grow(st, soul, spot, from, pick = 1) { const why = canGrow(st, soul, spot, from), cost = soul ? laterCost(st, soul) : 0; if (why !== 'ok' || !soul.spots[spot][from - 1].next[pick - 1]) return { ok: false, why, cost }; setLast(st, soul, spot, pick); st.memories -= cost; return { ok: true, cost, count: countOf(st, soul.id) }; }
export function cutBack(st, soul, spot) { const back = laterWorth(st, soul, spot); if (!back) return { ok: false, back: 0 }; setLast(st, soul, spot, 0); st.memories += back; return { ok: true, back, count: countOf(st, soul.id) }; }
// Where an upgrade has two in the third row: the other one, for free
export function swapLast(st, soul, spot) { const l = lastOf(st, soul.id)[spot], p = picksOf(st, soul.id)[spot]; if (!l || !soul.spots[spot][p - 1].next[2 - l]) return false; setLast(st, soul, spot, 3 - l); return true; }
export function join(st, id) { if (st.joined.includes(id)) return false; st.joined.push(id); if (!st.left) st.left = id; else if (!st.right) st.right = id; return true; }
// Take a soul along on one side. It can't be on both: then the two change places. The same side again puts it down.
export function take(st, id, side) {
  if (!st.joined.includes(id)) return false; const other = side === 'left' ? 'right' : 'left';
  if (st[side] === id) { st[side] = null; return 'down'; } if (st[other] === id) st[other] = st[side]; st[side] = id; return 'up';
}
export const fusionOf = (souls, a, b) => { const A = souls.find(s => s.id === a), B = souls.find(s => s.id === b); return A && B && (A.with?.[b] || B.with?.[a]) || null; };
export const partnersOf = (souls, id) => souls.filter(s => s.id !== id && fusionOf(souls, s.id, id)).map(s => s.id);
