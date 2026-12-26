// CLOTH AND HAIR THAT MOVE BY THEMSELVES (js/looks/flow.js): the numbers. A model asks for it with `flow: '<name>'` in js/models.js and brings
// bones called x_skirt<chain>_<row> (from the belt down) and x_hair<n>. Lengths in meters, angles in degrees.
export const FLOW = {
  solar: {
    // which chains belong to one piece of cloth, in the order of tools/blender-heroes/rig/cloth.py (SKIRTS.solar.chains): front left, side left, side right, front right, back
    panels: [[0, 1, 2], [3, 4], [5, 6], [7, 8, 9], [10, 11, 12, 13, 14]],
    pull: [16, 7],          // how firmly each row goes back to its own shape (upper row, hem). Bigger = stiffer
    drag: 2.6,              // how fast a swing dies down
    weight: 6.5,            // gravity
    follow: .86,            // this share of his run the cloth simply goes along with; the rest is wind
    turn: .55,              // the same for turning around: less = a spin throws it out more
    share: .30,             // how much neighbors in one piece move together
    most: [46, 58],         // a row never swings farther than this from its own shape (a leg may push it farther)
    legs: { thigh: .112, knee: .098, shin: .085 },      // how thick his legs are for the cloth
    air: .10,               // it is never quite still
    hair: { pull: 62, drag: 9, most: 11, follow: .93, turn: .72 },
  },
};
