// ONE HAND FOR SMALL WEAPONS (switch `oneHand`, the owner, Dec 26): every number. What it does: js/looks/freeArm.js. The swings: assets/models/open/solar_one.json, made by tools/blender-heroes/rig/solar_one.py
// Places are meters from his left shoulder, turned with his chest: [out to his left, up, ahead]
export const ONE = {
  most: 1.2,      // a weapon up to this long (meters) that the game doesn't call two-handed is swung with one hand. Longer ones keep both
  spot: [-.035, -.235, .215],      // THE ONE SPOT of his free fist: in front of the lower ribs, elbow bent about 80 degrees
  elbow: [.55, -.45, -1], thumb: [-.25, 1, .15],      // where the elbow points, and the thumb side of the fist
  fist: { Thumb: [6, 34, 30], Index: [62, 82, 52], Middle: [64, 84, 54], Ring: [66, 84, 54], Pinky: [68, 84, 54], thumbSpread: 34 },      // closed, nothing in it (degrees, like GRIPS.fist)
  wind: [-.03, .015, .045], pull: [.05, .015, -.15],      // while the blade goes back the fist goes this far ahead, and with the cut it is pulled back by this much
  beat: { wind: -.055, pull: .055, stay: .10, home: .30 }, big: 1.2,      // seconds from the moment of the hit: farthest ahead, all the way back, until when, home again. The third hit pulls this much more
  step: .055, spring: { beats: 5.5, loose: .8 },      // how far it goes with each step of a run (meters), and how softly it follows
  in: .12, out: .20,      // seconds until the arm has its place, and until it is given back
};
