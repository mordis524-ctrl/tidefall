// TIDESTONE RULES: the stone pouch, sockets, combining and stonewords. Pure game rules (no DOM, no 3D),
// so a future co-op server can run them too. Numbers live in js/data/tidestones.js and js/data/stonewords.js.
//   hero.stones = { pouch: { 'ember:1': 2, ... }, words: ['thunderspin', ...] (stonewords this hero has found) }
//   weapon.sockets = number of sockets; weapon.stones = [key or null, ...] (one entry per socket, in order)
import { STONES, STONE_ORDER, MAX_RANK, COMBINE_COUNT, REPEAT, SONG, LIMITS, stoneKey, parseKey, stoneValue } from '../data/tidestones.js';
import { STONEWORDS } from '../data/stonewords.js';
import { SOCKETS } from '../data/items.js';
import { NEW } from '../data/newLooks.js';   // noStones, noStonewords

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
// A NEW stone for the hero: from a drop, a chest, a boss or a shop. Null while stones are out of the game. (giveStone also moves the ones he has, so it always works.)
export const dropStone = (h, s) => NEW.noStones ? null : giveStone(h, s);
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
// -> { key, song: null | 'higher' | 'back' }. The song: about 1 cut in 8, certain by the 12th without one. key = the new stone.
export function combine(h, key, rng = Math.random) {
  if (!canCombine(h, key)) return null;
  const s = parseKey(key), S = ensureStones(h); takeStone(h, key, COMBINE_COUNT);
  let song = null, rank = s.rank + 1; S.silent = (S.silent || 0) + 1;
  if (rng() < SONG.chance || S.silent >= SONG.sure) {
    S.silent = 0; song = rank < MAX_RANK && rng() < SONG.higher ? 'higher' : 'back';
    if (song === 'higher') rank++; else giveStone(h, key);
  }
  return { key: giveStone(h, stoneKey(s.id, rank)), song };
}
// BLEND: three different stones of one rank become one of the next rank. The Stonecutter shows three results, the player takes one.
// The offer is kept on the hero, so closing the window never rolls again.
export function canBlend(h, keys) {
  const l = keys.map(parseKey), p = ensureStones(h).pouch;
  return keys.length === 3 && l.every(Boolean) && new Set(l.map(s => s.id)).size === 3 && l.every(s => s.rank === l[0].rank) && l[0].rank < MAX_RANK && keys.every(k => p[k] > 0);
}
export function blend(h, keys, rng = Math.random) {
  if (ensureStones(h).offer || !canBlend(h, keys)) return null;
  const used = keys.map(k => parseKey(k).id), rank = parseKey(keys[0]).rank + 1, pool = STONE_ORDER.filter(id => !used.includes(id)), out = [];
  for (const k of keys) takeStone(h, k);
  while (out.length < 3) out.push(stoneKey(pool.splice(Math.floor(rng() * pool.length), 1)[0], rank));
  return h.stones.offer = out;
}
export function takeOffer(h, key) { const o = ensureStones(h).offer; if (!o?.includes(key)) return null; delete h.stones.offer; return giveStone(h, key); }

// ---- effects ----
// Everything the socketed stones add up to. Stat stones: hp, def, ms, crit, cdr, gold, heal.
// On-hit stones: ember, frost, venom, leech (fractions) and storm (chance) + stormJumps.
export function stoneStats(weapon) {
  const t = { hp: 0, def: 0, ms: 0, crit: 0, cdr: 0, gold: 0, heal: 0, ember: 0, frost: 0, storm: 0, stormJumps: 0, venom: 0, leech: 0 };
  // the best of a kind first, every further one counts less (REPEAT)
  if (NEW.noStones) return t;
  const list = (weapon?.stones || []).map(parseKey).filter(Boolean).sort((a, b) => b.rank - a.rank), seen = {};
  for (const s of list) {
    const d = STONES[s.id], n = seen[s.id] = (seen[s.id] || 0) + 1, v = stoneValue(s.id, s.rank) * (REPEAT[n - 1] ?? REPEAT.at(-1));
    if (d.kind === 'stat') t[d.stat] += v; else t[s.id] += v;
    if (s.id === 'storm') t.stormJumps = Math.max(t.stormJumps, d.jumps[s.rank - 1]);
  }
  for (const k in LIMITS) t[k] = Math.min(LIMITS[k], t[k]);
  return t;
}
// The stoneword this weapon spells, or null: its stones next to each other in order, anywhere in the row. One word, the longest.
// -> { id, level: its weakest stone's rank, at: first socket, count }
export function wordOn(weapon) {
  if (NEW.noStonewords) return null;          // out of the game since Dec 31, the owner's word
  const row = (weapon?.stones || []).map(k => k ? parseKey(k) : null); let best = null;
  for (const [id, w] of Object.entries(STONEWORDS)) for (let at = 0; at + w.stones.length <= row.length; at++) {
    if (!w.stones.every((s, i) => row[at + i]?.id === s)) continue;
    const level = Math.min(...w.stones.map((_, i) => row[at + i].rank));
    if (!best || w.stones.length > best.count || (w.stones.length === best.count && level > best.level)) best = { id, level, at, count: w.stones.length };
  }
  return best;
}
export const activeStoneword = weapon => wordOn(weapon)?.id || null;
// A second verse was set off for the first time: the book shows it from now on. True the first time.
export function learnVerse(h, id) { const s = ensureStones(h); s.verses ??= []; if (s.verses.includes(id)) return false; s.verses.push(id); return true; }
// Mark a stoneword as found. Returns true the first time (the UI plays the fanfare).
export function discover(h, id) {
  const w = ensureStones(h).words; if (!id || w.includes(id)) return false;
  w.push(id); return true;
}
