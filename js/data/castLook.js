// ONE LOOK FOR EVERYBODY (switch `castLook`, off; docs/CAST_LOOK.md): Nell's paint on other people, without the ink line, and Nolan's size and face.
// Code: js/looks/castPaint.js (the paint), castFace.js (the face), castShow.js (the row to compare, ?castShow). Meters, measured on the body at rest.
// Background people (js/data/packPeople.js) wear the same paint with `cast: true` in their own line there: the new townsman does.
// ANOTHER PERSON: a row in `people` with the key from js/models.js. Everything else happens by itself.
export const CAST = {
  // shade = light on a surface (0 = turned away, 1 = facing it) -> how bright. own = light of their own. The same as Nell's in js/data/soulBodies.js.
  // rim = a warm edge of light. Nell's sea green one says "soul", so nobody else wears it (whether Minnow should is a secret of the story)
  paint: { shade: [[0, .40], [.34, .50], [.60, .86], [1, 1]], own: .24, rim: '#ffe2c8', rimK: .16 },
  people: {
    minnow: {},
    heroNolan: {
      height: 1.83, head: 1.07,          // he was 1.75. head = his head bone, on top of that
      // STURDY (switch `sturdyNolan`): broader at the same height, js/looks/sturdy.js. trunk = [wide, deep] of each part of his body, the arms and legs move apart with chest and hips. limbs = how much thicker, [at its beginning, at its end]
      sturdy: {
        trunk: { Hips: [1.04, 1.04], Spine: [1.04, 1.04], Spine1: [1.06, 1.06], Spine2: [1.08, 1.07] },
        limbs: { Arm: [1.08, 1.08], ForeArm: [1.08, 1.03], UpLeg: [1.05, 1.05], Leg: [1.05, 1.03] },
      },
      sturdyMore: {          // the stronger one, only in the test (?sturdyShow). The one the owner doesn't take goes
        trunk: { Hips: [1.08, 1.07], Spine: [1.08, 1.07], Spine1: [1.12, 1.10], Spine2: [1.15, 1.12] },
        limbs: { Arm: [1.17, 1.17], ForeArm: [1.17, 1.05], UpLeg: [1.12, 1.12], Leg: [1.12, 1.06] },
      },
      face: {
        front: .02,          // only what lies further ahead than this moves, never the back of his head
        eyes: { at: [[-.0333, 1.6112], [.0315, 1.6112]], half: [.0175, .0085], reach: 1.9, wide: 1.10, tall: 1.16 },          // the middle of each eye, half its size, how far around it the skin gives way (times half), how much bigger
        brows: { from: [[-.0508, 1.6272], [.0490, 1.6287]], to: [[-.0098, 1.6172], [.0098, 1.6172]], half: .0042, reach: 2.6, thick: 1.38, up: .0010, dark: .45 },          // each brow from its outer to its inner end, half as thick as this, so much thicker, raised, darker
      },
    },
  },
};
