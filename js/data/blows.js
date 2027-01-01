// CLEAR BLOWS (switch `clearBlows`, off): how an enemy says "now I strike" when the camera stands behind the hero, and what a hit does to him.
// Red shapes flat on the ground are hard to see from down there, so the body has to say it, a flash says when, and the shapes get a low wall.
// Code: js/land/foes/tells.js (body and flash), js/fx/markWalls.js (walls). Seconds, meters, degrees.

// ---------- winding up: one row for each kind and each state that ends in a blow ----------
//   back   he leans away from you by this much        pull   and moves back this far
//   low    he ducks by this share of his height       swell  and grows by this share, so you see it over the others
//   strike [seconds, degrees forward, meters forward]: the first moment of the blow itself
//   up     where the flash sits: share of his height
export const WIND = {
  blowball: { bump: { back: 24, pull: .30, low: .10, swell: 0, up: .75 }, wind: { back: 10, pull: 0, low: 0, swell: .22, up: .85 } },
  twolip: { wind: { back: 14, pull: .28, low: .06, swell: .10, up: .95 } },
  looseKite: { wind: { back: 16, pull: .35, low: 0, swell: .12, up: .80 } },
  // VALELIFE: Halfstorm
  pincher: { wind: { back: 16, pull: .30, low: .12, swell: .08, up: .95 } }, gullet: { wind: { back: 18, pull: .20, low: 0, swell: .12, up: .9 }, peck: { back: 14, pull: .2, low: 0, swell: 0, up: .9 } },
  rammer: { wind: { back: 7, pull: .35, low: .10, swell: .06, up: .9 }, butt: { back: 8, pull: .2, low: .05, swell: 0, up: .9 } }, snatcher: { wind: { back: 14, pull: .22, low: .06, swell: 0, up: .9 } },
  rotjaw: { wind: { back: 12, pull: .30, low: 0, swell: .08, up: 1.1 } }, cur: { wind: { back: 10, pull: .35, low: .16, swell: .06, up: .9 }, bite: { back: 8, pull: .18, low: .06, swell: 0, up: .9 } },
  // RAID: the Drowned Captain's crew. Their own clips wind up already, so little is added
  tableBoy: { wind: { back: 6, pull: .25, low: .10, swell: .04, up: 1.0 } }, cook: { wind: { back: 4, pull: .1, low: 0, swell: .06, up: 1.0 } }, harpooner: { wind: { back: 5, pull: .15, low: 0, swell: .04, up: 1.0 }, jabUp: { back: 6, pull: .15, low: 0, swell: 0, up: 1.0 } }, hauler: { wind: { back: 3, pull: .1, low: 0, swell: .05, up: 1.05 } },
  haymaker: { one: { back: 8, pull: .15, low: 0, swell: .04, up: .95 }, two: { back: 8, pull: .15, low: 0, swell: .04, up: .95 }, wind: { back: 14, pull: .25, low: .08, swell: .08, up: 1.0 } },
};
import { CRAB_GIVE, CRAB_WIND } from './rockCrab.js'; Object.assign(WIND, CRAB_WIND);          // ROCKCRAB
export const STRIKE = { cook: { chop: [.16, 6, .25] }, harpooner: { jab: [.14, 10, .2], throw: [.14, 10, .15] }, pincher: { snip: [.16, 14, .2] }, snatcher: { slash: [.14, 16, .2] }, rotjaw: { lunge: [.2, 8, .2] }, cur: { land: [.18, 14, .1] }, blowball: { bump: [.12, 30, .35] }, haymaker: { hit1: [.14, 12, .25], hit2: [.14, 12, .25], swing: [.18, 10, .2] } };
export const TIMES = { in: .38, shake: .72, tremble: 1.6 };          // leaned back after this share of the wait, trembling from here on (degrees)

// ---------- the flash: this long before the blow. It is the same moment from which a dodge counts as "Just in time" (DODGE.late, js/data/openCombat.js) ----------
export const FLASH = { before: .27, seconds: .24, size: .95, near: 16, color: '#fff6d2', core: '#ffffff', most: 5, sound: .55, giant: 1.25, giantNear: 34 };          // giant: how much bigger on a world boss's brow, and how far away it is still shown
export const SLOWER = { blowball: { bump: .52 } };                   // too quick to see from here: the wait before this blow lasts this long instead

// ---------- being hit: he gives way and springs back ----------
export const GIVE = {
  lean: 17, big: 34,                    // degrees away from the blow: an ordinary hit, the third one
  beats: 3.4, loose: .32,               // how fast he springs back, and how soon he is quiet (1 = at once)
  squash: .12,
  kind: { rammer: .5, rotjaw: .4, cur: .55, gullet: 1.1, pincher: 1.1, tableBoy: 1.15, cook: .45, harpooner: 1, hauler: .22, haymaker: .35, looseKite: 1.25, blowball: 1, twolip: 1.15 },          // heavy ones hardly move
  elite: .5,
};
Object.assign(GIVE.kind, CRAB_GIVE);          // ROCKCRAB
// a blow that was knocked out of his hands
export const BROKEN = { rest: 1.0, bits: 9, sound: .8 };

// QUIET FOES (switch `quietFoes`; the owner, Jan 1, 2027: no red warnings for anybody who isn't a boss). Without the shape on the ground the body has to be louder:
//   back, pull, swell = times what WIND says · lands = when such a blow really comes, out of its whole length (without it the white flash came too late) · glint = a light grows at his head from this share of the wait on until the white flash · far = meters it is seen from
export const QUIET = { back: 1.45, pull: 1.5, swell: 1.5, more: .05, lands: { peck: l => l - .3, butt: l => l - .3, bite: l => l * .62 }, glint: { from: .18, size: [.22, 1.05], color: '#ffb52e', most: 6, far: 26 } };

// ---------- walls around the shapes on the ground ----------
export const WALL = { high: .42, color: '#ff3a1c', top: '#ffe2b0', soft: .34, full: .92, most: 10, points: 56, near: 26 };
