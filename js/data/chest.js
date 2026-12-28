// THE TREASURE CHEST'S COLORS, for every chest in the game (js/chestStage.js, js/fx/lootChest.js). The model from Meshy is bright pink and gold; the owner (Dec 27): "not to be bright pink anymore".
// Its own picture is repainted once when it is loaded: whatever is pink takes `wood`, whatever is golden takes `metal`, dark to light, so grain and rivets stay. Another land may give its chests other colors one day.
export const CHEST_PAINT = {
  wood: ['#1d1218', '#4a2c26', '#8a5a3c', '#c08a58'],          // dark walnut
  metal: ['#3d2813', '#8a6228', '#cf9f48', '#ffe6a4'],         // old brass
  gem: '#3df0d8',
  glow: [.35, 1.35, 1.25], ring: [.55, 2.0, 1.8],          // the soft light around a closed one (brighter than white = it shines)
};
