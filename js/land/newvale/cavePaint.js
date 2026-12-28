// THE NEW BELLWAKE VALE, the paint inside the hill. The rock's corners carry soft shade, moss, daylight and the light under the crack (tools/atelier/newvale/caves.py worked them out),
// the stone's relief is the Dandledown's (js/land/bloom/rock.js), the colors are data: CAVES, INLAY, ROCK in js/data/land/newvale/colors.js. Outside in the sun it is ordinary lit rock, inside only what is painted here counts.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { STONE, stoneSkin } from '../bloom/rock.js';
import { CAVES, INLAY, ROCK } from '../../data/land/newvale/colors.js';

export const heroAt = { value: new THREE.Vector3() };          // where the light around the hero is
const col = v => ({ value: new THREE.Color(v) }), pick = (o, pre) => Object.fromEntries(Object.entries(o).map(([k, v]) => [pre + k, col(v)])), names = o => Object.keys(o).join(',');
export const caveColors = id => pick(CAVES[id], 'k_');
// what light does in here, the same for rock, plants and wood: c = its color, K = corners, n = where it faces
export const LIGHT = `uniform vec3 hero; vec3 tfCaveLight(vec3 c,vec3 at,vec3 n,float open,float day,float beam){
  vec3 to=hero-at; float d=length(to),near=exp(-d/6.5)*(.55+.45*dot(n,to/max(d,.01))); open=open*open*(3.-2.*open);
  vec3 l=k_dim*(.11+.68*open)*(.78+.20*n.y+.26*dot(n,vec3(-.62,.30,.52))); l+=k_day*day*1.05*(.6+.4*open); l+=k_beam*(beam*1.35+beam*beam*.75); l+=k_hero*near*.62*(.45+.55*open); return c*l; }
vec3 tfHaze(vec3 c,float d,float light){ return mix(c,k_haze*(.50+.45*light),.40*(1.-exp(-max(0.,d-6.)/34.))); }`;          // the air in here: far walls melt into it, so one sees how deep a hall is
export function cavePaint(id, { clock, disc = null, pool = null, ripple = 0, glow = null }) {          // glow = the grotto's own light (grottoGlow.js)
  const C = caveColors(id), O = pick(ROCK, 'o_'), I = pick(INLAY, 'i_'), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.name = 'cave ' + id; m.customProgramCacheKey = () => 'tf-newvale-cave' + (disc ? '-disc' : '') + (ripple ? '-ripple' : '') + (glow ? '-glow' : '');
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, C, O, I, { grain: { value: grain() }, stone: { value: stoneSkin() }, hero: heroAt, tTime: clock, disc: { value: new THREE.Vector4(...(disc || [0, 0, 1, 0])) }, pool: { value: new THREE.Vector4(...(pool || [0, 0, 0, 0])) }, ripple: { value: ripple } }, glow?.uniforms);
    sh.vertexShader = 'attribute vec4 color; varying vec4 vK; varying vec2 vF; varying vec3 vP,vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=color; vF=uv; vP=position; vU=normal;');
    sh.fragmentShader = `varying vec4 vK; varying vec2 vF; varying vec3 vP,vU; uniform sampler2D grain; uniform float tTime,ripple; uniform vec4 disc,pool; uniform vec3 ${names(C)},${names(O)},${names(I)}; ${STONE}${LIGHT}${glow ? glow.glsl : ''}
      float tfHs(float n){ return fract(sin(n*78.233+3.1)*43758.5453); } float tfSun=0.;
      vec3 tfLayers(float w,vec3 a,vec3 b,vec3 c,vec3 d){ float i=floor(w),f=fract(w),h=.10+.85*tfHs(i),k=.10+.85*tfHs(i+1.); vec3 p=h<.38?a:h<.74?b:h<.93?c:d,q=k<.38?a:k<.74?b:k<.93?c:d; return mix(p,q,smoothstep(.72,1.,f)); }
      float tfWeb(vec2 p,float t){ float s=0.; for(int i=0;i<3;i++){ float a=float(i)*2.1; vec2 q=p*(1.+.35*float(i))+vec2(cos(a),sin(a))*t*.35; q+=.6*sin(q.yx*1.7+t*.4+a); s+=abs(sin(q.x)+sin(q.y+a)); } return pow(max(0.,1.-s/2.6),2.2); }          // light thrown up from moving water
      ${disc ? `vec4 tfInlay(vec2 p){          // the round floor: violet flags, two pairs of pale gold rings, twelve rays between them, a rim of pale stones. rgb and how much of it is still there
        float r=length(p),an=atan(p.y,p.x),R=disc.z,px=max(.006,fwidth(r)); vec2 u=vec2(r,an);
        float ring=floor(r/1.55),n=max(5.,floor(ring*6.283*.62)),cell=fract(an/6.28318*n+.37*ring),f=fract(r/1.55),jo=min(min(f,1.-f)*1.55,min(cell,1.-cell)*6.28318*r/n),id=tfHs(ring*17.+floor(an/6.28318*n+.37*ring));
        vec3 c=i_stone*(.80+.30*id); c=mix(i_joint,c,smoothstep(.015,.05+px,jo)); float g=texture2D(grain,p*.21).g-.5,b=texture2D(grain,p*.9).r-.5; c*=1.+.5*g+.35*b;
        #define BAND(at,w) (1.-smoothstep(w-px,w+px,abs(r-(at))))
        float gold=max(max(BAND(R*.50,.055),BAND(R*.535,.055)),max(BAND(R*.835,.07),BAND(R*.805,.045))); float k=6.28318/12.,a=mod(an+k*.5,k)-k*.5,q=(r-R*.67)/(R*.115); vec2 ray=vec2(a*r,q); float leaf=1.-smoothstep(.0,.05+px,abs(ray.x)-.27*max(0.,1.-q*q)); gold=max(gold,leaf*step(abs(q),1.));
        float worn=smoothstep(.62,.50,texture2D(grain,p*.077+.3).g+.25*b); gold*=mix(.25,1.,worn); c=mix(c,i_gold*(1.05+.5*b),gold);
        float rim=smoothstep(R*.905-px,R*.905+px,r),m=36.,ce=fract(an/6.28318*m),si=tfHs(floor(an/6.28318*m)+5.); vec3 e=i_pale*(.72+.34*si); e=mix(e*.6,e,smoothstep(.0,.05,min(ce,1.-ce)*6.28318*r/m)); e*=1.+.5*g+.4*b; c=mix(c,e,rim*step(.12,si)); if(si<.12) c=mix(c,k_floor*.7,rim);
        float edge=r+1.1*g+.5*b; return vec4(c,1.-smoothstep(R-.12,R+.02,edge+.0)); }` : ''}\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      { vec3 U=normalize(vU); float reach=length(vViewPosition),fl=step(.5,vF.x); tfSun=smoothstep(.90,.985,vK.b); float g1=texture2D(grain,vP.xz*.31).g-.5,g2=texture2D(grain,vP.zx*.083).g-.5,g3=texture2D(grain,vP.xz*1.05).r-.5; vec3 c; float moss=vK.g;
        if(fl<.5){ float tone=tfSkinFar(vP*1.15,U,reach),low=texture2D(grain,vP.xz*.021).g-.5,mid=texture2D(grain,vec2(vP.x+vP.z,vP.y*1.6)*.047).g-.5; float w=(vP.y+1.3*sin(vP.x*.071+1.6*sin(vP.z*.053+1.))+4.*low+2.*mid)/1.9;
          c=mix(tfLayers(w,k_low,k_body,k_light,k_band),k_body,.36); vec3 out_=mix(tfLayers(w,o_low,o_body,o_light,o_band),o_body,.42); c=mix(c,out_,max(tfSun,.55*smoothstep(.45,.9,vK.b)));
          float lit=smoothstep(.36,.72,tone); c*=mix(vec3(.60,.52,.74),vec3(1.26,1.18,1.12),lit); c=mix(c,mix(k_band,o_band,tfSun),.34*smoothstep(.70,.90,tone)); c=mix(c,mix(k_light,k_band,.4)*1.05,.30*smoothstep(.45,.9,U.y)*(1.-tfSun)); c*=1.+.35*mid;
          float wall=1.-smoothstep(.25,.6,abs(U.y)),run=texture2D(grain,vec2(vP.x-vP.z,vP.y*.07+.3*low)*.083).g-.5; c=mix(c,c*vec3(.55,.55,.72),.55*wall*smoothstep(.03,.25,run+.4*low)); moss=smoothstep(.30,.62,moss+.45*(g1+mid)+.25*(.5-tone)); }
        else { float tone=tfSkinFar(vP*1.5,vec3(0.,1.,0.),reach),path=smoothstep(.05,.85,vF.y+.5*g2+.2*g1); c=mix(k_floorDim,k_floor,path)*(1.+.40*g1+.55*g3+.5*g2); c=mix(c,mix(k_floor,vec3(1.,.86,.66),.55)*(1.+.5*g3+.3*g1),smoothstep(.35,.95,vK.b)*.75); moss=smoothstep(.42,.70,moss+.5*g1+.3*g2+.2*g3); c*=mix(vec3(.74,.70,.84),vec3(1.16,1.13,1.08),smoothstep(.34,.72,tone)); tfLean3*=.55; moss*=smoothstep(.75,.45,tone+.3*g2-.25*vK.g);
          ${disc ? 'vec4 I=tfInlay(vP.xz-disc.xy); c=mix(c,I.rgb,I.a); moss*=1.-I.a;' : ''} }
        c=mix(c,mix(k_moss,k_leaf,clamp(.30+1.1*g3+.8*g1+.5*vK.a,0.,1.))*(1.+.5*g3),moss*.94);
        diffuseColor.rgb=c; vec3 bump=normalize(U+tfLean3*.85*(1.-moss*.7)); vec3 inn=tfCaveLight(c,vP,bump,vK.r,vK.b*(1.-tfSun),vK.a);
        if(ripple>0.) inn+=c*k_day*tfWeb(fl>.5?vP.xz*1.25:vec2(vP.x+vP.z,vP.y)*1.1,tTime)*ripple*(.34+1.7*vK.b);
        if(pool.w>0.){ float e=distance(vP.xz,pool.xy),k=exp(-max(0.,e-pool.z)/3.2)*smoothstep(12.,0.,vP.y-pool.w); inn+=c*vec3(.35,1.05,1.10)*k*(.55+1.5*tfWeb(fl>.5?vP.xz*1.1:vec2(vP.x-vP.z,vP.y)*.9,tTime)); }
        ${glow ? 'inn*=tfWay(vP,vK.b); inn+=c*tfGlow(vP+U*.9)*(.35+.65*vK.r)*(.85+.35*dot(bump,U));' : ''}
        tfIn=tfHaze(inn,reach,clamp(vK.b+vK.a,0.,1.)); }`)
      .replace('void main() {', 'vec3 tfIn; void main() {')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 lean=(viewMatrix*vec4(tfLean3,0.)).xyz; normal=normalize(normal+lean*.6); }')
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(tfIn,outgoingLight*mix(.38,.92,vK.r),tfSun);\n#include <opaque_fragment>'); };
  m.defines = { USE_UV: '' }; return m;
}
