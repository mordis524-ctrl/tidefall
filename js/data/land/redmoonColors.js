// Every color of the Redmoon Coast. Change one here and the ground, walls, rock, bay and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  coast:  ['#8fa765', '#5f8a63', '#c6c777', '#a9b56b', '#ff8fb4'],
  vines:  ['#94a55a', '#627f4f', '#cdbb62', '#a3a04f', '#ffd06a'],
  gorge:  ['#8b7f86', '#5e7276', '#b79c8a', '#6f9a80', '#ffb3c9'],
  rim:    ['#8ca06e', '#5a7d68', '#c9b377', '#a08f68', '#ff9f8f'],
  moor:   ['#86688f', '#5c5a88', '#b97a9a', '#6f9488', '#ffa6d2'],
  high:   ['#75608f', '#4f4a80', '#a66f9e', '#8d86a8', '#ffc2e0'],
};
export const SKINS = {
  street:  { style: 'stones', base: '#76483f', tones: ['#d79f6f', '#c98a62', '#e6b988', '#bd7c5e', '#d9a07f', '#cf8f7f'], light: '#ffe9bd', worn: '#ffd9a0', row: .6, wide: .9 },
  lane:    { style: 'stones', base: '#6f4c4c', tones: ['#c49a7a', '#b58569', '#d2ab8a', '#a97c70', '#c08f86'], light: '#ffe6c4', worn: '#f3c99a', row: .52, wide: .74 },
  quay:    { style: 'flags', base: '#6d5450', tones: ['#cfae8a', '#bf9a7c', '#dcc09a', '#b08d78', '#c7a58c'], light: '#fff0cf', stain: ['#7fc7a4', '#a86a5a', '#ffd9a0'], row: 1.1, wide: 1.7 },
  market:  { style: 'flags', base: '#7c4c40', tones: ['#e0ae80', '#d69a70', '#ebc598', '#cf8b68', '#deb08e'], light: '#fff0cc', stain: ['#c25f52', '#ffcf8f', '#b9705f'], row: .92, wide: 1.2 },
  upper:   { style: 'flags', base: '#6e4a4c', tones: ['#d3a582', '#c69274', '#dfb894', '#b98572', '#cfa08c'], light: '#ffeccb', stain: ['#a55d6b', '#ffcf9a', '#8f6a7d'], row: .8, wide: 1.05 },
  garden:  { style: 'grass', base: '#6f9a5e', tones: ['#86b368', '#5b8a61', '#a9c873', '#73a574'], light: '#e6f0a0', curb: '#e2c39c' },
  court:   { style: 'checks', base: '#8c5b55', tones: ['#f0d6ae', '#e8c79c', '#cf8f7c', '#c58073'], light: '#fff6dd', size: 2.4, curb: '#fff0cf' },
  vines:   { style: 'vines', base: '#9aa65a', tones: ['#7f9a4c', '#b4ad5c', '#cdbd68', '#6d8a4f'], light: '#f1e69a', soil: '#a5714f', gap: 2.6, curb: '#d9bd95' },
  farm:    { style: 'grass', base: '#a3a962', tones: ['#bdb868', '#8a9a56', '#d2c67a', '#a59a58'], light: '#f3e8a4', curb: '#d9bd95' },
  dirt:    { style: 'dirt', base: '#c79a72', edge: '#8d6a58', tones: ['#e2bd90', '#b5835f', '#d3a97e', '#c08c6c'] },
  tor:     { style: 'flags', base: '#6a5478', tones: ['#b79aa6', '#a3889c', '#c9adb0', '#947a94'], light: '#ffe6e0', stain: ['#6f9488', '#7a5a92'], row: 1.2, wide: 1.6 },
  heath:   { style: 'dirt', base: '#b8958f', edge: '#6a5480', tones: ['#d6b3a0', '#9a7a8c', '#c7a294', '#a88698'] },
  shingle: { style: 'dirt', base: '#a89a96', edge: '#6d6f78', tones: ['#c9b9ac', '#8d868c', '#b8a79f', '#9c8f96'] },
};
export const COLORS = {
  shade: '#3b1f45', curb: '#e8c79c', sand: ['#ecca98', '#ddb385', '#b59a7c', '#5fa894'], rock: ['#7a5a72', '#f0b98f'],
  blooms: ['#ff5f9e', '#ff8fc4', '#e0408a', '#ffd06a', '#ffffff', '#ff7a5a', '#c86bff'], lampColor: '#ffd58a',
  walls: { tint: [1, .97, .92], lip: .32, cap: [1.28, 1.2, 1.08] },
};
export const LOOK = {     // sky, light and grade (js/data/zoneLooks.js explains every number)
  sky: { top: '#2a2468', mid: '#7d4a9c', horizon: '#ff8a6e', bottom: '#3a2c5c', sunCol: '#ff7a55' },
  fog: { color: '#8a6aa6', density: .0085 },
  sun: { color: '#ffbf9c', strength: 2.0, softness: 2.4 },
  fill: { sky: '#c3b4ff', ground: '#94607a', strength: 1.42, bounce: '#ffa98a', intensity: .42 },
  grade: { shadows: '#6a4c9c', highlights: '#ffd69a', saturation: 1.1, contrast: 1.03 },
  bloom: .3, ao: .5, rays: 0, wind: 1,
  actor: { glow: '#ffe6bd', intensity: .75 },
  water: { main: '#0b5a63', accent: '#23d79a', glow: '#c9ffe6', intensity: 1, speed: .6, scale: 1 }, ice: { main: '#487ccf', accent: '#b7f5ff', glow: '#98ffff', intensity: .7 },
  surface: { main: '#9f7c98', accent: '#ffcf8e', glow: '#ffeaac', intensity: .1 }, verge: { main: '#357853', accent: '#9dce56', glow: '#fff393', intensity: .18 }, pieces: {},
};
