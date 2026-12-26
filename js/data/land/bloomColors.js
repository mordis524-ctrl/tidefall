// Every color of the Dandledown (docs/BLOOMLAND.md). Change one here and the ground, cliffs, flowers, sky and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  ribbon: ['#86cc48', '#46a04e', '#d6e65c', '#a8da50', '#ff5a4c'],
  puff:   ['#74c252', '#3c9458', '#c8e866', '#98d456', '#ffffff'],
  shelf:  ['#88c84c', '#4c9c4e', '#cce064', '#a4d458', '#ff9a3c'],
  hill:   ['#84c44c', '#48964e', '#d0e064', '#a4d054', '#4f8cff'],
  brink:  ['#90ca52', '#52a052', '#d6e66e', '#aeda5c', '#ff5fa0'],
  bare:   ['#57404e', '#3e2a3c', '#745464', '#4c3646', '#8a2038'],
};
export const SKINS = {
  path: { style: 'dirt', base: '#f7b868', edge: '#a86a3c', tones: ['#ffd48c', '#dc9450', '#ffc880', '#eca45c'] },
};
export const COLORS = {
  shade: '#5a3a5c', curb: '#ffe0b0', sand: ['#ffe4b4', '#f4cf94', '#d8b07c', '#7cc8b4'], rock: ['#c4566a', '#ffcf9c'],
  cliffs: { low: '#cf6f72', body: '#f09a74', light: '#ffc492', band: '#ffecca', shade: '#a486b8', moss: '#a6d85c', dead: '#4a3a48' },
  blooms: ['#ff4f4a', '#ff9a3c', '#ffffff', '#4f8cff', '#ff4fa0', '#ffe04a'], lampColor: '#ffe0a0', walls: { tint: [1, .86, .76] },
};
export const LOOK = {     // sky, light and grade (js/data/zoneLooks.js explains every number): a clear, windy, late morning
  sky: { top: '#2f8cf0', mid: '#6fc4ff', horizon: '#fff0cc', bottom: '#bfe6ff', sunCol: '#fff2c0' },
  fog: { color: '#bfe2f8', density: .0052 },
  sun: { color: '#ffe3ac', strength: 3.0, softness: 2.2 },
  fill: { sky: '#a4ccff', ground: '#e8c89c', strength: 1.24, bounce: '#ffe2ac', intensity: .34 },
  grade: { shadows: '#5a48a0', highlights: '#fff0c0', saturation: 1.1, contrast: 1.05 },
  bloom: .3, ao: .30, aoFar: 34, rays: .12, wind: 1.5,
  actor: { glow: '#fff0c0', intensity: .55 },
  water: { main: '#1fa8d0', accent: '#7ff0e8', glow: '#ffffff', intensity: .9, speed: .6, scale: 1.1 }, ice: { main: '#7fd0ff', accent: '#dff8ff', glow: '#ffffff', intensity: .6 },
  surface: { main: '#f0a070', accent: '#fff0c0', glow: '#ffd890', intensity: .1 }, verge: { main: '#7cbc58', accent: '#dcec78', glow: '#fff0a0', intensity: .12 }, pieces: {},
};
// Plants and rocks: every list runs from the shaded belly to the lit top (js/land/bloom/flora.js).
export const FLORA = {
  white: ['#8a68c0', '#b898dc', '#dcc0e0', '#ecdcdc', '#f2ead8', '#f6f0e0'], gold: ['#a83c1c', '#dc6814', '#f49a18', '#f8bc2c', '#f8d858', '#f4e48c'], glow: ['#d08098', '#f0b070', '#f4d080', '#f4e4a8'], heart: ['#a8501c', '#f09a24', '#ffd860'],
  stalk: ['#8a3a5c', '#c8685c', '#d8b060', '#c8dc6c', '#e8f090'], leaf: ['#1f6a4c', '#3c9a4c', '#7cc84a', '#c8e85c'], pod: ['#2c1030', '#5a2048', '#a8c860'],
  clock: ['#8f7fc4', '#d9c6e6', '#fff3dc', '#fffdf2'], clockGlow: '#ffc65a', clockStalk: ['#8a4458', '#b87c58', '#a8b45c', '#a4cc62', '#dcf09a'],        // the white clocks (js/land/bloom/puffs.js): shade to light, the light of the heart, the stalk from its foot up
  poppies: [['#4a0c28', '#b01430', '#f03028', '#ff5a3c', '#ff9468'], ['#6a1c18', '#d8481a', '#ff7a1c', '#ffa83c', '#ffd884'], ['#4a0c40', '#b0186c', '#f03a94', '#ff74b4', '#ffb4d4'], ['#6a4470', '#c08cb0', '#e4c4c4', '#ecdcd0', '#f0e8dc']],
  cushions: [['#7a1430', '#e03028', '#ff6a3c', '#ffb06a'], ['#6a589c', '#b8a4cc', '#e0d4d4', '#ece6dc'], ['#28348c', '#4a74f0', '#7aa8ff', '#c8e0ff'], ['#7a1458', '#e83c90', '#ff80b8', '#ffd0dc']],
  rock: ['#9a3c5c', '#d8685c', '#f8946c', '#ffc090', '#ffecd0'], hat: ['#4a9a48', '#8ccc4c', '#d4ec68'],
};
export const AIR = {      // sky, clouds, the sea of clouds (js/land/bloom/sky.js), and the haze in front of everything far away
  top: '#1668e0', mid: '#4fb2fb', low: '#cfeafc', warm: '#fff0c0',
  cloud: ['#ffffff'], cloudLow: ['#dccfe8', '#a9a4e0'],
  sea: ['#e8ebf8', '#c8cdf0', '#8c9ce0'],
};
export const WATER = { deep: '#1478c4', body: '#1fb4d8', light: '#7ff0e4', foam: '#f2fafa', shore: '#d8f0c8', pads: ['#1f7a4c', '#3fa850', '#8cd45c'], lotus: ['#e04c98', '#ff94c8', '#fff0f4'] };
export const CAVERN = { deep: '#1a1050', body: '#5a48e0', light: '#9ff2ff', crystal: ['#3a24a8', '#6a54f0', '#8f9cff', '#b4f0ff', '#f4ffff'] };

// The small flowers: which shape (HEADS in js/land/bloom/cover.js), c = [deep, body, light, heart, shaded side, rim of the heart], size of a head and height of the plant in meters. Twelve at most.
export const SMALL = {
  poppy: { shape: 'poppy', size: .27, tall: .80, c: ['#a01024', '#f0382c', '#ff6a48', '#30102c', '#cc2028'] }, daisy: { shape: 'daisy', size: .20, tall: .66, c: ['#b8a8d8', '#f0eaf6', '#ffffff', '#ffc62c', '#d8cce8', '#e89818'] },
  tulip: { shape: 'tulip', size: .23, tall: .84, c: ['#c8400c', '#ff8a1c', '#ffc860', '#ffe07a', '#ec6a10'] }, corn: { shape: 'corn', size: .22, tall: .76, c: ['#2430a8', '#4676ff', '#8cb4ff', '#f4e0ff', '#3450d8', '#8a50d0'] },
  cup: { shape: 'cup', size: .16, tall: .60, c: ['#e89808', '#ffd428', '#fff07a', '#f0a010', '#f8b814', '#c87808'] }, cosmos: { shape: 'cosmos', size: .24, tall: .84, c: ['#b0186c', '#ff62b0', '#ffb0d8', '#ffe05a', '#e03c90', '#d88818'] },
  lavender: { shape: 'spike', size: .24, tall: .92, c: ['#6a3cc0', '#9468ec', '#c8a4ff', '#fff'] }, clock: { shape: 'clock', size: .24, tall: .8, c: ['#c0a8dc', '#e8dcec', '#fffaf0', '#ffc850', '#d8c8e4', '#c87818'] },
  clover: { shape: 'clover', size: .16, tall: .46, c: ['#f088b8', '#ffb8d8', '#fff0f8', '#fff'] }, bell: { shape: 'spike', size: .20, tall: .74, c: ['#3c6ce0', '#6ea0ff', '#b4d4ff', '#fff'] },
  ember2: { shape: 'cosmos', size: .22, tall: .78, c: ['#d84810', '#ff9038', '#ffc88a', '#fff0a0', '#f06a1c', '#c86010'] }, ember: { shape: 'ember', size: .16, tall: .5, c: ['#5a0c24', '#c81c3c', '#ff5a5c', '#ffb060', '#8a1430', '#d8401c'] },
};
// The same flowers and the grass seen from right behind the hero (switch nearBloom, js/land/bloom/coverNear.js). Meters: how high they may stand anywhere, between camera and hero, round him in a fight; half a stem's width.
// size = times the size above, face = how much a head turns to the camera (0 = not at all). cool and warm = what single blades lean to, foot and tip = what the ground's color is multiplied with (gray = nothing, lighter = lighter), farRich = how much stronger the colors of the bands far away are
export const NEARCOVER = { tall: .72, lane: .30, fight: .16, stem: .008, size: .86, face: .42, bright: 1.14, stemLow: '#2f6a2e', stemTop: '#86c04a', cool: '#a8c0a8', warm: '#d0c890', foot: '#98aa9c', tip: '#d8d498', farRich: 1.38 };
// Rock for the same camera (js/land/bloom/rock.js). tile = how many meters the painted square covers, layer = how thick a layer of color is, calm = how near all layers come to the main color (1 = one color), ledge = how much each layer darkens at its foot
export const NEARROCK = { tile: 7.6, layer: 4.2, calm: .50, ledge: .5, vary: .10, stain: .55, fade: .9 };   // vary = how soon the pattern changes along a wall, stain = dark runs of old rain, fade = how much one stretch of wall differs from the next
// The black flower's hill (js/land/bloom/bareHill.js, the cracks in ground.js)
export const BARE = { root: ['#1c0f1c', '#4a2436', '#a8586a'], glow: '#ff2c48', crack: '#1e0f1c', straw: '#b89a5c' };
// How the light changes with the place (js/land/bloom/mood.js). The names are the paints of PAINTS, open = everywhere else
export const MOODS = { open: { sun: 1, sky: 1, tint: '#ffffff', fog: '#bfe2f8' }, puff: { sun: .96, sky: .88, tint: '#fff6dc', fog: '#c4e6e4' }, bare: { sun: .74, sky: .84, tint: '#ffd8c8', fog: '#c8a8c0' } };
