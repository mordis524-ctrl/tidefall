// SOUL FLAMES (switch `soulFlames` in js/data/newLooks.js): what a soul looks like. A crystal flame made in Blender, colored by
// rarity (SOUL_RARITY in js/data/souls.js), with the soul's own mark scratched into it. Drop odds and powers are not here.
//   shape  the crystal: 'small' (enemies), 'boss'       mark  the scratched symbol; drawn in tools/atelier/souls/marks.py
// A soul that is not in the list yet keeps its old glowing ball. To add one: draw its mark in marks.py, run
// `python3 tools/atelier/souls/flame.py --nobake`, add its line here, then `node tools/soul-pictures.mjs`.
export const SOUL_FLAMES = {
  sailor:   { shape: 'small', mark: 'sailor' },     // a hand reaching up out of a wave
  archer:   { shape: 'small', mark: 'archer' },     // a ring of spikes around one eye
  skeleton: { shape: 'small', mark: 'skeleton' },   // a cracked jaw, wide open
  crab:     { shape: 'small', mark: 'crab' },       // a claw closed around a coin
  captain:  { shape: 'boss',  mark: 'captain' },    // a captain's hat over an empty face
};
export const FLAME = {
  metal: 'silver',            // the marks: 'silver' or 'black'. Compare with &marks=black on a game link
  look: 'crystal',            // 'crystal' (solid) or 'ice' (clear frozen glass, the ground shows through). Compare with &glass on a game link
  ice: { body: .8, page: .5, fire: 1.55 },   // how solid the clear parts are on the ground (clearer gets lost among the stones) and in the pictures of the pages, how bright the frozen fire is
  height: { small: 1.3, boss: 1.9 },    // meters, from the lowest to the highest point
  float: { small: .42, boss: .5 },       // meters between the ground and the flame's lowest point
  // the middle of the picture (x 0, y cy) and its size, as printed by flame.py
  frame: { small: { size: [1.3, 1.8], cy: .24, low: -.6, high: 1.08, mark: [0, -.02, .345] }, boss: { size: [1.9, 2.4], cy: .305, low: -.84, high: 1.45, mark: [0, -.04, .475] } },
  lean: .62,                  // how far it leans back toward the camera (radians): 0 = upright, .87 = straight at the eye
  sway: .3, swaySpeed: 1.1,   // turns a little from side to side so the facets catch the light (radians)
  bright: .86,                // the brightest the crystal gets; higher and the bloom washes the color out
  range: [.13, .82],          // which greys of the picture become the deepest shadow and the whitest fire
  flicker: .3,                // how much the fire inside moves
  glint: 3.4,                 // seconds between two flashes of light across the crystal
  marks: {                    // [darkest wall of the cut, brightest wall, bed under it: a color, or how far the rarity goes to white (+) or dark (-)], well = darker (-) or lighter (+) crystal behind it
    silver: { low: '#4a5270', high: '#ffffff', bed: -.95, well: -.38, wellIce: -.42, glint: .5 },
    black: { low: '#020106', high: '#4b4560', bed: .8, well: .08, wellIce: .3, glint: .25 },
  },
};
