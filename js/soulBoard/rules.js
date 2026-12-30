// THE SOUL BOARD, its rules, nothing drawn and no page needed: who has joined, who comes along, which spots are filled. One state per player.
//   state = { joined: [ids], left: id | null, right: id | null, filled: { id: [true, false, true] }, memories: 4 }          plain data, goes into the save as it is
import { COSTS, SPOTS } from '../data/soulBoard.js';

export const freshBoard = () => ({ joined: [], left: null, right: null, filled: {}, memories: 0 });
export const spotsOf = (st, id) => SPOTS.map((_, i) => !!st.filled[id]?.[i]);
export const countOf = (st, id) => spotsOf(st, id).filter(Boolean).length;
export const nextCost = (st, id) => COSTS[countOf(st, id)] ?? 0;          // 0 = all three are filled
// 'ok', 'missing' (not enough memories), 'full' (this spot has one), 'unknown' (not joined)
export function canFill(st, id, spot) { if (!st.joined.includes(id) || !(spot in SPOTS)) return 'unknown'; if (spotsOf(st, id)[spot]) return 'full'; return st.memories >= nextCost(st, id) ? 'ok' : 'missing'; }
export function fill(st, id, spot) { const why = canFill(st, id, spot); if (why !== 'ok') return { ok: false, why, cost: nextCost(st, id) }; const cost = nextCost(st, id), f = spotsOf(st, id); f[spot] = true; st.filled[id] = f; st.memories -= cost; return { ok: true, cost, count: countOf(st, id) }; }
export function join(st, id) { if (st.joined.includes(id)) return false; st.joined.push(id); if (!st.left) st.left = id; else if (!st.right) st.right = id; return true; }
// Take a soul along on one side. It can't be on both: then the two change places. The same side again puts it down.
export function take(st, id, side) {
  if (!st.joined.includes(id)) return false; const other = side === 'left' ? 'right' : 'left';
  if (st[side] === id) { st[side] = null; return 'down'; } if (st[other] === id) st[other] = st[side]; st[side] = id; return 'up';
}
export const fusionOf = (souls, a, b) => { const A = souls.find(s => s.id === a), B = souls.find(s => s.id === b); return A && B && (A.with?.[b] || B.with?.[a]) || null; };
export const partnersOf = (souls, id) => souls.filter(s => s.id !== id && fusionOf(souls, s.id, id)).map(s => s.id);
