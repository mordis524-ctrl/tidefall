// THE FURNITURE KIT: tavern, store and home (ChatGPT's sculpt, Dec 27). Pure data, for any land. Drawn by js/packs/furniture.js, test room: js/data/land/newvale/tavernRoom.js.
// Everything stands on the ground at height zero, front = +z. The chandelier hangs: its zero is the top of its ropes.
import { VILLAGE_FOLDER } from './packVillage.js';
export const FURNITURE_FILE = VILLAGE_FOLDER + 'furniture.glb', FURNITURE_PICTURE = VILLAGE_FOLDER + 'furniture.webp';
// Which color every square of the picture gets. A set changes what it names and keeps the rest, `colors` on a single piece comes on top.
export const FURNITURE_COLORS = { wood: '#96603d', woodPale: '#bd8c58', woodDark: '#5d3b2b', woodGray: '#8c7b6b', stone: '#ab9c91', stoneDark: '#857770', iron: '#3a3038', brass: '#c4964a', cloth: '#8a5a78', cloth2: '#4f7c78', cream: '#efdab0', rope: '#c3a576', glass: '#7fb9cc', bread: '#cf9a50', wax: '#f3e6c4', stew: '#9c5b38' };
export const FURNITURE_SETS = {
  tavern: { say: 'Dark and worn, plum and brass', wood: '#835236', woodPale: '#b07c4a', woodDark: '#4d3026' },
  store: { say: 'Painted sea green, pale tops', wood: '#5f8580', woodPale: '#c79f6b', woodDark: '#41605e', cloth: '#b5654a', cloth2: '#4d6f9e' },
  home: { say: 'Light, scrubbed wood, soft blue', wood: '#b08a62', woodPale: '#d3b182', woodDark: '#7a5a42', cloth: '#c08a4a', cloth2: '#5f7fa3' },
  old: { say: 'Gray from salt and years', wood: '#87796c', woodPale: '#a89885', woodDark: '#5b5049', cloth: '#7d5a62', cloth2: '#66776c' },
};
// Bottles and jars don't all have the same color: each one gets the next of these
export const BOTTLES = ['#7fb9cc', '#5f8f5c', '#b8743a', '#d8c9a0', '#8a4a52', '#4f6f9a'];
// what sits on another piece and moves on its own: whose, where it turns, how far (radians)
export const FURNITURE_PARTS = { chest: { chest_lid: ['x', -1.75] }, wardrobe: { wardrobe_left: ['y', -1.6], wardrobe_right: ['y', 1.6] }, shop_counter: { shop_scale: null } };
// how much floor a piece takes: [wide, deep]. What isn't here stops nobody (rug, things on tables, chandelier)
export const FURNITURE_ROOM = { table_round: [1.3, 1.3], table_long: [3, 1.1], chair: [.56, .5], armchair: [.66, .54], stool: [.42, .42], bar_stool: [.42, .42], bar: [2, .8], bar_corner: [.8, .8], bar_shelf: [2, .55], keg_stand: [1.9, 1.15], fireplace: [2.4, 1], shop_counter: [2, .87], shelf: [2, .55], shelf_full: [2, .55], display_table: [1.86, 1], bed: [1.2, 2.12], wardrobe: [1.52, .76], chest: [1.16, .75], cupboard: [1.4, .67] };
