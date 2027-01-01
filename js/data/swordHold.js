// SWORD HOLD (switch `swordHold`, the owner, Dec 29: "why can't we get ours to look just like that?"): a hand that is really closed around the handle.
// Before, the handle lay up to 5 cm away from the curled little finger: the grip had been set by hand for the Warrior's big glove.
//   CLOSE[body][side]   at = the middle of the handle in the hand bone's own space (meters), lean = degrees the blade tips toward the fingertips,
//                       r = half the thickness every handle gets inside the fist (meters), fist = how far each joint bends (degrees, like GRIPS.fist)
//                       Worked out on the skin of the hand by tools/heroes/close_grip.py: a finger bends until it touches. For another hero: run it, add his row, done.
//   GRASPED             the gear types that are held like this
import { NEW } from './newLooks.js';
export const GRASPED = ['sword', 'sword2h', 'axe', 'mace', 'dagger'];
export const CLOSE = {
  heroNolan: {
    Right: { at: [.0215, .0705, .032], lean: 20, r: .0145, fist: { Thumb: [-4.2, 45, 6], Index: [8.3, 85.2, 49.9], Middle: [44, 74.7, 35], Ring: [63.7, 51.1, 45.9], Pinky: [80.6, 47, 29.6], thumbSpread: 6 } },
    Left: { at: [-.021, .0704, .0311], lean: 20, r: .0145, fist: { Thumb: [-9, 32.3, 13.7], Index: [5.8, 82.1, 55.7], Middle: [41.9, 78.7, 33.7], Ring: [65.5, 50.9, 45.8], Pinky: [81.8, 45.8, 35.4], thumbSpread: -22.9 } },
  },
};
// THE NEW NOLAN (switch `newNolan`): his fingers are longer in the palm and slimmer, his own row in the old one's place
if (NEW.newNolan) CLOSE.heroNolan = {
  Right: { at: [.0204, .0847, .0278], lean: 20, r: .0145, fist: { Thumb: [0, 35.6, 45], Index: [0, 63.3, 39.2], Middle: [23.7, 47.6, 29.5], Ring: [37.7, 38.5, 23.9], Pinky: [49.5, 29.1, 18], thumbSpread: 11.5 } },
  Left: { at: [-.0193, .0845, .0258], lean: 20, r: .0145, fist: { Thumb: [-19.8, 45, 0], Index: [0, 67, 41.6], Middle: [20.2, 49.1, 30.4], Ring: [37.6, 42, 26], Pinky: [54.7, 31.4, 19.5], thumbSpread: -21.4 } },
};
// the closed grip of a body for a gear type, or null: the old way
export const closeGrip = (type, body, side = 'Right') => NEW.swordHold && GRASPED.includes(type) && CLOSE[body]?.[side] || null;
// how he stands (js/openCamera/ready.js): meters to an enemy before he raises his blade, and until he lowers it again, seconds he stays ready after the last enemy or his last blow, seconds from one stance to the other, and into and out of standing
export const STAND = { near: 13, leave: 17, after: 1.2, keep: 4, up: .28, down: .9, in: .22, out: .12 };
