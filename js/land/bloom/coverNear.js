// The small flowers and the grass for a camera right behind the hero (switch nearBloom). cover.js says where something grows, this file how it looks.
// A flower head is one square, but it carries photographs of the same flower from five sides (tools/atelier/bloomland/small_flowers.py): the shader takes the two that fit the way the
// camera looks at it and mixes them, so it has a cup, a shaded underside and a rim that shines. Every head near the hero has a stem of its own. The green runs from a cool dark foot to a light tip.
import * as THREE from 'three';
import { roll } from '../paint.js';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { shadeUniforms, shadeFor } from './shade.js';
import { VEIL_GLSL } from './veil.js';
import { NEARCOVER as N } from '../../data/land/bloomColors.js';

export const GREEN0 = 60;                    // cells 60 to 63 of the picture: lawn, leaves round the flowers, tall grass with seeds, dry
let sheet = null, there = false; export const sheetReady = () => there;
export function flowerSheet() { if (!sheet) { const done = () => { there = true; }; sheet = new THREE.TextureLoader().load(new URL('../../../assets/models/blender/bloomland/flowers.webp', import.meta.url).href, done, undefined, done); sheet.colorSpace = THREE.SRGBColorSpace; sheet.anisotropy = 4; } return sheet; }

// one plant: `cards` of green, `heads` flowers, and with `stems` a stem under each. mid = where the head sits, mid.w: 0 green, 1.x head, 2.x stem (x = its own dice)
export function nearPlant(cards, heads, stems) {
  const P = [], U = [], M = [], NN = [], I = [], quad = k => I.push(k, k + 1, k + 2, k, k + 2, k + 3), put = (x, y, z, u, v, m) => { P.push(x, y, z); U.push(u, v); M.push(...m); NN.push(0, 1, 0); };
  for (let c = 0; c < cards; c++) { const a = [0, .62, -.62][c], u = Math.cos(a), w = Math.sin(a), k = P.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) put(x * u - y * .16 * w, y, -x * w - y * .20, x + .5, y, [0, 0, 0, 0]); quad(k); }
  for (let h = 0; h < heads; h++) {
    const q = h * 2.39996 + .5, r = .60 * Math.sqrt((h + .35) / heads), e = roll(h, 7, 92) * .98, m = [Math.cos(q) * r, .60 + .46 * roll(h, 5, 91) - .16 * r, Math.sin(q) * r, 1 + e]; let k = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) put(x, y, h / heads, x * .5 + .5, y * .5 + .5, m); quad(k);
    if (stems) { m[3] = 2 + e; k = P.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) put(x, y, h / heads, x * .5 + .5, y, m); quad(k); }
  }
  const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['uv', U, 2], ['normal', NN, 3], ['mid', M, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(I); return g;
}

const f = x => Number(x).toFixed(3), v3 = c => { const k = new THREE.Color(c); return `vec3(${f(k.r)},${f(k.g)},${f(k.b)})`; };
export function nearPaint({ land, veil, wide, field, here, cardYaw, fightLow, ahead, far, melt = false }) {          // melt (NEWVALE): far clumps and near flowers change over head by head, dot by dot, and nothing grows or shrinks while one looks at it

  const m = leafEdge(new THREE.MeshLambertMaterial({ map: flowerSheet(), side: THREE.DoubleSide, alphaTest: .42 })), veiled = veil && !far; if (melt) m.userData.late = 1;          /* SPEED: js/graphics/drawOrder.js */ m.customProgramCacheKey = () => 'tf-bloom-cover-near' + far + (veiled ? '-veil' : '') + (melt ? '-melt' : '');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, veiled ? veil.uniforms : {}, { ...shadeUniforms, nTime: breeze, nYaw: cardYaw, nLow: fightLow, nHero: { value: here }, soil: { value: wide }, field: { value: field } });
    sh.vertexShader = `${veiled ? VEIL_GLSL : ''}${shadeFor(land)} attribute vec4 mid,what; uniform float nTime,nYaw,nLow; uniform vec3 nHero; uniform sampler2D soil; uniform vec4 field; varying vec4 vTint; varying vec3 vUp; varying vec2 vUvB; varying float vBelow,vMix${melt ? ',vStay' : ''};
      vec2 tfCell(float c,vec2 q){ return (vec2(mod(c,8.),7.-floor(c/8.))+q)*.125; }\n` + sh.vertexShader
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        float role=floor(mid.w+.001),own=fract(mid.w); bool head=role==1.,stem=role==2.; vec3 at=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz; float hw=max(.05,length(instanceMatrix[1].xyz)); vMix=0.; vUvB=vec2(0.); vUp=vec3(uv.y,own,hw);
        { vec2 q=(at.xz-field.xy)/field.zw; vec3 g=textureLod(soil,vec2(q.x,1.-q.y),1.).rgb; vTint=vec4(g*what.y,stem?2.:1.); if(!stem&&!head) vMapUv=vUvB=tfCell(${GREEN0}.+what.x-12.,uv); vBelow=tfDeep(instanceMatrix[3].y); }          // shade and depth are measured in the land's own heights: the land moves up and down with the hero
`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')
      .replace('#include <begin_vertex>', `vec3 transformed=position; {
        mat3 I=mat3(instanceMatrix); vec3 I2=vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2])); float tall=position.y,dice=fract(own*13.7+at.z*.37+at.x*.21),dice2=fract(own*9.1+at.x*.53),dice3=fract(own*7.3+at.x*1.7+at.z); vec3 toCam=cameraPosition-at; float away=length(toCam);
        vec2 off=at.xz-nHero.xz; float foe=length(off),lane=0.;
        ${ahead === null ? '' : `{ vec2 c=cameraPosition.xz,b=nHero.xz-c,q=at.xz-c; float t=dot(q,b)/max(.01,dot(b,b)),aside=length(q-b*clamp(t,0.,1.)); lane=(1.-smoothstep(.5,2.1,aside))*smoothstep(-.1,.05,t)*(1.-smoothstep(.98,1.12,t)); }`}
        float low=min(1.,mix(mix(${f(N.tall)},${f(N.lane)},lane),${f(N.fight)},nLow*(1.-smoothstep(4.5,8.,foe)))/hw);          // never over his knee, and a lane from the camera to him stays low. In a fight everything round him ducks, so the warnings on the ground can be seen
        float gust=smoothstep(.2,1.,sin(at.x*.09-nTime*1.1+sin(at.z*.07)*2.)*.5+.5),near=smoothstep(1.15,.3,foe),press=low*(1.-.08*gust)*(1.-.5*near);          // how much is left of its height. Heads sink with it, but they are never squashed
        if(role<.5){ ${ahead === null ? '' : 'float c=cos(nYaw),s=sin(nYaw); transformed.xz=vec2(position.x*c-position.z*s,position.x*s+position.z*c);'} }
        else if(what.z<0.||(position.z>.50+.60*fract(at.x*.731+at.z*.417)${far ? '&&false' : ''})) transformed=vec3(0.);          // some plants have more heads than others
        else {
          tall=mid.y*(.80+.40*dice3); vec3 bud=vec3(mid.x,tall*press,mid.z); float spike=(abs(what.z-6.)<.5||abs(what.z-9.)<.5)?1.:0.,ball=abs(what.z-7.)<.5?1.:0.,cup=abs(what.z-2.)<.5?1.:0.;
          vec3 V=normalize(toCam+vec3(0.,-hw,0.)),A=normalize(vec3((dice-.5)*mix(1.15,.34,spike),${far ? '.62' : '.86'},(dice2-.5)*mix(1.15,.34,spike))+V*mix(${far ? '.62' : f(N.face)},.05,spike));
          float size=what.w*${far ? melt ? '1.16*clamp(away*.0182,.52,1.)' /* the farther, the bigger: on the screen a head stays the same size, and where the real ones take over it is as small as they are */ : '1.16' : f(N.size)}*(.70+.46*dice3)*mix(1.,.80,lane),c=clamp(dot(A,V),0.,1.); vec3 T=A-V*c; T=normalize(T+vec3(0.,.0001,.0001)); vec3 R=cross(T,V);
          if(stem){ vec3 foot=vec3(mid.x*.42,-.05,mid.z*.42),line=I*(bud-foot); vec3 side=normalize(cross(line,V)); float wide=max(${f(N.stem)},away*.0010)*mix(1.25,.8,position.y); transformed=mix(foot,bud,position.y)+(side*position.x*wide*step(away,24.))*I/I2; tall*=position.y; vTint.rgb=mix(${v3(N.stemLow)},${v3(N.stemTop)},position.y)*(.80+.35*dice)*what.y; }
          else { float g=acos(c)/.392699,g0=min(3.,floor(g)); vMix=smoothstep(.18,.82,g-g0)+.0001; vMapUv=tfCell(what.z*5.+g0,uv); vUvB=tfCell(what.z*5.+g0+1.,uv);
            vec3 world=A*size*(spike*.98+ball*.62+cup*.46+.19*(1.-max(spike,max(ball,cup))))+(R*position.x+T*position.y)*size; transformed=bud+world*I/I2;
            float sun=max(0.,dot(A,shL)),through=pow(max(0.,dot(-V,shL)),2.); vTint=vec4(vec3(what.y*(.74+.20*sun+.24*dice2)*mix(.80,1.06,clamp((tall-.5)*1.7,0.,1.)))+through*vec3(.34,.26,.12),0.); } }
        { vec3 sh=tfShade(instanceMatrix[3].xyz); if(head) sh=mix(vec3(dot(sh,vec3(.34))),sh,.55)*.72+.30; vTint.rgb*=sh; ${land.coverGLSL || '' /* NEWVALE: a place may have a mood of its own */} }          // petals let light through: they never go as dark and blue as the lawn
        if(role<.5){ transformed.y*=press; transformed.xz-=toCam.xz/away*position.y*press*hw*.85*clamp(toCam.y/away,0.,.8)/max(.05,length(instanceMatrix[0].xyz)); }          // seen from higher up the blades lean away, so one looks at them and not between them
        float w=sin(nTime*1.9+at.x*.5+at.z*.35+own*1.7)*.5+.5*sin(nTime*4.1+at.x*2.+own*5.); tall*=low; transformed.x+=tall*(.05*w+.24*gust); transformed.z+=tall*.03*sin(nTime*2.3+at.z*.9+own*4.); transformed.xz+=normalize(off+vec2(.01))*near*.6*tall;
        transformed*=smoothstep(1.4,3.6,away);                                 // nothing right in front of the lens
        ${veiled ? 'transformed*=1.-smoothstep(.05,.6,tfVeil(at));' : ''}
        ${melt ? `{ float d=length(off),r=fract(own*17.3+at.x*.317+at.z*.733); vStay=${far ? '1.-' : ''}smoothstep(0.,1.,(34.-d-8.*r)/3.4); transformed*=step(.002,vStay); }` : far ? `transformed*=smoothstep(18.,25.,length(off-vec2(0.,-${f(ahead || 0)})));` : `transformed*=1.-smoothstep(21.,27.,length((off-vec2(0.,-${f(ahead || 0)}))*vec2(1.,1.12)));`} }`);
    sh.fragmentShader = 'varying vec4 vTint; varying vec3 vUp; varying vec2 vUvB; varying float vBelow,vMix;' + (melt ? 'varying float vStay;' : '') + '\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        ${melt ? `{ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(${far ? '1.-vStay>d' : 'vStay<=d'}) discard; }` : ''}
        { vec4 a=texture2D(map,vMapUv),b=texture2D(map,vUvB); vec4 K=mix(a,b,vMix);
        if(vTint.a>1.5) diffuseColor=vec4(vTint.rgb,1.);
        else if(vTint.a>.5){ float up=smoothstep(.0,.85,vUp.x),k=a.r; vec3 g=vTint.rgb; g=mix(g,g*mix(${v3(N.cool)},${v3(N.warm)},a.g)*1.9,.50); diffuseColor.a*=a.a; diffuseColor.rgb=g*mix(${v3(N.foot)}*2.,${v3(N.tip)}*2.,up)*(.74+.40*k); }          // from the color of the ground at the foot, a little darker, to a tip the sun shines through
        else { diffuseColor.a*=K.a; vec3 p=K.rgb*vTint.rgb*${f(N.bright)}; diffuseColor.rgb*=max(vec3(0.),mix(vec3(dot(p,vec3(.3,.55,.15))),p,${far ? f(N.farRich) : '1.08'})); } }
        ${far ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.66,.62),.26*smoothstep(35.,130.,length(vViewPosition)));' : ''}`)
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(.42,.56,.86),vBelow);\n#include <opaque_fragment>')
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;');
  }; return m;
}
