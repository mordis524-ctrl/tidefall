// Pieces built in code (js/land/made.js): what of them is in the way, and where they shine. The kit's own pieces: redmoonPieces.js (generated).
// blocks = what nobody walks through [x, z, w, d] - lights = [x, y, z, color, radius] - palettes = colors by name
import { PIECES as KIT } from './redmoonPieces.js';
const G = '#ffa23c', S = '#2fe8ad', cloth = { wine: '#ffffff', bay: '#4fb0a8', saffron: '#ffb04a' }, stripes = { wine: '#e03a54', bay: '#2cb4ac', saffron: '#ffa82c' }, stone = { honey: '#ffffff', rose: '#ffd6cc', cream: '#fff6e0' }, roof = { terracotta: '#ffffff', rosewine: '#c08a9c', honey: '#ffd98a' };
const piece = (blocks = [], lights = [], palettes = {}) => ({ made: true, blocks, lights, palettes });
export const MADE = {
  awning: piece([[-2.8, 1.6, .4, .4], [2.8, 1.6, .4, .4], [-2.8, -1.6, .4, .4], [2.8, -1.6, .4, .4]], [[0, 2.3, 0, G, 4.6]], { cloth: stripes }),
  spices: piece([[0, 0, 3.7, 1.4]], [[0, 1.6, .9, G, 3]]), potter: piece([[0, -.1, 3.4, 1], [-2.1, .5, .7, .7], [2.05, .35, .8, .8]], [[0, 1.8, 1, G, 3]]), rugs: piece([[0, 0, 3.7, 1.1], [0, 1.2, 2.6, .8]], [], { cloth }),
  baskets: piece([[.2, -.1, 1.9, 1.2]]), barrels: piece([[0, -.2, 1.7, 1.3]]), crates: piece([[0, 0, 1.9, .9]]), sacks: piece([[0, -.1, 1.6, 1]]), cart: piece([[0, 0, 2.4, 1.7], [-1.8, 0, 1.3, .9]]),
  tables: piece([[0, 0, 1.3, 1.3]], [[-.1, 1, 0, G, 2.6]]), parasol: piece([[0, 0, 1.3, 1.3]], [], { cloth: stripes }), notice: piece([[0, 0, 1.9, .4]], [[.95, 2, .3, G, 3]], { roof }), well: piece([[0, 0, 2.3, 2.3]], [], { roof }),
  banner_pole: piece([[0, 0, .95, .95]], [[0, 4.7, .1, G, 4.4]], { cloth: { wine: '#ffffff', bay: '#ffffff', saffron: '#ffd08a' } }), statue_rope: piece([[0, 0, 2.3, 2.3]], [[0, .8, 1.4, G, 3.4]]), statue_lamp: piece([[0, 0, 2.1, 2.1]], [[.4, 3.7, .3, G, 5.6]]), statue_bell: piece([[0, 0, 2.5, 2.5]], [[0, 1.2, 1.4, G, 3.4]]),
  low_wall: piece([[0, 0, 4.3, .6]], [], { stone }), flower_wall: piece([[0, 0, 4.3, .6]], [], { stone }), lamp_wall: piece([[0, 0, 4.3, .6]], [[-1.85, 1.3, 0, G, 3.4], [1.85, 1.3, 0, G, 3.4]], { stone }),
  rug: piece([], [], { cloth: stripes }), runner: piece([], [], { cloth: stripes }), bunting: piece([[-4.5, 0, .5, .5], [4.5, 0, .5, .5]], [[-2.2, 3.2, 0, G, 4.4], [2.2, 3.2, 0, G, 4.4]]), stepstones: piece(),
  bed: piece([[0, 0, 5.3, 3.4]]), bed_round: piece([[0, 0, 3.4, 2.4], [0, 0, 2.4, 3.4]]), pool: piece([[0, 0, 5.7, 3.7]], [[-2.6, .7, 1.6, G, 3], [2.6, .7, 1.6, G, 3], [0, .5, 0, S, 4.5]]),
  brazier: piece([[0, 0, 1.1, 1.1]], [[0, 1.4, 0, G, 5]]), flower_tub: piece([[0, 0, 1.8, 1.8]]), topiary: piece([[0, 0, 1.1, 1.1]]),
  buttress: piece([[0, 0, 1.4, 1.8]], [], { stone }), niche: piece([[0, .1, 2.7, .9]], [[0, 1.7, .8, G, 4.2]], { stone }), drain: piece([[0, .5, 2.4, 2.4]], [[0, 1, 1, S, 3]]), ivy: piece(), cellar_door: piece([[0, 0, 2.6, .8], [-1.7, .5, .8, .8]], [[1.35, 1.9, .5, G, 3.6]]),
  wall_long: piece([[0, 0, 12, 2.7]], [], { cloth, stone }), tower_round: piece([[0, 0, 7.2, 5], [0, 0, 5, 7.2]], [[0, 5, 4, G, 4]], { roof, cloth, stone }), gate_arch: piece([[-4.1, 0, 1.9, 2.4], [4.1, 0, 1.9, 2.4]], [[-2.9, 3.5, 1.4, G, 5], [2.9, 3.5, 1.4, G, 5]], { stone }),
  road_lamp: piece([[0, 0, .55, .55]], [[.7, 2.2, 0, G, 5.4]]),
  rock_a: piece([[0, 0, 2.4, 1.9]]), rock_b: piece([[0, 0, 1.8, 1.6], [1.2, .5, .9, .8]]), rock_c: piece([[0, 0, 3.8, 2.4], [-1.6, 1, 1.1, 1]]), cliff: piece([[0, 0, 7.6, 3]]), column_fallen: piece([[0, 0, 4.6, .9], [2.5, .4, 1.2, 1.2], [-3, -.4, 1.1, 1.1]]),
  cypress: piece([[0, 0, .8, .8]]), bush: piece(), bush_big: piece(), hay: piece([[0, 0, 2.6, 1.3]]), fence: piece([[0, 0, 4.1, .25]]), mill: piece([[0, 0, 5.4, 3.8], [0, 0, 3.8, 5.4]], [[1.2, 2.2, 3.1, G, 4.5]], { roof, stone }),
  chess: piece([[0, 0, 1.1, 1.1]]), king: piece(), bathtub: piece([[0, 0, 1.6, 1.6]], [[0, .8, 0, S, 2.6]]), tea_ghosts: piece([[0, 0, 1, 1]], [[0, 1, 0, G, 3]]), shoes: piece(), kite: piece(), ladder_books: piece([[.2, 0, 1.4, .7]]), scarecrow: piece([[0, 0, .5, .4]], [[-.7, 1.1, 0, G, 3], [.7, 1.1, 0, G, 3]], { cloth }), snow_globe: piece(), telescope: piece([[0, 0, .9, .9], [.75, -.5, .6, .6]]), umbrella_stand: piece([[0, 0, .6, .6]]), instruments: piece([[0, 0, 1.4, .9], [.9, .5, .5, .5]]),
};
export const PIECES = { ...KIT, ...MADE };
