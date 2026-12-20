// WEAPON AND STONE DROPS: pure rolls (pass an rng), so a co-op server can run them.
// Weapons come from boss treasure (and the Gambler); every boss treasure also has 1-2 Tidestones.
// Numbers: js/data/items.js (WEAPON, SOCKETS, PREFIX), js/data/tidestones.js (rollTidestone, BOSS_STONES), js/data/treasure.js (TREASURE).
import { RAR, SLOTS, PREFIX, NAMED, WEAPON, WEAPON_KIND, TWO_HANDED, weaponNamesFor } from '../data/items.js';
import { TREASURE } from '../data/treasure.js';
import { rollTidestone, BOSS_STONES } from '../data/tidestones.js';
import { fitSockets } from './stoneRules.js';

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
export function rollRarity(rng, legendary = .02) {
  const r = rng(); if (r >= 1 - legendary) return 'legendary';
  return r < .5 ? 'common' : r < .8 ? 'magic' : r < .94 ? 'rare' : 'epic';
}
// A weapon of one of `kinds` (the class's weapon kinds; any weapon if none). level = drop level (the boss's enemy level, js/scaling.js).
export function makeWeapon(rng, { rar, kinds, level = 1, legendary } = {}) {
  rar = rar || rollRarity(rng, legendary);
  const base = pick(rng, weaponNamesFor(kinds)), two = TWO_HANDED.includes(base), lv = Math.max(1, level);
  const D = WEAPON.damage, S = WEAPON.speed;
  const dmg = Math.round((D.base + lv * D.perLevel) * RAR[rar].m * (two ? D.twoHand : 1));
  const as = Math.round(((S[WEAPON_KIND[base]] || 0) + (two ? S.twoHand : 0) + (S.byRarity[rar] || 0)) * 100) / 100;
  // ilvl = item level (the level it dropped at: the boss's level since level scaling); shown nowhere yet.
  const it = { name: pick(rng, PREFIX[rar] || PREFIX.common) + ' ' + base, rar, slot: 'weapon', icon: SLOTS.weapon.i, hands: two ? 2 : 1, ilvl: lv, stats: { dmg, as } };
  return fitSockets(it);
}
export function namedWeapon(id) { const d = NAMED[id]; return fitSockets({ ...d, stats: { ...d.stats } }); }

// Everything a boss treasure holds besides gold and eggs: { gear: [weapons], stones: [{stone, rank, key}] }.
// run = { kills, died }; the same rules as before the redesign, but every piece is a weapon for the hero's class.
export function bossLoot(rng, { kinds, level, legendary, run }) {
  const extra = Math.min(TREASURE.maxBonusGear, Math.floor((run?.kills || 0) / TREASURE.killsPerGear)) + (run?.died ? 0 : TREASURE.flawlessGear);
  const gear = [namedWeapon('lastWatch'), makeWeapon(rng, { rar: rng() < TREASURE.epicChance ? 'epic' : 'rare', kinds, level }),
    ...Array.from({ length: extra }, () => makeWeapon(rng, { kinds, level, legendary }))];
  const n = BOSS_STONES.min + Math.floor(rng() * (BOSS_STONES.max - BOSS_STONES.min + 1));
  const stones = Array.from({ length: n }, () => rollTidestone(rng, { source: 'boss' }));
  return { gear, stones };
}
