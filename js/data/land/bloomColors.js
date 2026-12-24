// Every color of the Dandledown (docs/BLOOMLAND.md). Change one here and the ground, cliffs, flowers, sky and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  ribbon: ['#86cc48', '#46a04e', '#d6e65c', '#a8da50', '#ff5a4c'],
  puff:   ['#74c252', '#3c9458', '#c8e866', '#98d456', '#ffffff'],
  shelf:  ['#b0d04a', '#6ca848', '#f6e462', '#ccdc54', '#ff9a3c'],
  hill:   ['#98d24a', '#54a64c', '#ecec62', '#bce054', '#4f8cff'],
  brink:  ['#ccd050', '#88ac48', '#ffe87a', '#e6d65a', '#ff5fa0'],
  bare:   ['#8a8078', '#5e5058', '#a89a8c', '#73666a', '#5a1a30'],
};
export const SKINS = {
  path: { style: 'dirt', base: '#f7b868', edge: '#a86a3c', tones: ['#ffd48c', '#dc9450', '#ffc880', '#eca45c'] },
};
export const COLORS = {
  shade: '#5a3a5c', curb: '#ffe0b0', sand: ['#ffe4b4', '#f4cf94', '#d8b07c', '#7cc8b4'], rock: ['#c4566a', '#ffcf9c'],
  cliffs: { low: '#a8476a', body: '#f0866a', light: '#ffc090', band: '#fff0d2', moss: '#a6d85c', dead: '#4a3a48' },
  blooms: ['#ff4f4a', '#ff9a3c', '#ffffff', '#4f8cff', '#ff4fa0', '#ffe04a'], lampColor: '#ffe0a0', walls: { tint: [1, .86, .76] },
};
export const LOOK = {     // sky, light and grade (js/data/zoneLooks.js explains every number): a clear, windy, late morning
  sky: { top: '#2f8cf0', mid: '#6fc4ff', horizon: '#fff0cc', bottom: '#bfe6ff', sunCol: '#fff2c0' },
  fog: { color: '#bfe2f8', density: .0052 },
  sun: { color: '#fff0c8', strength: 2.5, softness: 2 },
  fill: { sky: '#a8d8ff', ground: '#ffd9a0', strength: 1.25, bounce: '#ffe2ac', intensity: .4 },
  grade: { shadows: '#5a48a0', highlights: '#fff0c0', saturation: 1.1, contrast: 1.05 },
  bloom: .3, ao: .5, rays: .12, wind: 1.5,
  actor: { glow: '#fff0c0', intensity: .55 },
  water: { main: '#1fa8d0', accent: '#7ff0e8', glow: '#ffffff', intensity: .9, speed: .6, scale: 1.1 }, ice: { main: '#7fd0ff', accent: '#dff8ff', glow: '#ffffff', intensity: .6 },
  surface: { main: '#f0a070', accent: '#fff0c0', glow: '#ffd890', intensity: .1 }, verge: { main: '#7cbc58', accent: '#dcec78', glow: '#fff0a0', intensity: .12 }, pieces: {},
};
// Plants and rocks: every list runs from the shaded belly to the lit top (js/land/bloom/flora.js).
export const FLORA = {
  white: ['#a884d8', '#d8b4ec', '#ffdcec', '#fff8f0', '#ffffff', '#ffffff'], gold: ['#b8461c', '#ee7a14', '#ffae1c', '#ffd43c', '#fff08a', '#fff6b4'], glow: ['#f0a0b4', '#ffd0a0', '#ffe8b0', '#fff8d8'], heart: ['#a8501c', '#f09a24', '#ffd860'],
  stalk: ['#8a3a5c', '#c8685c', '#d8b060', '#c8dc6c', '#e8f090'], leaf: ['#1f6a4c', '#3c9a4c', '#7cc84a', '#c8e85c'], pod: ['#2c1030', '#5a2048', '#a8c860'],
  poppies: [['#4a0c28', '#b01430', '#f03028', '#ff5a3c', '#ff9468'], ['#6a1c18', '#d8481a', '#ff7a1c', '#ffa83c', '#ffd884'], ['#4a0c40', '#b0186c', '#f03a94', '#ff74b4', '#ffb4d4'], ['#6a4470', '#d8a4b8', '#ffe4d0', '#fffaf0', '#ffffff']],
  cushions: [['#7a1430', '#e03028', '#ff6a3c', '#ffb06a'], ['#7a68a8', '#d8c4e0', '#fff4e4', '#ffffff'], ['#28348c', '#4a74f0', '#7aa8ff', '#c8e0ff'], ['#7a1458', '#e83c90', '#ff80b8', '#ffd0dc']],
  rock: ['#9a3c5c', '#d8685c', '#f8946c', '#ffc090', '#ffecd0'], hat: ['#4a9a48', '#8ccc4c', '#d4ec68'],
};
export const AIR = {      // sky, clouds, the sea of clouds (js/land/bloom/sky.js)
  top: '#1f7cf0', mid: '#5cc0ff', low: '#d8f0ff', warm: '#fff0b8',
  cloud: ['#ffffff', '#fffaf0', '#ffe8d8'], cloudMid: ['#fff6ee', '#ffe6dc', '#f0ccdc'], cloudLow: ['#fbe0e0', '#e8c8e4', '#c8b4e8'],
  sea: ['#ffffff', '#ffeadf', '#c9bcec'],
};
export const WATER = { deep: '#0f8fc4', body: '#25c0d8', light: '#8ff4ec', foam: '#ffffff' };
export const CAVERN = { deep: '#1a1050', body: '#5a48e0', light: '#9ff2ff', crystal: ['#3a24a8', '#6a54f0', '#8f9cff', '#b4f0ff', '#f4ffff'] };
