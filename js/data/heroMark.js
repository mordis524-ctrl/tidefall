// FINDING YOUR HERO IN A BIG CROWD (switch `heroMark`): every number and color. Code: js/fx/heroMark.js (what is drawn), js/game/heroMark.js (when).
// Everything grows with one number, k: 0 = he stands alone and nothing is drawn, 1 = he is covered or in the middle of a pile.
export const HERO_MARK = {
  openInTowns: true,   // may big things (houses, roofs, bridges, tall trees) open or fade in front of the hero in towns? false = they stay whole there and he shows as a shape through them.
                       // Towns = zones of kind 'town' and Redmoon's city. Fighting areas always keep theirs. (js/land/land.js, js/island/paint.js, js/kit/shoreKit.js)
  shapeInTowns: false, // may his shape show through a roof or a wall in towns? false = he is simply hidden there for a moment, as always
  me:     { cream: '#fbe8bb', line: '#ffb92e', ring: '#ffc64a', pool: '#ffd27a', foot: '#ffd98a' },   // your own hero: lantern gold, cream inside
  friend: { cream: '#cdf7e2', line: '#1fd39a', ring: '#3fe3ad', pool: '#7df0c8', foot: '#5fe6b4' },   // CO-OP: your friend: sea green
  // (all just under the brightness that glows, js/graphics/post.js, or the glow would wash his dark line out)
  ink: '#140a22',                       // the dark brush line outside the bright one: it shows on snow and on lava
  // how far each line reaches out from the body (x the normal ink line, OL_FULL) and how solid it is, from the inside out
  lines: [['cream', 1.0, 1], ['line', 2.7, 1], ['ink', 5.8, .92], ['ink', 9.0, .36]],
  far: { from: 17, thin: .5, body: 1.32, ring: 1.4 },   // the camera further away than `from` meters: lines get thinner (down to `thin`), he is drawn up to `body` times as big, his ring up to `ring` times
  ring: { r: 1.0, edge: .7, through: .7 },       // meters; its size in the middle of a pile, `edge` times that at the rim of one; how much of the ring shows through what stands on it
  // who counts: enemies this near (meters), from how many on it starts, and how many make it full
  crowd: { near: 3.3, from: 2, full: 8 },
  cover: { side: .55, front: .78 },     // covered = this near the line from him to the camera (meters, plus their size), and nearer than their height times this
  ease: 5,                              // how fast k follows (per second)
  // enemies around him step back a little: how dark (0 to 1) right beside him, to what color, and how far it reaches
  dim: { by: .46, tint: [.84, .90, 1.08], gray: .28, reach: 3 },
  lift: 1,                            // how much richer his own colors get (color and contrast, never white light)
  // the small things over the heads
  bars: { most: 3, near: 4.5, hurt: 1.4 },     // in a pile: at most this many health bars of plain enemies near him (your target first, then who was just hit)
  numbers: { join: .34, reach: 1.1, clear: .85, size: 14 },   // hits this close together (seconds, meters) become one number; numbers stay this far from his body; px in a pile
};
