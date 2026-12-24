// SHARPNESS THAT ADJUSTS ITSELF (switch `autoSharp`): when a computer can't keep up, the picture is worked out with fewer dots and
// stretched, a little softer and a lot faster. Texts, bars and menus are never touched. Rules: js/graphics/autoSharp.js, no drawing in there.
export const SHARP = {
  steps: [1, .86, .74, .62],   // share of the full width and height. .62 = 38% of the dots
  most: 5.2e6,                 // never more dots than this, on any screen (a 4K monitor has 8.3 million)
  late: 20,                    // ms: a picture that took longer came late (under 50 a second)
  look: 30,                    // pictures in one look
  bad: .3, badLooks: 2,        // this share came late, this many looks in a row = one step softer
  good: .06, calm: 14,         // hardly any late ones for this many seconds = one step sharper
  helps: .06,                  // a step has to make pictures this much faster. If not, dots were not the problem: step back
  settle: 12,                  // pictures to skip after a change
  again: 40, longest: 300,     // seconds before the next try after one that did not work; doubles every time, up to `longest`
  hiccup: 90,                  // ms: a single long wait says nothing about dots
};
