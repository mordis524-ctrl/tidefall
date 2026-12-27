// FINDING YOUR HERO IN A BIG CROWD (switch `heroMark`): every number and color. Code: js/fx/heroMark.js (what is drawn), js/game/heroMark.js (when).
// No circle at his feet and no glowing line around him (the owner, Dec 27, 2026): please don't add them back. His shadow: js/game/heroShadow.js, HERO_SHADOW below.
// Everything grows with one number, k: 0 = he stands alone and nothing is drawn, 1 = he is covered or in the middle of a pile.
export const HERO_MARK = {
  openInTowns: true,   // may big things (houses, roofs, bridges, tall trees) open or fade in front of the hero in towns? false = they stay whole there and he shows through them.
                       // Towns = zones of kind 'town' and Redmoon's city. Fighting areas always keep theirs. (js/land/land.js, js/island/paint.js, js/kit/shoreKit.js)
  shapeInTowns: false, // may his shape show through a roof or a wall in towns? false = he is simply hidden there for a moment, as always
  far: { from: 17, body: 1.4 },         // the camera further away than `from` meters: he is drawn up to `body` times as big
  // who counts: enemies this near (meters), from how many on it starts, and how many make it full
  crowd: { near: 3.3, from: 2, full: 8 },
  cover: { side: .55, front: .78 },     // covered = this near the line from him to the camera (meters, plus their size), and nearer than their height times this
  ease: 5,                              // how fast k follows (per second)
  // enemies around him step back a little: how dark (0 to 1) right beside him, to what color, and how far it reaches
  dim: { by: .6, tint: [.86, .92, 1.10], gray: .3, reach: 3 },
  lift: 1,                            // how much richer his own colors get (color and contrast, never white light)
  // the small things over the heads
  bars: { most: 3, near: 4.5, hurt: 1.4 },     // in a pile: at most this many health bars of plain enemies near him (your target first, then who was just hit)
  numbers: { join: .34, reach: 1.1, clear: .85, size: 14 },   // hits this close together (seconds, meters) become one number; numbers stay this far from his body; px in a pile
};

// THE SOFT SHADOW under every hero's feet, so he never looks like he floats. It stays on the ground when he jumps.
export const HERO_SHADOW = {
  color: '#120a26', dark: .5,           // a deep evening blue, and how dark its middle is (0 to 1)
  wide: 1.5, long: 1.25,                // meters, side to side and front to back
  up: { gone: 7, small: .6 },           // so many meters up it is gone; how small it gets by then (x its size)
};
