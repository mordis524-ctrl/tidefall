// THE WINDMILL ON MILLSTONE HILL: every number, color and word one may want to change. Code: js/land/bloom/mill.js (what it is and does),
// js/land/bloom/millWake.js (the moment it wakes up). Model: tools/atelier/bloomland/mill/build.sh. Switch: `windmill`.
// It sleeps: its sails are rolled up and vines hold the wheel. Nothing in the game wakes it yet, that will be a quest.
// Test links: &mill=ready (the brake by the door works: walk up to it), &mill=awake (it turns from the start).
export const MILL_LOOK = {
  file: 'assets/models/blender/bloomland/mill.glb', info: 'assets/models/blender/bloomland/mill.json',
  size: 1.3,                                     // everything about the mill grows with this: walls, sails, pictures of the waking. The walking circle: `kind: 'mill'` in bloomland.js
  light: .84, vines: 1.12,                                    // how bright the paint is under this land's strong sun (1 = as painted)
  asleep: { tint: '#fff0d8', gray: .62 },        // the rolled cloth is old and pale, the bloom brings its color back
  glass: { dark: '#2c2444', lit: '#ff9a24', heart: '#ffe48c', shine: .92, pupil: '#4a1c20' },
  ink: { near: .035, far: .06 },
  dust: '#fff0d0', sap: ['#f4ffb0', '#d8f078', '#fffbe0'], leaves: ['#58a848', '#8ccc4c', '#c4e860'], petals: ['#fffdf4', '#ffe9a8', '#ffc83c'], gust: '#ffffff', birds: ['#fffaf0', '#5a6cb0'],
};
export const MILL_TURN = { speed: .34, gust: .14, rest: 0 };      // radians a second when awake, how much a gust adds; the angle it sleeps at
// Near the front of the mill the game camera steps back, sinks and looks up, so one sees its face and its wheel and not only the door.
// from / to: how far from the mill it begins and is complete. high: how high above the hero the camera stands. How far behind him it stands and how far
// it looks up is worked out every moment, so that `hero` degrees below the middle he stands and `top` degrees above it the roof (close) or the hub (far) ends.
// side: how much it slides over toward the mill. calm: how much of all that is left while somebody attacks.
export const MILL_NEAR = { from: 42, to: 29, high: 6.6, hero: 14.6, top: 21.6, roof: 22.6, hub: 23.4, least: 28, most: 60, side: .42, calm: .25, ease: 1.5 };
// Behind the mill, while the walls are open: the camera steps back and south, so the whole room is in the picture.
export const MILL_ROOM = { south: 7.6, middle: 3.2, wide: 1.44, side: .5, light: 1.0, glow: '#ff9a3c' };
export const MILL_SHADE = { color: '#93a2dc', much: .70, lift: .5 };  // the sails' own shadow on the hill: crisp, turning, over flowers and grass
export const MILL_CUT = { low: 1.12, seconds: .32 };              // when the hero is behind it, everything above this height (meters) opens
// the free vines between the gallery and the wheel (js/land/bloom/millRopes.js). Order as in mill.json, the first one is the one the film looks at
export const ROPES = {
  sleeps: 0, front: .42, thick: [.33, .23, .21, .19], slack: [1.045, 1.10, 1.05, 1.03], tear: [.56, .45, .38, .5],      // how thick, how much longer than the way, where each one tears (0 rail .. 1 wheel)
  wind: 1.6, twist: 1.25, leaves: 2.7, blooms: .13, whip: 9, fray: .22, fibers: 13,
  bark: ['#7a5444', '#85703f', '#6f9040', '#7fae46', '#a4cc58'], leaf: [['#17603e', '#237844', '#2f8c46'], ['#58ac42', '#84c848', '#b4de5a']], pale: '#e8f27c', core: ['#f8f0a8', '#c8dc60'],
};
export const MILL_VIEW = { at: [13, -36], r: 3, eye: [3, 1.9, 9.5], to: [7.4, 58, -58], name: 'Under the windmill' };    // stand here and look up
export const MILL_WORDS = { stuck: 'The brake won’t move. The vines have the whole wheel.', push: 'You lean on the brake with all your weight.', awake: 'The windmill is awake' };
// The moment it wakes: when each thing happens, in seconds. Pictures: where the eye is and what it looks at, in meters from the foot of the mill.
// where its eyes look: [seconds, right, up]. Sleepy to both sides, up at its own wheel, and at last down at the hero
export const GAZE = [[0, 0, -.2], [4.5, 0, -.18], [4.75, -.30, -.02], [5.15, -.30, -.02], [5.35, .30, .04], [5.8, .30, .04], [6.4, -.28, -.22], [7.9, -.28, -.22], [8.3, 0, .28], [10.7, 0, .30], [14.6, 0, .22], [15.4, .05, .10], [15.65, .16, -.26], [99, .06, -.16]];
export const WAKE = {
  pull: .5, thud: 1.5, lids: [3.0, 3.35, 4.35], birds: 5.0, strain: 6.0, pops: [6.85, 7.4], snap: 7.9, others: [8.24, 8.5, 8.8], drop: 9.1, back: 8.9, wind: 10.0, bloom: 11.0, each: .36, turn: 10.6, blink: 15.45, sweep: 16.7, title: 18.1, end: 22.7,
  slow: [7.86, 8.32, .36],                       // from, to, how fast time runs there: the moment the thick vine tears
  pullBy: .165,                                  // how far the wheel gets, in radians, before the vines tear
  // unseen, at a cut, the wheel gets a new place and speed, so that no spar stands in front of an eye when we look it in the face: t, how far a spar is past straight down, speed
  wheel: [{ t: 14.6, past: -.045, speed: .045 }, { t: 16.6, past: 0, by: 22.7, speed: .318 }],
  shots: [                                       // cut: jumps there instead of gliding
    { t: 0, from: [11.5, 2.2, 15.5], to: [1.0, 10.5, 0], seconds: 1.7 },
    { t: 2.4, from: [2.6, 11.4, 13.4], to: [-.1, 17.0, 3], seconds: 0, cut: true },            // from under the wheel, up to the closed shutters
    { t: 2.5, from: [1.2, 12.6, 12.4], to: [-.15, 17.1, 3], seconds: 1.8 },
    { t: 4.1, from: [-.9, 15.2, 12.6], to: [-.17, 17.15, 3], seconds: 0, cut: true },           // eye to eye, between two spars
    { t: 4.2, from: [-.9, 15.4, 11.4], to: [-.17, 17.15, 3], seconds: 1.7 },
    { t: 5.85, from: [-10.0, 11.0, 19.5], to: [-5.0, 12.6, 6.5], seconds: 0, cut: true },          // the thick vine between rail and wheel: here it is pulled straight
    { t: 5.9, from: [-10.2, 11.6, 14.6], to: [-5.4, 12.9, 6.6], seconds: 1.9 },                    // closer while its strands give way
    { t: 8.32, from: [-10.8, 10.6, 17.0], to: [-5.6, 12.3, 6.5], seconds: .5 },                    // it tears, and we fall back with it
    { t: 8.72, from: [5, 9.0, 41], to: [-.3, 16.0, 0], seconds: 0, cut: true },                  // the whole wheel shakes them off
    { t: 8.75, from: [-9, 6.0, 42], to: [-.2, 17.0, 0], seconds: 2.1 },
    { t: 10.85, from: [7.5, 25.5, 19], to: [-.6, 20.6, 4], seconds: 0, cut: true },              // at the hub, the sails open all around
    { t: 10.9, from: [10.5, 24.0, 27], to: [-.4, 19.6, 4], seconds: 3.6 },
    { t: 14.6, from: [-1.0, 14.6, 13.8], to: [-.17, 17.2, 2.5], seconds: 0, cut: true },          // its face, wide awake. It blinks
    { t: 14.65, from: [-.4, 14.9, 12.2], to: [-.17, 17.2, 2.5], seconds: 2.0 },
    { t: 16.6, from: [13, 5.0, 33], to: [.4, 16.4, 1], seconds: 0, cut: true },                 // the whole thing, low over the flowers, then back over the land, looking it in the face
    { t: 16.65, from: [-3.5, 10.0, 53], to: [1.2, 16.2, 0], seconds: 6.2 },
  ],
};
