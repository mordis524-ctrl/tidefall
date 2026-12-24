// SOUL FLAMES (switch `soulFlames` in js/data/newLooks.js): what a soul looks like. A flame of frozen glass made in Blender,
// colored by rarity (SOUL_RARITY in js/data/souls.js), with the soul's own mark cut into it in black (the owner, Dec 24).
// Drop odds and powers are not here.
//   shape  'small' (enemies), 'boss', 'wild' (the rarest)      mark  the cut symbol, drawn in tools/atelier/souls/marks.py
// A soul that is not in the list shows the old glowing ball. To add one: draw its mark in marks.py (big ones also go into BIG
// in flame.py), run `python3 tools/atelier/souls/flame.py --nobake`, add its line here, then `node tools/soul-pictures.mjs <soul>`.
export const SOUL_FLAMES = {
  sailor:        { shape: 'small', mark: 'sailor' },         // a hand reaching up out of a wave
  archer:        { shape: 'small', mark: 'archer' },         // a ring of spikes around one eye
  skeleton:      { shape: 'small', mark: 'skeleton' },       // a cracked jaw, wide open
  crab:          { shape: 'small', mark: 'crab' },           // a claw closed around a coin
  frostTitan:    { shape: 'small', mark: 'frostTitan' },     // a frozen fist, split down the middle
  frostColossus: { shape: 'small', mark: 'frostColossus' },  // three shards bursting apart
  brasscap:      { shape: 'boss',  mark: 'brasscap' },       // a shell breaking up through the ground
  mistralune:    { shape: 'boss',  mark: 'mistralune' },     // a crescent moon with a star falling through it
  captain:       { shape: 'boss',  mark: 'captain' },        // a captain's hat over an empty face
  iceTroll:      { shape: 'boss',  mark: 'iceTroll' },       // a hammer with icicles hanging off it
  emberTyrant:   { shape: 'boss',  mark: 'emberTyrant' },    // a horned helm with fire for a face
  heartOfTide:   { shape: 'wild',  mark: 'heartOfTide' },    // a heart made of two waves crashing together
};
export const FLAME = {
  height: { small: 1.3, boss: 1.9, wild: 2.3 },    // meters, from the lowest to the highest point
  float: { small: .42, boss: .5, wild: .55 },      // meters between the ground and the flame's lowest point
  // the middle of the picture (x 0, y cy) and its size, the lowest and highest point, and [x, y, size] of the mark, as in flame.py
  frame: {
    small: { size: [1.3, 1.8], cy: .24, low: -.6, high: 1.08, mark: [0, -.02, .345] },
    boss: { size: [1.9, 2.4], cy: .305, low: -.84, high: 1.45, mark: [0, -.04, .475] },
    wild: { size: [2.3, 2.9], cy: .38, low: -.92, high: 1.68, mark: [0, -.05, .5] },
  },
  lean: .62,                  // how far it leans back toward the camera (radians): 0 = upright, .87 = straight at the eye
  sway: .3, swaySpeed: 1.1,   // turns a little from side to side so the glass catches the light (radians)
  bright: .86,                // the brightest the glass gets; higher and the bloom washes the color out
  solid: .8, solidPage: .5,   // how solid the clear parts are on the ground (clearer gets lost among the stones), and in the pictures of the pages
  fire: 1.55, flicker: .55,   // how bright the fire inside is, and how much it flickers. The pages show still pictures: nothing moves there
  sparks: 3,                  // rising off it
  glint: 3.4,                 // seconds between two flashes of light across the glass
  cut: { dark: '#020106', lit: .5, bed: .8, bedSolid: .8, halo: .3 },   // the mark: its dark wall, how much rarity color its lit wall has, how white the frosted edge is and how solid, how much lighter the glass behind it is
};
