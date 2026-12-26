// Pieces for the fishing village at Bellwake's docks, made from free packs (Quaternius, CC0). Looks only. Nothing in the game uses them yet:
// they stand in pack-village-test.html until the owner has said yes, and the village itself is not built. Made by tools/atelier/packs/village.py.
export const VILLAGE_FOLDER = 'assets/models/packs/village/';
// file -> the pieces in it. A cottage is 4 m wide, its door side looks at +z. A wall is 2 m wide, its front looks at +z.
export const VILLAGE_FILES = {
  cottage_small: ['cottage_small'], cottage_long: ['cottage_long'], cottage_tall: ['cottage_tall'],
  walls: ['wall_plain', 'wall_window', 'wall_door', 'wall_stone', 'wall_stone_window', 'corner_post', 'porch_roof', 'fence_a', 'fence_b', 'stairs'],
  props: ['barrel', 'barrel_rack', 'bucket', 'crate', 'crate_open', 'crate_fish', 'rope_coil', 'rope_pile', 'sack', 'stall', 'bench', 'workbench', 'handcart', 'chain'],
};
// The paint is only light and dark. Every material gets its color here; a set changes what it names and keeps the rest.
export const VILLAGE_COLORS = { wood: '#a87a58', painted: '#8c5f49', plaster: '#ecd9b8', stone: '#a9a0a6', rubble: '#b0a49c', tiles: '#c8643f', glass: '#7d9fae', lit: '#ffd28a', dark: '#2b1d2c', metal: '#6d6470', crate: '#b98a5c', cloth: '#e2c79a', fish: '#a9c3cc' };
export const VILLAGE_SETS = [
  { say: 'Red roof, green door', tiles: '#c75f45', painted: '#4f8274', plaster: '#f0dfbf' },
  { say: 'Blue roof, coral door', tiles: '#4a7f9c', painted: '#c9654f', plaster: '#efe3cf' },
  { say: 'Old gray roof, yellow door', tiles: '#8d7f8c', painted: '#d2a045', plaster: '#dcc7a6', wood: '#93705a' },
  { say: 'Green roof, blue door', tiles: '#6f8a58', painted: '#4d6f9e', plaster: '#f1d9b4' },
];
