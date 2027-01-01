// WEAPON AND STONE DROPS: pure rolls (pass an rng), so a co-op server can run them.
// Weapons come from boss treasure (and the Gambler); every boss treasure also has Tidestones.
// Numbers: js/data/items.js (WEAPON, SOCKETS, PREFIX, NAMED), js/data/tidemarks.js, js/data/tidestones.js, js/data/oranges.js (who drops what).
import { RAR, SLOTS, PREFIX, NAMED, WEAPON, WEAPON_KIND, TWO_HANDED, weaponNamesFor } from '../data/items.js';
import { rollMarks } from '../data/tidemarks.js';
import { BOSS_TABLES, BOSS_COLORS, BETTER, ORANGE_RULE, LAND_ORANGES, LAND_RULE } from '../data/oranges.js';
import { FIRST_SWORDS } from '../data/firstSwords.js';
import { rollTidestone } from '../data/tidestones.js';
import { fitSockets } from './stoneRules.js';
import { NEW } from '../data/newLooks.js';   // noStones

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
export function rollRarity(rng, legendary = .02) {
  const r = rng(); if (r >= 1 - legendary) return 'legendary';
  return r < .5 ? 'common' : r < .8 ? 'magic' : r < .94 ? 'rare' : 'epic';
}
const damageOf = (rar, lv, two) => Math.round((WEAPON.damage.base + Math.max(1, lv) * WEAPON.damage.perLevel) * RAR[rar].m * (two ? WEAPON.damage.twoHand : 1));
// A weapon of one of `kinds` (the class's weapon kinds; any weapon if none). level = drop level (the boss's enemy level, js/scaling.js).
// Orange = one of the one-of-a-kind weapons this class can hold; a class without one gets a fine plain one with the same number of Tidemarks.
export function makeWeapon(rng, { rar, kinds, level = 1, legendary } = {}) {
  rar = rar || rollRarity(rng, legendary);
  if (rar === 'legendary') { const mine = orangesFor(kinds); if (mine.length) return namedWeapon(pick(rng, mine), level, rng); }
  const base = pick(rng, weaponNamesFor(kinds)), two = TWO_HANDED.includes(base), lv = Math.max(1, level), S = WEAPON.speed;
  const as = Math.round(((S[WEAPON_KIND[base]] || 0) + (two ? S.twoHand : 0) + (S.byRarity[rar] || 0)) * 100) / 100;
  // ilvl = item level (the level it dropped at: the boss's level since level scaling); shown in the Bag.
  const it = { name: pick(rng, PREFIX[rar] || PREFIX.common) + ' ' + base, rar, slot: 'weapon', icon: SLOTS.weapon.i, hands: two ? 2 : 1, ilvl: lv, stats: { dmg: damageOf(rar, lv, two), as }, marks: rollMarks(rng, rar) };
  return fitSockets(it);
}
// which of the plain weapons a shape-changing one looks like
const SHAPES = { sword: 'Runeblade', mace: 'Morningstar', axe: 'Battle Axe', staff: 'Moon Staff', wand: 'Ember Wand', bow: 'Recurve Bow', daggers: 'Kris', totemStaff: 'Owl Totem' };
export const orangesFor = kinds => Object.keys(NAMED).filter(id => !NAMED[id].land && (!kinds || kinds.includes(NAMED[id].kind)));
// shape = the kind of weapon for one that comes in any (the Redmoon ones): what the hero fights with
export function namedWeapon(id, level = 1, rng = Math.random, shape = 'sword') {
  const { kind: own, as, land, ...d } = NAMED[id], kind = own === 'any' ? shape : own; if (own === 'any') { d.shape = SHAPES[kind] || SHAPES.sword; d.hands = TWO_HANDED.includes(d.shape) ? 2 : 1; } const lv = Math.max(1, level);
  return fitSockets({ ...d, id, ilvl: lv, stats: { dmg: damageOf(d.rar, lv, d.hands === 2), as: Math.round(((WEAPON.speed[kind] || 0) + WEAPON.speed.byRarity[d.rar] + as) * 100) / 100 }, marks: rollMarks(rng, d.rar) });
}

// What a boss can drop, with real chances for this hero (the Bag and the boss door show it). book = hero.loot[boss], what is counted so far.
export function bossTable(boss, kinds, book, run) {
  const colors = { ...BOSS_COLORS }, up = Math.min(BETTER.most, (run?.kills || 0) * BETTER.perKill + (run && !run.died ? BETTER.flawless : 0));
  colors.magic -= up; colors.rare += up * .6; colors.epic += up * .4;
  const mine = (BOSS_TABLES[boss]?.oranges || []).filter(id => !kinds || kinds.includes(NAMED[id].kind));
  return { colors, oranges: mine.map(id => { const dry = book?.dry?.[id] || 0; return { id, name: NAMED[id].name, chance: dry + 1 >= ORANGE_RULE.sure ? 1 : ORANGE_RULE.chance, left: ORANGE_RULE.sure - dry }; }) };
}
// Everything a boss treasure holds besides gold and eggs: { gear: [weapons], stones: [{stone, rank, key}] }.
// Three cards: a weapon and two Tidestones. A fourth only for one of his oranges. run = { kills, died }: better colors, never more cards.
// book (hero.loot[boss]) counts the wins and how long each orange has stayed away; it is changed here.
export function bossLoot(rng, { kinds, level, run, boss, book = {} }) {
  const table = bossTable(boss, kinds, book, run); let r = rng(), rar = 'magic';
  for (const [k, w] of Object.entries(table.colors)) { if (r < w) { rar = k; break; } r -= w; }
  const gear = [makeWeapon(rng, { rar, kinds, level })];
  book.wins = (book.wins || 0) + 1; book.dry ??= {};
  for (const o of table.oranges) {
    if (gear.length < 2 && rng() < o.chance) { gear.push(namedWeapon(o.id, level, rng)); book.dry[o.id] = 0; } else book.dry[o.id] = (book.dry[o.id] || 0) + 1;
  }
  return { gear, stones: NEW.noStones ? [] : [0, 1].map(() => rollTidestone(rng, { source: 'boss' })) };
}
// One of a land's own weapons after a win over its boss (js/data/oranges.js LAND_ORANGES). book = hero.loot[boss]: how long it has stayed away.
export function landOrange(land, boss, { kinds, level, book = {}, sure = false, rng = Math.random }) {
  const id = LAND_ORANGES[land]?.[boss]; if (!id) return null; book.dry ??= {}; const dry = book.dry[id] || 0;
  if (!sure && dry + 1 < LAND_RULE.sure && rng() >= LAND_RULE.chance) { book.dry[id] = dry + 1; return null; } book.dry[id] = 0; return namedWeapon(id, level, rng, kinds?.[0]);
}
// A sword with one place in the world, given once for every hero (js/data/firstSwords.js). from = who or what gives it; hero.swords remembers it. null = none here, he has had it, or his class can't hold a sword.
export function firstSword(from, hero, { kinds, level = 1, rng = Math.random } = {}) {
  const row = FIRST_SWORDS[from]; if (!row || !hero || hero.swords?.[from] || kinds && !kinds.includes('sword')) return null; (hero.swords ??= {})[from] = 1;
  const [name, rar] = row, two = TWO_HANDED.includes(name), S = WEAPON.speed;
  return fitSockets({ name, rar, slot: 'weapon', icon: SLOTS.weapon.i, hands: two ? 2 : 1, bare: true, ilvl: Math.max(1, level), stats: { dmg: damageOf(rar, level, two), as: Math.round((S.sword + (two ? S.twoHand : 0) + (S.byRarity[rar] || 0)) * 100) / 100 }, marks: rollMarks(rng, rar) });
}
