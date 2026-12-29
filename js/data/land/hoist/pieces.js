// HOIST, the owner's small pieces (ChatGPT's sculpts, Dec 28; switch `hoistPieces`): the wheel, the rope basket, three stalls, three flower tubs. Pure data.
// Drawn by js/land/hoist/pieces.js. File: assets/models/packs/village/hoist.glb and .webp (one picture for all), made by tools/atelier/packs/hoist.mjs, which also reads SHEET and RECOLOR here.
import { STEPS } from './shape.js';
const Q = STEPS.quay.h, M = STEPS.market.h, U = STEPS.upper.h;

// ---------- the picture: 3 x 2 squares. piece: [column, row, size] in squares ----------
export const SHEET = { square: 768, cols: 3, rows: 2, at: { BigWheel: [0, 0, 1], StallFish: [1, 0, 1], StallFood: [2, 0, 1], StallSea: [0, 1, 1], RopeBasket: [1, 1, .5], FlowersA: [1.5, 1, .5], FlowersB: [1, 1.5, .5], FlowersC: [1.5, 1.5, .5] } };
// ---------- his colors, moved toward the village's rose stone and sea green. piece: columns and rows of its own paint card, then [column, row, new color]. Changed one? Run the tool again ----------
export const RECOLOR = {
  StallFish: { grid: [4, 7], to: [[3, 4, '#33809c'], [2, 3, '#62c4b8'], [3, 6, '#3f7f92'], [3, 3, '#dc5f56']] },
  StallFood: { grid: [4, 7], to: [[3, 4, '#e0604f'], [2, 6, '#c9604f']] },
};
// a whole piece in other colors, for another land or another day: a color laid over it (js/land/hoist/pieces.js `make`)
export const TINT = {};

// ---------- the wheel ----------
// turns = how far it goes around for one way of the street (radians; the stand-in's 21 was faster than its crew can walk), grip = how far behind his handle a pusher's goal lies, street going up and coming down (radians; under 0 = ahead of it, because everybody walks about .9 m behind his goal), rope = where the rope leaves the drum
export const WHEEL_NEW = { turns: 12, grip: [-.15, -.3], high: 1.75, r: 1.12, rope: .8 };

// ---------- which of the three stalls of PROPS is which: by its angle ----------
export const STALL_IS = { '-5': 'StallFish', 10: 'StallFood', 21: 'StallSea' };
export const STALL_HIGH = 2.9;          // no jump gets in under the roof

// ---------- flower tubs: piece, angle, meters, height, turned. Beside doors and at corners, never in the way ----------
const tub = (n, deg, r, y, turn = 0) => ({ n: 'Flowers' + n, deg, r, y, turn });
export const TUBS = [
  // the market: both sides of Patty's door, then along the homes
  tub('A', -24.0, 39.55, M, 20), tub('B', -19.0, 39.55, M, 200), tub('C', -70.4, 42.5, M), tub('A', -44.4, 42.6, M, 70), tub('B', 26.3, 42.0, M, 140), tub('C', 43.6, 42.4, M), tub('A', 11.2, 42.6, M, 250),
  // the quay: beside Marge's door
  tub('B', 14.9, 24.1, Q, 60),
  // the upper step
  tub('C', -35.9, 57.2, U), tub('A', 20.1, 57.2, U, 30), tub('B', 33.9, 57.4, U, 100),
];
export const TUB = { r: .42, high: .85 };
