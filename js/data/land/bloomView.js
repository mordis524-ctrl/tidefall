// LOOKING OUT over the Dandledown.
// 1. The butterfly's view (switch `butterflyView`, js/land/bloom/butterflyView.js): B or its button, and the blue butterfly carries the camera up.
//    Only for looking: nobody travels up there, and it comes down by itself when something attacks.
//    Later (the owner, Dec 25): players only get it once they have met the butterfly in the story. `met` in butterflyView.js is the place for that.
export const BUTTERFLY_VIEW = {
  key: 'KeyB', label: 'B',
  up: 1.7, down: .95, hurry: .5,          // seconds up, down, and down when he is hit
  height: 17, lowest: 9, highest: 34,     // meters over the hero; the mouse wheel goes between the two others
  crowns: 26, above: 3,                   // among the tall dandelions it rises this far above the highest head within so many meters
  back: 5, over: 6,                       // meters behind him, and how far it stays above any hill below it
  tilt: -9, tiltMin: -48, tiltMax: 14,    // degrees up and down
  turn: .20, ease: 9,                     // degrees for one pixel of dragging, how softly it follows
  near: 15,                               // an enemy this close who is up for a fight: not now
  fly: { ahead: 5.2, side: 1.45, low: .75, size: 1.05, glow: .38 },      // where the butterfly flies in the picture
  words: { hint: 'Drag to look around  ·  Scroll to fly higher  ·  B to come down', busy: 'Not now. Something is too close.', button: 'Look out over the land' },
};
// 2. A lower camera, only to try (the owner, Dec 25: maybe tilt it a little in every zone). &tilt on a link, or &tilt=40 for another angle. The game's own angle is 52.8.
export const TILT = { angle: 45, ahead: 1.5 };      // degrees over the ground, and how many meters further ahead it looks
