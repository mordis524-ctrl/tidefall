// TIDESTONES: the 12 starter stones, one effect each, ranks I to V (docs/design/REDESIGN.md "Weapons and Tidestones").
// Change numbers here; the Bag, the Stonecutter, tooltips and combat all read them.
//   val   = the effect's number at rank I..V (percent values are fractions: .06 = 6%)
//   color = the gem's own color; the frame color comes from the rank's rarity (RANK_RARITY)
//   icon  = the drawn glyph inside the gem (a name from js/ui/icons.js)
//   kind  = which system reads it: 'stat' (added to the hero's stats in js/equip.js gearStats) or 'hit' (on-hit, js/stones/stoneCombat.js)
// A pouch or socket holds a stone as a key 'ember:1' (id:rank). Pure data + small helpers: no DOM, no 3D.
export const STONES = {
  ember:   { name: 'Ember',   color: '#ff7a2e', icon: 'flame', kind: 'hit',  val: [.06, .09, .12, .15, .18],
    text: v => `Hits set enemies burning for ${pct(v)} of the hit as fire over 2 s` },
  frost:   { name: 'Frost',   color: '#7fd8ff', icon: 'snowflake', kind: 'hit',  val: [.12, .16, .2, .25, .3],
    text: v => `Hits slow enemies by ${pct(v)} for 2 s` },
  storm:   { name: 'Storm',   color: '#b48cff', icon: 'bolt', kind: 'hit',  val: [.08, .11, .14, .17, .2], jumps: [2, 2, 3, 3, 4],
    text: (v, r) => `${pct(v)} chance on hit: lightning jumps to ${STONES.storm.jumps[r - 1]} nearby enemies for half the hit` },
  venom:   { name: 'Venom',   color: '#79e05a', icon: 'drop', kind: 'hit',  val: [.08, .11, .14, .17, .2],
    text: v => `Hits poison enemies for ${pct(v)} of the hit over 4 s` },
  tide:    { name: 'Tide',    color: '#3fb6d8', icon: 'wave', kind: 'stat', stat: 'hp',   val: [30, 60, 100, 150, 220],
    text: v => `+${v} health` },
  bulwark: { name: 'Bulwark', color: '#c9a77a', icon: 'shield', kind: 'stat', stat: 'def',  val: [.04, .07, .1, .14, .18],
    text: v => `Take ${pct(v)} less damage` },
  swift:   { name: 'Swift',   color: '#9ef0c8', icon: 'wing', kind: 'stat', stat: 'ms',   val: [.04, .06, .08, .11, .14],
    text: v => `+${pct(v)} move speed` },
  fury:    { name: 'Fury',    color: '#ff4f6a', icon: 'claws', kind: 'stat', stat: 'crit', val: [.06, .09, .12, .16, .2],
    text: v => `+${pct(v)} crit chance` },
  leech:   { name: 'Leech',   color: '#d8325a', icon: 'fangHeart', kind: 'hit',  val: [.015, .025, .035, .045, .06],
    text: v => `Heal ${pct(v)} of the damage you deal` },
  echo:    { name: 'Echo',    color: '#e3d6ff', icon: 'echo', kind: 'stat', stat: 'cdr',  val: [.05, .07, .1, .13, .16],
    text: v => `Skills recharge ${pct(v)} faster` },
  gold:    { name: 'Gold',    color: '#ffd04a', icon: 'coin', kind: 'stat', stat: 'gold', val: [.1, .16, .24, .33, .45],
    text: v => `+${pct(v)} gold found` },
  bloom:   { name: 'Bloom',   color: '#ff9ad5', icon: 'flower', kind: 'stat', stat: 'heal', val: [.08, .12, .17, .23, .3],
    text: v => `+${pct(v)} healing received` },
};
export const STONE_ORDER = Object.keys(STONES);
export const MAX_RANK = 5;
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
// Rank sets the frame color (rarity keys from js/data/items.js RAR): I common ... V epic purple.
export const RANK_RARITY = ['', 'common', 'magic', 'rare', 'legendary', 'named'];
// The Stonecutter: how many stones of one rank make one of the next rank.
export const COMBINE_COUNT = 3;
// The same stone again on one weapon counts for less: the first in full, then 60%, 35%, 20%. Mixing wins, and words need a mix.
export const REPEAT = [1, .6, .35, .2];
// THE SONG: now and then a cut rings, and the stone comes out one rank higher still, or one stone comes back. Never a failure.
export const SONG = { chance: 1 / 8, sure: 12, higher: .5 };
export const LIMITS = { def: .5, cdr: .35, frost: .8 };

const pct = v => (Math.round(v * 1000) / 10) + '%';
export const stoneKey = (id, rank) => id + ':' + rank;
export function parseKey(key) { const [id, r] = String(key).split(':'); return STONES[id] ? { id, rank: Math.min(MAX_RANK, Math.max(1, +r || 1)) } : null; }
export const stoneValue = (id, rank) => STONES[id].val[rank - 1];
export const stoneName = (id, rank) => `${STONES[id].name} Stone ${ROMAN[rank]}`;
export const stoneText = (id, rank) => STONES[id].text(stoneValue(id, rank), rank);
// A stone as a card / tooltip item: { stone, rank, key, name, rar, slot:'stone' }.
export const stoneItem = (id, rank) => ({ stone: id, rank, key: stoneKey(id, rank), name: stoneName(id, rank), rar: RANK_RARITY[rank], slot: 'stone', icon: STONES[id].icon, label: 'Tidestone · Rank ' + ROMAN[rank] });

// DROPS. rollTidestone(rng, opts) -> { stone, rank, key }.
//   rng: a function returning 0..1 (pass the game's rng so co-op can run it on a server).
//   opts.source: 'boss' (default) or 'elite'; opts.rank forces a rank; opts.only = list of stone ids to pick from.
// Elites (another helper) call rollTidestone(rng, { source: 'elite' }) about 1 kill in 4, then giveStone(hero, s) from js/stones/stoneRules.js.
export const DROP_RANKS = {
  boss:  [.7, .25, .05, 0, 0],   // chance of rank I, II, III, IV, V
  elite: [.85, .15, 0, 0, 0],
};
export function rollTidestone(rng = Math.random, opts = {}) {
  const ids = (opts.only || STONE_ORDER).filter(id => STONES[id]);
  const id = ids[Math.floor(rng() * ids.length)] || 'ember';
  let rank = opts.rank;
  if (!rank) {
    const odds = DROP_RANKS[opts.source] || DROP_RANKS.boss; let r = rng(); rank = 1;
    for (let i = 0; i < odds.length; i++) { if (r < odds[i]) { rank = i + 1; break; } r -= odds[i]; }
  }
  rank = Math.min(MAX_RANK, Math.max(1, rank));
  return { stone: id, rank, key: stoneKey(id, rank) };
}
