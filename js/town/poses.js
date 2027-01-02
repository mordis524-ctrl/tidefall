// HOW TOWNSPEOPLE HOLD THEMSELVES, on top of the five free clips (js/packs/people.js): sitting, waving, hammering, pushing the big wheel, cheering, turning a head after somebody.
// A pose bends bones a little after the clip has moved them. x = his side, y = up, z = where he looks. Angles in degrees. Pure except for the bones it is given.
//   POSES[name](bend, B, t, k)      bend(bone, x, y, z, radians)   B = { chest, neck, head, legs: [thigh l, r, foot l, r], arms: [upper l, r, lower l, r, calf l, r, hand l, r] }   k = 0..1 how much of it
const D = Math.PI / 180, S = Math.sin;
const arm = (bend, B, side, fwd, out, elbow = 0, k = 1) => { const i = side === 'l' ? 0 : 1, m = i ? -1 : 1; if (out) bend(B.arms[i], 0, 0, 1, m * out * D * k); if (fwd) bend(B.arms[i], 1, 0, 0, -fwd * D * k); if (elbow) bend(B.arms[i + 2], 1, 0, 0, -elbow * D * k); };
export const POSES = {
  sit(b, B, t, k) { for (const i of [0, 1]) { b(B.legs[i], 1, 0, 0, -84 * D * k); b(B.arms[i + 4], 1, 0, 0, 82 * D * k); } arm(b, B, 'l', 14, -2, 32, k); arm(b, B, 'r', 14, -2, 32, k); /* hands on his lap (Dec 29: they hung in the air) */ },
  eat(b, B, t, k) { POSES.sit(b, B, t, k); const u = Math.max(0, S(t * .9)) ** 3; arm(b, B, 'r', 30 * u, 0, 62 * u, k); b(B.head, 1, 0, 0, 8 * D * k); },
  // elbow bent beside him, forearm up, palm to whoever he waves at: only forearm and hand rock, the hand a little late (the owner, Dec 29: the straight arm looked like a car door)
  wave(b, B, t, k) { const up = B.arms[1], fore = B.arms[3], hand = B.arms[7], r = S(t * 8), late = S(t * 8 - .7); b.aim(up, fore, -.72, -.58, .38, k); b.aim(fore, hand, -.27 + .28 * r, 1, .26, k); b.palm(fore, hand, .5 * k); b.palm(hand, hand, k); b.aim(hand, hand.getObjectByName('middle_01_r'), -.23 + .42 * late, 1, .10, k); b(B.head, 0, 0, 1, 3 * D * k); },
  cheer(b, B, t, k) { const u = 8 * S(t * 11); arm(b, B, 'r', 0, 150 + u, 20, k); arm(b, B, 'l', 0, 150 - u, 20, k); },
  hammer(b, B, t, k) { const c = t * 1.15 % 1, u = c < .62 ? c / .62 : 1 - (c - .62) / .38 * 1.0, e = u * u * (3 - 2 * u); b(B.chest, 1, 0, 0, (16 - 14 * e) * D * k); arm(b, B, 'r', 40 + 95 * e, 6, 30 + 40 * e, k); arm(b, B, 'l', 42, -6, 38, k); b(B.head, 1, 0, 0, 12 * D * k); },
  push(b, B, t, k) { b(B.chest, 1, 0, 0, 24 * D * k); arm(b, B, 'l', 78, 4, 14, k); arm(b, B, 'r', 78, 4, 14, k); b(B.head, 1, 0, 0, -14 * D * k); },
  mend(b, B, t, k) { POSES.sit(b, B, t, k); const u = S(t * 2.6); arm(b, B, 'r', 10 + 8 * u, 6 + 10 * u, 24 + 10 * u, k); arm(b, B, 'l', 14, 2, 22, k); b(B.head, 1, 0, 0, 18 * D * k); },
  plane(b, B, t, k) { const u = S(t * 2.2); b(B.chest, 1, 0, 0, (30 + 6 * u) * D * k); arm(b, B, 'r', 56 + 16 * u, 4, 26 - 12 * u, k); arm(b, B, 'l', 60 + 14 * u, -2, 22 - 10 * u, k); },
  sweep(b, B, t, k) { const u = S(t * 2.4); b(B.chest, 0, 1, 0, 14 * u * D * k); b(B.chest, 1, 0, 0, 10 * D * k); arm(b, B, 'r', 44, -6, 50, k); arm(b, B, 'l', 30, -4, 30, k); },
  drink(b, B, t, k) { POSES.eat(b, B, t, k); }, cross(b, B, t, k) { POSES.sit(b, B, t, k); }, tend() {},
  lean(b, B, t, k) { b(B.head, 1, 0, 0, -12 * D * k); /* the recording looks at its shoes */ },
  think(b, B, t, k) { arm(b, B, 'r', 28, -8, 118, k); b(B.head, 1, 0, 0, 8 * D * k); },
  slump(b, B, t, k) { POSES.sit(b, B, t, k); b(B.chest, 1, 0, 0, 22 * D * k); b(B.neck, 1, 0, 0, 14 * D * k); b(B.head, 1, 0, 0, 16 * D * k); },
  play(b, B, t, k) { arm(b, B, 'l', 46, 10, 74, k); arm(b, B, 'r', 34 + 8 * S(t * 12), 4, 62 + 12 * S(t * 12), k); b(B.head, 0, 0, 1, 6 * S(t * 3) * D * k); },
  dance(b, B, t, k) { arm(b, B, 'r', 20, 60 + 30 * S(t * 6), 40, k); arm(b, B, 'l', 20, 60 - 30 * S(t * 6), 40, k); b(B.chest, 0, 1, 0, 16 * S(t * 3) * D * k); },
  fight(b, B, t, k) { const u = Math.max(0, S(t * 5.2)); arm(b, B, 'r', 30 + 105 * u, 10, 40 * (1 - u), k); arm(b, B, 'l', 40, 10, 60, k); b(B.chest, 0, 1, 0, -20 * u * D * k); },
  point(b, B, t, k) { arm(b, B, 'r', 82, 6, 4, k); },
  // RAID: the villagers on the gate (js/land/newvale/raid/village.js)
  windUp(b, B, t, k) { arm(b, B, 'r', 172, 14, 62, k); arm(b, B, 'l', 62, 10, 12, k); b(B.chest, 1, 0, 0, -14 * D * k); b(B.chest, 0, 1, 0, 26 * D * k); },
  hurl(b, B, t, k) { arm(b, B, 'r', 46, -10, 6, k); arm(b, B, 'l', -28, 14, 22, k); b(B.chest, 1, 0, 0, 30 * D * k); b(B.chest, 0, 1, 0, -30 * D * k); },
  heave(b, B, t, k) { arm(b, B, 'r', 166, 16, 20, k); arm(b, B, 'l', 166, 16, 20, k); b(B.chest, 1, 0, 0, -12 * D * k); },
  letGo(b, B, t, k) { arm(b, B, 'r', 72, 10, 4, k); arm(b, B, 'l', 72, 10, 4, k); b(B.chest, 1, 0, 0, 34 * D * k); },
  watch(b, B, t, k) { arm(b, B, 'r', 38, 2, 96, k); arm(b, B, 'l', 38, 2, 96, k); b(B.chest, 1, 0, 0, (14 + 1.5 * S(t * 1.3)) * D * k); b(B.head, 1, 0, 0, 14 * D * k); },
  pulled(b, B, t, k) { arm(b, B, 'r', 96 + 5 * S(t * 7), -4, 0, k); arm(b, B, 'l', 78 + 9 * S(t * 7 + 1), -8, 10, k); b(B.chest, 1, 0, 0, 10 * D * k); b(B.head, 1, 0, 0, -12 * D * k); for (const i of [0, 1]) { b(B.legs[i], 1, 0, 0, (-30 + 7 * S(t * 8 + i * 3)) * D * k); b(B.arms[i + 4], 1, 0, 0, (24 + 8 * S(t * 8 + i * 3)) * D * k); } },
  tumble(b, B, t, k) { arm(b, B, 'r', 130 + 20 * S(t * 13), 40, 20, k); arm(b, B, 'l', 120 - 20 * S(t * 13), 44, 20, k); for (const i of [0, 1]) { b(B.legs[i], 1, 0, 0, (-34 + 26 * S(t * 11 + i * 3)) * D * k); b(B.arms[i + 4], 1, 0, 0, 40 * D * k); } },
  duck(b, B, t, k) { b(B.chest, 1, 0, 0, 30 * D * k); arm(b, B, 'r', 60, 30, 100, k); arm(b, B, 'l', 60, 30, 100, k); b(B.head, 1, 0, 0, 22 * D * k); },
};
// SEATED, with the Mixamo motions (switch `townMotions`): legs, hips and back come from the clip SitIdle, these only move arms and head on top of it. Same names as above, js/town/bodies.js picks.
export const LAP = {
  sit() {}, drink() {}, cross() {},          // whole motions of their own (SEATED in js/data/townMotions.js)
  // forearms on the table, and now and then the right hand goes to his mouth
  eat(b, B, t, k) { const u = Math.max(0, S(t * .9)) ** 3, v = 1 - u; b.aim(B.arms[0], B.arms[2], .22, -.84, .5, k); b.aim(B.arms[2], B.arms[6], -.34, .16, .93, k); b.aim(B.arms[1], B.arms[3], -.22 - .1 * u, -.84 + .2 * u, .5 + .1 * u, k); b.aim(B.arms[3], B.arms[7], .34 * v + .42 * u, .16 * v + .86 * u, .93 * v + .1 * u, k); b(B.head, 1, 0, 0, (8 - 4 * u) * D * k); },
// both hands over his lap with the net between them: the left one holds, the right one pulls the needle through, up and out
  mend(b, B, t, k) { const u = .5 + .5 * S(t * 2.6); b.aim(B.arms[0], B.arms[2], .2, -.88, .36, k); b.aim(B.arms[2], B.arms[6], -.3, .06, .92, k); b.aim(B.arms[1], B.arms[3], -.2 - .12 * u, -.88, .36, k); b.aim(B.arms[3], B.arms[7], .32 - .5 * u, .1 + .3 * u, .9, k); b(B.neck, 1, 0, 0, 8 * D * k); b(B.head, 1, 0, 0, 14 * D * k); },
  slump(b, B, t, k) { b(B.neck, 1, 0, 0, 16 * D * k); b(B.head, 1, 0, 0, 20 * D * k); },
  // somebody who talks while he sits: small nods, and the right hand leaves the knee now and then
  tell(b, B, t, k) { const u = Math.max(0, S(t * 1.15)) ** 2 * k; b.aim(B.arms[1], B.arms[3], -.3, -.84, .46, u); b.aim(B.arms[3], B.arms[7], -.02, .3 + .12 * S(t * 4), .95, u); b(B.head, 1, 0, 0, (2.5 * S(t * 2.3) + 1.5 * S(t * 3.7)) * D * k); },
};
// a thing in his right hand, held over a counter (low = 0) and laid down on it (low = 1): js/town/errands.js
export const hold = (b, B, k, low) => { const m = (x, y) => x + (y - x) * low; b.aim(B.arms[1], B.arms[3], m(-.3, -.18), m(-.68, -.62), m(.62, .76), k); b.aim(B.arms[3], B.arms[7], m(.05, .02), m(.5, -.02), m(.84, 1), k); };
export const SITS = new Set(['sit', 'eat', 'mend', 'slump', 'drink', 'cross']);
