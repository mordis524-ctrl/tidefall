// THE TREASURE CHEST'S COLORS, for every chest in the game (js/chestStage.js, js/fx/lootChest.js). The model from Meshy is bright pink and gold; the owner (Dec 27): "not to be bright pink anymore".
// Its own picture is repainted once when it is loaded: whatever is pink takes `wood`, whatever is golden takes `metal`, dark to light, so grain and rivets stay. Another land may give its chests other colors one day.
export const CHEST_PAINT = {
  wood: ['#1d1218', '#4a2c26', '#8a5a3c', '#c08a58'],          // dark walnut
  metal: ['#3d2813', '#8a6228', '#cf9f48', '#ffe6a4'],         // old brass
  gem: '#3df0d8',
  glow: [.35, 1.35, 1.25], ring: [.55, 2.0, 1.8],          // the soft light around a closed one (brighter than white = it shines)
};
// THE THREE SCULPTED CHESTS (switch `newChests`, js/fx/sculptChest.js): ChatGPT sculpted them, Claude cleaned them up (Dec 31). One wood, one brass, one light, in three rungs, so a player knows from far away what he has found:
//   traveler = the hidden ones out in the land     sunken = wherever the sea got in     grand = rare and guarded, keep it special (never for a boss: bosses drop their loot)
// size = width, depth, height in meters. hinge = where the lid turns, in meters [x, y, z], front = +z. tint = over the whole picture, so the walnut stays walnut in the evening sun (white = as sculpted). gem = how much the Grand's glass shines by itself. pool = the light inside an open one. open = how far the lid goes back (it clears the box up to 1.92)
export const SCULPTED = {
  folder: 'assets/models/chests/', picture: 'chests.webp', tint: '#d6c8cf', gem: .5, pool: [.2, 1.6, 1.42], open: 1.88,
  kinds: {
    traveler: { size: [1.1, .7, .8], hinge: [-.00137, .47628, -.32993] },
    sunken: { size: [1.3, .8, .9], hinge: [.01863, .4518, -.37943] },
    grand: { size: [1.8, 1.1, 1.3], hinge: [0, .61892, -.52487] },
  },
};
