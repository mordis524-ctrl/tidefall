// THE NEW BELLWAKE VALE, every color. The grass, sky and golden light are the old Vale's own (js/zones/bellwake.js, js/data/zoneLooks.js), with clearer air.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  sand:    ['#f2d9a4', '#dcb986', '#ffeec2', '#e9cb92', '#ffffff'],
  meadow:  ['#7cbd72', '#43977c', '#b8df72', '#93cc74', '#fff0bc'],
  shelf:   ['#6fae86', '#3f8590', '#a0d08c', '#86c08a', '#ffc7ee'],
  top:     ['#727a78', '#454a62', '#9a9884', '#646478', '#7a2438'],          // the castle level: ash and dry grass, nothing here is healthy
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
  dead:    { steps: ['#0d0a18', '#1e1329', '#39193a', '#5a203c', '#7e2c3e', '#a8544c'], heart: '#e0503a' },          // the castle level: dried blood
  ash:     { steps: ['#0e0f1c', '#1c2034', '#353a52', '#4c5068', '#676a80', '#8b8a98'], heart: '#8a3444' },
  briar:   { steps: ['#0a0c18', '#141a2a', '#242c3c', '#3a4250', '#565c66', '#80807e'], heart: '#8a3444' },
  leaf:    { steps: ['#0f464c', '#186a5c', '#2f9462', '#62ba62', '#9cd870', '#dcf49c'], heart: '#d8f08a' },          // undergrowth
  fern:    { steps: ['#0c3a58', '#125f6c', '#1f8c78', '#4ab67e', '#8ad88a', '#cdf0a4'], heart: '#d8f08a' },
} };
export const AIR = { top: '#3f63d6', mid: '#7ea8f2', low: '#ffdcb0', rose: '#f3bfd0', warm: '#ffdf9c', cloud: '#fff6ea', cloudShade: '#a99ad8', petal: ['#ff9cc0', '#ffd0dc', '#b8d878'] };
// The castle level is the one bad place of this land: how light, air and sky change on the way up (js/land/newvale/gloom.js). from, full = meters above the sea where it begins and where it is all there
export const GLOOM = {
  from: 50, full: 67, light: '#83829c', fade: .62, ash: '#b9b6c6',          // what everything up there is multiplied with, how much color it loses, what drifts in the air
  air: { top: '#141830', mid: '#2b2f4c', low: '#7a5a6c', rose: '#4c4060', warm: '#a8685c', cloud: '#5c5c7c', cloudShade: '#232540' },
  fog: '#57536e', density: 1.75, sun: '#b4b6d4', sunK: 1.05, sky: '#8c90b0', ground: '#6a6288', fillK: 1.3,
  storm: { at: [0, -176], y: 174, r: 128, dark: '#0f1022', body: '#2a2c48', edge: '#5a5474', rim: '#a07890', flash: '#c9d2ff', every: [7, 16] },
  window: '#ff9a3c', cloth: '#7c1424', clothDark: '#2a0c1c', mist: '#8a8aa8',
};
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
  cave:   { low: '#584a8a', body: '#80649f', light: '#b088a8', band: '#ecbcaa', shade: '#2c2660', floor: '#b795a8', floorDim: '#6f5c8c', moss: '#3f8a76', leaf: '#8cc27a', day: '#ffcca8', beam: '#ffe2c0', dim: '#a49cdc', haze: '#6f5a9c', hero: '#ffd9b4' },
  grotto: { low: '#4c4490', body: '#6f5ea6', light: '#9a86c4', band: '#d0bcee', shade: '#241f58', floor: '#4a9c9c', floorDim: '#4a6a94', moss: '#2f8f94', leaf: '#5cc4b0', day: '#ffc8b0', beam: '#dcecff', dim: '#a4a6f0', haze: '#8478cc', hero: '#e8dcff' },
  hollow: { low: '#445282', body: '#55659a', light: '#6b83a0', band: '#a3b8c0', shade: '#1f2a54', floor: '#7f8aa0', floorDim: '#4c5a80', moss: '#3f9274', leaf: '#8ccc84', day: '#c8f4f0', beam: '#ffffff', dim: '#94aadc', haze: '#7ba4b8', hero: '#ffe4c8' },
};
export const INLAY = { stone: '#8e82ae', joint: '#5a4f86', gold: '#e6c878', pale: '#f3dcae' };          // the round floor in the grotto
// what grows and stands in the caves: [shaded, lit, how much it shines by itself]. The order is the one in tools/atelier/newvale/caveThings.py. Only the caps and splinters of the grotto shine a little: he asked for that look by name
export const CAVETHINGS = {
  grass: ['#1f6f7c', '#6fd0b4', 0], fern: ['#1f6a5c', '#86cf7c', 0], leaf: ['#2a7a54', '#a4d66c', 0], stem: ['#3f6a5a', '#8cb87a', 0], pink: ['#d0508e', '#ff9cc4', .16], turquoise: ['#1fa8a8', '#7ff0dc', .16], heart: ['#e8b84c', '#fff0b0', .1],
  cap: ['#8458c8', '#f2d6ff', .16], capUnder: ['#6fc4d4', '#d8fff4', .22], capStem: ['#9a5c78', '#d99a9c', .04], splinter: ['#2a8fb0', '#74e4dc', .22], ivy: ['#236a50', '#7cc070', 0], root: ['#4a3650', '#a07a72', 0], wood: ['#43324a', '#93746a', 0], woodCut: ['#80645c', '#d4ac88', 0], rope: ['#6a5650', '#b89a78', 0], iron: ['#2f3450', '#7884a0', 0], rust: ['#6a3a3c', '#c07a54', 0],
};
export const CAVEWATER = { deep: '#1c5f8e', body: '#2fa8b4', shine: '#d8fff4', still: '#4f78a8' };

// THE GROTTO'S MUSHROOMS AND WATER (js/land/newvale/grotto.js, grottoFall.js). kins = lilac, pink, turquoise: deep = the shaded edge of a cap, lit = its crown, dot = its soft spots, gill = the light under it near the edge, heart = near the stem (warm gold).
// stem = foot and head, ring = the soft ring round the stem. glow = how strong the light they throw on rock and floor is. fall = the falling water, spore = what drifts in the air
export const GROTTOLOOK = {
  kins: [
    { deep: '#7a4fc6', lit: '#d9b6ff', dot: '#fff0ff', gill: '#d58cff', heart: '#ffd690' },
    { deep: '#b83a98', lit: '#ff9ed4', dot: '#fff0e4', gill: '#ff7cc0', heart: '#ffd27c' },
    { deep: '#1f8fae', lit: '#8ff0e0', dot: '#f4fff0', gill: '#5cecdc', heart: '#ffe6a0' },
  ],
  stem: ['#6a4c9c', '#dcbce0'], ring: '#f0d8dc', rim: '#f4e4ff',
  fall: { deep: '#0d5a98', body: '#28aed0', shine: '#eafffb', mist: '#c8f4ff', pool: '#0a3a8c' }, spore: ['#ffd98a', '#ff9fce', '#8ff6e6', '#d8b4ff', '#ffe9b8'],
  glow: 1, tunnel: .54, shaft: .20,          // tunnel = how much darker the way in is, shaft = how strong the light through the crack still is (the water is the star)
};
