// LONG CLOTH AND LONG HAIR THAT MOVE BY THEMSELVES (js/looks/longCloth.js): the numbers. A model asks for it with `longCloth: '<name>'` in js/models.js and brings bones called <bones><chain>_<row>.
// Lengths in meters, on her at rest. `at` = [x to her left, y up, z ahead] in the pose the model was made in.
export const LONG_CLOTH = {
  minnow: {
    far: 26,          // farther from the camera than this it only follows her, nothing swings
    // what cloth and hair may not go into: from one place to another, each fixed to a bone, and how thick there. Where she is closer at rest than that, the resting distance counts
    bodies: {
      legs: [
        ...[['Left', 1], ['Right', -1]].flatMap(([s, m]) => [[s + 'UpLeg', null, .096, s + 'Leg', null, .078], [s + 'Leg', null, .078, s + 'Foot', null, .066], [s + 'Foot', null, .066, s + 'ToeBase', null, .054]]),
      ],
      back: [
        ['Hips', [0, .88, .03], .125, 'Spine1', [0, 1.10, .03], .110], ['Spine1', [0, 1.08, .03], .110, 'Spine2', [0, 1.28, .015], .108], ['Spine2', [0, 1.28, .015], .100, 'Neck', [0, 1.385, .010], .062],
        ...[['Left', 1], ['Right', -1]].flatMap(([s, m]) => [['Spine1', [m * .075, 1.12, .03], .092, 'Spine2', [m * .095, 1.30, .012], .078], [s + 'Shoulder', [m * .075, 1.345, .008], .060, s + 'Arm', null, .066], [s + 'Arm', null, .066, s + 'ForeArm', null, .062], [s + 'ForeArm', null, .050, s + 'Hand', null, .040]]),
      ],
    },
    cloth: [
      // her skirt: ten chains around her hips. upright = how much it hangs straight down whatever her hips do. lies = when she lies down it lies along her legs, so far from their middle. sit = when both thighs point ahead (degrees, from .. to) it lies on her lap and falls from her knees
      { bones: 'x_skirt', on: 'Hips', ring: true, hit: 'legs', floor: .012, upright: .55, sit: [38, 68], pull: [210, 120, 78], drag: [7.5, 5.5, 4.5], weight: 1.6, follow: .90, turn: .62, wide: [.55, 1.30], thick: .030, lies: .11 },
      // her long hair: seven chains from her right to her left. with = how much of each row stays with her back instead of her head
      { bones: 'x_lock', on: 'Head', by: 'Spine2', with: [.10, .42, .72, .92], hit: 'back', floor: .02, upright: .30, pull: [240, 120, 70, 48], drag: [8, 6, 5, 4.2], weight: 2.2, follow: .90, turn: .55, wide: [.70, 1.22], thick: .045 },
      // the two ends of her bow
      { bones: 'x_bow', on: 'Spine1', upright: .60, pull: [130, 60], drag: [5, 3.2], weight: 2.5, follow: .88, turn: .5, front: .004, thick: 0 },
    ],
  },
};
