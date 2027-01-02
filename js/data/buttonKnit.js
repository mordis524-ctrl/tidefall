// THE KNITTED LAND (Button Island): the cliffs with their lace, the great wave of cloth on its two needles, all colors, and how the page's land is laid out. Code: js/packs/buttonKnit.js. Page: button-knit-test.html. docs/BUTTONKNIT.md
export const KNIT_KIT = {
  folder: 'assets/models/packs/village/buttonknit', near: { cliff: 36, cliffOut: 36, cliffIn: 36, lace: 30, laceOut: 30, laceIn: 30, wave: 66 } /* meters, beyond that the light version */, still: ['lace', 'laceOut', 'laceIn'] /* throws no shadow of its own */, wound: [0, 1, 1],
  long: 12, high: 10 /* one cliff */, bend: 12 / (Math.PI / 2) /* the radius of a corner: also 12 m, a quarter of a circle */, out: 1.85 /* so far out of its line nobody can walk into it from below */, lip: 1.15 /* so far out one may stand on top */, back: 3.3 /* so deep it reaches into the land */,
};
// Every part: which dye (DYE in js/data/buttonCastle.js), and how much lighter (+) or darker (-). A piece's own `colors` win: { crimson: 'plum' }
export const DYES = { Knit_Crimson: 'crimson', Knit_Teal: 'teal', Knit_Mustard: 'mustard', Knit_Cream: ['cream', -.03], Knit_Path: 'path', Knit_Meadow: 'meadow', Yarn_Crimson: 'poppy', Yarn_Cream: ['cream', .12], Yarn_Mustard: ['mustard', .06], Yarn_Teal: ['teal', .06] };
export const OWN = { path: '#f6dca2', meadow: '#86a63a' /* the forest's ground (`grass` in js/data/buttonForest.js) */ };
// THE WAVE. It stands on y = 0 and runs toward its own +x: foot at -4, as high as 41 m at x = 73, the tip hangs at x = 86, 14 m up. needles = its two knitting needles: [x, y, z of the middle, turn, lift (radians), size]. The ball is at the end they are turned to
export const WAVE = { needles: [{ at: [69.5, 37.1, -7.6], face: Math.PI + .09, lift: .15, size: 1.28 }, { at: [83.5, 39.3, 7.2], face: .16, lift: .33, size: 1.12 }], top: [73.5, 1.1] /* the lookout */, step: 1.5 /* higher than this nobody climbs at once */ };
// The land of the page. row: S = straight, O = a corner that comes forward, I = a corner that goes back. at = where the row starts, face = which way its front looks there (0 = +z)
export const LAND = { row: { at: [-44, 0], face: 0, row: 'SSIOSSSOSSSSSS' }, wave: { at: [-11, -28], face: 0 } };
