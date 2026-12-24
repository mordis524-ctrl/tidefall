// FINDING YOUR HERO IN A BIG CROWD (switch `heroMark`): every number and color. Code: js/fx/heroMark.js (what is drawn), js/game/heroMark.js (when).
// Everything grows with one number, k: 0 = he stands alone and nothing is drawn, 1 = he is covered or in the middle of a pile.
export const HERO_MARK = {
  openInTowns: true,   // may big things (houses, roofs, bridges, tall trees) open or fade in front of the hero in towns? false = they stay whole there and he shows as a shape through them.
                       // Towns = zones of kind 'town' and Redmoon's city. Fighting areas always keep theirs. (js/land/land.js, js/island/paint.js, js/kit/shoreKit.js)
  shapeInTowns: false, // may his shape show through a roof or a wall in towns? false = he is simply hidden there for a moment, as always
  me:     { line: '#d8f3fb', ring: '#5fe9ff', pool: '#59d8ff', veil: '#7deeff' },   // your own hero: moonlit water. Just under the brightness that glows (js/graphics/post.js), or the glow would wash out his dark line
  friend: { line: '#ffecd2', ring: '#ffc48a', pool: '#ff9a4d', veil: '#ffb877' },   // CO-OP: your friend: lantern light
  ink: '#120a26',                       // the dark line round the bright one, so it shows on snow and on lava
  line: { bright: 2.7, ink: 6.0 },      // how far the two lines reach out from the body, in thousandths of half the screen height... x the normal ink line (OL_FULL)
  ring: { r: 1.0, through: .8 },       // meters; how much of the ring shows through what stands on it
  // who counts: enemies this near (meters), from how many on it starts, and how many make it full
  crowd: { near: 3.3, from: 2, full: 8 },
  cover: { side: .55, front: .78 },     // covered = this near the line from him to the camera (meters, plus their size), and nearer than their height times this
  ease: 5,                              // how fast k follows (per second)
  // enemies around him step back a little: how dark (0 to 1) right beside him, to what color, and how far it reaches
  dim: { by: .5, tint: [.78, .88, 1.12], reach: 3 },
  lift: .42,                            // the hero's own light on top of his paint
  // the small things over the heads
  bars: { most: 3, near: 4.5, hurt: 1.4 },     // in a pile: at most this many health bars of plain enemies near him (your target first, then who was just hit)
  numbers: { join: .34, reach: 1.1, clear: .85, size: 14 },   // hits this close together (seconds, meters) become one number; numbers stay this far from his body; px in a pile
};
