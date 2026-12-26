// WEAPONS WITH SOMETHING ALIVE ON THEM: every color and number a person may want to change. The code: js/fx/aliveArms.js, js/fx/kilnFire.js, js/fx/debtWisps.js.
// Colors are light values [red, green, blue]; above 1 they glow.
export const SWING = { fast: 9, rest: .1 };   // a weapon that turns faster than this (radians a second) is being swung; so long it must be calm before the next strike counts as a new one

// Walking Kiln: a blade of living fire
export const KILN = {
  coal: [.088, .004, .0004], flame: [1.06, .081, .001], hot: [2.19, .74, .011], thread: [.42, .129, .002],   // from the darkest ember to the brightest tongue; thread = the thin bright lines
  speed: 1,          // how fast it burns
  front: 2.22,       // each strike sends a wave of heat up the blade: blade lengths a second
};
// Carrion's Debt: light runs out of the skull's eyes
export const DEBT = {
  wisp: [.0097, .7682, .7835],                 // the two wisps
  eyes: 1.14, flicker: .17,                    // how bright the eyes are, and how much that changes
  rise: .265, sway: .046,                      // at rest: how high the wisps climb and how far they wander, in meters
  trail: .155,                                 // seconds the wisps hang behind after a swing
};
