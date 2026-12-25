// THE WINDMILL ON MILLSTONE HILL: every number, color and word one may want to change. Code: js/land/bloom/mill.js (what it is and does),
// js/land/bloom/millWake.js (the moment it wakes up). Model: tools/atelier/bloomland/mill/build.sh. Switch: `windmill`.
// It sleeps: its sails are rolled up and vines hold the wheel. Nothing in the game wakes it yet, that will be a quest.
// Test links: &mill=ready (the brake by the door works: walk up to it), &mill=awake (it turns from the start).
export const MILL_LOOK = {
  file: 'assets/models/blender/bloomland/mill.glb', info: 'assets/models/blender/bloomland/mill.json',
  size: 1.3,                                     // everything about the mill grows with this: walls, sails, pictures of the waking. The walking circle: `kind: 'mill'` in bloomland.js
  light: .84, vines: 1.3,                                    // how bright the paint is under this land's strong sun (1 = as painted)
  asleep: { tint: '#ccc0bc', gray: .66 },        // the rolled cloth is old and pale, the bloom brings its color back
  glass: { dark: '#2c2444', lit: '#ffb02c', heart: '#fff6c8', shine: 1.25 },
  ink: { near: .035, far: .06 },
  dust: '#fff0d0', leaves: ['#58a848', '#8ccc4c', '#c4e860'], petals: ['#fffdf4', '#ffe9a8', '#ffc83c'], gust: '#ffffff', birds: ['#fffaf0', '#5a6cb0'],
};
export const MILL_TURN = { speed: .34, gust: .14, rest: Math.PI / 8 };      // radians a second when awake, how much a gust adds; the angle it sleeps at
export const MILL_NEAR = { from: 27, to: 13, wide: 1.5 };         // in front of the mill the camera steps back this much, so its sails sweep through the picture
export const MILL_SHADE = { color: '#4a5a86', much: .62, lift: .5 };  // the sails' own shadow on the hill: crisp, turning, over flowers and grass
export const MILL_CUT = { low: 1.12, seconds: .32 };              // when the hero is behind it, everything above this height (meters) opens
export const MILL_VIEW = { at: [24, -34], r: 3, eye: [4.5, 1.9, 9], to: [6, 60, -58], name: 'Under the windmill' };    // stand here and look up
export const MILL_WORDS = { stuck: 'The brake won’t move. The vines have the whole wheel.', push: 'You lean on the brake with all your weight.', awake: 'The windmill is awake' };
// The moment it wakes: when each thing happens, in seconds. Pictures: where the eye is and what it looks at, in meters from the foot of the mill.
export const WAKE = {
  pull: .5, thud: 1.5, lids: [3.0, 3.35, 4.35], birds: 5.0, strain: 6.0, snap: 7.2, back: 8.2, wind: 9.3, bloom: 10.3, each: .40, turn: 9.9, sweep: 14.6, title: 15.8, blink: 20.6, end: 22.6,
  shots: [                                       // cut: jumps there instead of gliding
    { t: 0, from: [11.5, 2.2, 13.5], to: [1.0, 9.5, 0], seconds: 1.7 },
    { t: 2.4, from: [.5, 7.9, 6.9], to: [.1, 14.0, 1.5], seconds: 0, cut: true },              // from the gallery, right under the closed shutters
    { t: 2.5, from: [0, 8.4, 6.5], to: [0, 14.5, 1.5], seconds: 1.6 },
    { t: 4.1, from: [0, 12.0, 6.7], to: [0, 14.5, 2.5], seconds: 0, cut: true },               // eye to eye, between the wheel and the wall
    { t: 5.7, from: [-13, 4.0, 25], to: [0, 16.8, 0], seconds: 0, cut: true },
    { t: 5.8, from: [-15, 5.0, 28], to: [0, 17.0, 0], seconds: 2.6 },
    { t: 8.8, from: [-17, 5.0, 33], to: [0, 18.0, 0], seconds: 5.2 },
    { t: 14.4, from: [-13, 1.6, 47], to: [.8, 16.0, 0], seconds: 4.4 },                          // low over the flowers, the mill fills the sky
    { t: 19.3, from: [-.6, 11.6, 6.9], to: [0, 14.3, 2.5], seconds: 0, cut: true },              // its face again, wide awake. It blinks
    { t: 19.4, from: [.3, 12.1, 6.7], to: [0, 14.5, 2.5], seconds: 3.0 },
  ],
};
