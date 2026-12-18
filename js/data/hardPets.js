// Proposed optional mastery hunts, referenced by existing pet/variant/visual IDs.
// The ordinary hatchling acquisition, rarity, stats, shiny egg roll and evolution
// gates stay in PETS, PET_EVOLUTIONS and PET_VARIANTS. These hunts award a *look*,
// never an extra pet, combat bonus or new copy of a pet definition.
export const HARD_PET_HUNTS = {
  pip: {
    title: 'Orchard Flame', prestigeTier: 'rare', variantId: 'frostfire',
    requires: { adultUnlocked: true, uniqueClears: 8, event: 'orchardClear', activePetId: 'pip', hearts: 10 },
  },
  kip: {
    title: 'Tidekeeper', prestigeTier: 'epic', variantId: 'lagoon',
    requires: { adultUnlocked: true, uniqueClears: 8, event: 'zoneBossClear', zone: 'drownedKeep', activePetId: 'kip', uniqueClearsWithEffectiveActive: 5 },
  },
  scoop: {
    title: 'Crystal Prospector', prestigeTier: 'epic', variantId: 'jade-delver',
    requires: { adultUnlocked: true, uniqueClears: 8, event: 'zoneBossClear', zone: 'iceCaverns', activePetId: 'scoop', uniqueClearsWithEffectiveActive: 5 },
  },
  folio: {
    title: 'Living Atlas', prestigeTier: 'legendary', variantId: 'midnight-atlas',
    requires: { adultUnlocked: true, uniqueClears: 12, event: 'orchardClear', activePetId: 'folio', uniqueClearsWithEffectiveActive: 8 },
  },
};

export const HARD_PET_RULES = {
  scope: 'account',
  oneRewardPerHunt: true,
  requiresActivePetAtStartAndClear: true,
  creditedOncePer: 'eligibleClearId',
  huntReward: 'existingStandardVariantAndMasteryTitle',
  prestigeDoesNotChangeCollectionTier: true,
  combatBonus: false,
};

// Proposed REPLACEMENT for the unapproved AMETHYSTBOUND_RAVEN.acquisition
// in petEvolutions.js, not an additional or currently live roll. Keep reserved
// out of ordinary PETS/nests/Wish Tree until the owner approves migration.
export const RAVEN_HUNT_PROPOSAL = {
  petId: 'amethystboundRaven', // canonical reserved family id in petEvolutions.js
  visualId: 'raven', // existing MESHY_PETS key; not an alternative pet identity
  approved: false,
  acquisition: {
    event: 'zoneBossClear', zone: 'gloamCaves',
    chancePercent: 1, guaranteedOnEligibleClear: 50,
    scope: 'account', oncePer: 'eligibleClearId', stopsAfterOwned: true,
  },
  // Proposed level-one stats, scaled using PET_RULES just like other pets.
  // Same support budget as Folio; unique animation/appearance is the prestige.
  proposedStats: {
    hp: 50, hpPerLevel: 4,
    active: { name: 'Astral Ward', effect: 'shield', power: 20, perLevel: 1, cd: 8, range: 5 },
    passive: { name: 'Night Compass', stat: 'critChance', percent: 2 },
  },
};
