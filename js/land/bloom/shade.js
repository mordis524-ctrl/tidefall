// The shadows of the clouds, traveling over the whole Dandledown: one rule for the ground, the grass, the flowers, the dandelions and the rocks, so a meadow darkens as one.
// The first steps out of the pass lie in the shade of its wall and Millstone Hill mostly in the sun: from the dark into the light.
import { breeze } from '../../graphics/materials.js';
export const shadeT = breeze;
export const SHADE = `
uniform float shT;
float tfCloud(vec2 p){ vec2 q=p+vec2(shT*1.2,shT*.4); q+=14.*vec2(sin(q.y*.021+1.),sin(q.x*.017+2.)); float s=sin(q.x*.027+.6)*sin(q.y*.032+1.9)+.45*sin(q.x*.061+q.y*.043)*sin(q.y*.072-q.x*.02);
  vec2 m=p-vec2(MX,MZ),b=p-vec2(BX,BZ); s-=.8*exp(-dot(m,m)/1900.)+.6*exp(-dot(b,b)/900.); float wall=smoothstep(60.,76.,p.y+5.*sin(p.x*.09)+2.*sin(p.x*.31))*smoothstep(62.,40.,abs(p.x-4.)); return max(smoothstep(.02,.30,s),wall); }
vec3 tfShade(vec2 p){ return mix(vec3(1.05,1.03,.97),vec3(.42,.54,.84),.84*tfCloud(p)); }
`;
export const shadeFor = land => SHADE.replace('MX', land.mill.at[0].toFixed(1)).replace('MZ', land.mill.at[1].toFixed(1)).replace('BX', land.bosses[1].at[0].toFixed(1)).replace('BZ', land.bosses[1].at[1].toFixed(1));
