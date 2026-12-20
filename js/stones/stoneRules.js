// TIDESTONE RULES: the stone pouch, sockets, combining and stonewords. Pure game rules (no DOM, no 3D),
// so a future co-op server can run them too. Numbers live in js/data/tidestones.js and js/data/stonewords.js.
//   hero.stones = { pouch: { 'ember:1': 2, ... }, words: ['thunderspin', ...] (stonewords this hero has found) }
//   weapon.sockets = number of sockets; weapon.stones = [key or null, ...] (one entry per socket, in order)
import { STONES, STONE_ORDER, MAX_RANK, COMBINE_COUNT, stoneKey, parseKey, stoneValue } from '../data/tidestones.js';
import { STONEWORDS } from '../data/stonewords.js';
import { SOCKETS } from '../data/items.js';

export function ensureStones(h) {
  h.stones ??= {}; h.stones.pouch ??= {}; h.stones.words ??= [];
  return h.stones;
}
// Give a weapon its sockets (by rarity, or the named weapon's own count) and an empty socket list. Safe to call again.
export function fitSockets(it) {
  if (!it || it.slot !== 'weapon') return it;
  if (!(it.sockets > 0)) it.sockets = SOCKETS[it.rar] || 1;
  const s = Array.isArray(it.stones) ? it.stones : [];
  it.stones = Array.from({ length: it.sockets }, (_, i) => (parseKey(s[i]) ? s[i] : null));
  return it;
}

// ---- pouch ----
export function giveStone(h, s, n = 1) {
  const key = typeof s === 'string' ? s : stoneKey(s.stone, s.rank);
  if (!parseKey(key)) return null;
  const p = ensureStones(h).pouch; p[key] = (p[key] || 0) + n; return key;
}
export function takeStone(h, key, n = 1) {
  const p = ensureStones(h).pouch; if ((p[key] || 0) < n) return false;
  p[key] -= n; if (!p[key]) delete p[key]; return true;
}
// Pouch as a sorted list: stone order, then highest rank first. [{ key, id, rank, n }]
export function pouchList(h) {
  return Object.entries(ensureStones(h).pouch).filter(([k, n]) => n > 0 && parseKey(k))
    .map(([key, n]) => ({ key, n, ...parseKey(key) }))
    .sort((a, b) => STONE_ORDER.indexOf(a.id) - STONE_ORDER.indexOf(b.id) || b.rank - a.rank);
}
export const pouchCount = h => Object.values(ensureStones(h).pouch).reduce((a, b) => a + b, 0);

// ---- sockets ----
// Put a stone from the pouch into a weapon socket (the first empty one, or `index`). Returns the socket index or -1.
// A stone already in that socket goes back to the pouch.
export function socketStone(h, weapon, key, index) {
  if (!weapon) return -1; fitSockets(weapon);
  const i = index ?? weapon.stones.findIndex(s => !s);
  if (i < 0 || i >= weapon.sockets || !takeStone(h, key)) return -1;
  if (weapon.stones[i]) giveStone(h, weapon.stones[i]);
  weapon.stones[i] = key; return i;
}
export function unsocket(h, weapon, index) {
  const key = weapon?.stones?.[index]; if (!key) return null;
  weapon.stones[index] = null; giveStone(h, key); return key;
}
// Stones move with you when you swap weapons: the old weapon's stones fill the new one's sockets in order; extras go to the pouch.
export function moveStones(h, from, to) {
  if (!from?.stones) return;
  const keys = from.stones.filter(Boolean); from.stones = from.stones.map(() => null);
  if (to) fitSockets(to);
  for (const key of keys) { const i = to ? to.stones.findIndex(s => !s) : -1; if (i >= 0) to.stones[i] = key; else giveStone(h, key); }
}

// ---- the Stonecutter ----
// Combine COMBINE_COUNT stones of one rank into one of the next rank. Returns the new key or null.
export function canCombine(h, key) { const s = parseKey(key); return !!s && s.rank < MAX_RANK && (ensureStones(h).pouch[key] || 0) >= COMBINE_COUNT; }
export function combine(h, key) {
  if (!canCombine(h, key)) return null;
  const s = parseKey(key); takeStone(h, key, COMBINE_COUNT); return giveStone(h, stoneKey(s.id, s.rank + 1));
}

// ---- effects ----
// Everything the socketed stones add up to. Stat stones: hp, def, ms, crit, cdr, gold, heal.
// On-hit stones: ember, frost, venom, leech (fractions) and storm (chance) + stormJumps.
export function stoneStats(weapon) {
  const t = { hp: 0, def: 0, ms: 0, crit: 0, cdr: 0, gold: 0, heal: 0, ember: 0, frost: 0, storm: 0, stormJumps: 0, venom: 0, leech: 0 };
  for (const key of weapon?.stones || []) {
    const s = parseKey(key); if (!s) continue;
    const d = STONES[s.id], v = stoneValue(s.id, s.rank);
    if (d.kind === 'stat') t[d.stat] += v; else t[s.id] += v;
    if (s.id === 'storm') t.stormJumps = Math.max(t.stormJumps, d.jumps[s.rank - 1]);
  }
  t.def = Math.min(.6, t.def); t.cdr = Math.min(.6, t.cdr); t.frost = Math.min(.8, t.frost);
  return t;
}
// The stoneword this weapon spells, or null: exact socket count, every socket filled, stones in order (any rank).
export function activeStoneword(weapon) {
  const st = weapon?.stones; if (!st?.length || st.length !== (weapon.sockets ?? st.length) || st.some(s => !s)) return null;
  const ids = st.map(k => parseKey(k)?.id);
  for (const [id, w] of Object.entries(STONEWORDS))
    if (w.stones.length === ids.length && w.stones.every((s, i) => s === ids[i])) return id;
  return null;
}
// Mark a stoneword as found. Returns true the first time (the UI plays the fanfare).
export function discover(h, id) {
  const w = ensureStones(h).words; if (!id || w.includes(id)) return false;
  w.push(id); return true;
}
