// Proposed Garden service (existing BUILDINGS.garden). All state/transactions are
// account-owned and host validated; no UI, save migration or zone pieces in this pass.
export const FARM_RULES = {
  townBuildingId: 'garden',
  plots: { rows: 2, columns: 2 }, // four reusable cells, free at first Garden visit
  growthClock: 'activeAdventureSeconds', // seconds accrued by host while participating in expeditions/orchard
  offlineGrowth: false,
  matureNeverExpires: true,
  wateringRequired: false,
  plantingSeedsPerPlot: 1,
  seedsReturnedPerHarvest: 1,
  seedGrantOnUnlock: 2,
  repeatClearSeedGrant: 1, // for each eligible unlocked crop native to that completed area
  recoverySeedGrant: 1, // if no seeds AND no planted plots of an unlocked crop
  materialStorage: 'account',
  starterCropIds: ['sunapple', 'honeybell'],
  cropMaterialsSellable: false, // excludes gold loops, trading and gear salvage
};

// Keys are stable resource IDs; seeds use the crop ID in a separate seed inventory.
export const FARM_MATERIALS = {
  sunappleFruit: { name: 'Sunapple Fruit' },
  honeybellNectar: { name: 'Honeybell Nectar' },
  rosePetal: { name: 'Roseblossom Petal' },
  seafoamFrond: { name: 'Seafoam Frond' },
  frostMintLeaf: { name: 'Frostmint Leaf' },
  gloamCap: { name: 'Gloamcap' },
};

export const FARM_CROPS = {
  sunapple: {
    name: 'Sunapple', growthSeconds: 240, gardenTier: 0,
    unlock: { event: 'firstGardenVisit' },
    seedSource: { event: 'orchardClear' },
    harvest: { sunappleFruit: 2 },
  },
  honeybell: {
    name: 'Honeybell', growthSeconds: 300, gardenTier: 0,
    unlock: { event: 'firstGardenVisit' },
    seedSource: { event: 'orchardClear' },
    harvest: { honeybellNectar: 2 },
  },
  roseblossom: {
    name: 'Roseblossom', growthSeconds: 360, gardenTier: 1,
    unlock: { event: 'gardenTierReached', tier: 1 },
    seedSource: { event: 'orchardClear' },
    harvest: { rosePetal: 2 },
  },
  seafoam: {
    name: 'Seafoam Kelp', growthSeconds: 480, gardenTier: 1,
    unlock: { event: 'zoneFirstClear', zone: 'drownedKeep' },
    seedSource: { event: 'zoneBossClear', zone: 'drownedKeep' },
    harvest: { seafoamFrond: 2 },
  },
  frostMint: {
    name: 'Frostmint', growthSeconds: 600, gardenTier: 0,
    unlock: { event: 'zoneFirstClear', zone: 'iceCaverns' },
    seedSource: { event: 'zoneBossClear', zone: 'iceCaverns' },
    harvest: { frostMintLeaf: 2 },
  },
  gloamcap: {
    name: 'Gloamcap', growthSeconds: 720, gardenTier: 1,
    // Proposed habitat; bind this stable zone id to actual Gloam boss/zone when implemented.
    unlock: { event: 'zoneFirstClear', zone: 'gloamCaves' },
    seedSource: { event: 'zoneBossClear', zone: 'gloamCaves' },
    harvest: { gloamCap: 2 },
  },
};

// Recipes use harvest resources only, never new stats/gear or paid currency.
// Regular potion/dye/heart/greeting reference their existing systems.
export const FARM_RECIPES = {
  feedSunapple: {
    name: 'Feed a Sunapple', service: 'sanctuary', materials: { sunappleFruit: 1 },
    reward: { type: 'petHeart', amount: 1 }, // same as feeding a found fruit
    target: 'ownedPet',
  },
  honeybellBiscuit: {
    name: 'Honeybell Biscuit', service: 'kitchen', materials: { honeybellNectar: 1, sunappleFruit: 1 },
    reward: { type: 'petHeart', amount: 1 }, target: 'ownedPet',
    animation: 'happyPet', // visual treatment, not increased bond gain
  },
  roseDye: {
    name: 'Press Roseblossom Dye', service: 'atelier', materials: { rosePetal: 2 },
    reward: { type: 'dyeUnlock', id: 'appleRose' },
  },
  seafoamDye: {
    name: 'Brew Seafoam Dye', service: 'atelier', materials: { seafoamFrond: 2 },
    reward: { type: 'dyeUnlock', id: 'seafoam' },
  },
  winterTonic: {
    name: 'Brew Frostmint Potion', service: 'kitchen', materials: { frostMintLeaf: 2 },
    reward: { type: 'existingHealthPotion', amount: 1 }, target: 'activeHero',
    // Existing potion capacity; same key, 40% heal and cooldown as drink().
    onlyIfPotionCountBelow: 5,
  },
  gloamDye: {
    name: 'Press Gloamcap Dye', service: 'atelier', materials: { gloamCap: 2 },
    reward: { type: 'dyeUnlock', id: 'mushroomPink' },
  },
};
