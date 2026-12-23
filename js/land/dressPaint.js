// The surfaces of the dressed land. Everything solid wears one paint, every leaf and flower another. What a corner is made of travels
// with it (kind = picture, color slot, what it does), what color this copy has is read from its row in the palette picture.
// night = the few numbers that make it night: lantern light, the moon on wet stone, the nearest lamps. The ground uses the same wet stone.
import * as THREE from 'three';
import { toonRamp } from '../core.js';
import { breeze } from '../graphics/materials.js';
import { stairLight } from '../kit/stairwater.js';
import { seen } from './looks.js';

const LAMPS = 8;
export const night = {
  lamp: stairLight.lamp, lampColor: stairLight.lampColor, glow: { value: 1.35 }, leaf: stairLight.leaf, moonAt: stairLight.moon, moon: stairLight.moonColor,      // shared with single pieces (js/kit/stairwater.js)
  low: { value: new THREE.Color('#9a4a9c') }, high: { value: new THREE.Color('#3b2f9a') },
  wet: stairLight.wet, lamps: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4(0, -999, 0, 0)) },
};
stairLight.moon.value.set(.13, .33, .936); stairLight.leaf.value.set('#dfd0ee'); stairLight.lamp.value = 1.5;
// the lamps closest to the hero shine in the wet stone. all = [{x, y, z, r}] at true heights
export function nearLamps(all, x, z) {
  const best = all.map(l => [(l.x - x) ** 2 + (l.z - z) ** 2, l]).sort((a, b) => a[0] - b[0]);
  night.lamps.value.forEach((v, i) => { const l = best[i]; l && l[0] < 900 ? v.set(l[1].x, l[1].y, l[1].z, Math.min(1.2, l[1].r / 5)) : v.set(0, -999, 0, 0); });
}
export const nightUniforms = sh => Object.assign(sh.uniforms, { nLamp: night.lamp, nLampColor: night.lampColor, nGlow: night.glow, nLeaf: night.leaf, nMoonAt: night.moonAt, nMoon: night.moon, nLow: night.low, nHigh: night.high, nWet: night.wet, nLamps: night.lamps, nTime: breeze });
// Wet stone. lit = the light it already has, alb = its own color, P = true place, N = up, V = to the eye, g = how light the paint is here.
export const WET = `uniform float nWet,nTime; uniform vec3 nLampColor,nMoonAt,nMoon,nLow,nHigh; uniform vec4 nLamps[${LAMPS}];
vec3 wetStone(vec3 lit,vec3 alb,vec3 P,vec3 N,vec3 V,float g){
  vec2 q=P.xz*.55+vec2(0.,P.y);
  float pud=sin(q.x*2.3+1.7*sin(q.y*1.9))+sin(q.y*2.7+1.3*sin(q.x*1.6+2.))+.6*sin(q.x*6.1-q.y*4.7);
  pud=smoothstep(.55,.95,pud+(.5-g)*2.6);                                       // puddles with an edge: they fill the joints first and go round the high stones
  float film=.16+.84*pud;
  vec3 nn=normalize(N+(1.-.82*pud)*((g-.5)*vec3(.5,0.,.5)+vec3(sin(P.x*5.3+P.z*2.1),0.,sin(P.z*7.1-P.x*1.7))*.04));
  vec3 R=reflect(-V,nn),sq=vec3(2.1,.46,1.),S=normalize(R*sq); float face=1.-max(dot(N,V),0.),fr=.10+.90*pow(face,3.);
  vec3 shine=mix(nLow,nHigh,smoothstep(.05,.75,R.y))*fr*.95;                       // the evening sky in it: rose low down, violet above
  float md=max(dot(S,normalize(nMoonAt*sq)),0.); shine+=nMoon*(pow(md,20.)*.9+pow(md,220.)*2.6);
  for(int i=0;i<${LAMPS};i++){ vec3 L=nLamps[i].xyz-P; float d=length(L); L/=d; float fall=nLamps[i].w*max(0.,1.-d/13.),h=max(dot(S,normalize(L*sq)),0.);
    shine+=nLampColor*fall*(pow(h,26.)*1.5+pow(h,240.)*3.4); lit+=alb*nLampColor*(.85*max(L.y,0.)*fall*fall); }
  return lit*(1.-.42*pud*nWet)+nWet*max(N.y,0.)*film*shine;
}
`;
export const openNear = { value: 1 };      // 1 = whatever comes right in front of the camera fades (0 while it looks out over the bay)
const HEAD = `attribute vec4 kind; uniform highp sampler2D tfPal; uniform vec3 tfSeen; varying vec2 tfUv; varying vec3 tfP,tfW,tfUp; varying vec4 tfSee; flat varying vec4 tfKind; flat varying int tfId; flat varying float tfMark; varying float vViewDist; uniform float nTime;\n`;
const BODY = `#include <project_vertex>
  { vec4 here=batchingMatrix*vec4(transformed,1.); tfP=here.xyz; tfW=(modelMatrix*here).xyz; tfUp=normalize(mat3(batchingMatrix)*objectNormal);
    vec3 him=(viewMatrix*vec4(tfSeen+vec3(0.,.95,0.),1.)).xyz; tfSee=vec4(mvPosition.xy*him.z/min(-.01,mvPosition.z)-him.xy,tfW.y-tfSeen.y,mvPosition.z-him.z); vViewDist=-mvPosition.z; }`;
const START = sway => `#include <begin_vertex>
  tfUv=uv; tfKind=kind; tfId=int(getIndirectIndex(gl_DrawID)); tfMark=texelFetch(tfPal,ivec2(0,tfId),0).a;
  { vec3 at=(batchingMatrix*vec4(transformed,1.)).xyz; ${sway} }`;
const FRAG = `precision highp sampler2DArray; uniform float tfNear; varying float vViewDist; uniform sampler2DArray tfPics; uniform highp sampler2D tfPal; uniform vec2 tfSoft; uniform float nLamp,nGlow; uniform vec3 nLeaf; varying vec2 tfUv; varying vec3 tfP,tfW,tfUp; varying vec4 tfSee; flat varying vec4 tfKind; flat varying int tfId; flat varying float tfMark;\n`;
// what stands between the camera and the hero opens up around him; a bridge he is under turns to gauze
const OPEN = `{ float near=smoothstep(5.,9.,vViewDist),grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  bool floor_=tfMark>.7&&tfMark<.85;                                            // something you walk on never fades: under a stair there is only the sea
  if(!floor_&&grain>mix(1.,near,tfNear)) discard;
  if(tfMark<.6&&grain<(tfMark<.45?tfSoft.y*1.01:tfSoft.x*.97)) discard;
  if(tfSee.z>1.1&&tfSee.w>.45&&!floor_&&grain>smoothstep(2.1,4.2,length(tfSee.xy*vec2(.92,1.)))) discard; }`;

export function solidPaint({ pictures, palette, soft }) {
  const m = new THREE.MeshToonMaterial({ gradientMap: toonRamp, vertexColors: true, side: THREE.DoubleSide }); m.shadowSide = THREE.FrontSide;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { tfPics: { value: pictures }, tfPal: { value: palette }, tfSeen: seen, tfSoft: soft, tfNear: openNear }); nightUniforms(sh);
    sh.vertexShader = HEAD + sh.vertexShader.replace('#include <begin_vertex>', START(`if(kind.z>3.5){ float k=clamp(position.y-1.3,0.,1.); transformed.z+=k*.045*sin(nTime*1.7+at.x*1.3); transformed.y+=k*.02*sin(nTime*2.3+at.x*2.1+at.z); }`)).replace('#include <project_vertex>', BODY);
    sh.fragmentShader = FRAG + WET + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + OPEN)
      .replace('#include <map_fragment>', `vec4 tx=texture(tfPics,vec3(tfUv,tfKind.x)); int slot=int(tfKind.y+.5); diffuseColor.rgb*=tx.rgb; if(slot>0) diffuseColor.rgb*=texelFetch(tfPal,ivec2(slot,tfId),0).rgb; bool isGlow=tfKind.z>.5&&tfKind.z<1.5;`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb;')
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*nLampColor*(vColor.a*nLamp*1.9);
        { vec3 V=normalize(cameraPosition-tfW),up=normalize(tfUp); if(tfKind.z>1.5&&tfKind.z<2.5) outgoingLight=wetStone(outgoingLight*1.45,diffuseColor.rgb*1.45,tfP,up,V,dot(tx.rgb,vec3(.33)));
          else outgoingLight+=nMoon*diffuseColor.rgb*.30*pow(1.-abs(dot(up,V)),3.)*max(0.,.4+up.z); }                 // a thin red edge where the moon grazes
        if(isGlow) outgoingLight=tx.rgb*nGlow;
        #include <opaque_fragment>`)
      .replace('#include <tonemapping_fragment>', 'if(!isGlow){\n#include <tonemapping_fragment>\n}');
  };
  m.customProgramCacheKey = () => 'tf-dress-solid'; return m;
}
export function leafPaint({ pictures, palette, soft }) {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), sway = `float w=sin(nTime*1.9+at.x*.9+at.z*.6)+.5*sin(nTime*3.1+at.y*2.); transformed.x+=.022*w; transformed.z+=.012*w;`;
  const common = sh => { Object.assign(sh.uniforms, { tfPics: { value: pictures }, tfPal: { value: palette }, tfSeen: seen, tfSoft: soft, tfNear: openNear }); nightUniforms(sh); };
  m.onBeforeCompile = sh => {
    common(sh); sh.vertexShader = HEAD + sh.vertexShader.replace('#include <begin_vertex>', START(sway) + '\nvec3 objectNormal=normal;').replace('#include <project_vertex>', BODY);
    sh.fragmentShader = FRAG + 'uniform vec3 nLampColor;\n' + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + OPEN)
      .replace('#include <map_fragment>', `vec4 tx=texture(tfPics,vec3(tfUv,tfKind.x)); if(tx.a<.42) discard; diffuseColor.rgb*=tx.rgb;
        if(tfKind.z>2.5&&texelFetch(tfPal,ivec2(5,tfId),0).a>.5&&diffuseColor.r>diffuseColor.g*1.12){ float q=clamp(dot(diffuseColor.rgb,vec3(.55,.35,.1))*1.5,0.,1.); vec3 a=texelFetch(tfPal,ivec2(5,tfId),0).rgb,b=texelFetch(tfPal,ivec2(6,tfId),0).rgb,c=texelFetch(tfPal,ivec2(7,tfId),0).rgb; diffuseColor.rgb=q<.45?mix(a,b,q/.45):mix(b,c,(q-.45)/.55); }`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor.rgb;')
      .replace('#include <opaque_fragment>', `outgoingLight*=nLeaf; outgoingLight+=diffuseColor.rgb*nLampColor*(vColor.a*nLamp*.9);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'tf-dress-leaf';
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  d.onBeforeCompile = sh => {
    common(sh); sh.vertexShader = HEAD + sh.vertexShader.replace('#include <begin_vertex>', START(sway));
    sh.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray tfPics; varying vec2 tfUv; flat varying vec4 tfKind;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'if(texture(tfPics,vec3(tfUv,tfKind.x)).a<.42) discard;');
  };
  d.customProgramCacheKey = () => 'tf-dress-leaf-shadow'; m.userData.depth = d; return m;
}
