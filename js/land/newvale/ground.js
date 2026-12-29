// THE NEW BELLWAKE VALE, its ground: the painted picture on top with blades of grass and small stones worked out close by, hewn rock wherever it is steep (rock.js), wet sand at the sea, and round holes where a cave comes out.
// One program for every square, only the picture differs. Colors: ROCK, SEA in colors.js.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { shadeFor } from '../bloom/shade.js';
import { MOUTHS } from '../../data/land/newvale/shape.js';
import { SEA } from '../../data/land/newvale/colors.js';
import { VALEROCK, rockUniforms } from './rock.js';
import { SOFTCLIFFS, SOFTGLSL, TAG, softUniforms, softPicture } from '../softCliffs.js';          // SOFTCLIFFS

// where the hill is open: the face of the rock at every mouth of a cave. (x, floor, z, half width), (way in, height, how deep)
export const mouthsOf = () => MOUTHS.map(m => ({ at: new THREE.Vector4(m.at[0], m.floor, m.at[1], m.half + .35), way: new THREE.Vector4(m.way[0], m.way[1], m.roof + .35, 3.6) }));
export const holeGLSL = n => `uniform vec4 mouthAt[${n}],mouthWay[${n}];
bool tfHole(vec3 p){ for(int i=0;i<${n};i++){ vec2 d=p.xz-mouthAt[i].xz,w=mouthWay[i].xy; float s=dot(d,w); if(s<-1.6||s>mouthWay[i].w) continue; float o=abs(dot(d,vec2(-w.y,w.x)))/mouthAt[i].w,y=(p.y-mouthAt[i].y)/mouthWay[i].z; if(y>.03&&y<1.&&o<pow(sqrt(max(0.,1.-min(1.,y/1.08)*min(1.,y/1.08))),.72)) return true; } return false; }`;
export function groundPaint(land, H, clock) {
  softPicture(land, H); const g = grain(), M = mouthsOf(), holes = { mouthAt: { value: M.map(m => m.at) }, mouthWay: { value: M.map(m => m.way) } }; g.anisotropy = 12;
  const paint = map => {
    const m = new THREE.MeshLambertMaterial({ map }); m.userData.late = 3;          /* SPEED: js/graphics/drawOrder.js */ m.customProgramCacheKey = () => 'tf-newvale-ground4' + TAG;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, rockUniforms(), softUniforms(land), holes, { bTime: clock, foam: { value: new THREE.Color(SEA.foam) } });
      sh.vertexShader = 'attribute vec2 form; attribute float walled; varying float tfForm,tfCliff,tfWalled; varying vec3 tfAt,tfUp,tfWo;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfUp=normal; tfForm=form.x; tfCliff=form.y; tfWalled=walled; tfWo=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = `${shadeFor(land)} varying float tfForm,tfCliff,tfWalled; varying vec3 tfAt,tfUp,tfWo; uniform sampler2D grain; uniform float bTime; uniform vec3 foam;\n${VALEROCK}${SOFTGLSL}\n${holeGLSL(M.length)}\nfloat tfStony=0.;\n` + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(tfHole(tfAt)) discard;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        float reach=distance(cameraPosition,tfWo); vec3 up=normalize(tfUp);
        { float n=(1.-smoothstep(16.,30.,reach))*smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r); if(n>0.) diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv,4.5).rgb,n*.8); }          // close by the broad strokes of the painting would look out of focus: its colors stay, the blades of the grain draw
        float g1=texture2D(grain,tfAt.xz/3.1).r,g2=texture2D(grain,tfAt.zx/11.3).g;
        { float green=smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r),close=1.-smoothstep(5.,15.,reach),g0=texture2D(grain,tfAt.xz/.95).r; diffuseColor.rgb*=1.+(g1-.5)*mix(.14,.62,green)+(g2-.5)*mix(.4,.8,green)+(g0-.5)*close*mix(.35,.75,green);
          green*=smoothstep(.72,.86,up.y); { float n=1.-smoothstep(16.,38.,reach),fine=texture2D(grain,tfAt.xz/.62).r-.5+.6*(texture2D(grain,tfAt.zx/1.37).r-.5); diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.80,.74)*(1.+1.1*fine*(1.-smoothstep(4.,12.,reach))),green*n); }
          diffuseColor.rgb*=1.+.10*smoothstep(.55,1.,sin(tfAt.x*.09-bTime*1.1+sin(tfAt.z*.07)*2.)*.5+.5)*green; }          // gusts running over the hills
        diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.60,.88),smoothstep(0.,-.8,tfForm)*.70); diffuseColor.rgb*=mix(vec3(1.),vec3(1.15,1.09,.87),smoothstep(0.,.7,tfForm)); diffuseColor.rgb*=tfShade(tfAt);
        { float sand=smoothstep(.02,.12,diffuseColor.r-diffuseColor.g)*smoothstep(.72,.9,up.y),near=1.-smoothstep(16.,30.,reach);
          if(sand>0.){ float rip=sin(tfAt.x*2.1+tfAt.z*5.2+2.6*sin(tfAt.x*.45)+1.4*sin(tfAt.z*.7+tfAt.x*.3))*smoothstep(1.2,2.2,tfAt.y)*smoothstep(6.6,4.6,tfAt.y); diffuseColor.rgb*=1.+.055*rip*sand*(1.-smoothstep(22.,60.,reach));          // the wind has combed the beach
            if(near>0.){ float speck=texture2D(grain,tfAt.xz/.55).g+texture2D(grain,tfAt.zx/.31).r-1.; diffuseColor.rgb*=1.+.30*speck*sand*near; vec2 q=tfAt.xz/.42; vec4 S=tfHewn(q); float beach=smoothstep(6.6,4.4,tfAt.y),d=length(S.xy*vec2(1.,1.25)),size=.11+.24*fract(S.z*7.3),on=step(mix(.66,.93,beach),S.z)*sand*near,body=1.-smoothstep(size-.05,size,d),dark=(1.-smoothstep(size,size+.16,length((S.xy-vec2(-.07,-.09))*vec2(1.,1.25))))*(1.-body);
              diffuseColor.rgb*=1.-.40*dark*on; vec3 stone=mix(mix(vec3(.55,.38,.42),vec3(.98,.82,.70),fract(S.z*31.7)),mix(vec3(1.,.92,.84),vec3(.98,.66,.62),step(.6,fract(S.z*17.3))),beach)*(.80+.42*smoothstep(-.25,.25,S.y+S.x*.5)); diffuseColor.rgb=mix(diffuseColor.rgb,stone,body*on); } } }          // small round stones on the ways, shells on the beach
        { float wash=.28+.24*sin(bTime*.55+tfAt.x*.05+tfAt.z*.04),h=tfAt.y+.14*(g2-.5)*4.,sea=smoothstep(3.,1.6,tfAt.y); if(sea>0.){ float w=smoothstep(wash+.95,wash+.05,h); diffuseColor.rgb*=mix(vec3(1.),vec3(.60,.62,.70),w*sea); float lace=texture2D(grain,tfAt.xz/2.3+vec2(.02*bTime,0.)).g+.6*texture2D(grain,tfAt.zx/.9).g; diffuseColor.rgb=mix(diffuseColor.rgb,foam,sea*(.85*smoothstep(.10,.0,abs(h-wash))+.35*smoothstep(.84,.98,lace)*smoothstep(wash+.05,wash-.2,h))*step(.75,up.y)); } }
        ${SOFTCLIFFS ? 'diffuseColor.rgb=tfUnder(diffuseColor.rgb,tfAt,c_body,up);' : ''}
        up.y=min(up.y,abs(normalize(cross(dFdx(tfAt),dFdy(tfAt))).y)+.10);
        float lip=.045*sin(tfAt.x*1.7+tfAt.z*1.3)+.05*sin(tfAt.x*4.1-tfAt.z*3.3)+.10*(g1-.5),cliff=tfCliff+.34*(g2-.5)+.16*(g1-.5),steep=max(smoothstep(.74,.88,cliff)*smoothstep(.86,.74,up.y),1.-smoothstep(.62,.68,up.y+lip*.8+.24*(texture2D(grain,tfAt.xz*.23).g-.5)));
        float behind=max(min(tfWalled,1.)*smoothstep(.95,.88,up.y),smoothstep(1.1,1.7,tfWalled)); steep=max(steep,behind);          // between two pieces of cliff: rock, never lawn (walled.js)
        if(steep>0.){ float b2=texture2D(grain,vec2(tfAt.x+tfAt.z,tfAt.y*1.3)*.29).g,tone=tfSkinFar(tfAt,up,reach); vec3 rock=tfWall(tfAt,up,tone,reach);${SOFTCLIFFS ? ' { vec2 n=up.xz/max(.05,length(up.xz)); rock=tfSettle(rock,tfAt,n,diffuseColor.rgb,c_band,tone,smoothstep(.75,.45,up.y),up,vec4(.5)); }' : ''} rock*=tfShade(tfAt)*.92;
          float hang=smoothstep(.55,.66,up.y+.34*(b2-.5)+.6*lip)*smoothstep(5.,7.,tfAt.y)*(1.-behind); rock*=1.-.22*behind*smoothstep(.35,.7,up.y); rock=mix(rock,c_moss*(.60+.5*g1)*mix(.7,1.,smoothstep(.53,.62,up.y+.10*(b2-.5)+.6*lip)),hang);
          diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep); tfStony=steep*(1.-hang); }
        diffuseColor.rgb=tfAshen(diffuseColor.rgb,tfGloom(tfAt));`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(tfStony>0.) normal=normalize(normal+(viewMatrix*vec4(tfLean3,0.)).xyz*.55*tfStony);')
        .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,tfAir,tfDeep(tfAt.y)*(1.-.6*tfStony));\n#include <opaque_fragment>');
    };
    return m;
  };
  const shadow = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); shadow.customProgramCacheKey = () => 'tf-newvale-ground-shadow'; shadow.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y-=.38;'); };      // hills throw shadows without thin dark cracks along their folds
  return { paint, shadow, holes, mouths: M };
}
