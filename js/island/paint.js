// START ISLAND: the paint its surfaces share. Colors are worked out as they appear on screen (no tone mapping), the sun's
// live shadows fall on them, and anything tall opens a soft hole where it would hide the hero.
import { HERO_MARK } from '../data/heroMark.js';
import * as T from 'three';
import { fields, BOX, look } from './shape.js';
import { PLAN, PAINT } from '../data/startIsland.js';
import { SOLID } from '../data/startIslandSolid.js';

export const time = { value: 0 };
export const hero = { value: new T.Vector4(0, 0, 0, 0) };   // the hero's chest; w = how open the hole is
export const shown = hex => new T.Color(hex).convertLinearToSRGB();   // a color as the screen shows it, for mixing in a shader
export const toLinear = 'vec3 toLinear(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}\n';

// ---------- pictures ----------
const tl = new T.TextureLoader(), wait = []; let open = 0;
export const ready = () => open === 0;
export function track(promise) { open++; const done = () => { open--; }; promise.then(done, e => { console.warn('Start island:', e?.message || e); done(); }); wait.push(promise); return promise; }
export function picture(name, { wrap = true, srgb = false } = {}) {
  let t; track(new Promise((ok, no) => { t = tl.load('assets/art/island/' + name, ok, undefined, () => no(Error(name + ' did not load'))); }));
  if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
let shared;
export const pictures = () => shared ??= { ground: { value: picture('ground.webp') }, stones: { value: picture('stones.webp') }, water: { value: picture('water.webp') } };

// ---------- the ground's numbers as a picture: distance to the sea, the grass edge, the paths, the knoll; and to solid things ----------
let land;
export function landMaps(extra = []) {
  if (land) return land;
  const F = fields(), n = F.nx * F.nz, a = new Uint16Array(n * 4), b = new Uint16Array(n * 4), H = T.DataUtils.toHalfFloat, dry = new Float32Array(n).fill(3), wet = new Float32Array(n).fill(3), st = BOX.step;
  const D = PLAN.dock, posts = []; for (let z = D.z0 + 3.2; z < D.z1; z += 3) for (const s of [-1, 1]) posts.push([D.x + s * 1.3, z, .2, 1]);
  for (const [x, z, r, sea] of [...Object.entries(SOLID).filter(([k]) => !['forge', 'stonecutter', 'pavilion'].includes(k)).flatMap(([, v]) => v), ...posts, ...extra]) {
    const m = sea ? wet : dry, R = r + 3, i0 = Math.max(0, Math.ceil((x - R - BOX.x0) / st)), i1 = Math.min(F.nx - 1, (x + R - BOX.x0) / st), j0 = Math.max(0, Math.ceil((z - R - BOX.z0) / st)), j1 = Math.min(F.nz - 1, (z + R - BOX.z0) / st);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(BOX.x0 + i * st - x, BOX.z0 + j * st - z) - r, q = j * F.nx + i; if (d < m[q]) m[q] = d; }
  }
  for (let i = 0; i < n; i++) { a.set([H(F.coast[i]), H(F.lawn[i]), H(F.path[i]), H(F.knoll[i])], i * 4); b.set([H(dry[i]), H(wet[i]), H(F.h[i]), 0], i * 4); }
  const make = d => { const t = new T.DataTexture(d, F.nx, F.nz, T.RGBAFormat, T.HalfFloatType); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  land = { fieldA: { value: make(a) }, fieldB: { value: make(b) } }; return land;
}
export const landGLSL = `uniform sampler2D fieldA,fieldB;vec2 landUv(vec2 p){return (p-vec2(${BOX.x0.toFixed(1)},${BOX.z0.toFixed(1)}))/${BOX.step}/vec2(${(BOX.w / BOX.step + 1).toFixed(1)},${(BOX.d / BOX.step + 1).toFixed(1)})+.5/${(BOX.w / BOX.step + 1).toFixed(1)};}\n`;

// ---------- shade ----------
// Shade on grass and flowers: cool sea green, with round sun spots under the blossom trees that drift with the wind. `sunny` gets the spots,
// so whatever is drawn after it agrees. Its rim glows a little, the way light bleeds round the edge of a real shadow.
// The sun's shadow with a leafy rim: the same spot is looked up a little to the side, by the grain of the painted ground, near and far.
// n = two numbers of grain, 0..1, wide = how far in metres.
export const rimGLSL = `float leafyShadow(vec2 n,vec2 m,float wide){
  #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
    float s=0.;DirectionalLightShadow d=directionalLightShadows[0];
    for(int i=0;i<3;i++){vec4 k=vDirectionalShadowCoord[0];vec2 o=i==0?(n-.5)*1.5:i==1?(m.yx-.5)*1.7:(vec2(m.x,n.y)-.5)*-1.3;k.xy+=o*wide*k.w;
      s+=getShadow(directionalShadowMap[0],d.shadowMapSize,d.shadowIntensity,d.shadowBias,d.shadowRadius,k);}
    return smoothstep(.12,.88,s/3.);
  #else
    return 1.;
  #endif
}\n`;
const lift = shown(PAINT.leafLift), leaf = shown(PAINT.leafShade), v3 = c => `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`;
export const shadeGLSL = `float sunSpots(vec2 q,float up){float m=0.;
  ${PAINT.crowns.map(([x, z, s]) => `m=max(m,1.-smoothstep(${(3.2 * s).toFixed(2)},${(5.4 * s).toFixed(2)},length(q-vec2(${(x + 3.6 * s).toFixed(2)},${(z - 3.0 * s).toFixed(2)}))));`).join('')}
  if(m<=0.)return 0.;vec2 w=q+vec2(.10*sin(now*.7+q.y*.8),.08*sin(now*.9+q.x*.7));float s=0.;
  for(int i=0;i<2;i++){float k=i==0?1.15:1.9;vec2 c=w*k+float(i)*7.3,ce=floor(c),f=fract(c);vec2 h=fract(sin(vec2(dot(ce,vec2(127.1,311.7)),dot(ce,vec2(269.5,183.3))))*43758.5);
    float r=(.13+.17*h.x)*(.82+.18*sin(now*1.1+h.y*6.28));s=max(s,step(.22,fract(h.x*7.7+h.y*3.1))*(1.-smoothstep(r*.55,r,length((f-.3-.4*h)*vec2(1.,1.25)))));}
  float herd=sin(q.x*1.13+q.y*.41+1.)*sin(q.y*1.31-q.x*.37)+.35*sin(q.x*2.3+q.y*1.9);return s*m*.84*smoothstep(-.10,.35,herd);}
vec3 leafShade(vec3 c,float sunny){vec3 d=c*${v3(leaf)}+${v3(lift)};vec3 r=mix(d,c,sunny);return r+vec3(.075,.050,.0)*4.*sunny*(1.-sunny)*.5;}
vec3 sandShade(vec3 c,vec3 shadeC,float sunny){vec3 r=mix(c*shadeC*1.06+vec3(.012,.0,.03),c,sunny);return r+vec3(.085,.030,.0)*4.*sunny*(1.-sunny)*.5;}\n`;

// ---------- the hole ----------
// Everything between the camera and the hero, in a rounded window round him, is left out. Low things stay.
export const holeGLSL = `uniform vec4 islandHero;
void islandHole(vec3 w){
  if(islandHero.w<.01||w.y<islandHero.y-.35)return;
  vec3 to=islandHero.xyz-cameraPosition;float L=length(to);to/=L;vec3 f=w-cameraPosition;float al=dot(f,to);
  if(al>L-.75)return;
  vec3 off=(f-to*al)*L/max(al,1.);float miss=length(off);
  if(miss<(1.45+.10*sin(w.x*5.+w.y*3.)+.08*sin(w.z*7.-w.y*4.))*islandHero.w)discard;
}\n`;
// ---------- fading ----------
// Big things (roofs, the wreck, the tower, the arch) turn soft and clear where they cover the hero: `whole` = the thing as one, otherwise a
// wide window with a long, even edge. A first pass that writes only depth keeps the inside of the thing from showing through itself.
export function fader(whole = false) {
  const k = { value: 0 }, kept = new Map();
  const glsl = `uniform float fadeK;uniform vec4 islandHero;
    float fadeOf(vec3 w){ if(fadeK<.004)return 1.;
      ${whole ? 'return 1.-.93*fadeK;' : `vec3 to=islandHero.xyz-cameraPosition;float L=length(to);to/=L;vec3 f=w-cameraPosition;float al=dot(f,to);float miss=length((f-to*al)*L/max(al,1.));
      float front=smoothstep(L-.35,L-1.1,al);return 1.-fadeK*front*.88*(1.-smoothstep(1.0,3.1,miss));`} }\n`;
  return { k, soften(m) {
    if (kept.has(m)) return kept.get(m); const c = m.clone(), before = m.onBeforeCompile, key = m.customProgramCacheKey(); kept.set(m, c); c.toneMapped = m.toneMapped; c.transparent = true; c.depthWrite = true; if (m.emissiveMap) c.emissiveMap = m.emissiveMap; if (m.gradientMap) c.gradientMap = m.gradientMap;
    c.onBeforeCompile = (sh, r) => { before.call(m, sh, r); sh.uniforms.islandHero = hero; sh.uniforms.fadeK = k;
      sh.vertexShader = 'varying vec3 fadeAt;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nfadeAt=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = 'varying vec3 fadeAt;\n' + glsl + sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=fadeOf(fadeAt);'); };
    c.customProgramCacheKey = () => key + (whole ? '-fadeAll' : '-fade'); return c; } };
}
const depthOnly = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide });
export const faders = [];
// box = where the hero has to be for it to matter: [x0, x1, z0, z1]
export function fadeable(root, box, whole = false) {
  const F = fader(whole), firsts = [];
  root.traverse(o => { if (!o.isMesh || o.userData.first) return; o.material = F.soften(o.material); o.renderOrder = 4; o.userData.fades = true; });
  const list = []; root.traverse(o => { if (o.userData.fades) list.push(o); });
  for (const o of list) { const d = o.isSkinnedMesh ? new T.SkinnedMesh(o.geometry, depthOnly) : new T.Mesh(o.geometry, depthOnly); if (o.isSkinnedMesh) d.bind(o.skeleton, o.bindMatrix); d.matrixAutoUpdate = o.matrixAutoUpdate; d.matrix.copy(o.matrix); d.position.copy(o.position); d.quaternion.copy(o.quaternion); d.scale.copy(o.scale); d.userData.ol = d.userData.painted = d.userData.first = true; d.castShadow = false; d.renderOrder = 3; d.visible = false; d.raycast = () => {}; o.parent.add(d); firsts.push(d); }
  const out = { F, firsts, box, whole, list, k: 0 }; faders.push(out); return out;
}
export function tickFaders(dt) {
  const { x, z } = hero.value; for (const f of faders) { const [a, b, c, d] = f.box, on = x > a && x < b && z > c && z < d && HERO_MARK.openInTowns ? 1 : 0; f.k += Math.sign(on - f.k) * Math.min(Math.abs(on - f.k), dt * 4.5); f.F.k.value = f.k * f.k * (3 - 2 * f.k); const v = f.k > .001;
    if (f.whole) for (const q of f.list) q.material.depthWrite = !v;   // a ghost of a thing leaves no dark contact shading behind
    else for (const q of f.firsts) q.visible = v; }
}
const done = new WeakSet();
// leaves = whole cards go, at uneven distances, so a crown opens like petals and not like a cut circle
export function seeThrough(m, leaves = false) {
  if (!m || done.has(m)) return m; done.add(m);
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); sh.uniforms.islandHero = hero;
    sh.vertexShader = `${leaves ? 'flat ' : ''}varying vec3 holeAt;\n` + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q=vec4(${leaves ? 'vec3(0.)' : 'transformed'},1.);
      #ifdef USE_INSTANCING
        q=instanceMatrix*q;
      #endif
      holeAt=(modelMatrix*q).xyz; }`);
    sh.fragmentShader = `${leaves ? 'flat ' : ''}varying vec3 holeAt;\n` + (leaves ? holeGLSL.replace('1.45+', '1.55+.9*fract(sin(dot(w,vec3(12.9,78.2,37.7)))*43758.5)+') : holeGLSL) + sh.fragmentShader.replace(/void main\(\)\s*{/, 'void main(){ islandHole(holeAt);');
  };
  m.customProgramCacheKey = () => key + (leaves ? '-petals' : '-hole'); m.needsUpdate = true; return m;
}

// ---------- a painted, shadowed surface ----------
// code gets vec3 at (world), float sunny (0 in shadow .. 1), vec3 up (world normal) and must set vec3 c (screen color) and float a.
export function painted({ name, uniforms = {}, head = '', vertex = '', vertexHead = '', code, hole = false, ...opts }) {
  const m = new T.MeshLambertMaterial({ side: T.DoubleSide, ...opts }); m.toneMapped = false;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms, { now: time, islandHero: hero });
    sh.vertexShader = 'uniform float now;varying vec3 vAt,vUp;\n' + vertexHead + sh.vertexShader.replace('#include <project_vertex>', `${vertex}
      { vec4 q=vec4(transformed,1.);vec3 nn=objectNormal;
      #ifdef USE_INSTANCING
        q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
      #endif
      vAt=(modelMatrix*q).xyz;vUp=normalize(mat3(modelMatrix)*nn); }
      #include <project_vertex>`);
    sh.fragmentShader = 'uniform float now;varying vec3 vAt,vUp;\n' + toLinear + holeGLSL + shadeGLSL + head + '\n' + sh.fragmentShader
      .replace(/void main\(\)\s*{/, hole ? 'void main(){ islandHole(vAt);' : 'void main(){')
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n' + rimGLSL)
      .replace('#include <opaque_fragment>', `{ vec3 at=vAt,up=normalize(vUp);float sunny=getShadowMask();vec3 c=diffuseColor.rgb;float a=diffuseColor.a;
        ${code}
        outgoingLight=toLinear(c);diffuseColor.a=a; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'island-' + name; return m;
}
// Finished by itself: the zone's paint layer and the toon pass leave it alone.
export function own(o, { cast = false, receive = true } = {}) { o.userData.ol = o.userData.painted = true; o.castShadow = cast; o.receiveShadow = receive; return o; }

// Baked pieces: light and color are in their corners already; alpha = how much a spot shines by itself.
let bakedMat, bakedHole, crag;
// Rock: chipped faces, worn light edges and cracks over the baked light; moss lies like a rug on the flat tops, with a ragged,
// shaded rim, and never on a side.
export function cragPaint() {
  if (crag) return crag; crag = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); crag.toneMapped = false; const chips = { value: picture('rock.webp') };
  crag.onBeforeCompile = sh => { Object.assign(sh.uniforms, pictures(), { chips }); sh.vertexShader = 'varying vec3 vAt;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vAt=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
    sh.fragmentShader = 'varying vec3 vAt;uniform sampler2D ground,chips;\n' + toLinear + sh.fragmentShader.replace('#include <color_fragment>', `vec3 fn=normalize(cross(dFdx(vAt),dFdy(vAt))+vec3(1e-7));if(dot(fn,cameraPosition-vAt)<0.)fn=-fn;vec3 bw=pow(abs(fn),vec3(5.));bw/=bw.x+bw.y+bw.z;
      vec3 k=texture2D(chips,vAt.zy*.21).rgb*bw.x+texture2D(chips,vAt.xz*.21+.37).rgb*bw.y+texture2D(chips,vAt.xy*.21+.61).rgb*bw.z;
      vec3 c=vColor.rgb;float li=dot(c,vec3(.35));c*=.60+.78*k.r;c=mix(c,c*vec3(1.10,1.,.90),smoothstep(.45,.75,k.r)*.7);c+=vec3(.17,.13,.10)*k.g*(.35+li)*.8;c*=1.-.42*min(k.b,.8);
      vec3 g=texture2D(ground,vAt.xz*.24).rgb;float lie=fn.y+(texture2D(ground,vAt.xz*.10+.4).b-.5)*.75+(g.g-.42)*.55-.30*k.g;float wetline=smoothstep(${(PLAN.water + .5).toFixed(2)},${(PLAN.water + .8).toFixed(2)},vAt.y);
      float moss=smoothstep(.93,.97,lie)*wetline,rim=smoothstep(.84,.93,lie)*wetline*(1.-moss);
      vec3 gr=mix(vec3(.12,.46,.40),vec3(.60,.80,.40),clamp(g.g*1.15+li*.45-.20,0.,1.))*(.58+.55*li);c*=1.-.30*rim;c=mix(c,gr,moss);
      diffuseColor.rgb=toLinear(c);diffuseColor.a=1.;`); };
  crag.customProgramCacheKey = () => 'island-crag'; return crag;
}
export function bakedPaint(hole) {
  const make = () => { const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }); m.toneMapped = false;
    m.onBeforeCompile = sh => { sh.uniforms.now = time; sh.fragmentShader = 'uniform float now;\n' + toLinear + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=toLinear(vColor.rgb*(1.+.22*vColor.a*(.9+.1*sin(now*2.1))));diffuseColor.a=1.;'); };
    m.customProgramCacheKey = () => 'island-baked'; return m; };
  return hole ? (bakedHole ??= make()) : (bakedMat ??= make());
}
export { look };
