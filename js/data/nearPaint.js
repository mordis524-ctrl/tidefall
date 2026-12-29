// HOW A HERO IS PAINTED WHEN THE CAMERA STANDS CLOSE (js/looks/nearPaint.js): the numbers.
export const NEAR = {
  solar: {
    shade: [[0, .26], [.36, .38], [.62, .78], [1, 1]],       // light on a surface (0 = turned away, .5 = edge of the shadow, 1 = facing it) -> how bright
    steel: [.42, .03, .26, 0],        // the sun's mirror, the sky on it, the dark band under the sky
    gold: [.30, .02, .20, 0],
    color: 1.16, lift: -.20, depth: .20, shoulder: [.34, .9, .34],     // shoulder: from this brightness to that one, the light gives way by this much: no steel is ever burned white
    tintSteel: [.86, .95, 1.10], tintGold: [1.04, .90, .62], tintBare: [.90, .79, .66],      // steel cooler, gold deeper, hair and skin warmer and calmer
    edge: .22,                                  // how much of the world's edge light he takes (1 = as the others): cloth went milky with it          // a little more color; brighter as a whole; darker toward the ground
    ink: [.16, .15, .20], line: .62,            // the line: his own paint times this, and how thin (1 = as the other heroes)
  },
  // NOLAN: the green of his dye map is rope, not gold, so nothing shines there; the brass buckles catch a little sun
  nolan: {
    shade: [[0, .30], [.36, .42], [.62, .80], [1, 1]], steel: [.30, .02, .18, 0], gold: [0, 0, 0, 0],
    color: 1.10, lift: -.14, depth: .18, shoulder: [.34, .9, .34], tintSteel: [1.04, .97, .84], tintGold: [1, .97, .92], tintBare: [.96, .90, .84],
    edge: .22, ink: [.16, .15, .20], line: .62,
  },
};
