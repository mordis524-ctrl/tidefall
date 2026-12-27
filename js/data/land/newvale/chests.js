// THE HIDDEN CHESTS OF HALFSTORM: one behind each of the four corners nobody has to visit, one behind the water, one in the thieves' camp (the only guarded one).
// Once for every hero. gold, stones, potions as in campRules; weapon = [rarity, level] of a weapon for his class. under = on the floor of the cave there, not on the hill above it.
export const CHESTS = [
  { id: 'west', at: [-253, -90], face: 2.0, loot: { gold: [34, 46], stones: 1, potions: 1 }, weapon: ['rare', 3] },
  { id: 'north', at: [-155, -196], face: .7, loot: { gold: [60, 80], stones: 2, potions: 1 }, weapon: ['epic', 7] },
  { id: 'east', at: [205, -177], face: 3.6, loot: { gold: [50, 66], stones: 2, potions: 1 }, weapon: ['rare', 5] },
  { id: 'south', at: [224, 112], face: 4.0, loot: { gold: [30, 40], stones: 1, potions: 1 }, weapon: ['rare', 2] },
  { id: 'falls', at: [-98.4, -125.7], under: true, face: .7, loot: { gold: [44, 60], stones: 2, potions: 1 }, weapon: ['epic', 5] },
  { id: 'leader', at: [-156, -61], face: 1.7, loot: { gold: [70, 90], stones: 1, potions: 2 }, weapon: ['epic', 5] },
];
export const CHEST_WORDS = { open: 'Open the chest', tomb: 'Fight him again' };
