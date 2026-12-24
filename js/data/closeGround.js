// CLOSE GROUND (switch closeGround): how sharp Bellwake's ground is near the camera. Code: js/bellwake/closeGround.js.
// Two parts: a fine painted grain over the whole ground (one small picture, repeated), and real tufts, little flowers and stones around the hero.
export const GRAIN={
  size:1024,meters:4,        // the fine picture: this many dots for this many meters
  grass:.62,dirt:.42,stone:.3,   // how strongly it shows on each kind of ground
  push:.16,                  // meters: how far the grain bends the painted colors under it, so soft edges turn into brush marks
  tip:'#fff2a0',             // the sun on the blades
};
export const CARPET={
  cell:2,reach:13.5,fade:3,  // squares of 2 m, laid out to 13.5 m around the hero; over the last 3 m they grow smaller
  tufts:44,flowers:10,stones:7,   // tries in every square (most are thrown out again: groups with clear ground between them)
  rim:56,                    // more tries that only count right beside a road, where the grass hangs over it
  view:[11.5,15,15.5,19],    // the camera's distance along the ground (9.5 normally): when it draws back for a giant, the flowers sink away first, then the tufts and stones
  low:.4,                    // Low graphics: this share of them
  height:[.16,.32],          // meters
  sway:.05,part:.75,         // the wind; how far from the hero's feet the blades lean away
};
// the little stones on and beside the roads: [chance, smallest, biggest] in meters
export const PEBBLES={small:[.78,.03,.08],flat:[.13,.15,.27]};
