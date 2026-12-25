// THE WINDMILL ON MILLSTONE HILL: every number, color and word one may want to change. Code: js/land/bloom/mill.js (what it is and does),
// js/land/bloom/millWake.js (the moment it wakes up). Model: tools/atelier/bloomland/mill/build.sh. Switch: `windmill`.
// It sleeps: its sails are rolled up and vines hold the wheel. Nothing in the game wakes it yet, that will be a quest.
// Test links: &mill=ready (the brake by the door works: walk up to it), &mill=awake (it turns from the start).
export const MILL_LOOK = {
  file: 'assets/models/blender/bloomland/mill.glb', info: 'assets/models/blender/bloomland/mill.json',
  size: 1.3,                                     // everything about the mill grows with this: walls, sails, pictures of the waking. The walking circle: `kind: 'mill'` in bloomland.js
  light: .84, vines: 1.0,                                    // how bright the paint is under this land's strong sun (1 = as painted)
  asleep: { tint: '#ccc0bc', gray: .66 },        // the rolled cloth is old and pale, the bloom brings its color back
  glass: { dark: '#2c2444', lit: '#ffd46a', shine: 1.0 },
  ink: { near: .035, far: .06 },
  dust: '#fff0d0', leaves: ['#58a848', '#8ccc4c', '#c4e860'], petals: ['#fffdf4', '#ffe9a8', '#ffc83c'], gust: '#ffffff', birds: ['#fffaf0', '#5a6cb0'],
};
export const MILL_TURN = { speed: .34, gust: .14, rest: 0 };      // radians a second when awake, how much a gust adds; the angle it sleeps at
export const MILL_CUT = { low: 1.12, seconds: .32 };              // when the hero is behind it, everything above this height (meters) opens
export const MILL_VIEW = { at: [24, -34], r: 3, eye: [4.5, 1.9, 9], to: [6, 60, -58], name: 'Under the windmill' };    // stand here and look up
export const MILL_WORDS = { stuck: 'The brake won’t move. The vines have the whole wheel.', push: 'You lean on the brake with all your weight.', awake: 'The windmill is awake' };
// The moment it wakes: when each thing happens, in seconds. Pictures: where the eye is and what it looks at, in meters from the foot of the mill.
export const WAKE = {
  pull: .5, thud: 1.5, lids: [3.0, 3.35, 4.35], birds: 5.0, strain: 6.0, snap: 7.2, back: 8.2, wind: 9.3, bloom: 10.3, each: .40, turn: 9.9, sweep: 15.2, title: 16.4, end: 21.0,
  shots: [
    { t: 0, from: [11.5, 2.2, 13.5], to: [1.0, 9.5, 0], seconds: 1.7 },
    { t: 2.3, from: [5.2, 15.5, 17.0], to: [0, 14.9, 0], seconds: 1.0 },
    { t: 3.6, from: [2.6, 15.2, 13.5], to: [0, 14.7, 0], seconds: 2.0 },
    { t: 5.7, from: [-15, 5.0, 25], to: [0, 17.2, 0], seconds: 1.5 },
    { t: 8.8, from: [-20, 7.5, 33], to: [0, 18.5, 0], seconds: 5.6 },
    { t: 15.0, from: [-34, 15, 74], to: [3, 16.5, 0], seconds: 4.6 },
  ],
};
