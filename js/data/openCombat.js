// OPEN CAMERA, the fighting: every number of the Warrior's hits, his dodge, his jump and who he goes for. Rules: js/openCamera/combo.js, jump.js.
// THE FAIR RULE: with the automatic swing he does 1 hit in .48 s. So a swing's `power` = its seconds / .48, or a little more for a swing that can miss
// because it is slow. Three light ones held: 3.13 in 1.50 s, the same as before. node tools/open/combo.mjs works it out and fails if it drifts.
export const BEAT = .48;
//   long    seconds until the next swing may begin        hit    when the blade meets somebody
//   power   times his normal damage                       wide   degrees to each side, reach in meters
//   others  the share everybody else in the arc gets      step   how far he steps into it, meters
//   feel    js/data/hitFeel.js                            clip   which move of his body, and how much of it is played ([start, end] as shares)
export const SWINGS = {
  light1: { long: .42, hit: .15, power: .82, wide: 62, reach: 2.7, others: .35, step: .55, knock: 2.6, feel: 'light', sound: .8 },
  light2: { long: .42, hit: .15, power: .82, wide: 68, reach: 2.7, others: .35, step: .55, knock: 2.6, feel: 'light', sound: .9 },
  light3: { long: .66, hit: .24, power: 1.49, wide: 80, reach: 3.1, others: .5, step: 1.0, knock: 7, feel: 'heavy', sound: 1, big: true },
  heavy1: { long: .80, hit: .36, power: 1.72, wide: 55, reach: 3.0, others: .45, step: .8, knock: 5, feel: 'medium', sound: 1 },
  heavy2: { long: .84, hit: .36, power: 1.95, wide: 100, reach: 3.1, others: .6, step: .7, knock: 7, feel: 'heavy', sound: 1, big: true },          // after one light: a wide sweep
  heavy3: { long: .92, hit: .42, power: 2.25, wide: 180, reach: 3.3, others: .7, step: 1.1, knock: 9, feel: 'heavy', sound: 1, big: true },         // after two lights: down on the ground
  airLight: { long: .46, hit: .12, power: .9, wide: 80, reach: 3.0, others: .4, step: 0, knock: 1.5, feel: 'medium', sound: 1, air: true },
  airHeavy: { long: .55, hit: 0, power: 1.9, wide: 180, reach: 3.2, others: .7, step: 0, knock: 8, feel: 'heavy', sound: 1, big: true, air: true },
};
export const COMBO = {
  hits: 3,
  hold: .16,              // a button held this long counts as holding
  forget: .75,            // this long without a swing and the next one is the first again
  rhythm: { from: -.17, to: .15, more: 1.10 },          // a press this close to the moment the next swing may begin: 10% more. Everything else: nothing is lost
};
export const AIM = {
  cone: 75, near: 1.6, range: 5.2,          // soft aim: enemies this many degrees to each side of where he wants to hit, or right next to him at any angle
  hold: .35,                                // the one he is hitting stays the one, unless somebody fits better by this much
  gap: 1.15,                                // he steps up to somebody until this far from their edge
  lunge: 2.6,                               // never farther than this in one step
  turn: 22,                                 // how quickly he turns to them
  lock: 22, drop: 27,                       // lock on: picked up to this far, let go beyond that
  flick: .75, flickRest: .35, flickMouse: 95,      // next target: stick this far over after it has rested under `flickRest`, or the mouse this far within an eighth of a second
};
export const SPREAD = { apart: 2.4, hero: 1.0, speed: 3.6, lens: 1.5, turns: 2, wait: .35 };      // enemies keep this many times their size between them and this far from him (meters), at most `turns` of them strike at once, the others wait; `lens`: how wide the lane from the camera to him stays free; they make room this fast
// how his body moves. Speeds are shares of his normal run (6.5 m a second), times in seconds, leans in degrees. Why: docs/research/21-fast-fighting-feel.md
export const MOVE = {
  start: .12, stop: .10, first: .35,        // to full speed, to a stand, and what the very first moment already gives
  walk: .34, walkTo: .30, runFrom: .75,     // the stick: under `walkTo` he walks at this share, from `runFrom` on he runs
  sprint: 1.23, sprintAfter: 1.0, sprintIn: .5,      // nobody near: after this long he runs this much faster, and takes this long to get there
  leanSide: 8, leanStart: 6, leanStop: 4, leanRun: 3, turnLean: 2.2, leanIn: 11,
  free: .10, freeBig: .18, freeIn: .08,     // after a blow has landed his legs are his own again this soon (the third: a bit later)
  tap: .25,                                 // two taps on the same key, or two pushes of the stick, this close together: he dashes
  dodgeRest: .5, dodgeTwo: 1.2, dodgeRow: 1.1,       // rest after a dodge, and after the second one within `dodgeRow` seconds
};
export const PACE = { light: .42, heavy: .22, chargeTurn: 9 };      // how fast he may run while a swing is on, as a share
export const DODGE = { late: .26, bonus: 1.25, seconds: 2.5, words: 'Just in time!' };      // a dodge this short before a blow lands: his next hits do a quarter more for a moment. Nobody ever needs it
export const JUMP = {
  high: 1.75, up: .36, down: .32,           // how high, seconds up and down
  short: .5,                                // letting go early: the jump ends at this share of its height
  late: .12, early: .13,                    // it still counts this long after an edge, and is remembered this long before landing
  steer: 1, slide: 5.5,                     // how much he can steer in the air; how fast he slides off a roof or a rock
  dark: .28, black: .16,                    // over a deadly edge: seconds until it is dark, and dark for this long
  deep: 7,                                  // ground this far below where he took off is a fall
  slam: 26,                                 // the heavy hit in the air: how fast he comes down
  hang: .16,                                // the light one keeps him up a moment
};
export const BEHIND = { near: 7 };          // blows from outside the picture are marked if they start this close
