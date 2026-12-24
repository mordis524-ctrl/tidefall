// RARES: pure rules (pass an rng), so a co-op server can run them. No three.js, no DOM.
import { RARE_RULES as K, RARE_TITLES } from '../data/rares.js';

// Is this spawn a rare? The rare roll comes before the elite roll, so one spawn is never both.
// force: ?rare (every normal spawn is a rare). off: ?elite alone (every spawn an elite, so no rares).
export function rollRare(rng, { force = false, off = false, chance = K.chance } = {}) {
  if (force) return true;
  if (off) return false;
  return rng() < chance;
}
// Can enemy e become a rare? Not a boss, not a Lab dummy, not already an elite or a rare.
export const canBeRare = e => !!e && !e.def?.boss && !e.lab && !e.elite && !e.rare;

// Turn an enemy's numbers into a rare's (mutates e: e.max, e.hp, e.def.dmg, e.def.xp, e.def.name).
export function applyRareStats(e) {
  e.def.name = `Rare ${RARE_TITLES[e.type] || e.def.name}`;
  e.max = e.hp = Math.round(e.max * K.hp * (e.def.eliteHp || 1)/* LAND: already tough */);
  e.def.dmg = Math.round(e.def.dmg * K.dmg);
  e.def.xp = Math.round((e.def.xp ?? 12) * K.xp);
  return e;
}

// What a rare drops: { stone: true/false, weapon: rarity key or null, coins: extra coin drops }.
export function rollRareLoot(rng) {
  const stone = rng() < K.stone;
  let weapon = null;
  if (rng() < K.weaponChance) {
    const w = K.weaponRarity, total = Object.values(w).reduce((a, b) => a + b, 0);
    let r = rng() * total;
    for (const [rar, n] of Object.entries(w)) { r -= n; if (r < 0) { weapon = rar; break; } }
    weapon = weapon || Object.keys(w)[0];
  }
  return { stone, weapon, coins: Math.max(0, K.gold - 1) };
}
