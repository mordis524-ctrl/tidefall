// THE NEW BELLWAKE VALE, every color. The grass, sky and golden light are the old Vale's own (js/zones/bellwake.js, js/data/zoneLooks.js), with clearer air.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  sand:    ['#f2d9a4', '#dcb986', '#ffeec2', '#e9cb92', '#ffffff'],
  meadow:  ['#7cbd72', '#43977c', '#b8df72', '#93cc74', '#fff0bc'],
  shelf:   ['#6fae86', '#3f8590', '#a0d08c', '#86c08a', '#ffc7ee'],
  top:     ['#86b79a', '#5a8aa0', '#b9dca4', '#9cc8a0', '#ffb6de'],
  wood:    ['#5a9a72', '#357a72', '#8cc276', '#6fae74', '#ffdcbb'],
  clearing:['#8fce7c', '#5aa87c', '#cdea86', '#a8d87c', '#fff0bc'],
};
export const SKINS = {
  path: { style: 'dirt', base: '#e8b87a', edge: '#a97450', tones: ['#ffd996', '#c88957', '#f2c88a', '#d99c66'] },
  plank: { style: 'planks', base: '#8a4a38', tones: ['#b3583f', '#a4503c', '#c0694a'], light: '#efae6e', worn: '#efae6e', stain: ['#5a3340'], row: .5, wide: 3.4 },
};
export const ROCK = { low: '#8c5f96', body: '#b9829f', light: '#e6b2ae', band: '#ffe2bf', shade: '#9a86c4', moss: '#5fa87a', wet: '#5a5a84' };
export const CAVEROCK = { floor: '#8d7a94', wall: '#6d5c8e', high: '#46427a', edge: '#c9a0b0' };
export const SEA = { deep: '#14559a', body: '#1c86b4', near: '#35bfca', light: '#9af2dc', foam: '#f4fff6', sky: '#dcc8dc', high: '#86a6ee', sun: '#ffe2a4' };
// Trees and bushes. ramps: from the dark belly of a crown over the middle to its lit top, and the hearts of the blossoms. Darks are full of color, never gray. Who wears which: grove.js
export const TREE = { bark: '#6a4660', grain: '#b07a78', moss: '#5aa56a', shade: '#33265e', ramps: {
  sea:     { steps: ['#0c3562', '#0f5f86', '#159aa6', '#3fc9b4', '#98ecc4', '#ebfddc'], heart: '#fff2b0' },          // the forest
  lagoon:  { steps: ['#152c66', '#1b5796', '#2690bd', '#4cc3cc', '#a0ead6', '#effde6'], heart: '#ffe9b8' },
  deep:    { steps: ['#0b2a50', '#0d4c70', '#14808c', '#2fae9c', '#7fdcb2', '#e4f9cc'], heart: '#ffd98a' },          // the oldest ones
  violet:  { steps: ['#2c1a66', '#5a2f9c', '#8f55cc', '#c088e2', '#ecbdf2', '#fff0fa'], heart: '#ffd070' },
  pink:    { steps: ['#481354', '#86206c', '#d63484', '#ff6a9e', '#ffa6ba', '#ffe4d8'], heart: '#ff9a3c' },          // the meadow
  lilac:   { steps: ['#3f175e', '#782b88', '#c149a6', '#ef7cba', '#ffb6d2', '#ffe9ea'], heart: '#ffb94a' },          // the high shelf
  gold:    { steps: ['#4c1038', '#8c1f3e', '#cf4130', '#fb8a26', '#ffc542', '#fff0a4'], heart: '#c03a34' },
  amber:   { steps: ['#541236', '#982a3a', '#de5a2c', '#ffa230', '#ffd65a', '#fff4b4'], heart: '#d2503a' },
  coral:   { steps: ['#5a1646', '#a4264c', '#e84c4c', '#ff7e5e', '#ffb482', '#ffe8c4'], heart: '#ffe27a' },
  cream:   { steps: ['#6a4a8a', '#a88ab8', '#e6c8cc', '#fff0d8', '#fffbea', '#ffffff'], heart: '#ffb52e' },
  leaf:    { steps: ['#0f464c', '#186a5c', '#2f9462', '#62ba62', '#9cd870', '#dcf49c'], heart: '#d8f08a' },          // undergrowth
  fern:    { steps: ['#0c3a58', '#125f6c', '#1f8c78', '#4ab67e', '#8ad88a', '#cdf0a4'], heart: '#d8f08a' },
} };
export const AIR = { top: '#3f63d6', mid: '#7ea8f2', low: '#ffdcb0', rose: '#f3bfd0', warm: '#ffdf9c', cloud: '#fff6ea', cloudShade: '#a99ad8', puff: '#fff4dc', petal: ['#ff9cc0', '#ffd0dc', '#b8d878'] };
export const LOOK = {
  sky: { top: '#5a66cc', mid: '#c4a8e0', horizon: '#ffd2a4', bottom: '#8fb8d8', sunCol: '#ffe0a0' },
  fog: { color: '#cfc3e4', density: .00135 },
  sun: { color: '#ffdfae', strength: 2.6, softness: 2.3 },
  fill: { sky: '#cfdcff', ground: '#a08cc0', strength: 1.18, bounce: '#ffd6a8', intensity: .3 },
  grade: { shadows: '#5a4aa8', highlights: '#ffe6b4', saturation: 1.08, contrast: 1.05 },
  bloom: .24, ao: .24, aoFar: 40, rays: .07, wind: 1,
  actor: { glow: '#fff0b8', intensity: .6 },
  water: { main: '#2784a3', accent: '#63e5d5', glow: '#ffffff', intensity: .8, speed: .6, scale: 1.1 }, ice: { main: '#7fd0ff', accent: '#dff8ff', glow: '#ffffff', intensity: .6 },
  surface: { main: '#8f78a8', accent: '#ffd28f', glow: '#ffeaac', intensity: .08 }, verge: { main: '#2f8d62', accent: '#a4d65c', glow: '#fff393', intensity: .12 }, pieces: {},
};
