// THE WINDMILL ON MILLSTONE HILL: every number, color and word one may want to change. Code: js/land/bloom/mill.js (what it is and does),
// js/land/bloom/millWake.js (the moment it wakes up). Model: tools/atelier/bloomland/mill/build.sh. Switch: `windmill`.
// It sleeps: its sails are rolled up and vines hold the wheel. Nothing in the game wakes it yet, that will be a quest.
// Test links: &mill=ready (the brake by the door works: walk up to it), &mill=awake (it turns from the start).
export const MILL_LOOK = {
  file: 'assets/models/blender/bloomland/mill.glb', info: 'assets/models/blender/bloomland/mill.json',
  size: 1.3,                                     // everything about the mill grows with this: walls, sails, pictures of the waking. The walking circle: `kind: 'mill'` in bloomland.js
  light: .84, vines: 1.12,                                    // how bright the paint is under this land's strong sun (1 = as painted)
  asleep: { tint: '#d8b8a0', gray: .30 },        // the rolled cloth is old and pale, the bloom brings its color back
  glass: { dark: '#2c2444', lit: '#ff9a24', heart: '#ffe48c', shine: .92, pupil: '#4a1c20' },
  ink: { near: .035, far: .06 },
  dust: '#fff0d0', leaves: ['#58a848', '#8ccc4c', '#c4e860'], petals: ['#fffdf4', '#ffe9a8', '#ffc83c'], gust: '#ffffff', birds: ['#fffaf0', '#5a6cb0'],
};
export const MILL_TURN = { speed: .34, gust: .14, rest: Math.PI / 8 };      // radians a second when awake, how much a gust adds; the angle it sleeps at
export const MILL_NEAR = { from: 27, to: 13, wide: 1.62, ahead: 5.5 };         // in front of the mill the camera steps back this much, so its sails sweep through the picture
export const MILL_SHADE = { color: '#93a2dc', much: .70, lift: .5 };  // the sails' own shadow on the hill: crisp, turning, over flowers and grass
export const MILL_CUT = { low: 1.12, seconds: .32 };              // when the hero is behind it, everything above this height (meters) opens
export const MILL_VIEW = { at: [24, -34], r: 3, eye: [4.5, 1.9, 9], to: [6, 60, -58], name: 'Under the windmill' };    // stand here and look up
export const MILL_WORDS = { stuck: 'The brake won’t move. The vines have the whole wheel.', push: 'You lean on the brake with all your weight.', awake: 'The windmill is awake' };
// The moment it wakes: when each thing happens, in seconds. Pictures: where the eye is and what it looks at, in meters from the foot of the mill.
// where its eyes look: [seconds, right, up]. Sleepy to both sides, up at its own wheel, and at last down at the hero
export const GAZE = [[0, 0, -.2], [4.5, 0, -.18], [4.75, -.30, -.02], [5.15, -.30, -.02], [5.35, .30, .04], [5.8, .30, .04], [7.4, 0, .28], [10, 0, .30], [13.9, 0, .22], [14.7, .05, .20], [14.95, .20, -.26], [99, .12, -.20]];
export const WAKE = {
  pull: .5, thud: 1.5, lids: [3.0, 3.35, 4.35], birds: 5.0, strain: 6.0, snap: 7.2, back: 8.2, wind: 9.3, bloom: 10.3, each: .36, turn: 9.9, blink: 14.75, sweep: 16.0, title: 17.4, end: 22.0,
  shots: [                                       // cut: jumps there instead of gliding
    { t: 0, from: [11.5, 2.2, 13.5], to: [1.0, 9.5, 0], seconds: 1.7 },
    { t: 2.4, from: [.5, 7.9, 6.9], to: [.1, 14.0, 1.5], seconds: 0, cut: true },              // from the gallery, right under the closed shutters
    { t: 2.5, from: [0, 8.4, 6.5], to: [0, 14.5, 1.5], seconds: 1.6 },
    { t: 4.1, from: [0, 12.0, 6.7], to: [0, 14.5, 2.5], seconds: 0, cut: true },               // eye to eye, between the wheel and the wall
    { t: 5.8, from: [-8.6, 9.6, 16.5], to: [-3.4, 12.2, 5], seconds: 0, cut: true },             // close to the vine that holds the lowest sail: here it tears
    { t: 5.9, from: [-9.4, 9.2, 18.0], to: [-3.0, 13.0, 5], seconds: 2.0 },
    { t: 8.2, from: [-15, 3.2, 30], to: [0, 16.4, 0], seconds: 1.8 },
    { t: 10.15, from: [7.5, 25.5, 19], to: [-.6, 20.6, 4], seconds: 0, cut: true },              // at the hub, the sails open all around
    { t: 10.2, from: [10.5, 24.0, 27], to: [-.4, 19.6, 4], seconds: 3.6 },
    { t: 13.9, from: [-4.2, 13.3, 6.4], to: [.4, 14.5, 2.7], seconds: 0, cut: true },              // its face, wide awake. It blinks
    { t: 13.95, from: [-3.3, 13.0, 6.8], to: [.4, 14.5, 2.7], seconds: 2.0 },
    { t: 15.9, from: [-13, 1.6, 45], to: [.8, 16.0, 0], seconds: 0, cut: true },                 // the whole thing, low over the flowers, then up and back over the land
    { t: 15.95, from: [-30, 13, 78], to: [2, 13.0, 0], seconds: 6.2 },
  ],
};
