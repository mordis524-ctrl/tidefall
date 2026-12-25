// THINGS WORTH FINDING in the Dandledown: where they are, what they are called, what they pay. No circles to stand in, nothing to fetch or kill:
// you touch something, and it does something. How each one works: js/land/bloom/finds.js. at = [x, z], room = meters kept free of plants.
// loot: gold [from, to], potions, stones (random Tidestones), once per hero (hero.bloom.found).
export const FINDS = [
  { id: 'wish', name: 'The oldest clock', at: [-104, 104], room: 6, loot: { gold: [30, 45], stones: 1 } },
  { id: 'chimes', name: 'Five flowers in tune', at: [84, 66], room: 6, loot: { gold: [50, 70], stones: 2 } },
  { id: 'dial', name: 'The slow sundial', at: [38, -112], room: 7, loot: { gold: [45, 60], stones: 1, potions: 1 } },
  { id: 'mouse', name: 'The smallest front door', at: [-62, 6], room: 4, loot: { gold: [7, 7], potions: 1 } },
  { id: 'behindFalls', name: 'What the water hides', at: [67, -34], room: 3, loot: { gold: [50, 80], stones: 2, potions: 1 } },
  { id: 'swing', name: 'A swing with a view', at: [-166, 32], room: 5, loot: { gold: [20, 30] } },
  { id: 'kite', name: 'Somebody’s good kite', at: [111, 46], room: 4, loot: { gold: [60, 80], stones: 1 } },
  { id: 'mountain', name: 'The smallest mountain', at: [150, -62], room: 5, loot: { gold: [40, 55], stones: 1 } },
  { id: 'boots', name: 'Boots, extremely large', at: [-118, -150], room: 6, loot: { gold: [35, 50], potions: 2 } },
  { id: 'letters', name: 'Mail for the wind', at: [-14, -176], room: 5, loot: { gold: [40, 60], stones: 1 } },
  { id: 'bed', name: 'A bed, out here', at: [168, 38], room: 5, loot: { gold: [25, 40], potions: 1 } },
  { id: 'tea', name: 'Tea for nobody', at: [66, 104], room: 4, loot: { gold: [20, 30], potions: 2 } },
];
// SEED RIDES: take hold of a giant seed and the wind carries you over the land. from = where the seed stands, to = where it sets you down, high = meters above the line.
export const RIDES = [
  { id: 'balcony', from: [-20, 104], to: [-62, 44], high: 9, seconds: 6 },
  { id: 'brink', from: [2, -112], to: [-9, 36], high: 24, seconds: 9 },
  { id: 'top', from: [150, 40], to: [66, 34], high: 8, seconds: 6 },
  { id: 'cape', from: [-164, -14], to: [-104, 78], high: 10, seconds: 6.5 },
];
