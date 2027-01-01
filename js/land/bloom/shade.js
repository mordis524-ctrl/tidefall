// The shadows of the clouds, traveling over the whole Dandledown: one rule for the ground, the grass, the flowers, the dandelions and the rocks, so a meadow darkens as one.
// The first steps out of the pass lie in the shade of its wall and Millstone Hill mostly in the sun: from the dark into the light.
import * as THREE from 'three';
import { breeze } from '../../graphics/materials.js';
export const shadeT = breeze, PUFFS = 14, shadePuffs = { value: Array.from({ length: PUFFS }, () => new THREE.Vector4(0, -999, 0, 1)) }, shadeSun = { value: new THREE.Vector3(0, 1, 0) }, shadeK = { value: new Float32Array(PUFFS) };          // the big white heads near the hero: middle and radius (puffs.js), and how strong
export const shadeUniforms = { shT: shadeT, shP: shadePuffs, shK: shadeK, shL: shadeSun, shY: { value: 0 }, shD: { value: 1 }, shO: { value: new THREE.Vector4(0, 500, 0, 1) }, shOd: { value: new THREE.Vector4(0, 1, 0, 0) }, shOk: { value: 0 } };          // shY = how high the hero stands, shD = 1 in the game's own view, 0 in a wide one, shO, shOd, shOk = the giant over Halfstorm and how strong his shadow is (js/land/newvale/orison.js)
export const SHADE = `
uniform float shT,shK[14]; uniform vec4 shP[14]; uniform vec3 shL; uniform float shY,shD;
const vec3 tfAir=vec3(.42,.56,.86); float tfDeep(float y){ return shD*.30*smoothstep(4.,34.,shY-y); }          // what lies far below the hero lies in blue air, so a drop looks deep from above
float tfCloud(vec2 p){ vec2 q=p+vec2(shT*1.2,shT*.4); q+=14.*vec2(sin(q.y*.021+1.),sin(q.x*.017+2.)); float s=sin(q.x*.027+.6)*sin(q.y*.032+1.9)+.45*sin(q.x*.061+q.y*.043)*sin(q.y*.072-q.x*.02);
  vec2 m=p-vec2(MX,MZ),b=p-vec2(BX,BZ); s-=.8*exp(-dot(m,m)/1900.)+.6*exp(-dot(b,b)/900.); float wall=smoothstep(60.,76.,p.y+5.*sin(p.x*.09)+2.*sin(p.x*.31))*smoothstep(62.,40.,abs(p.x-4.)); return max(smoothstep(.02,.30,s),wall); }
float tfPuffs(vec3 p){ float s=1.; for(int i=0;i<14;i++){ if(shK[i]<=0.) continue; vec3 d=shP[i].xyz-p; float t=dot(d,shL); if(t<0.) continue; vec3 o=d-shL*t; float q=length(o)/shP[i].w; if(q>1.18) continue; /* SPEED: most of the 14 throw no shade here, and the waves of the rim are worked out only where the shade is */ float k=shK[i]*(1.-smoothstep(.50,1.08,q+.08*q*sin(atan(o.x,o.z)*13.+4.*sin(q*6.)))); s*=1.-.92*k; } return s; }          // light falls through a head, so its shade is soft and never quite dark
vec3 tfShade(vec3 at){ vec2 p=at.xz; float m=sin(p.x*.083+1.9*sin(p.y*.041+1.))*sin(p.y*.097+1.7*sin(p.x*.037+2.))+.45*sin(p.x*.23+p.y*.11+2.*sin(p.y*.13))*sin(p.y*.26-p.x*.07); vec3 lawn=mix(vec3(.80,.92,.96),vec3(1.12,1.05,.88),smoothstep(-.65,.65,m));          /* broad cool and warm patches, so no meadow is one flat green */
  return lawn*mix(vec3(1.05,1.03,.97),vec3(.50,.62,.92),.90*tfCloud(p))*mix(vec3(.30,.44,.62),vec3(1.),tfPuffs(at)); }
`;
export const shadeFor = land => land.shadeGLSL /* NEWVALE: a land may bring its own rule, js/land/newvale/shade.js */ || SHADE.replace('MX', land.mill.at[0].toFixed(1)).replace('MZ', land.mill.at[1].toFixed(1)).replace('BX', land.bosses[1].at[0].toFixed(1)).replace('BZ', land.bosses[1].at[1].toFixed(1));
