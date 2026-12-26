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
};
