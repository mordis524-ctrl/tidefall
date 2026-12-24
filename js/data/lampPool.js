// REAL LAMPS (switch `fewLamps`): every lit pixel is worked out once for every lamp of a zone, even for lamps far off screen. So only a few
// lamps are real, and they stand where they matter most in this picture. Code: js/graphics/lampPool.js.
export const LAMPS = {
  real: 6,          // real lamps at once. A zone with no more than this is left as it is
  zones: { iceCaverns: 7 },   // a zone that needs more
  skip: ['redmoon'],          // zones that look after their own lamps
  fade: .5,         // seconds a lamp takes to come or go when both would be in the picture
  keep: 1.35,       // a lamp that is on counts this much more, so two lamps of about the same worth don't take turns
};
