// The rock of the Dandledown, one paint for the cliffs you walk under and the mountains far away: broad layers of rose, coral, peach and cream, each a soft ledge
// with a lit upper edge and a shaded foot, hewn into blocks and smaller cuts that catch the light on top. Needs the picture `grain` (js/land/bloom/ground.js: green = blots, blue = brush) and the colors.
import * as THREE from 'three';
import { NEW } from '../../data/newLooks.js';
import { NEARROCK as R } from '../../data/land/bloomColors.js';
export const NEAR = NEW.nearBloom;          // NEARBLOOM: big calm faces with crisp edges, and layers of color that melt into each other
export const rockColors = land => Object.fromEntries(Object.entries(land.cliffs).map(([k, v]) => ['c_' + k, { value: new THREE.Color(v) }]));
export const ROCK = `
float tfH(float n){ return fract(sin(n*78.233+3.1)*43758.5453); }
vec3 tfTone(float h){ return h<.24?c_low:h<.58?c_body:h<.86?c_light:c_band; }
vec2 tfP2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
vec4 tfHewn(vec2 p){ vec2 i=floor(p),f=fract(p),b=vec2(0.),id=vec2(0.); float m=8.,n=8.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),r=g+.08+.84*tfP2(i+g)-f; float d=dot(r,r); if(d<m){ n=m; m=d; b=r; id=i+g; } else if(d<n) n=d; } return vec4(b,tfP2(id+3.7).x,sqrt(n)-sqrt(m)); }      // one face of the stone: where in it, its own dice, how near its edge
vec3 tfRock(vec3 at,vec3 up,float s){
  vec2 face=abs(up.xz); face/=max(.001,face.x+face.y); float al=face.x+.16*(texture2D(grain,at.xz*.031).g-.5)>.5?at.z:at.x; vec3 q=at/s; float u=al/s;
  float b2=texture2D(grain,vec2(u,q.y*1.1)*.17).g,b3=texture2D(grain,vec2(u*.021,q.y*.05)).g,b1=texture2D(grain,vec2(u,q.y)*.37).g;
  float y=q.y+2.2*sin(q.x*.035+q.z*.027+1.4*sin(q.z*.021-q.x*.013))+.75*sin(q.x*.13-q.z*.11+1.3+sin(q.x*.05)),L=y*.30+.26*sin(y*.31)+.22*(b2-.5)+.8*(b3-.5),id=floor(L),f=fract(L),h=tfH(id);
  vec3 c=mix(tfTone(h),tfTone(tfH(id+1.)),smoothstep(.90,1.,f)); c=mix(c,c_body,.22);
  float far=smoothstep(.12,.7,fwidth(u)); vec4 A=tfHewn(vec2(u*.36+id*3.3,y*.62+.25*sin(u*.6))),B=tfHewn(vec2(u*1.05,y*1.55)+7.);                                  // big blocks, and smaller cuts in them
  float big=.90+.22*A.z-.24*A.y,small=mix(.96+.08*B.z-.09*B.y,1.,far); c*=big*small; c*=1.-.17*(1.-smoothstep(.0,.13+far*.1,A.w+.10*(b1-.5)))*(1.-far*.6);
  c+=c_band*.10*smoothstep(.05,.45,-A.y)*smoothstep(.06,.2,A.w);
  c*=mix(.70,1.04,smoothstep(0.,.26,f)); c+=c_band*.15*smoothstep(.66,.84,f)*(1.-smoothstep(.90,.99,f)); c*=.86+.30*b1;
  return mix(c,c*c_shade*1.9,.40*(1.-smoothstep(.25,.62,b3+.12*b2))); }
`;
let skin = null; const SKIN = new URL('../../../assets/models/blender/bloomland/' + (NEW.nearBloom ? 'stone_near.webp' : 'stone.webp'), import.meta.url).href;
export function stoneSkin() { if (!skin) { skin = new THREE.TextureLoader().load(SKIN); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.colorSpace = THREE.NoColorSpace; skin.anisotropy = 8; } return skin; }          // hewn stone with relief, made by tools/atelier/bloomland/stone_tex.py
// the same stone from three sides, so nothing stretches: gives back light and dark, and leaves in tfLean3 how the surface leans (add it to the normal). Needs the picture `stone`
export const STONE = `
uniform sampler2D stone; vec3 tfLean3=vec3(0.);
${NEAR ? `// NEARBLOOM: the square of stone never lies twice the same way: a slow noise picks one of eight places in it, and two of them meet along the edges of the stone. Only the side one looks at is read, so it is cheaper than reading all three
vec3 tfTwo(vec2 q,vec2 dx,vec2 dy,float k){ float i=floor(k),f=k-i; vec3 a=textureGrad(stone,q+sin(vec2(3.,7.)*i),dx,dy).rgb,b=textureGrad(stone,q+sin(vec2(3.,7.)*(i+1.)),dx,dy).rgb; return mix(a,b,smoothstep(.42,.58,f-.35*(a.b-b.b))); }
float tfSkin(vec3 at,vec3 U){ vec3 W=pow(abs(U),vec3(9.)); W/=W.x+W.y+W.z; W*=step(vec3(.04),W); W/=W.x+W.y+W.z; vec3 q=at/${R.tile.toFixed(2)},dx=dFdx(q),dy=dFdy(q); float k=8.*texture2D(grain,vec2(q.x+q.z,q.y*1.3+.4*q.x)*${R.vary.toFixed(3)}).g,t=0.; tfLean3=vec3(0.);
  if(W.x>0.){ vec3 x=tfTwo(q.zy,dx.zy,dy.zy,k); t+=x.b*W.x; tfLean3+=vec3(0.,x.g-.5,x.r-.5)*W.x; }
  if(W.y>0.){ vec3 y=tfTwo(q.xz+.37,dx.xz,dy.xz,k); t+=y.b*W.y; tfLean3+=vec3(y.r-.5,0.,y.g-.5)*W.y; }
  if(W.z>0.){ vec3 z=tfTwo(q.xy+.61,dx.xy,dy.xy,k); t+=z.b*W.z; tfLean3+=vec3(z.r-.5,z.g-.5,0.)*W.z; }
  tfLean3*=2.; return t; }` : `float tfSkin(vec3 at,vec3 U){ vec3 W=pow(abs(U),vec3(4.)); W/=W.x+W.y+W.z; vec3 q=at/5.2,x=texture2D(stone,q.zy).rgb,y=texture2D(stone,q.xz+.37).rgb,z=texture2D(stone,q.xy+.61).rgb; vec2 a=x.rg-.5,b=y.rg-.5,c=z.rg-.5;
  tfLean3=(vec3(0.,a.y,a.x)*W.x+vec3(b.x,0.,b.y)*W.y+vec3(c.x,c.y,0.)*W.z)*2.; return x.b*W.x+y.b*W.y+z.b*W.z; }`}
// far away the small stones give way to big broken forms, or a wall looks like masonry
float tfSkinFar(vec3 at,vec3 U,float reach){ float far=smoothstep(26.,80.,reach),big=tfSkin(at*vec3(.125,.23,.125)+1.3,U); vec3 broad=tfLean3; float t=mix(tfSkin(at,U),big,.14+.86*far); tfLean3=mix(tfLean3+broad*.4,broad*1.5,far); return t; }
`;
// NEARBLOOM: the color of rock, one rule for the cliffs, the loose rocks and the steep ground between them, so no seam shows where one ends and the other begins. Layers go by the true height, wavy, each melting into the next.
// tone = what tfSkin gave back. Needs `grain`, tfLean3 and the colors
export const CALM = `
vec3 tfCalm(vec3 at,vec3 U,float tone,float reach){
  float low=texture2D(grain,at.xz*.019).g-.5,mid=texture2D(grain,vec2(at.x+at.z,at.y*1.6)*.047).g-.5; float w=(at.y+1.5*sin(at.x*.061+1.6*sin(at.z*.043+1.))+1.2*sin(at.z*.077+1.2*sin(at.x*.037))+5.*low+2.2*mid)/${R.layer.toFixed(2)};
  float id=floor(w),f=fract(w); vec3 a=tfTone(.12+.86*tfH(id)),b=tfTone(.12+.86*tfH(id+1.)); vec3 c=mix(a,b,smoothstep(.45,1.,f)); c=mix(c,c_body,${R.calm.toFixed(2)});
  c*=mix(1.,.90+.22*smoothstep(.0,.6,f),${R.ledge.toFixed(2)});
  float lit=smoothstep(.38,.70,tone); c*=mix(vec3(.84,.57,.55),vec3(1.24,1.17,1.08),lit); c=mix(c,c_band*1.05,.34*smoothstep(.70,.92,tone));          // shade is rose, never gray, and a worn edge is cream
  c=mix(c,c_band,.16*smoothstep(.35,.9,U.y)); c*=1.+.30*mid;
  float wall=1.-smoothstep(.25,.6,abs(U.y)),run=texture2D(grain,vec2(at.x-at.z,at.y*.07+.3*low)*.083).g-.5,age=texture2D(grain,vec2(at.x-at.z,at.y*.8)*.0137+.31).g-.5; c=mix(c,c*vec3(.70,.60,.64),${R.stain.toFixed(2)}*wall*smoothstep(.05,.30,run+.5*age));          // rain has run down a wall here and there, and every stretch of it has faded in its own way
  c*=1.+wall*age*vec3(.42,.62,.80)*${R.fade.toFixed(2)}; return c; }
`;
