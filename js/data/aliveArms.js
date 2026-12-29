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

// ChatGPT's ten swords (Dec 29), js/fx/tenSwords.js. glow = [softest, brightest], beat = seconds from bright to bright
export const TEN = {
  moon: { glow: [.75, 1.25], beat: 5 },            // Moon Antler: the moon breathes
  dawn: { glow: [.95, 1.5], beat: 6.5 },           // Stolen Morning: the light in the cage
  bolt: { glow: 1.5, dips: .55, struck: 3.2, fade: .28 },      // Struck Twice: how far the flicker dips (0 to 1), how bright a strike makes it, seconds until calm
  honey: { slow: 4, rest: .35, slosh: .075, loose: 1.6 },      // Honey Stinger: seconds for one slow wave, how big it is at rest, how much a swing adds, seconds until it is calm
  drill: { idle: .5, swing: 34, up: .10, down: .9 },           // Drillhead: turns in radians a second at rest and in a swing, seconds to get fast and slow again
  petal: { open: 12, up: .07, down: .45 },         // Black Petal: degrees the petals open in a swing, seconds out and back
};
