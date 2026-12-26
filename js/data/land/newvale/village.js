// The fishing village behind the shut gate, seen from above: only a shell nobody gets into, the real village is a zone of its own. Pure data. Picture: js/land/newvale/village.js. The rock around it: COVE in shape.js.
// HOUSES: which cottage (js/data/packVillage.js), color set, x, z, size. Every door looks at the harbor. smoke = the chimney is lit
export const HOUSES = [
  ['cottage_long', 1, -233, 147.5, 1.2, 1], ['cottage_small', 3, -225.8, 145.2, 1.2], ['cottage_tall', 0, -219, 146.5, 1.25, 1], ['cottage_small', 2, -212.6, 149.5, 1.15], ['cottage_long', 0, -208.2, 156.5, 1.2], ['cottage_tall', 3, -206.8, 164.8, 1.2, 1], ['cottage_small', 1, -208, 171.8, 1.15], ['cottage_small', 0, -238.6, 154.5, 1.05], ['cottage_tall', 2, -203.2, 151.2, 1.05],
];
// what lies about on the quay: piece, x, z, turned (degrees)
export const QUAY = [['barrel', -215.4, 157, 0], ['barrel', -214.6, 158, 40], ['crate_fish', -213.4, 161.5, 20], ['crate', -213.2, 163, 70], ['stall', -221.5, 152.6, 170], ['stall', -217, 154.4, 215], ['rope_coil', -229.5, 152.8, 0], ['crate', -231, 153.6, 30], ['handcart', -212.2, 168, 80], ['sack', -227, 152.2, 0], ['bench', -211.8, 156.4, 260]];
// afloat: piece, x, z, turned (degrees)
export const BOATS = [['boatA', -229.5, 162, 24], ['boatB', -221.5, 160.2, 200], ['boatA', -219.8, 171.5, 96], ['boatB', -233.5, 169, 70], ['boatB', -226, 177.5, 130]];
export const JETTIES = [[-224.5, 158.6, 90, .75], [-216.4, 166.6, 4, .75]];          // x, z, turned, height over the water
