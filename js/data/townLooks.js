// LOOKSTD: colors for the look-standard town pieces (docs/LOOK_STANDARD.md): lantern post, flower planter
// and meadow grass (js/kit/townLook.js). Every color those pieces show comes from here; the painted textures
// (paper lantern, wood grain) are painted from these lists too. Any placed piece can still take `colors`.
// Ramps run dark -> light: the piece picks a step by height (and facing), so the ramp IS the shading.

// Flower colors shared by the planter, the hanging basket and the meadow: underside, body, sunlit top.
export const BLOOMS = {
  rose:  ['#9a1446', '#ff4678', '#ffb3c6'],
  sun:   ['#d9701a', '#ffb02e', '#fff0a0'],
  cream: ['#c27a5a', '#ffd9b8', '#fffaf0'],
  lilac: ['#5b2a9c', '#b47fff', '#ecdcff'],
  coral: ['#a8282e', '#ff6a5c', '#ffc6a8'],
  aqua:  ['#126f86', '#40d6d2', '#c8fff4'],
};
export const FLOWER_EYE = '#ffd25a';   // flower centers (kept gold whatever the petal color)

// Leaf ramp for planter and basket foliage (greyscale leaf art, the ramp carries the hue).
export const BED_LEAVES = ['#164a40', '#227a4c', '#3aa64e', '#7cc84c', '#c8e872'];

export const LANTERN_POST = {
  post: '#743647',          // painted wood post (TOWN_PAINT.wood)
  base: '#4a4f70', baseTop: '#666d93', baseDark: '#2f2a45',   // stone plinth, darker where it meets the ground
  iron: '#3a2442',          // scroll arm, chain, basket hanger
  gold: '#ffb526',          // rings, finials, hook
  cap: '#10b2b4',           // teal roof: the cool off-color against the warm glow
  tassel: '#ff4678',        // rose gem under the lantern
  // Painted paper (like the blossom lanterns): edge, body, glowing core; ribs, frame bars, painted motif.
  paper: { edge: '#a2300f', body: '#ff9a2c', core: '#fff1b0', rib: '#7c2410', frame: '#5a1a12', motif: '#fff6c4' },
  glow: 1.7,                // brightness boost on the paper (over 1 lets the bloom catch the core)
  halo: '#ff8e27', pool: '#ae6021', shade: '#462547',
  basket: '#5c2f2a', basketBand: '#ffb526',
  basketBlooms: ['rose', 'lilac', 'sun'],
};

export const FLOWER_PLANTER = {
  // Wood grain canvas (like the blossom bark): base, streaks, plank gaps.
  wood: { base: '#8a3f3a', streaks: ['#5a2233', '#b5603f', '#d98a4e', '#6e2c3a'], gap: '#3b1426' },
  rail: '#e0874a',          // lighter top rail
  post: '#5e2a3c', cap: '#ffb526',
  soil: '#4a2c32', soilRim: '#2a1720',
  shade: '#3e2449',
  blooms: ['rose', 'sun', 'cream', 'lilac'],   // clumps along the bed, in this order
};

// Meadow grass: the blade ramp is built from the zone look's verge colors (main, accent) so every zone's grass
// matches its own verges; these are the ends it is pushed toward (deep shade at the root, sunlit tip).
export const MEADOW = {
  root: '#0f2f2c', tip: '#f0f2a0',
  fallback: { main: '#357853', accent: '#9dce56' },   // when the zone has no look
  blooms: ['rose', 'sun', 'lilac', 'aqua', 'coral'],
};
// Meadow grass, clumped version (meadowGrass with look:'clumps'). The blade ramp still starts from the zone's verge
// colors; root and tip push its ends further apart than MEADOW so clumps stand out from the painted ground.
export const MEADOW_CLUMPS = {
  root: '#0b4a4a', tip: '#fff59a', shade: '#1a5a4c',
  inShade: '#b2c9cc',                  // multiplies blades standing in a shadow (cool, never grey-black)
  radius: [.3, 1.05], gap: .98,        // clump size in metres; gap = how far apart (1 = touching)
  loose: .5,                           // share of the leftover spots that grow a small single tuft
  cards: 24, height: [.4, .92], tilt: .55,   // blade cards in the biggest clump, short edge / tall middle, lean back toward the camera (radians)
  flowering: .6, bloomSize: .42, blooms: ['rose', 'sun', 'lilac', 'coral', 'cream'],
};
