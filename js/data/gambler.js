// Pass 6 proposal only. No game wiring. Gear keys and display data come from items.js.
import { RAR, SLOTS, NAMED } from './items.js';

export const BOSS_SIGILS = {
  id: 'bossSigil', name: 'Boss Sigil', scope: 'account', expires: false,
  earn: { firstBossKill: 5, repeatBossKill: 2, noDeathsBonus: 1, fastClearBonus: 0 },
  firstKillScope: 'bossIdPerAccount', awardOncePer: 'expeditionClearId'
};

export const GAMBLER = {
  id: 'townGambler', name: 'Merry Copperluck', currency: BOSS_SIGILS.id,
  costBySlot: { weapon: 5, head: 3, chest: 5, shoulders: 3, hands: 2, legs: 4, feet: 2, ring: 3, ear: 3, off: 4 },
  rarityOrder: Object.keys(RAR),
  namedPolicy: 'bossDropsOnly',
  pity: { minimum: 'rare', guaranteeAfterMisses: 4, scope: 'account', sharedAcrossSlots: true },
  odds: [
    { misses: 4, weights: { common: 0, magic: 0, rare: 95, epic: 4, legendary: 1, named: 0 } },
    { misses: 0, weights: { common: 44, magic: 36, rare: 15, epic: 4, legendary: 1, named: 0 } }
  ],
  spinSeconds: 3.2, skipAllowed: true
};

// Immutable snapshot of the already-awarded reward ledger, shown by rank.
// Named drops are never reminted by the presentation.
export const TREASURE_REVEAL = {
  chestId: 'expeditionTreasure', rarityOrder: GAMBLER.rarityOrder,
  introSeconds: 0.55, lidSeconds: 0.5, rewardSeconds: 0.65,
  rareRewardSeconds: 1.0, finalRewardSeconds: 1.35, minSummarySeconds: 0,
  glowByRarity: Object.fromEntries(Object.entries(RAR).map(([id,r]) => [id,r.c])),
  currencySound: 'coin', chestSound: 'victory',
  soundByRarity: { common: 'loot', magic: 'loot', rare: 'lootRare', epic: 'lootRare', legendary: 'lootRare', named: 'lootRare' },
  signatureLootId: 'lastWatch', skipAllowed: true
};

// Read-only labels for the individual slot cards; consume the existing name pools.
export const GAMBLER_SLOTS = Object.entries(SLOTS).map(([id,slot]) => ({
  id, name: slot.n, icon: slot.i, names: slot.names, cost: GAMBLER.costBySlot[id]
}));
export const BOSS_REWARD_EXAMPLE = { id: TREASURE_REVEAL.signatureLootId, ...NAMED.lastWatch };
