// NO WEAPONS IN TOWN, the numbers. Rule and how to use it: js/places/calm.js, docs/ONE_WORLD.md.
export const CALM = {
  need: 'tavernRoom',              // the switch it waits for (js/data/newLooks.js). When the owner says yes: a switch of its own that is on
  ease: .28,                       // seconds from one way of standing to the other
  weapon: .16,                     // seconds in which the weapon comes and goes
};
// his hands with nothing in them: every joint a little bent (degrees, from the wrist outward), as in FISTS of js/data/grips.js
export const LOOSE_HAND = { Thumb: [2, 8, 8], Index: [10, 14, 10], Middle: [14, 18, 12], Ring: [18, 22, 14], Pinky: [22, 24, 16], thumbSpread: 6 };
