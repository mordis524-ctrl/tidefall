// CLOTH AND HAIR THAT MOVE BY THEMSELVES (js/looks/flow.js): the numbers. A model asks for it with `flow: '<name>'` in js/models.js and brings
// bones called x_skirt<chain>_<row> (from the belt down) and x_hair<n>. Lengths in meters, angles in degrees.
export const FLOW = {
  solar: {
    // which chains belong to one piece of cloth, in the order of tools/blender-heroes/rig/cloth.py (SKIRTS.solar.chains): front left, side left, side right, front right, back
    panels: [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11, 12, 13, 14]],
    pull: [24, 17],         // how firmly each row goes back to its own shape (upper row, hem). Bigger = stiffer
    drag: 9,                // how fast a swing dies down. (The owner, Dec 25, 8:35 pm: "his skirt kind of glitches out and just keeps moving constantly": it was 16 and 7, 2.6, and wind all the time)
    fast: 2.2,              // the cloth never swings faster than this, meters a second
    soft: 20,               // what is drawn follows the cloth this quickly: smaller = calmer, but legs show through
    calm: .07,              // a tremble smaller than this (.07 = 4 degrees) hardly shows, so he can stand still
   
    weight: 6.5,            // gravity
    follow: .86,            // this share of his run the cloth simply goes along with; the rest is wind
    turn: .55,              // the same for turning around: less = a spin throws it out more
    share: 40,              // how firmly neighbors in one piece move together, per second
    most: [34, 38],         // a row never swings farther than this from its own shape (a leg may push it farther)
    legs: { thigh: .126, knee: .118, shin: .09 },      // how thick his legs are for the cloth
    air: 0,                 // wind while he stands: 0 = it hangs still
    hair: { pull: 62, drag: 9, most: 11, follow: .93, turn: .72 },
  },
  // NOLAN: no skirt, only his hair and the collar. each = the knot, the lock over his right temple, the thick cream lock, the thin one in the middle
  nolan: {
    panels: [], pull: [24, 17], drag: 9, fast: 2.2, soft: 24, calm: .05, weight: 0, follow: .86, turn: .55, share: 0, most: [0, 0], legs: { thigh: .1, knee: .1, shin: .1 }, air: 0,
    hair: { pull: 46, drag: 7, most: 9, follow: .92, turn: .70, each: [{ pull: 40, most: 12 }, { pull: 44, most: 10, inward: 4 }, { pull: 44, most: 10, inward: 4 }, { pull: 52, most: 8, inward: 3 }] },
    // the tall collar leans as far as his head leans against his chest (times `lean`) and turns along by this share of the head's turn, so his head and the knot never go through it
    collar: { lean: 1.12, turn: .35 },
  },
  // THE NEW NOLAN (switch `newNolan`): the knot, the right lock, the cream lock, the curl on his forehead
  nolan2: {
    panels: [], pull: [24, 17], drag: 9, fast: 2.2, soft: 24, calm: .05, weight: 0, follow: .86, turn: .55, share: 0, most: [0, 0], legs: { thigh: .1, knee: .1, shin: .1 }, air: 0,
    hair: { pull: 46, drag: 7, most: 9, follow: .92, turn: .70, each: [{ pull: 44, most: 10 }, { pull: 46, most: 8, inward: 4 }, { pull: 46, most: 8, inward: 4 }, { pull: 52, most: 8, inward: 3 }] },
    collar: { lean: 1.12, turn: .35 },
  },
};
