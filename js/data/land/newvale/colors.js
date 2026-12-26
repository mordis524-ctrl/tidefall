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
export const ROCK = { low: '#7a5a86', body: '#a86f7c', light: '#e8a888', band: '#ffd8a8', shade: '#5c4a86', moss: '#5fa87a', wet: '#5a5a84' };
export const CAVEROCK = { floor: '#8d7a94', wall: '#6d5c8e', high: '#46427a', edge: '#c9a0b0' };
export const SEA = { deep: '#1f6f9a', body: '#2784a3', near: '#3cc3c4', foam: '#d8fff1', sky: '#f0b8c8' };
export const TREE = { bark: '#5b4056', grain: '#94635c', leaves: [['#1f5a58', '#2f8068', '#5aaa70', '#9ad07c'], ['#275468', '#2f7f8a', '#4fb29a', '#a5dda0'], ['#803d70', '#c4568a', '#f07f9c', '#ffc4b4']] };
export const AIR = { top: '#4a62cc', mid: '#86a8ea', low: '#ffd2b0', warm: '#ffdf9c', cloud: '#fff2ea', cloudShade: '#c79ac8' };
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
// the insides of the three caves (js/land/newvale/cavePaint.js). low to band = the layers of the rock, floor and floorDim = where one walks, day = light from the mouths, beam = light through the crack, dim = the soft light that is everywhere, hero = the light around him
export const CAVES = {
  cave:   { low: '#4a3f7c', body: '#6e5796', light: '#9a749f', band: '#d9a3a6', shade: '#2c2660', floor: '#b795a8', floorDim: '#6f5c8c', moss: '#3f8a76', leaf: '#8cc27a', day: '#ffc0a0', beam: '#ffe6b8', dim: '#8d86d6', hero: '#ffd9b4' },
  grotto: { low: '#3d3474', body: '#5b4a8c', light: '#7f68a8', band: '#b9a0d8', shade: '#241f58', floor: '#3f9aa0', floorDim: '#2f6f8c', moss: '#2f8f94', leaf: '#5cc4b0', day: '#ffc8b0', beam: '#dcecff', dim: '#8f92ec', hero: '#e8dcff' },
  hollow: { low: '#34406e', body: '#4c5a86', light: '#6b83a0', band: '#a3b8c0', shade: '#1f2a54', floor: '#7f8aa0', floorDim: '#4c5a80', moss: '#3f9274', leaf: '#8ccc84', day: '#c8f4f0', beam: '#ffffff', dim: '#7f98d4', hero: '#ffe4c8' },
};
export const INLAY = { stone: '#77699f', joint: '#544a80', gold: '#e6c878', pale: '#f3dcae' };          // the round floor in the grotto
// what grows and stands in the caves: [shaded, lit, how much it shines by itself]. The order is the one in tools/atelier/newvale/caveThings.py. Only the caps and splinters of the grotto shine a little: he asked for that look by name
export const CAVETHINGS = {
  grass: ['#1f6f7c', '#6fd0b4', 0], fern: ['#1f6a5c', '#86cf7c', 0], leaf: ['#2a7a54', '#a4d66c', 0], stem: ['#3f6a5a', '#8cb87a', 0], pink: ['#d0508e', '#ff9cc4', .16], turquoise: ['#1fa8a8', '#7ff0dc', .16], heart: ['#e8b84c', '#fff0b0', .1],
  cap: ['#a87ad8', '#eccbff', .30], capUnder: ['#7fc8d8', '#d8fff4', .26], capStem: ['#9a5c78', '#d99a9c', .04], splinter: ['#2fa8b8', '#a8fff0', .38], ivy: ['#236a50', '#7cc070', 0], root: ['#4a3650', '#a07a72', 0], wood: ['#4c3444', '#a0725c', 0], woodCut: ['#8a6450', '#e0b080', 0], rope: ['#7a6450', '#d8b880', 0], iron: ['#2f3450', '#7884a0', 0], rust: ['#6a3a3c', '#c07a54', 0],
};
export const CAVEWATER = { deep: '#1c5f8e', body: '#2fa8b4', shine: '#d8fff4', still: '#4a5a9a' };
