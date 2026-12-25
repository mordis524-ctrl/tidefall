// What stands in the distance around the Dandledown (js/land/bloom/farWorld.js). Nobody walks there. at = [x, height, z] like in the land, height 0 = the meadow by the lake,
// the sea of clouds lies at -27. shape = arch, horn, isleA, isleB, isleC (tools/atelier/bloomland/farworld.py), layers = how thick the rock's layers are.
export const ROCKS = [
  { shape: 'arch', at: [235, -8, -430], turn: -.42, size: 1.45, layers: 13 }, { shape: 'horn', at: [-250, -20, -470], turn: .3, size: 1.5, layers: 13 }, { shape: 'horn', at: [470, -30, 10], turn: 2.6, size: 1.35, layers: 13 },
  { shape: 'isleA', at: [-62, 92, -430], turn: .4, size: 1.25, layers: 6 }, { shape: 'isleC', at: [6, 118, -470], turn: 2, size: 1.2, layers: 5 }, { shape: 'isleB', at: [96, 74, -330], turn: 1, size: .95, layers: 5 }, { shape: 'isleC', at: [58, 48, -290], turn: .2, size: .8, layers: 5 },
  { shape: 'isleA', at: [330, 70, -160], turn: 1.9, size: 1.1, layers: 6 }, { shape: 'isleC', at: [262, 44, -90], turn: .7, size: 1, layers: 5 }, { shape: 'isleB', at: [-150, 60, -330], turn: 2.2, size: .9, layers: 5 },
  { shape: 'isleA', at: [120, 78, 330], turn: .9, size: 1.2, layers: 6 }, { shape: 'isleB', at: [-60, 96, 380], turn: 2.8, size: 1.3, layers: 6 }, { shape: 'arch', at: [-300, -20, 400], turn: .7, size: 1.2, layers: 13 }, { shape: 'isleC', at: [30, 60, 280], turn: 1.4, size: 1.1, layers: 5 },
];
// water off an edge: [x, height, z, width, how far it falls]
export const SPILLS = [[-46, 88, -409, 5, 130], [-88, 90, -412, 2.6, 130], [101, 70, -316, 3, 110], [268, 150, -388, 9, 190], [318, 66, -138, 4.4, 110], [105, 74, 308, 5, 110]];
// dandelions as large as hills, and a few on the islands: [x, foot, z, height, radius of the head, which picture]
export const COLOSSI = [
  [-265, -40, -150, 205, 40, 0], [-335, -40, -40, 235, 47, 1], [-215, -40, -300, 168, 31, 1], [-300, -40, 90, 190, 38, 0], [-410, -40, -260, 262, 52, 0], [-430, -40, 60, 250, 50, 1],
  [-70, 98, -432, 24, 6.4, 0], [-52, 97, -428, 16, 4.4, 1], [-84, 98, -430, 13, 3.6, 0], [94, 82, -330, 15, 4.2, 1], [102, 80, -328, 10, 2.8, 0], [330, 78, -160, 22, 6, 0], [345, 77, -158, 14, 4, 1], [124, 86, 330, 22, 6, 1], [105, 85, 326, 15, 4, 0], [-62, 108, 380, 20, 6, 0], [205, 163, -430, 28, 8, 0], [232, 164, -433, 20, 6, 1], [262, 158, -430, 25, 7, 0],
];
