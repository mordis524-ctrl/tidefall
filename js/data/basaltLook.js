// BASALT: every color and shape number of the basalt pillar (js/kit/basaltPillar.js). Change it here and all Ember rooms follow.
export const BASALT = {
  // Side color by height: lava bounce at the foot, saturated plum in the middle, dusty violet near the top.
  side: [[0, '#c2412c'], [.12, '#7a2f4a'], [.32, '#5c3a70'], [.65, '#6d4d8a'], [1, '#8a68a6']],
  top: '#a486bd', topHeart: '#8a6ba6',       // the flat top of each column: rim side, middle
  worn: '#e9b7b0', chamfer: .4,              // worn light edges; chamfer = how much of it the upright edges get
  joint: '#2c1636',                          // thin dark cracks across a column
  tint: { dark: '#ffffff', warm: '#ffd9cf' },// dark: false pillars are a touch warmer
  far: '#9c8596',                            // columns out in the lava: calmer, so the room stays in front
  seam: [[0, '#ffe07a'], [.35, '#ff9a34'], [.75, '#f04d16'], [1, '#8a1c22']],   // heat between the columns, foot to top
  seamPower: 1.9, farSeamPower: 1, pulse: .22,
  pool: '#a83a10',                           // warm light on the floor at the foot
  gem: ['#a56bff', '#d9b0ff'],               // small amethyst on some pillars: the cool accent
  // Seven columns per pillar (middle, then six round it from the back clockwise): share of the full height.
  // The front ones are low, so the steps face the game camera.
  steps: [
    [1, .9, .78, .5, .26, .58, .84],
    [.94, 1, .7, .4, .46, .24, .72],
    [.9, .82, 1, .62, .3, .42, .6],
  ],
  small: { under: .7, steps: [1, .72, .44] },   // pillars thinner than this (metres) are a stack of three thicker columns
};
