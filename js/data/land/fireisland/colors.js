// THE FIRE ISLAND, every color. Not a red place: cream stone, turquoise pools, black violet glass, a bright blue sky. Red only in the crowns of the trees, orange only where lava is.
import { LOOK as VALE } from '../newvale/colors.js';
export const GROUND = { sand: '#efdcb4', sandLit: '#fff2d2', sandDark: '#d3b68c', grass: '#8fbf7a', grassLit: '#c9dc8c', grassDark: '#5c9a78', crust: '#f6efe2', crustDark: '#dccdb8', crustEdge: '#9fd8cf', path: '#dcb98c', pathLit: '#f3d9ae', pathEdge: '#b28e6c', glass: '#3a2c50', glassLit: '#6f5a8c', burnt: '#2a2034', wet: '#8ed0c4' };
export const ROCK = { pale: '#ecd9c0', rose: '#c9a0a0', body: '#8d6f86', deep: '#564664', dark: '#352b48', vein: '#63c6bb', floor: '#cdb39c', floorDark: '#8f7684' };
export const GLASS = { deep: '#1d1430', body: '#35244f', streak: '#5a3f7c', shine: '#cfd6ff', high: '#7fb2ff', amber: '#ff9c3c', rose: '#d66aa8', seam: '#ff8a2a' };
export const LAVA = { hot: '#fff0a0', bright: '#ffb02e', body: '#ff6a14', dark: '#a8260c', crust: '#2e1c28', glow: '#ff7a24' };
export const WATER = { deep: '#1583a0', body: '#2fc0c4', light: '#a6f4e2', foam: '#f6fffa', steam: '#ffffff' };
export const AIR = { top: '#2f6fe0', mid: '#6fb0f6', low: '#cfe8fa', warm: '#fff0c8', cloud: '#ffffff', cloudShade: '#b4c4ea', sea: '#1b7fb4', seaFar: '#8fc4e6', seaLit: '#49c4cc', foam: '#f2fffb' };
export const LEAF = { dark: '#8e2136', body: '#dc4236', lit: '#ff7a52', tip: '#ffb880', bark: '#efe4d4', barkDark: '#b79f98' };
export const HOMEPAL = [          // both towns: pale walls, slate blue roofs. The second town has copper on its roofs
  { wall: '#f2e6d2', trim: '#6a4a3a', roof: '#56789a', door: '#2f7f7c' }, { wall: '#ecd9c0', trim: '#5f4034', roof: '#486a90', door: '#a8503c' }, { wall: '#f6ecdc', trim: '#744a34', roof: '#6a86a4', door: '#3d6a86' }, { wall: '#e6d3b8', trim: '#5a4038', roof: '#4f7f92', door: '#c98a35' },
];
export const LOOK = {
  ...VALE,
  sky: { top: '#3a78e4', mid: '#8fc0f6', horizon: '#d8ecfa', bottom: '#8fc4e6', sunCol: '#fff2cc' }, fog: { color: '#c4def2', density: .00085 },
  sun: { color: '#fff0d4', strength: 2.9, softness: 2.0 }, fill: { sky: '#d4e6ff', ground: '#c0a8b4', strength: 1.15, bounce: '#ffe2c0', intensity: .3 },
  grade: { shadows: '#5a58a8', highlights: '#fff2d4', saturation: 1.08, contrast: 1.05 },
};
