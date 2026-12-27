// THE NEW BELLWAKE VALE, the sizes of its trees in meters at size 1. Shared by the picture (js/land/newvale/forest.js), the walking and the camera.
// clear = how high the lowest leaves hang. Never under 6.5: the camera behind the hero runs below them, so no tree has to turn see-through or vanish (grove.js minds slopes and sizes).
// rows = the lumps of the crown: [how many, how far out, how high (0 to 1), how wide], parts of the crown. bent = how crooked the trunk is. leaf = meters across one picture. blooms, hang = how many pictures are blossoms, how many hang from the rim
export const TREES = [
  { name: 'tall tree', tall: 18, clear: 7.6, wide: 5.4, trunk: .60, bent: .55, boughs: 6, rows: [[5, .56, .17, .44], [4, .42, .52, .40], [2, .16, .84, .36]], leaf: 1.75, cards: 400, cardsFar: 96, blooms: .14, hang: .5, seed: 3 },
  { name: 'old tree', tall: 16.5, clear: 7.4, wide: 6.6, trunk: .80, bent: .85, boughs: 7, rows: [[6, .66, .20, .37], [4, .34, .56, .42], [1, .06, .82, .38]], leaf: 1.9, cards: 430, cardsFar: 100, blooms: .12, hang: .6, seed: 8 },
  { name: 'blossom tree', tall: 14.5, clear: 7.2, wide: 6.8, trunk: .82, bent: .95, boughs: 7, rows: [[6, .66, .22, .37], [3, .32, .62, .46], [1, .04, .80, .38]], leaf: 1.9, cards: 420, cardsFar: 100, blooms: 1.0, hang: .6, seed: 14 },
  { name: 'gold tree', tall: 15, clear: 7.2, wide: 6.2, trunk: .70, bent: .8, boughs: 7, rows: [[5, .62, .20, .40], [4, .40, .54, .40], [2, .14, .82, .36]], leaf: 1.8, cards: 410, cardsFar: 96, blooms: .5, hang: .5, seed: 21 },
  { name: 'ancient tree', tall: 24, clear: 9, wide: 10, trunk: 1.35, bent: 1.5, boughs: 9, rows: [[8, .72, .16, .29], [6, .46, .42, .34], [4, .28, .70, .31], [1, .05, .84, .28]], leaf: 2.5, cards: 600, cardsFar: 140, blooms: .22, hang: .7, seed: 30, near: 95 },          // always whole up to `near` meters: the ring around the clearing
  { name: 'dead tree', tall: 16, clear: 7.2, wide: 6.6, trunk: .74, bent: 2.0, boughs: 9, rows: [[4, .80, .10, .20], [3, .60, .48, .18], [2, .30, .86, .16]], leaf: 1.5, cards: 46, cardsFar: 30, blooms: .2, hang: .0, seed: 41, bare: true },          // around the castle: claws with a few rags of leaves
];
// undergrowth, looks only, never higher than 1.1 m
export const BUSHES = [
  { name: 'round bush', tall: .98, wide: 1.2, rows: [[5, .55, .30, .42], [1, .10, .60, .54]], leaf: .66, cards: 66, blooms: .30, seed: 5 },
  { name: 'fern', fronds: 11, long: 1.25, seed: 7 }, { name: 'big leaves', fronds: 8, long: .95, big: true, seed: 9 }, { name: 'fallen petals' },
];
