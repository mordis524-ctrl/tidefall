// Every color of the Redmoon Coast. Change one here and the ground, walls, rock, bay and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  coast:  ['#6cd080', '#46a878', '#b4ec78', '#8cd87c', '#ff8fb4'],
  vines:  ['#6acc7a', '#48a676', '#b2ea78', '#8cd678', '#ffd06a'],
  gorge:  ['#7c9f94', '#588a98', '#c6b29c', '#74c096', '#ffb3c9'],
  rim:    ['#76c484', '#4c9e80', '#c6d880', '#98bc82', '#ff9f8f'],
  moor:   ['#6f9c8c', '#56789a', '#c987b4', '#9cc088', '#ffa6d2'],
  high:   ['#7088a0', '#586a9c', '#bd86b8', '#94b8a0', '#ffc2e0'],
};
export const SKINS = {
  // pave = [1 slabs / 2 cobbles / 3 marble, meters per picture, turned by]: the crisp stones (js/land/paving.js). The colors here are only washes under them
  street:  { style: 'stones', pave: [2, 5.2, 0], base: '#8f8ca4', tones: ['#a39cae', '#7f80a0', '#b5a6a8', '#8a88a8', '#a8939c'], light: '#f3d6c4', worn: '#cdbdb4', stain: ['#6a78a0', '#a88490', '#5f8a8c'] },
  lane:    { style: 'stones', pave: [2, 4.4, 0], base: '#8a86a0', tones: ['#9c94aa', '#7a7a9c', '#aa9ca2', '#8682a4'], light: '#efd2c6', worn: '#c4b4b0', stain: ['#64749a', '#9c7c8c'] },
  quay:    { style: 'flags', pave: [1, 11, 0], base: '#9896ac', tones: ['#aca6b4', '#8688a8', '#beb0ae', '#94a0b0', '#a89ca8'], light: '#f6dccb', stain: ['#5c98a0', '#7c7ca8', '#c0a498'] },
  market:  { style: 'flags', pave: [1, 7.6, 0], base: '#a39cac', tones: ['#b8a8a8', '#8c8aa8', '#c8b4a4', '#9c94b0', '#b09aa0'], light: '#f8dcc8', stain: ['#a07484', '#6c7ca4', '#c8a68c'] },
  upper:   { style: 'flags', pave: [1, 6.6, 0], base: '#9a96ae', tones: ['#aca4b2', '#8486aa', '#beaeb0', '#9290b0', '#a898a6'], light: '#f5d9cc', stain: ['#8c7090', '#6474a0', '#bc9c94'] },
  garden:  { style: 'grass', base: '#5ccc78', tones: ['#80e06c', '#40ac76', '#b0f074', '#54cc90'], light: '#ecfab0', curb: '#c4a294' },
  court:   { style: 'checks', pave: [3, 6.4, 0], base: '#a8a2b8', tones: ['#b8b0be', '#9896b4', '#c8bab8', '#a49cb4'], light: '#ffeedd', stain: ['#8c84ac', '#c4a8a0'], curb: '#dcc8bc' },
  vines:   { style: 'vines', base: '#6acc7a', tones: ['#4eb070', '#98e270', '#c2ee7c', '#46a480'], light: '#e8f6a8', soil: '#a07068', gap: 5.2, curb: '#b89a8c' },
  farm:    { style: 'grass', base: '#70d07c', tones: ['#9ae872', '#50b076', '#c8f07c', '#68cc8c'], light: '#dbe6a0', curb: '#b89a8c' },
  dirt:    { style: 'dirt', base: '#a89a80', edge: '#5f5a60', tones: ['#cbbb98', '#8c8070', '#b6a88a', '#9a8e78'] },
  tor:     { style: 'flags', pave: [1, 9, .4], base: '#8f8cae', tones: ['#a29cb8', '#7c7ea8', '#b4a8b8'], light: '#ffe6e0', stain: ['#6f94a0', '#8a6aa0'] },
  heath:   { style: 'dirt', base: '#c8ae94', edge: '#6c6470', tones: ['#e8d0a8', '#a4948a', '#d8bc98', '#b8a490'] },
  shingle: { style: 'dirt', base: '#a89a96', edge: '#6d6f78', tones: ['#c9b9ac', '#8d868c', '#b8a79f', '#9c8f96'] },
};
export const COLORS = {
  shade: '#241c48', curb: '#bf9f92', sand: ['#c2a596', '#ab8d88', '#85787f', '#4f9490'], rock: ['#5a5296', '#c49cb0'],
  blooms: ['#ff5f9e', '#ff8fc4', '#e0408a', '#ffd06a', '#ffffff', '#ff7a5a', '#c86bff'], lampColor: '#ffbf72', crisp: true,
  walls: { tint: [.94, .8, .74], lip: .32, cap: [1.08, .98, .96] },
};
export const LOOK = {     // sky, light and grade (js/data/zoneLooks.js explains every number). Night: the moon stands in the south and lights the fronts
  sky: { top: '#251a5c', mid: '#6a3a92', horizon: '#e8606a', bottom: '#3c2456', sunCol: '#ff7a5a' },
  fog: { color: '#4b3580', density: .0085 },
  sun: { color: '#ffb8a4', strength: 1.15, softness: 2.4 },
  fill: { sky: '#7f92ff', ground: '#6a5aa6', strength: 1.3, bounce: '#ffc4a4', intensity: .42 },
  grade: { shadows: '#3a3ca0', highlights: '#ffcf94', saturation: 1.12, contrast: 1.07 },
  bloom: .36, ao: .55, rays: 0, wind: .8,
  actor: { glow: '#ffe0b0', intensity: .95 },
  water: { main: '#0b6f7c', accent: '#35e0a8', glow: '#b8ffe0', intensity: 1.1, speed: .55, scale: 1.2 }, ice: { main: '#487ccf', accent: '#b7f5ff', glow: '#98ffff', intensity: .74 },
  surface: { main: '#8a5a92', accent: '#ffc890', glow: '#ff9a86', intensity: .12 }, verge: { main: '#2f5f5a', accent: '#7fa855', glow: '#ffd08a', intensity: .14 }, pieces: {},
};
