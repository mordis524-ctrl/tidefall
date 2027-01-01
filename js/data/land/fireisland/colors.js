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
// soft cloud shadows that wander over the land, and cool and warm patches in the lawn. Same names as js/land/bloom/shade.js, for the grass
export const CLOUDS = `float tfCloud(vec2 p){ vec2 q=p+vec2(shT*1.3,shT*.5); q+=20.*vec2(sin(q.y*.015+1.),sin(q.x*.012+2.)); float s=sin(q.x*.019+.6)*sin(q.y*.023+1.9)+.45*sin(q.x*.043+q.y*.031)*sin(q.y*.052-q.x*.015); return smoothstep(.16,.50,s); }`;
export const SHADE = `
uniform float shT,shK[14]; uniform vec4 shP[14]; uniform vec3 shL; uniform float shY,shD;
const vec3 tfAir=vec3(.50,.60,.92); float tfDeep(float y){ return 0.; } float tfGloom(vec3 p){ return 0.; }
${CLOUDS}
vec3 tfShade(vec3 at){ vec2 p=at.xz; float m=sin(p.x*.083+1.9*sin(p.y*.041+1.))*sin(p.y*.097+1.7*sin(p.x*.037+2.))+.45*sin(p.x*.23+p.y*.11+2.*sin(p.y*.13))*sin(p.y*.26-p.x*.07); vec3 lawn=mix(vec3(.84,.94,.96),vec3(1.10,1.04,.90),smoothstep(-.65,.65,m)); return lawn*mix(vec3(1.03,1.02,.98),vec3(.60,.70,.94),.75*tfCloud(p)); }
`;
