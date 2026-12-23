// ONE-TIME SAVE CONVERSION for the Tidestones redesign (versioned: hero.stonesVersion).
// Called for every hero from fillDefaults in js/save.js. Safe to run again: a converted hero is skipped.
//   - Every armor, off-hand, ring and earring piece the hero owns (worn, in the Bag, or waiting in the treasure) becomes gold,
//     plus one Tidestone for each Rare-or-better piece (stone by slot, rank by rarity). Deterministic, no random rolls.
//   - Off-hand WEAPONS (dual wield) go to the Bag (or wait with the treasure if the Bag is full). Weapons are never lost.
//   - Weapons get their sockets. The new stones are set into the worn weapon's empty sockets first, so nobody logs in weaker
//     than they need to be; the rest go to the stone pouch.
//   - Weapon base = damage and attack speed only: old extra weapon stats (crit, health...) are dropped and attack speed is added.
//   - A hero with no weapon at all (new heroes too) gets a plain Common starter weapon of their class (1 socket),
//     so the first boss Tidestone has somewhere to go.
//   - Level, gold, pets, skills and everything else are untouched.
// hero.stonesNote = { gold, stones, pieces } tells the game to show a one-time "your armor was traded" message.
import { OLD_SLOTS, WEAPON, WEAPON_KIND, TWO_HANDED, RAR, OLD_M, NAMED } from '../data/items.js';
import { rollMarks } from '../data/tidemarks.js';
import { TREASURE } from '../data/treasure.js';
import { stoneKey } from '../data/tidestones.js';
import { ensureStones, fitSockets, giveStone, socketStone } from './stoneRules.js';
import { makeWeapon, namedWeapon } from './weaponDrops.js';
import { CLASSES } from '../data/classes.js';

export const STONES_VERSION = 1;
// Gold for each traded piece, by rarity key.
export const TRADE_GOLD = { common: 15, magic: 30, rare: 60, epic: 90, legendary: 150, named: 200 };
// Which Tidestone a Rare-or-better piece becomes (by its old slot; off-hands by kind) and at what rank (by rarity).
export const TRADE_STONE = { head: 'tide', chest: 'bulwark', shoulders: 'tide', hands: 'fury', legs: 'bulwark', feet: 'swift', ring: 'fury', ear: 'bloom',
  shield: 'bulwark', orb: 'echo', skull: 'ember', tome: 'bloom', off: 'bulwark' };
export const TRADE_RANK = { rare: 1, epic: 2, legendary: 3, named: 3 };

const isOld = it => !!it && it.slot !== 'weapon' && it.slot !== 'stone';
export function migrateStones(h) {
  if (!h || (h.stonesVersion || 0) >= STONES_VERSION) return h;
  ensureStones(h);
  let gold = 0, pieces = 0; const stones = [];
  const trade = it => {
    pieces++; gold += TRADE_GOLD[it.rar] ?? TRADE_GOLD.common;
    const rank = TRADE_RANK[it.rar];
    if (rank) stones.push(stoneKey(TRADE_STONE[it.slot === 'off' ? it.kind : it.slot] || TRADE_STONE[it.slot] || 'tide', rank));
  };
  h.eq ??= {}; h.inv ??= []; h.overflow ??= [];
  const homeless = [];
  for (const k of Object.keys(h.eq)) {
    if (k === 'weapon') continue;
    const it = h.eq[k]; delete h.eq[k];
    if (!it) continue;
    if (it.slot === 'weapon') homeless.push(it); else if (OLD_SLOTS.includes(it.slot) || isOld(it)) trade(it);
  }
  h.inv = h.inv.filter(it => { if (isOld(it)) { trade(it); return false; } return !!it; });
  h.overflow = h.overflow.filter(it => { if (isOld(it)) { trade(it); return false; } return !!it; });
  for (const it of homeless) (h.inv.length < TREASURE.bagSize ? h.inv : h.overflow).push(it);
  if (!h.eq.weapon && ![...h.inv, ...h.overflow].some(it => it?.slot === 'weapon'))
    h.eq.weapon = makeWeapon(() => 0, { rar: 'common', kinds: CLASSES[h.cls]?.weapons || CLASSES.warrior.weapons, level: 1 });
  for (const it of [h.eq.weapon, ...h.inv, ...h.overflow]) if (it?.slot === 'weapon') { fitSockets(it); weaponStats(it); }
  if (h.treasure?.items) h.treasure.items = h.treasure.items.filter(it => !isOld(it) || it.egg);
  h.gold = (h.gold || 0) + gold;
  let set = 0;
  for (const key of stones) { giveStone(h, key); if (h.eq.weapon && socketStone(h, h.eq.weapon, key) >= 0) set++; }
  if (pieces) h.stonesNote = { gold, stones: stones.length, set, pieces };
  h.stonesVersion = STONES_VERSION;
  return h;
}

// Keep only damage + attack speed on a weapon (named weapons keep their own numbers).
function weaponStats(it) {
  if (it.rar === 'named' || it.stats?.as !== undefined) return;
  const base = Object.keys(WEAPON_KIND).sort((a, b) => b.length - a.length).find(b => it.name === b || it.name?.endsWith(' ' + b));
  const S = WEAPON.speed, two = TWO_HANDED.includes(base);
  const as = Math.round(((S[WEAPON_KIND[base]] || 0) + (two ? S.twoHand : 0) + (S.byRarity[it.rar] || 0)) * 100) / 100;
  it.stats = { dmg: Math.round(it.stats?.dmg || 0), as };
}

// SECOND CHANGE (Tidemarks, Dec 2026; hero.marksVersion): the colors stand closer together in damage, and colored weapons get their
// Tidemarks instead. Every weapon a hero owns is changed once. it.was keeps the old damage and color, so it could be turned back.
// Last Watch was purple and is orange now: it keeps its stones, gets a fourth socket and damage for the hero's level, never less than before.
export const MARKS_VERSION = 1;
const seeded = text => { let q = 7; for (const c of text) q = (q * 31 + c.charCodeAt(0)) % 2147483647; return () => ((q = q * 16807 % 2147483647) - 1) / 2147483646; };
export function migrateMarks(h) {
  if (!h || (h.marksVersion || 0) >= MARKS_VERSION) return h;
  let n = 0;
  const change = it => {
    if (it?.slot !== 'weapon' || it.marks) return;
    const rng = seeded(it.name + (it.stats?.dmg || 0) + n++), old = { dmg: it.stats?.dmg || 0, rar: it.rar }, id = Object.keys(NAMED).find(k => NAMED[k].name === it.name);
    if (id) {
      const now = namedWeapon(id, it.ilvl || h.lvl || 1, rng);
      Object.assign(it, { ...now, sockets: Math.max(now.sockets, it.sockets || 0), stones: it.stones || [], stats: { ...now.stats, dmg: Math.max(now.stats.dmg, old.dmg) } });
    } else {
      it.stats = { ...it.stats, dmg: Math.max(1, Math.round(old.dmg * (RAR[it.rar]?.m || 1) / (OLD_M[it.rar] || 1))) };
      it.marks = rollMarks(rng, it.rar);
    }
    if (it.rar !== 'common') it.was = old;
    fitSockets(it);
  };
  for (const it of [h.eq?.weapon, ...(h.inv || []), ...(h.overflow || []), ...(h.treasure?.items || [])]) change(it);
  if (n) h.marksNote = true;   // tells the game to say it once
  h.marksVersion = MARKS_VERSION;
  return h;
}
