// Every color of the Redmoon Coast. Change one here and the ground, walls, rock, bay and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  coast:  ['#7cc07e', '#569c78', '#bcd87c', '#98c67e', '#ff8fb4'],
  vines:  ['#7ab878', '#589a76', '#bcd67c', '#9cc478', '#ffd06a'],
  gorge:  ['#8f8ba6', '#648a9a', '#c4a8a4', '#78b89a', '#ffb3c9'],
  rim:    ['#82b47e', '#5a947c', '#ccc684', '#a4a884', '#ff9f8f'],
  moor:   ['#8d84a4', '#6a72a0', '#c88cb0', '#78a49a', '#ffa6d2'],
  high:   ['#807ca6', '#5e649e', '#b886b4', '#90a4b4', '#ffc2e0'],
};
export const SKINS = {
  street:  { style: 'stones', base: '#33233f', tones: ['#93787c', '#846a76', '#a58a86', '#775f70', '#9a7d7a', '#8a6c7a'], light: '#f3d6c4', worn: '#c9a596', row: .6, wide: .9 },
  lane:    { style: 'stones', base: '#33233f', tones: ['#8d7480', '#7b6474', '#9d8386', '#705a6c', '#94797c'], light: '#efd2c6', worn: '#bf9c94', row: .52, wide: .74 },
  quay:    { style: 'flags', base: '#38283f', tones: ['#9d8585', '#8c747c', '#ad938d', '#7f6876', '#957b80'], light: '#f6dccb', stain: ['#5f9a94', '#7a5470', '#c79a84'], row: 1.1, wide: 1.7 },
  market:  { style: 'flags', base: '#3a2740', tones: ['#a98a83', '#987a7b', '#b99a8d', '#8a6d77', '#a28284'], light: '#f8dcc8', stain: ['#8a4f66', '#cfa184', '#75587c'], row: .92, wide: 1.2 },
  upper:   { style: 'flags', base: '#382742', tones: ['#9f8486', '#8e7480', '#b0948e', '#826a7a', '#988086'], light: '#f5d9cc', stain: ['#7c5070', '#c49a88', '#6a5480'], row: .8, wide: 1.05 },
  garden:  { style: 'grass', base: '#6bb673', tones: ['#86cc6c', '#51a072', '#b2de74', '#66c088'], light: '#ecfab0', curb: '#c4a294' },
  court:   { style: 'checks', base: '#3a2742', tones: ['#ae9296', '#9f858e', '#76526a', '#6b4a66'], light: '#ffeedd', size: 2.4, curb: '#dcbfae' },
  vines:   { style: 'vines', base: '#80bc76', tones: ['#68aa6c', '#a4d072', '#c8e080', '#5a9a7c'], light: '#e8f6a8', soil: '#a07068', gap: 5.2, curb: '#b89a8c' },
  farm:    { style: 'grass', base: '#86c078', tones: ['#a8d674', '#68ac72', '#d0e284', '#7cbc86'], light: '#dbe6a0', curb: '#b89a8c' },
  dirt:    { style: 'dirt', base: '#b48c7a', edge: '#6a5068', tones: ['#d0aa90', '#9c7470', '#c09884', '#a88276'] },
  tor:     { style: 'flags', base: '#6a5478', tones: ['#b79aa6', '#a3889c', '#c9adb0', '#947a94'], light: '#ffe6e0', stain: ['#6f9488', '#7a5a92'], row: 1.2, wide: 1.6 },
  heath:   { style: 'dirt', base: '#b8958f', edge: '#6a5480', tones: ['#d6b3a0', '#9a7a8c', '#c7a294', '#a88698'] },
  shingle: { style: 'dirt', base: '#a89a96', edge: '#6d6f78', tones: ['#c9b9ac', '#8d868c', '#b8a79f', '#9c8f96'] },
};
export const COLORS = {
  shade: '#3b1f45', curb: '#bf9f92', sand: ['#c2a596', '#ab8d88', '#85787f', '#4f9490'], rock: ['#4c3a66', '#c08e86'],
  blooms: ['#ff5f9e', '#ff8fc4', '#e0408a', '#ffd06a', '#ffffff', '#ff7a5a', '#c86bff'], lampColor: '#ffbf72',
  walls: { tint: [.94, .8, .74], lip: .32, cap: [1.08, .98, .96] },
};
export const LOOK = {     // sky, light and grade (js/data/zoneLooks.js explains every number). Night: the moon stands in the south and lights the fronts
  sky: { top: '#251a5c', mid: '#6a3a92', horizon: '#e8606a', bottom: '#3c2456', sunCol: '#ff7a5a' },
  fog: { color: '#4b3580', density: .0085 },
  sun: { color: '#ff9f86', strength: 1.45, softness: 2.6 },
  fill: { sky: '#9d97ff', ground: '#8a5a8c', strength: 1.25, bounce: '#ffbf9c', intensity: .55 },
  grade: { shadows: '#4a3496', highlights: '#ffc890', saturation: 1.1, contrast: 1.05 },
  bloom: .36, ao: .55, rays: 0, wind: .8,
  actor: { glow: '#ffe0b0', intensity: .95 },
  water: { main: '#0b6f7c', accent: '#35e0a8', glow: '#b8ffe0', intensity: 1.1, speed: .55, scale: 1.2 }, ice: { main: '#487ccf', accent: '#b7f5ff', glow: '#98ffff', intensity: .74 },
  surface: { main: '#8a5a92', accent: '#ffc890', glow: '#ff9a86', intensity: .12 }, verge: { main: '#2f5f5a', accent: '#7fa855', glow: '#ffd08a', intensity: .14 }, pieces: {},
};
