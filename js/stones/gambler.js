// THE GAMBLER (rules only, no screen yet): spend Boss Sigils to spin for a weapon of your class or a Tidestone.
// Numbers in js/data/gambler.js (GAMBLER: costBySlot, odds with pity, stoneRanks). Pure: pass the rng, a co-op server can run it.
// gamble(hero, 'weapon' | 'stone', rng, { kinds, level }) -> { item }   (SCALING: level defaults to the hero's level) (a weapon, added to hero.overflow so it waits like treasure)
//   or { stone } (added to the stone pouch) or { error }.
import { GAMBLER } from '../data/gambler.js';
import { rollTidestone } from '../data/tidestones.js';
import { makeWeapon } from './weaponDrops.js';
import { giveStone } from './stoneRules.js';

export function weighted(rng, weights) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0); let r = rng() * total;
  for (const [k, w] of Object.entries(weights)) { if (r < w) return k; r -= w; }
  return Object.keys(weights)[0];
}
export function gamble(hero, what, rng = Math.random, { kinds, level = hero?.lvl || 1 } = {}) {   // SCALING: weapons roll at the hero's level (was 1)
  const cost = GAMBLER.costBySlot[what]; if (!cost) return { error: 'The Gambler only spins weapons and Tidestones' };
  if ((hero.currency?.bossSigils || 0) < cost) return { error: `You need ${cost} Boss Sigils` };
  hero.currency.bossSigils -= cost;
  if (what === 'stone') {
    const odds = GAMBLER.stoneRanks; let r = rng(), rank = 1;
    for (let i = 0; i < odds.length; i++) { if (r < odds[i]) { rank = i + 1; break; } r -= odds[i]; }
    const s = rollTidestone(rng, { rank }); giveStone(hero, s); return { stone: s };
  }
  hero.gambler ??= { misses: 0 };
  const row = GAMBLER.odds.find(o => hero.gambler.misses >= o.misses) || GAMBLER.odds[GAMBLER.odds.length - 1];
  const rar = weighted(rng, row.weights);
  const min = GAMBLER.rarityOrder.indexOf(GAMBLER.pity.minimum);
  hero.gambler.misses = GAMBLER.rarityOrder.indexOf(rar) >= min ? 0 : hero.gambler.misses + 1;
  const item = makeWeapon(rng, { rar, kinds, level }); (hero.overflow ??= []).push(item);
  return { item };
}
