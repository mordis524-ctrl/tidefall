// HUMAN HANDS ON A HEAVY WEAPON (switch `trueHold`, js/looks/trueHold.js): every number. The new swings themselves: assets/models/open/solar_true.json, made by tools/blender-heroes/rig/solar_true.py
export const HOLD = {
  oneSided: ['hook', 'cutlass', 'sabre', 'cleaver', 'walkingKiln', 'moonAntler', 'honeyStinger', 'carvingKnife', 'tessFirst'],      // sharp on one side only: turned over before the second hit, which comes back up. Everything else has two edges. A NEW ONE-SIDED BLADE GETS ITS NAME HERE
  wrist: { little: 28, thumb: 20, fold: 58, from: .7 },      // degrees a hand bends at most: toward the little finger, toward the thumb, forward and back. From this share of it on it gives way softly
  slant: 27,      // the handle lies this far slanted in his left fist at most (degrees)
  apart: .15,      // his fists are never further apart than this on a long handle (meters): wider, and the left wrist bends too far toward the thumb
  ground: { sink: .015, give: 60, tries: 4, ease: 150, wall: 1.1 },      // a weapon goes this deep into the ground at most (meters), and the arm lifts it at most this far (degrees), and comes down again this fast (degrees a second). Ground this much higher than his feet is a wall, nothing to lie on (meters)
  in: .07, out: .20,      // seconds until the handle turns with a swing, and until it is back
};
