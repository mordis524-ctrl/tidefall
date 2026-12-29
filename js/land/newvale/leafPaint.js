// THE NEW BELLWAKE VALE, the paint of everything that has leaves (geometry: crown.js). The picture leaves.webp (tools/atelier/newvale/leaves.py) only knows light, shade, hearts and edges;
// every color is a row of the ramp below, from the dark belly of a crown to its lit top: TREE.ramps in js/data/land/newvale/colors.js. Numbers per tree: look = row of the leaves, row of the blossoms, lighter or darker, how far into its sway.
import * as THREE from 'three';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { TREE } from '../../data/land/newvale/colors.js';

const FOLDER = new URL('../../../assets/models/blender/newvale/', import.meta.url).href, pics = {}; let left = 2; export const leavesReady = () => left <= 0;
function picture(name, repeat) { if (!pics[name]) { const done = () => { left--; }, t = pics[name] = new THREE.TextureLoader().load(FOLDER + name + '.webp', done, undefined, done); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; } return pics[name]; }
export const ROWS = Object.keys(TREE.ramps);
let table = null; const DEAD = ROWS.indexOf('dead'), char = k => `if(vLook.x>${DEAD - .5}&&vLook.x<${DEAD + 2.5}) diffuseColor.rgb*=vec3(${k});`;          // the bark of the trees around the castle is black
function ramps() {          // one line per ramp: 60 steps from dark to light, then the color of the hearts
  if (table) return table; const W = 64, n = ROWS.length, d = new Uint8Array(W * n * 4), a = new THREE.Color(), b = new THREE.Color();
  ROWS.forEach((k, j) => { const { steps, heart } = TREE.ramps[k]; for (let i = 0; i < W; i++) { const t = Math.min(.9999, i / 58) * (steps.length - 1), q = t | 0, f = t - q; if (i > 60) a.set(heart); else a.set(steps[q]).lerp(b.set(steps[q + 1]), f * f * (3 - 2 * f) * .6 + f * .4); a.convertLinearToSRGB(); d.set([a.r * 255, a.g * 255, a.b * 255, 255].map(v => Math.round(Math.min(255, Math.max(0, v)))), (j * W + i) * 4); } });
  table = new THREE.DataTexture(d, W, n, THREE.RGBAFormat); table.colorSpace = THREE.SRGBColorSpace; table.magFilter = table.minFilter = THREE.LinearFilter; table.needsUpdate = true; return table;
}
const f1 = v => Number(v).toFixed(3), RAMP = () => `vec3 tfRamp(float v,float row){ return texture2D(ramps,vec2((.5+58.*clamp(v,0.,1.))/64.,(row+.5)/${ROWS.length}.)).rgb; } vec3 tfHeart(float row){ return texture2D(ramps,vec2(.985,(row+.5)/${ROWS.length}.)).rgb; }`;
const HEAD = 'attribute vec3 up; attribute vec4 card,look; uniform float leafT,tall; uniform vec4 meltAt; uniform vec3 leafSun,treeEye; varying vec4 vLeaf,vLook; varying vec3 vIn; varying vec2 tfMelt;';
const DITHER = `{ float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(tfMelt.x<=d||tfMelt.y>d) discard; }`;
const SWAY = 'float tfLean=sin(leafT*.8+look.w*6.28)*.6+sin(leafT*1.7+look.w*17.+position.x*.35)*.4;';
export function createLeafPaint({ sun }) {
  const eye = { value: new THREE.Vector3() }, U = { leafDim: { value: new THREE.Color(1, 1, 1) } /* HOIST: how bright the leaves are at night. White = as painted */, leafT: breeze, leafSun: { value: new THREE.Vector3(...sun).normalize() }, treeEye: eye, ramps: { value: ramps() }, bark: { value: picture('bark', true) }, barkA: { value: new THREE.Color(TREE.bark) }, barkB: { value: new THREE.Color(TREE.grain) }, barkC: { value: new THREE.Color(TREE.moss) } }, sheet = picture('leaves');
  const melt = 'tfMelt=(vec2(distance((modelMatrix*instanceMatrix[3]).xz,treeEye.xz))-meltAt.xz)/meltAt.yw;';
  // cards, and for the far trees the simple trunk and the dark inside too. from, edge = where it comes and goes, dot by dot. grow = [from, to]: small plants rise out of the ground instead, with no edge
  function leaves({ from = 0, edge = 0, melting = 6, grow = null, tall = 10 }) {
    const m = leafEdge(new THREE.MeshBasicMaterial({ map: sheet, alphaTest: .42, side: THREE.DoubleSide })); m.name = 'leaves'; m.userData.late = 1; m.customProgramCacheKey = () => ['tf-newvale-leaves', !!edge, grow].join(); const own = { tall: { value: tall }, meltAt: { value: new THREE.Vector4(from ? from - melting : -1e6, melting, edge - melting, melting) } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, own);
      sh.vertexShader = HEAD + '\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position; vIn=position; { ${SWAY}
        mat3 I=mat3(modelMatrix)*mat3(instanceMatrix); float big=length(I[1]); vec3 at=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz,V=normalize(cameraPosition-at),N=normalize(I*(normal/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2])))); float role=card.w,face=dot(N,V),high=clamp(position.y/tall,0.,1.);
        vec3 bow=vec3(1.,0.,.45)*tfLean*high*high*tall*.011;
        if(role<1.5){ float flap=sin(leafT*2.3+position.x*3.1+position.z*2.3+look.w*9.)*.055; vec3 A=normalize(N*.72+V*.62),Y=normalize(I*up); Y=normalize(Y-A*dot(Y,A)); vec3 X=cross(Y,A); Y+=X*flap;
          float show=smoothstep(-.62,-.34,face); at+=(X*card.x+Y*card.y)*big*show+A*.10*flap; }
        ${grow ? `float reach=distance(at.xz,treeEye.xz); at=mix((modelMatrix*instanceMatrix[3]).xyz-vec3(0.,.15,0.),at,smoothstep(${f1(grow[1])},${f1(grow[0])},reach+6.*fract(look.w*7.3))*smoothstep(1.6,3.8,distance(at,cameraPosition)));` : ''}
        transformed=at+bow; float lit=dot(N,leafSun); vLeaf=vec4(clamp(card.z,0.,1.)+look.z+.13*lit*step(.12,card.z)+.05*max(N.y,0.),max(0.,dot(-V,leafSun)),role,role<1.5?uv.y*2.-floor(uv.y*2.-.0001):smoothstep(-.6,.9,lit)); vLook=vec4(role<.5?look.y:look.x,face,position.y,0.); ${edge ? melt : 'tfMelt=vec2(0.);'} }`)
        .replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*vec4(transformed,1.); gl_Position=projectionMatrix*mvPosition;');
      sh.fragmentShader = `uniform sampler2D ramps,bark; uniform vec3 leafDim,barkA,barkB,barkC; varying vec4 vLeaf,vLook; varying vec3 vIn; varying vec2 tfMelt; ${RAMP()}\n` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + (edge ? DITHER : ''))
        .replace('#include <map_fragment>', `float role=vLeaf.z,through=vLeaf.y*vLeaf.y*vLeaf.y;
          if(role>3.5){ float k=texture2D(bark,vMapUv).b; diffuseColor.rgb=mix(barkA*.55,mix(barkA,barkB,k),smoothstep(.1,.6,k))*(.46+.50*vLeaf.w)*mix(.75,1.,smoothstep(0.,2.5,vLook.z)); ${char('.17,.15,.20')} }
          else if(role>2.5){ vec2 q=vec2(vIn.x+vIn.z*.7,vIn.y+vIn.z*.2)*.30; q=.24+.52*abs(fract(q)*2.-1.); vec3 k=texture2D(map,vec2((2.+q.x)*.25,q.y*.5)).rgb; diffuseColor.rgb=tfRamp(vLeaf.x-.05+(k.r-.5)*.42,vLook.x)*mix(.58,1.02,k.r); }
          else { vec4 k=texture2D(map,vMapUv); vec2 px=fwidth(vMapUv)*vec2(2048.,1024.); diffuseColor.a=k.a*(1.+.22*max(0.,log2(max(px.x,px.y)))); float v=vLeaf.x+(k.r-.56)*.50+(k.b-.5)*.20+(vLeaf.w-.5)*.10+through*.12*k.r;
            vec3 c=tfRamp(v,vLook.x)*mix(.70,1.12,k.r); c+=tfRamp(v+.3,vLook.x)*through*.45*k.r; c=mix(c,tfHeart(vLook.x)*mix(.55,1.1,k.r)*(.45+.75*clamp(vLeaf.x+.2,0.,1.)),smoothstep(.35,.7,k.g)*mix(.9,.55,smoothstep(1.,3.,px.x))*(role<.5?1.:${grow ? '.0' : '.35'})); diffuseColor.rgb=c; ${char('.66,.62,.70')} } diffuseColor.rgb*=leafDim;`); };
    return m;
  }
  // the trunk near by: relief, moss at its foot, real shadows. The inside of the crown rides along, unlit like the leaves
  function wood({ edge, melting = 6, tall }) {
    const m = new THREE.MeshLambertMaterial(); m.defines = { USE_UV: '' }; m.name = 'wood'; m.customProgramCacheKey = () => 'tf-newvale-wood'; const own = { tall: { value: tall }, meltAt: { value: new THREE.Vector4(-1e6, melting, edge - melting, melting) }, sheet: { value: sheet } };
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, own);
      sh.vertexShader = HEAD + ' varying vec3 vAlong,vUpW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vIn=position; { ${SWAY} float high=clamp(position.y/tall,0.,1.); transformed.xz+=vec2(1.,.45)*tfLean*high*high*tall*.011; vec3 N=normalize(mat3(instanceMatrix)*normal); vUpW=N; vAlong=normalize((modelViewMatrix*instanceMatrix*vec4(up,0.)).xyz); vLeaf=vec4(card.z+look.z+.10*dot(N,leafSun)*step(2.5,card.w)*step(card.w,3.5),0.,card.w,0.); vLook=vec4(look.x,look.y,position.y,look.w); ${melt} }`);
      sh.fragmentShader = `uniform sampler2D ramps,bark; uniform vec3 leafDim,leafSunF,barkA,barkB,barkC; varying vec4 vLeaf,vLook; varying vec3 vIn; varying vec2 tfMelt; varying vec3 vAlong,vUpW; vec3 tfBark; uniform sampler2D sheet; ${RAMP()}\n` + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + DITHER + '{ float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); if(length(vViewPosition)<mix(1.5,3.0,n)) discard; }')          /* a trunk or a bough right at the lens melts away, or it fills half the picture */
        .replace('#include <map_fragment>', `tfBark=texture2D(bark,vUv).rgb; bool inner=vLeaf.z<3.5; if(inner){ vec2 q=vec2(vIn.x+vIn.z*.7,vIn.y+vIn.z*.2)*.30; q=.24+.52*abs(fract(q)*2.-1.); vec3 k=texture2D(sheet,vec2((2.+q.x)*.25,q.y*.5)).rgb; diffuseColor.rgb=tfRamp(vLeaf.x-.05+(k.r-.5)*.42,vLook.x)*mix(.58,1.02,k.r); }
          else { float y=max(0.,vLook.z),k=tfBark.b; vec3 c=mix(barkA*.62,mix(barkA,barkB,k),smoothstep(.10,.5,k)); c*=mix(.62,1.,smoothstep(-.1,1.5,y)); c=mix(c,tfRamp(.17,vLook.x)*(.55+.75*k),.9*smoothstep(.55,1.05,vLeaf.x)); float moss=smoothstep(.55,.95,(.80-y*.40)+.5*vUpW.y+.5*(k-.6)-.35*dot(vUpW,leafSunF)); c=mix(c,barkC*(.40+.85*k),moss*.75); diffuseColor.rgb=c; ${char('.40,.36,.44')} }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n if(vLeaf.z>3.5){ vec3 Y=normalize(vAlong-normal*dot(vAlong,normal)),X=cross(Y,normal); vec2 l=(tfBark.rg-.5)*2.; normal=normalize(normal+(X*l.x+Y*l.y)*1.25*(1.-smoothstep(18.,46.,length(vViewPosition)))); }`)
        .replace('#include <opaque_fragment>', 'if(vLeaf.z<3.5) outgoingLight=diffuseColor.rgb*leafDim;\n#include <opaque_fragment>'); sh.uniforms.leafSunF = U.leafSun; };
    return m;
  }
  // the shadow of a crown has holes, so spots of light lie on the ground
  const shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); shade.customProgramCacheKey = () => 'tf-newvale-crown-shade'; shade.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec4 card; varying vec4 vHole;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHole=vec4((instanceMatrix*vec4(position,1.)).xyz,card.w);');
    sh.fragmentShader = 'varying vec4 vHole;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(vHole.w<3.5){ vec3 p=vHole.xyz*1.5; float h=sin(p.x+1.7*sin(p.z*.7))*sin(p.z*1.1+1.3*sin(p.y*.8+p.x*.5))*sin(p.y*1.2+p.x*.4+1.); if(h>.09) discard; }'); };
  return { eye, dim: U.leafDim.value, leaves, wood, shade };
}
