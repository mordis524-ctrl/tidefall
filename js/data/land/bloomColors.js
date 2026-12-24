// Every color of the Dandledown (docs/BLOOMLAND.md). Change one here and the ground, cliffs, flowers, sky and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  ribbon: ['#a6dc5c', '#62b45c', '#ecec78', '#c4e666', '#ff5a4c'],
  puff:   ['#92d264', '#4fa862', '#dcf080', '#b4e070', '#ffffff'],
  shelf:  ['#c6dc62', '#8cbc58', '#fff08a', '#dce870', '#ff9a3c'],
  hill:   ['#b4e060', '#70ba5a', '#f6f080', '#cfea6c', '#4f8cff'],
  brink:  ['#d8dc6c', '#9cb85c', '#fff29a', '#f0e07a', '#ff5fa0'],
  bare:   ['#8a8078', '#5e5058', '#a89a8c', '#73666a', '#5a1a30'],
};
export const SKINS = {
  path: { style: 'dirt', base: '#f4cf94', edge: '#b48a5a', tones: ['#ffe4b0', '#dcae78', '#fad8a0', '#e8bf88'] },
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
