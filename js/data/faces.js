// FACES THAT LIVE (js/looks/face.js): the numbers. A model asks for it with `face: '<name>'` in js/models.js.
export const FACES = {
  minnow: {
    far: 18,               // farther away than this her face keeps still
    lid: 42.3,             // degrees until a lid is closed: worked out by tools/blender-heroes/minnow/face.py
    blink: .17,            // seconds a blink takes
    look: [20, 11],        // her eyes turn at most this far to the side, up and down (degrees)
    jaw: 8.5,              // degrees her jaw opens when she talks loudest
    // brow = millimeters up, tilt = inner ends up (degrees), smile = corners of her mouth, lid = a little closed, jaw = a little open
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: 0, jaw: 0 }, happy: { brow: 1.6, tilt: 0, smile: 1, lid: .10, jaw: 0 }, sad: { brow: .6, tilt: -9, smile: -.8, lid: .12, jaw: 0 }, surprised: { brow: 3.6, tilt: 0, smile: -.2, lid: -.10, jaw: .28 }, worried: { brow: 1.8, tilt: -7, smile: -.7, lid: -.04, jaw: 0 } },
  },
  // NELL: fitted with the face kit (tools/blender-heroes/facekit/). Bold low brows: they need a little less than Minnow's
  nell: {
    far: 18, lid: 42.7, blink: .16, look: [19, 11], jaw: 8.5,
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: .02, jaw: 0 }, happy: { brow: 1.8, tilt: -3, smile: 1.1, lid: .09, jaw: 0 }, sad: { brow: .8, tilt: -13, smile: -1.1, lid: .14, jaw: 0 }, surprised: { brow: 3.6, tilt: -3, smile: -.3, lid: -.10, jaw: .28 }, worried: { brow: 2.0, tilt: -11, smile: -.9, lid: -.02, jaw: 0 } },
  },
  // TESS, the smith's daughter: fitted with the face kit. She rests in a small smile
  tess: {
    far: 18, lid: 35.2, blink: .15, look: [19, 11], jaw: 8.5,
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: .02, jaw: 0 }, happy: { brow: 1.8, tilt: -2, smile: 1.1, lid: .09, jaw: 0 }, sad: { brow: .6, tilt: -12, smile: -1.4, lid: .14, jaw: 0 }, surprised: { brow: 3.4, tilt: -2, smile: -.4, lid: -.10, jaw: .28 }, worried: { brow: 1.8, tilt: -10, smile: -1.1, lid: 0, jaw: 0 } },
  },
  // NOLAN, the new one. His brows are part of his skin and lean inward by nature, and his mouth rests in a small smile: his sad and worried faces need bigger numbers than hers
  nolan: {
    far: 18, lid: 37.4,    // worked out by tools/blender-heroes/rig/nolan2_face.py
    blink: .16, look: [18, 10], jaw: 8.5,
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: 0, jaw: 0 }, happy: { brow: 1.8, tilt: -3, smile: 1.3, lid: .08, jaw: 0 }, sad: { brow: .4, tilt: -17, smile: -2.2, lid: .16, jaw: 0 }, surprised: { brow: 2.4, tilt: -4, smile: -.8, lid: -.10, jaw: .28 }, worried: { brow: 1.4, tilt: -15, smile: -1.5, lid: 0, jaw: 0 } },
  },
  // the older Nolan (switch olderNolan): calmer, his lids a little heavier, and his mouth no longer rests in a smile
  nolan3: {
    far: 18, lid: 37.4, blink: .17, look: [18, 10], jaw: 8.5,
    moods: { calm: { brow: 0, tilt: 0, smile: 0, lid: .05, jaw: 0 }, happy: { brow: 1.4, tilt: -3, smile: 1.9, lid: .11, jaw: 0 }, sad: { brow: .4, tilt: -16, smile: -1.4, lid: .18, jaw: 0 }, surprised: { brow: 2.6, tilt: -4, smile: -.3, lid: -.08, jaw: .28 }, worried: { brow: 1.4, tilt: -14, smile: -.9, lid: .04, jaw: 0 } },
  },
};
