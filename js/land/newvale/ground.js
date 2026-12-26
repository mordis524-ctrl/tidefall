// THE NEW BELLWAKE VALE, its ground: the painted picture on top, layered rock wherever it is steep, wet sand at the sea, and round holes where the cave comes out.
// One program for every square, only the picture differs. Step 1: calm and readable, the beauty pass (step 2) starts here. Colors: ROCK, SEA in colors.js.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { MOUTHS } from '../../data/land/newvale/shape.js';
import { ROCK, SEA } from '../../data/land/newvale/colors.js';

// where the hill is open: the face of the rock at both ends of the cave. (x, floor, z, half width), (way in, height, how deep)
export const mouthsOf = () => MOUTHS.map(m => ({ at: new THREE.Vector4(m.at[0], m.floor, m.at[1], m.half + .35), way: new THREE.Vector4(m.way[0], m.way[1], m.roof + .35, 3.6) }));
export const holeGLSL = n => `uniform vec4 mouthAt[${n}],mouthWay[${n}];
bool tfHole(vec3 p){ for(int i=0;i<${n};i++){ vec2 d=p.xz-mouthAt[i].xz,w=mouthWay[i].xy; float s=dot(d,w); if(s<-1.6||s>mouthWay[i].w) continue; float o=abs(dot(d,vec2(-w.y,w.x)))/mouthAt[i].w,y=(p.y-mouthAt[i].y)/mouthWay[i].z; if(y>.03&&y<1.&&o<pow(sqrt(max(0.,1.-min(1.,y/1.08)*min(1.,y/1.08))),.72)) return true; } return false; }`;
export function groundPaint(land, H, clock) {
  const g = grain(), M = mouthsOf(), C = Object.fromEntries(Object.entries(ROCK).map(([k, v]) => ['r_' + k, { value: new THREE.Color(v) }]));
  const holes = { mouthAt: { value: M.map(m => m.at) }, mouthWay: { value: M.map(m => m.way) } };
  const paint = map => {
    const m = new THREE.MeshLambertMaterial({ map }); m.customProgramCacheKey = () => 'tf-newvale-ground';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, C, holes, { grain: { value: g }, tTime: clock, foam: { value: new THREE.Color(SEA.foam) } });
      sh.vertexShader = 'attribute vec2 form; varying float tfForm,tfCliff; varying vec3 tfAt,tfUp,tfWo;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfUp=normal; tfForm=form.x; tfCliff=form.y; tfWo=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = `varying float tfForm,tfCliff; varying vec3 tfAt,tfUp,tfWo; uniform sampler2D grain; uniform float tTime; uniform vec3 foam,${Object.keys(C).join(',')};\n${holeGLSL(M.length)}\n` + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(tfHole(tfAt)) discard;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        float reach=distance(cameraPosition,tfWo); vec3 up=normalize(tfUp); float g1=texture2D(grain,tfAt.xz/3.1).r,g2=texture2D(grain,tfAt.zx/11.3).g,close=1.-smoothstep(5.,18.,reach);
        float green=smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r); diffuseColor.rgb*=1.+(g1-.5)*mix(.18,.55,green)+(g2-.5)*.6+(texture2D(grain,tfAt.xz/.95).r-.5)*close*mix(.35,.7,green);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.60,.84),smoothstep(0.,-.8,tfForm)*.65); diffuseColor.rgb*=mix(vec3(1.),vec3(1.13,1.08,.90),smoothstep(0.,.7,tfForm));
        float cliff=tfCliff+.34*(g2-.5)+.16*(g1-.5),steep=smoothstep(.70,.86,cliff);
        { float wash=.30+.22*sin(tTime*.55+tfAt.x*.05+tfAt.z*.04),h=tfAt.y+.14*(g2-.5)*4.; diffuseColor.rgb*=mix(vec3(.62,.66,.74),vec3(1.),smoothstep(wash-.05,wash+.75,h)); diffuseColor.rgb=mix(diffuseColor.rgb,foam,.75*smoothstep(.16,.0,abs(h-wash))*smoothstep(-.2,.1,h)*(1.-steep)); }
        if(steep>0.){ vec2 f=abs(up.xz); float s=f.x>f.y?tfAt.z:tfAt.x; float wave=.9*sin(s*.11)+.5*sin(s*.31+tfAt.y*.2);
          float a=texture2D(grain,vec2(s*.055,tfAt.y*.21)).b,b=texture2D(grain,vec2(s*.19,tfAt.y*.55)).b,c=texture2D(grain,vec2(s*.03,tfAt.y*.03)).g; float layer=fract((tfAt.y+wave)/5.2); float t=.46+(a-.5)*.75+(b-.5)*.55*close+(c-.5)*1.5;
          vec3 rock=mix(mix(r_shade,r_low,smoothstep(.05,.35,t)),mix(r_body,r_light,smoothstep(.55,1.,t)),smoothstep(.25,.6,t)); rock=mix(rock,r_band,.55*smoothstep(.0,.05,layer)*smoothstep(.17,.09,layer)); rock*=.80+.34*smoothstep(.95,.35,layer); rock=mix(rock,r_moss*(.7+.5*g1),(1.-smoothstep(.86,1.12,cliff))*.85); rock=mix(rock,r_wet,smoothstep(3.2,.2,tfAt.y+(g1-.5)*2.)*.6);
          diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep); }`);
    };
    return m;
  };
  const shadow = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); shadow.customProgramCacheKey = () => 'tf-newvale-ground-shadow'; shadow.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y-=.38;'); };      // hills throw shadows without thin dark cracks along their folds
  return { paint, shadow, holes, mouths: M };
}
