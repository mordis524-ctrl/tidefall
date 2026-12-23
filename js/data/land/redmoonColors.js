// Every color of the Redmoon Coast. Change one here and the ground, walls, rock, bay and light follow.
export const PAINTS = {   // wild ground: base, shade, sunlit, third tone, flower
  coast:  ['#638f6c', '#477468', '#98ad70', '#7c9c6e', '#ff8fb4'],
  vines:  ['#5f8a66', '#477267', '#93a96c', '#79986a', '#ffd06a'],
  gorge:  ['#75708a', '#51657a', '#a08a8c', '#5f8a80', '#ffb3c9'],
  rim:    ['#6b8a70', '#4a6e6a', '#a89c78', '#847e74', '#ff9f8f'],
  moor:   ['#76708e', '#565a88', '#a5789a', '#658a88', '#ffa6d2'],
  high:   ['#6a688e', '#4c4f84', '#96709c', '#7a8aa0', '#ffc2e0'],
};
export const SKINS = {
  street:  { style: 'stones', base: '#33233f', tones: ['#93787c', '#846a76', '#a58a86', '#775f70', '#9a7d7a', '#8a6c7a'], light: '#f3d6c4', worn: '#c9a596', row: .6, wide: .9 },
  lane:    { style: 'stones', base: '#33233f', tones: ['#8d7480', '#7b6474', '#9d8386', '#705a6c', '#94797c'], light: '#efd2c6', worn: '#bf9c94', row: .52, wide: .74 },
  quay:    { style: 'flags', base: '#38283f', tones: ['#9d8585', '#8c747c', '#ad938d', '#7f6876', '#957b80'], light: '#f6dccb', stain: ['#5f9a94', '#7a5470', '#c79a84'], row: 1.1, wide: 1.7 },
  market:  { style: 'flags', base: '#3a2740', tones: ['#a98a83', '#987a7b', '#b99a8d', '#8a6d77', '#a28284'], light: '#f8dcc8', stain: ['#8a4f66', '#cfa184', '#75587c'], row: .92, wide: 1.2 },
  upper:   { style: 'flags', base: '#382742', tones: ['#9f8486', '#8e7480', '#b0948e', '#826a7a', '#988086'], light: '#f5d9cc', stain: ['#7c5070', '#c49a88', '#6a5480'], row: .8, wide: 1.05 },
  garden:  { style: 'grass', base: '#4f7c68', tones: ['#5f9168', '#416f66', '#7fa86c', '#548a78'], light: '#cfe6a0', curb: '#c4a294' },
  court:   { style: 'checks', base: '#4a3148', tones: ['#c9ac9f', '#bb9d98', '#94606f', '#87576a'], light: '#ffeedd', size: 2.4, curb: '#dcbfae' },
  vines:   { style: 'vines', base: '#5f8a63', tones: ['#4f7c5c', '#86a566', '#a3b672', '#46706a'], light: '#d6e298', soil: '#7a5258', gap: 5.2, curb: '#b89a8c' },
  farm:    { style: 'grass', base: '#668e64', tones: ['#83a567', '#51805f', '#a6b874', '#5f8c70'], light: '#dbe6a0', curb: '#b89a8c' },
  dirt:    { style: 'dirt', base: '#a07a6e', edge: '#5f4860', tones: ['#c09a82', '#8a6464', '#b08876', '#99736a'] },
  tor:     { style: 'flags', base: '#6a5478', tones: ['#b79aa6', '#a3889c', '#c9adb0', '#947a94'], light: '#ffe6e0', stain: ['#6f9488', '#7a5a92'], row: 1.2, wide: 1.6 },
  heath:   { style: 'dirt', base: '#b8958f', edge: '#6a5480', tones: ['#d6b3a0', '#9a7a8c', '#c7a294', '#a88698'] },
  shingle: { style: 'dirt', base: '#a89a96', edge: '#6d6f78', tones: ['#c9b9ac', '#8d868c', '#b8a79f', '#9c8f96'] },
};
export const COLORS = {
  shade: '#3b1f45', curb: '#bf9f92', sand: ['#c2a596', '#ab8d88', '#85787f', '#4f9490'], rock: ['#4c3a66', '#c08e86'],
  blooms: ['#ff5f9e', '#ff8fc4', '#e0408a', '#ffd06a', '#ffffff', '#ff7a5a', '#c86bff'], lampColor: '#ffbf72',
  walls: { tint: [.86, .8, .84], lip: .32, cap: [1.08, .98, .96] },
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
