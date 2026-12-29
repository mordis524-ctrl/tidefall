// THE NEW DROWNED CAPTAIN (switch `newCaptain`; the owner's Meshy body, Dec 29, 2026): every number of his cloth, candles, chain and chair. His body and clips come from tools/atelier/captain/.
// Seconds, meters, degrees. His fight is not here: js/data/captainNear.js and js/data/bossKits.js, unchanged.
export const DRAPE = {          // cloth that moves live: js/looks/drape.js. Bones <name><strip>_<row>, or <name>L/R/B for single locks
  step: 1 / 90, most: 5, passes: 3, gravity: 11, floor: .035,
  follow: .55,                  // this share of his own way the cloth simply goes along with; the rest is wind
  sets: [
    { name: 'coat', strips: 9, rows: 3, on: 'pelvis', pull: [46, 26, 16], drag: 4.5, spread: .16, fan: .12, air: .12, open: true },
    { name: 'cape', strips: 7, rows: 7, on: 'chest', pull: [60, 14, 3, 0, 0, 0, 0], drag: 1.9, spread: .10, fan: .10, air: .55, over: 'coat', under: .09 /* it lies on his coat, this far out */, behind: .10 /* never in front of his back by more than this */ },
    { name: 'hair', locks: ['hairL', 'hairR', 'hairB'], length: .24, on: 'head', pull: [70], drag: 7, air: .1 },
  ],
  // what pushes it: [from, to, thickness there, thickness here, who]. Bones
  body: [['pelvis', 'chest', .33, .36, 'cape'], ['chest', 'neck', .34, .15, 'cape'], ['legL', 'shinL', .27, .22], ['legR', 'shinR', .27, .22], ['shinL', 'footL', .21, .17], ['shinR', 'footR', .21, .17], ['pelvis', ['shinL', 'shinR'], .47, .56, 'cape'] /* his coat */, ['armL', 'foreL', .20, .18, 'cape'], ['armR', 'foreR', .20, .18, 'cape'], ['foreL', 'handL', .17, .20, 'cape'], ['foreR', 'handR', .17, .20, 'cape']],
};
export const PAINT = { shade: [[0, .42], [.42, .60], [.60, .90], [1, 1]], gain: 1, glow: .17, rim: .10, edge: [.42, .06, .55], edgeColor: [.42, .38, .60], knee: .62, color: 1.22 };          // like NEAR_FOES.giants (js/data/nearFoes.js): soft steps from shadow to light, how much he glows by himself, the light and the dark along his edges
export const CANDLES = {
  size: [.30, .24, .24, .24, .24, .24, .24], wide: .50,          // height of each flame, the front one first
  core: '#ffe9b0', warm: '#ffb040', edge: '#f2601c', glow: '#ffb45e', shine: .055, halo: 1.15,
  catch: .28, dies: .30,        // seconds a wick takes to catch, and to go out
  smoke: '#b9b2cc', smokes: 2.4,          // the thread of smoke from a wick that just went out: color, seconds
  fades: [0, 4, 3, 1, 6, 2, 5], // in the fight the last of these goes out first: the ones at his sides, which one sees from the front, then the back ones; the front one stays
  order: [0, 1, 6, 2, 5, 3, 4], // which one lights first: the front one, then around both sides to the back
};
export const CHAIN = { links: 24, long: 2.05, wide: .040, color: '#5a4a48', ring: -.435 /* where the anchor's ring sits, on an anchor of length 1 */ };
export const SEAT = { back: { z: -.60, top: 1.86 }, tip: .72 /* from the middle of the seat to the edge he tips it over */ };
// his entrance as a film (js/boss/captainFilm.js). to = where his entrance in the game goes on after it (seconds of js/boss/acts/captainHost.js: his anchor stands, he salutes), under = so long before its end the game already stands there, so that his cloth hangs still
export const FILM = { file: 'assets/video/captain-table.mp4', seconds: 12.25, to: 7.8, under: .45 };
