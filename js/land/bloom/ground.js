// The painted ground of the Dandledown by daylight: turf with a fine grain near the camera, and cliffs (js/land/bloom/rock.js) with grass hanging
// over their lips. One program for every square, only the picture differs. Colors: js/data/land/bloomColors.js (cliffs).
import { shadeUniforms, shadeFor } from './shade.js';
import * as THREE from 'three';
import { roll } from '../paint.js';
import { SOFTCLIFFS, SOFTGLSL, TAG, softUniforms } from '../softCliffs.js';          // SOFTCLIFFS
import { ROCK, STONE, CALM, stoneSkin, rockColors } from './rock.js';
import { BARE } from '../../data/land/bloomColors.js';
import { NEW } from '../../data/newLooks.js';
const NEAR = NEW.nearBloom;

function picture(S, draw) { const c = document.createElement('canvas'); c.width = c.height = S; draw(c.getContext('2d'), S); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; }
// red = blades of grass, green = soft blots, blue = brushed rock. All tile without a seam.
let one = null; export const grain = () => one ??= picture(512, (g, S) => {
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over';
  const wrap = (x, y, r, fn) => { for (const a of x < r ? [0, S] : x > S - r ? [0, -S] : [0]) for (const b of y < r ? [0, S] : y > S - r ? [0, -S] : [0]) fn(x + a, y + b); };
  g.globalCompositeOperation = 'lighter';
  const c2 = document.createElement('canvas'); c2.width = c2.height = S; const layers = [['#f00', 2600], ['#0f0', 260], ['#00f', 900]].map(([col, n], L) => {
    const h = c2.cloneNode().getContext('2d'); h.canvas.width = h.canvas.height = S; h.fillStyle = '#808080'; h.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) { const x = roll(i, L, 1) * S, y = roll(i, L, 2) * S, v = roll(i, L, 3) < .5 ? 255 : 30; h.fillStyle = h.strokeStyle = `rgba(${v},${v},${v},${L === 1 ? .10 : .34})`;
      if (L === 0) { const l = 9 + 15 * roll(i, L, 4), a = (roll(i, L, 5) - .5) * 1.1; wrap(x, y, 26, (u, w) => { h.lineWidth = 2.4; h.lineCap = 'round'; h.beginPath(); h.moveTo(u, w); h.quadraticCurveTo(u + Math.sin(a) * l * .4, w - l * .6, u + Math.sin(a) * l, w - Math.cos(a) * l); h.stroke(); }); }
      else if (L === 1) { const r = 18 + 50 * roll(i, L, 4); wrap(x, y, r, (u, w) => { h.beginPath(); h.ellipse(u, w, r, r * .6, roll(i, L, 5) * 3, 0, 7); h.fill(); }); }
      else { const l = 14 + 60 * roll(i, L, 4), t = 2 + 7 * roll(i, L, 6); wrap(x, y, l, (u, w) => { h.beginPath(); h.ellipse(u, w, l, t, (roll(i, L, 5) - .5) * .24, 0, 7); h.fill(); }); } }
    return h.getImageData(0, 0, S, S).data;
  });
  const out = g.createImageData(S, S); for (let k = 0; k < S * S; k++) { for (let L = 0; L < 3; L++) out.data[k * 4 + L] = layers[L][k * 4]; out.data[k * 4 + 3] = 255; } g.globalCompositeOperation = 'source-over'; g.putImageData(out, 0, 0);
});
export function groundPaint(land, clock) {
  const map2 = grain(), C = rockColors(land);
  return map => {
    const m = new THREE.MeshLambertMaterial({ map }); m.customProgramCacheKey = () => 'tf-bloom-ground' + (NEW.openCamera ? '-open' : '') + (NEAR ? '-near' : '') + TAG; if (NEAR) map2.anisotropy = 12;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, C, softUniforms(land), { ...shadeUniforms, stone: { value: stoneSkin() }, grain: { value: map2 }, bTime: clock, bareAt: { value: new THREE.Vector2(...land.bosses[1].at) }, bareHot: { value: new THREE.Color(BARE.glow) }, bareDeep: { value: new THREE.Color(BARE.crack) } });
      sh.vertexShader = 'attribute float form; varying float tfForm; varying vec3 tfAt,tfUp,tfWo;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfUp=normal; tfForm=form; tfWo=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = `${shadeFor(land)} varying float tfForm; varying vec3 tfAt,tfUp,tfWo; uniform sampler2D grain; uniform float bTime; uniform vec2 bareAt; uniform vec3 bareHot,bareDeep; float tfHot=0.; vec2 tfPt(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
vec2 tfCrack(vec2 p){ vec2 i=floor(p),f=fract(p),mg,mr; float md=8.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),r=g+tfPt(i+g)*.86-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } float e=8.; for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){ vec2 g=mg+vec2(x,y),r=g+tfPt(i+g)*.86-f; if(dot(mr-r,mr-r)>.00001) e=min(e,dot(.5*(mr+r),normalize(r-mr))); } return vec2(e,tfPt(i+mg+.5).x); }
uniform vec3 ${Object.keys(C).join(',')};\n${ROCK}${STONE}${NEAR ? CALM : ''}${SOFTGLSL}\nfloat tfStony=0.;\n` + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        ${NEAR ? '{ float n=(1.-smoothstep(16.,30.,distance(cameraPosition,tfWo)))*smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r); if(n>0.) diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vMapUv,4.5).rgb,n*.8); }' : '' /* NEARBLOOM: close by the broad brush strokes of the painting looked out of focus. There its colors stay, and the blades of the grain draw */}
        vec3 up=normalize(tfUp); float g1=texture2D(grain,tfAt.xz/3.1).r,g2=texture2D(grain,tfAt.zx/11.3).g,wind=0.;
        { float green=smoothstep(-.12,.06,diffuseColor.g-diffuseColor.r);                              // blades on grass, a fine sand on the paths
          float close=1.-smoothstep(5.,15.,distance(cameraPosition,tfWo)),g0=texture2D(grain,tfAt.xz/.95).r; diffuseColor.rgb*=1.+(g1-.5)*mix(.18,.62,green)+(g2-.5)*.8+(g0-.5)*close*.75;
          ${NEAR ? 'green*=smoothstep(.72,.86,up.y); { float reach=distance(cameraPosition,tfWo),n=1.-smoothstep(14.,27.,reach),fine=texture2D(grain,tfAt.xz/.62).r-.5+.6*(texture2D(grain,tfAt.zx/1.37).r-.5); diffuseColor.rgb*=mix(vec3(1.),vec3(.70,.80,.74)*(1.+1.1*fine*(1.-smoothstep(4.,12.,reach))),green*n); }' : '' /* NEARBLOOM: between the blades it is darker, so the grass stands out */}
          wind=smoothstep(.55,1.,sin(tfAt.x*.09-bTime*1.1+sin(tfAt.z*.07)*2.)*.5+.5)*green; diffuseColor.rgb*=1.+.10*wind; }    // gusts running over the hills
        diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.60,.86),smoothstep(0.,-.8,tfForm)*.75); diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,1.10,.86),smoothstep(0.,.7,tfForm));
        diffuseColor.rgb*=tfShade(tfAt);
        { float sand=smoothstep(.02,.12,diffuseColor.r-diffuseColor.g)*smoothstep(.72,.9,up.y)*(1.-smoothstep(16.,30.,distance(cameraPosition,tfWo)));                  // paths and shores: fine grain and small round stones, sharp because they are worked out here
          if(sand>0.){ float speck=texture2D(grain,tfAt.xz/.55).g+texture2D(grain,tfAt.zx/.31).r-1.; diffuseColor.rgb*=1.+.34*speck*sand; vec2 q=tfAt.xz/.42; vec4 S=tfHewn(q); float d=length(S.xy*vec2(1.,1.25)),size=.13+.24*fract(S.z*7.3),on=step(.66,S.z)*sand; float body=1.-smoothstep(size-.05,size,d),shadeS=(1.-smoothstep(size,size+.16,length((S.xy-vec2(-.07,-.09))*vec2(1.,1.25))))*(1.-body);
            diffuseColor.rgb*=1.-.42*shadeS*on; vec3 stone=mix(vec3(.62,.36,.26),vec3(.98,.80,.62),fract(S.z*31.7))*(.80+.42*smoothstep(-.25,.25,S.y+S.x*.5)); diffuseColor.rgb=mix(diffuseColor.rgb,stone,body*on); } }
        { float bd=length(tfAt.xz-bareAt); if(bd<30.){                                       // the bare hill: dry plates with cracks between them, and something red far down in the cracks that breathes
          float edge=bd+2.2*sin(atan(tfAt.x-bareAt.x,tfAt.z-bareAt.y)*7.)+1.6*(g2-.5)*4.,in_=1.-smoothstep(18.,27.,edge); if(in_>0.){ vec2 q=tfAt.xz+.55*vec2(sin(tfAt.z*.8),sin(tfAt.x*.9)); vec2 A=tfCrack(q/3.1),B2=tfCrack(q/1.05+7.); float big=A.x*3.1,small=B2.x*1.05,wide=.05+.13*smoothstep(16.,3.,bd)*(.5+A.y);
            { vec2 lift=tfCrack((q+vec2(-.36,.26))/3.1); float side=clamp((lift.x-A.x)*3.1/.45,-1.,1.); diffuseColor.rgb*=mix(1.,(.70+.62*A.y)*(1.+.42*side*smoothstep(.9,.15,big)),in_); }          // plates of earth, tipped a little: the edge toward the sun is lit, the other one lies in shade
             diffuseColor.rgb*=1.+.16*in_*smoothstep(wide+.02,wide+.10,big)*(1.-smoothstep(wide+.10,wide+.34,big)); float hole=(1.-smoothstep(wide*.45,wide+.03,big))*in_,fine=(1.-smoothstep(.0,.045,small))*in_*.5; diffuseColor.rgb=mix(diffuseColor.rgb,bareDeep,max(hole,fine));
            tfHot=hole*(1.-smoothstep(0.,wide*.75,big))*smoothstep(24.,5.,bd)*(.75+.45*sin(bTime*1.35-bd*.32)); diffuseColor.rgb+=bareHot*in_*.16*smoothstep(15.,2.,bd)*(1.-smoothstep(0.,1.1,big)); } } }
        ${SOFTCLIFFS ? 'diffuseColor.rgb=tfUnder(diffuseColor.rgb,tfAt,c_body,up);' : ''}
        ${NEW.openCamera ? 'up.y=min(up.y,abs(normalize(cross(dFdx(tfAt),dFdy(tfAt))).y)+.10);' : '' /* OPENCAM: seen from below, the lawn climbed up the foot of every cliff in dark teeth */}
        float lip=.045*sin(tfAt.x*1.7+tfAt.z*1.3)+.05*sin(tfAt.x*4.1-tfAt.z*3.3)+.10*(g1-.5);
        float steep=1.-smoothstep(.64,.70,up.y+lip*.8+.30*(texture2D(grain,tfAt.xz*.23).g-.5)+.14*(texture2D(grain,tfAt.zx*.71).g-.5));
        if(steep>0.){
          float b2=texture2D(grain,vec2(tfAt.x+tfAt.z,tfAt.y*1.3)*.29).g; float tone=tfSkinFar(tfAt,up,distance(cameraPosition,tfWo)); vec3 rock=${NEAR ? 'tfCalm(tfAt,up,tone,distance(cameraPosition,tfWo))*.92' : 'tfRock(tfAt,up,1.)*(.42+1.05*tone)+c_band*.18*smoothstep(.62,.80,tone)'};
          ${SOFTCLIFFS ? '{ vec2 n=up.xz/max(.05,length(up.xz)); rock=tfSettle(rock,tfAt,n,diffuseColor.rgb,c_band,tone,smoothstep(.75,.45,up.y),up,vec4(.5)); }' : ''}
          float hang=smoothstep(.55,.66,up.y+.34*(b2-.5)+.6*lip); rock=mix(rock,c_moss*(.60+.5*g1)*mix(.7,1.,smoothstep(.53,.62,up.y+.10*(b2-.5)+.6*lip)),hang);       // grass hanging over the lip
          rock=mix(rock,vec3(.80,.90,1.),smoothstep(-6.,-34.,tfAt.y)*.85);                                        // down where the clouds are
          diffuseColor.rgb=mix(diffuseColor.rgb,rock,steep); tfStony=steep*(1.-hang); }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(tfStony>0.) normal=normalize(normal+(viewMatrix*vec4(tfLean3,0.)).xyz*' + (NEAR ? '.50' : '.95') + '*tfStony);')
        .replace('#include <opaque_fragment>', 'outgoingLight+=bareHot*tfHot*1.25; outgoingLight=mix(outgoingLight,tfAir,tfDeep(tfAt.y)*(1.-.75*tfStony));\n#include <opaque_fragment>');
    };
    return m;
  };
}
