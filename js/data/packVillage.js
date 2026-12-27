// Pieces for the fishing village at Bellwake's docks, made from free packs (Quaternius, CC0). Looks only. Nothing in the game uses them yet:
// they stand in pack-village-test.html until the owner has said yes, and the village itself is not built. Made by tools/atelier/packs/village.py.
export const VILLAGE_FOLDER = 'assets/models/packs/village/';
// file -> the pieces in it. A cottage is 4 m wide, its door side looks at +z. A wall is 2 m wide, its front looks at +z.
export const VILLAGE_FILES = {
  cottage_small: ['cottage_small'], cottage_long: ['cottage_long'], cottage_tall: ['cottage_tall'], boatbuilder: ['boatbuilder'], kiln: ['kiln'],
  walls: ['wall_plain', 'wall_window', 'wall_door', 'wall_stone', 'wall_stone_window', 'corner_post', 'porch_roof', 'fence_a', 'fence_b', 'stairs'],
  props: ['barrel', 'barrel_rack', 'bucket', 'crate', 'crate_open', 'crate_fish', 'rope_coil', 'rope_pile', 'sack', 'stall', 'bench', 'workbench', 'handcart', 'chain'],
};
// The paint is only light and dark. Every material gets its color here; a set changes what it names and keeps the rest.
export const VILLAGE_COLORS = { wood: '#b87443', painted: '#8c5f49', plaster: '#ecd9b8', stone: '#a9a0a6', rubble: '#b0a49c', tiles: '#c8643f', glass: '#7d9fae', lit: '#ffd28a', dark: '#2b1d2c', metal: '#6d6470', crate: '#b98a5c', cloth: '#e2c79a', fish: '#a9c3cc' };
export const VILLAGE_SETS = [
  { say: 'Red roof, green door', tiles: '#c75f45', painted: '#4f8274', plaster: '#f0dfbf' },
  { say: 'Blue roof, coral door', tiles: '#4a7f9c', painted: '#c9654f', plaster: '#efe3cf' },
  { say: 'Old gray roof, yellow door', tiles: '#8d7f8c', painted: '#d2a045', plaster: '#dcc7a6', wood: '#a56c44' },
  { say: 'Green roof, blue door', tiles: '#6f8a58', painted: '#4d6f9e', plaster: '#f1d9b4' },
];
// SCULPTED HOUSES (ChatGPT, Blender), made ready by tools/atelier/packs/house.py. They bring one color picture of 4 x 4 squares instead of the shared paint.
// squares = [column, row, wide, high] for each color in it. A color in `colors` turns that square into it and keeps its grain, null = as painted.
// parts = pieces that can move on their own, their turning point sits on the hinge. shut = how far a door turns to stand straight in its frame (radians, around y).
// walls = what nobody walks through: x, z of the middle, w along x, d along z, yaw (js/land/heights.js `block`). Front = +z, like the cottages.
export const HOUSES = {
  boatbuilder: {
    say: "The boatbuilder's house", picture: 'boatbuilder.webp', size: [12.5, 11, 10],
    squares: { stoneLight: [0, 0, 1, 1], stoneDark: [1, 0, 1, 1], wall: [2, 0, 2, 2], glass: [0, 1, 1, 1], iron: [1, 1, 1, 1], roofA: [0, 2, 1, 1], roofB: [1, 2, 1, 1], plaster: [2, 2, 1, 1], door: [3, 2, 1, 1], wood: [0, 3, 1, 1], woodPale: [1, 3, 1, 1], woodDark: [2, 3, 1, 1], roofC: [3, 3, 1, 1] },
    colors: {},
    parts: { boat: 'Boat', doorLeft: 'door_left', doorRight: 'door_right', homeDoor: 'HomeDoor' },
    shut: { doorLeft: 2.627, doorRight: -2.627 },          // the two leaves are 1.5 m each and the way in is 5.8 m: shut, they leave a gap in the middle. Made to stand open
    walls: [
      { x: -.5, z: -3.44, w: 8.5, d: .42, yaw: 0 }, { x: -4.6, z: 0, w: .42, d: 7.3, yaw: 0 }, { x: 3.57, z: 0, w: .42, d: 7.3, yaw: 0 },       // back, left, right
      { x: -4.1, z: 3.6, w: 1.4, d: .6, yaw: 0 }, { x: 3.1, z: 3.6, w: 1.4, d: .6, yaw: 0 },                                                 // beside the way in
      { x: -4.2, z: 4.22, w: 1.45, d: .2, yaw: .515 }, { x: 3.13, z: 4.22, w: 1.45, d: .2, yaw: -.515 },                                      // the open doors
      { x: -5.2, z: 1.78, w: 1.35, d: 1.6, yaw: 0 }, { x: 4.5, z: .9, w: 1.7, d: 5.8, yaw: 0 }, { x: .68, z: -4.25, w: 5, d: 1, yaw: 0 }, // chimney, stairs with the timber under them, planks at the back
      { x: -.52, z: .6, w: 4.4, d: 1.5, yaw: 0 },                                                                                             // the boat on its trestles
    ],
  },
  // The Kiln House, where the village smokes its fish. The walls have a top (`high` over its floor): core and a wider `slim` box around it, why: js/data/villageHomes.js homeWalls
  kiln: {
    say: 'The Kiln House', picture: 'kiln.webp', size: [7.4, 9.3, 6.2],
    squares: { stoneLight: [0, 0, 1, 1], stoneDark: [1, 0, 1, 1], belly: [2, 0, 1, 1], glass: [0, 1, 1, 1], iron: [1, 1, 1, 1], roofA: [0, 2, 1, 1], roofB: [1, 2, 1, 1], fish: [2, 2, 1, 1], door: [3, 2, 1, 1], wood: [0, 3, 1, 1], woodPale: [1, 3, 1, 1], woodDark: [2, 3, 1, 1], roofC: [3, 3, 1, 1] },
    colors: { door: '#a87b45', fish: '#7d6650', belly: '#c39a68', glass: '#6fb0cf', wood: '#92542f', woodPale: '#c8894b', woodDark: '#5f3520' },          // the wood is a little less orange, like the homes. ChatGPT's door was bright yellow and pulled the eye, his fish were blue glass
    parts: { door: 'Door', fish1: 'Catch_1', fish2: 'Catch_2', fish3: 'Catch_3', fish4: 'Catch_4' },          // fish turn around the string they hang on
    vents: [[-2.6, 8.05, .9], [-2.6, 8.05, -.9], [-.05, 8.05, 0]],          // where the smoke comes out
    walls: [
      { x: -.93, z: 0, w: 3.9, d: 4.9, yaw: 0, high: 5.4 }, { x: -.93, z: 0, w: 4.7, d: 5.7, yaw: 0, high: 5.4, slim: true },                    // the stone house
      { x: 2.5, z: -1.14, w: 1.5, d: 1.7, yaw: 0, high: 1.6, slim: true },                                                                    // the firewood
      ...[2.26, 0, -2.26].map(z => ({ x: 3.16, z, w: .42, d: .42, yaw: 0, high: 2.6, slim: true })), { x: 3.16, z: 1.15, w: .24, d: 2, yaw: 0, high: 2.2, slim: true },   // posts, and nobody walks through the fish
    ],
  },
};
