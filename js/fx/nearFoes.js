// FOES SEEN FROM CLOSE BY (switch nearFoes, numbers and reasons: js/data/nearFoes.js). One place for both:
//   nearGiant(o, def)    a mesh of a giant whose model says `near`: called once while the model loads (js/models.js). Later paint (edge light, hit flash) lies on top as before
//   nearWait(def)        a promise: his second picture is here
//   softLine(root)       small creatures: the line around them in their own dark color, and calmer paint (js/land/foes/bodies.js). As many drawings as before
import * as THREE from 'three';
import { OL_GLSL, OL_WIDTH } from '../core.js';
import { NEAR_FOES } from '../data/nearFoes.js';

function ramp(S) {
  const n = 64, d = new Uint8Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1); let v = S[0][1]; for (let k = 1; k < S.length; k++) if (x >= S[k - 1][0]) { const t = Math.min(1, (x - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); v = S[k - 1][1] + (S[k][1] - S[k - 1][1]) * t * t * (3 - 2 * t); } d[i] = Math.round(v * 255); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
const coming = new Map();
export const nearWait = def => coming.get(def.near2) || null;
export function nearGiant(o, def) {
  const N = NEAR_FOES.giants[def.near2], m = o.material; if (!N?.pic || m.userData.near2) return; m.userData.near2 = true; if (!m.map) { if (N.seed) down(m, N.seed); return; }
  const old = m.map; coming.set(def.near2, new THREE.TextureLoader().loadAsync(N.pic).then(t => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.anisotropy = 4; m.map = m.emissiveMap = t; m.needsUpdate = true; old.dispose(); }).catch(() => {}));   // no picture: he keeps the old one
  m.gradientMap = ramp(N.shade); m.color.setScalar(N.gain); m.emissive.setScalar(N.glow); def.edge = N.rim;
  const U = { nfEdge: { value: new THREE.Vector3(...N.edge) }, nfDark: { value: new THREE.Vector3(...N.edgeColor) }, nfTone: { value: new THREE.Vector2(N.knee, N.color) } }; m.userData.near = U;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-nearFoe';
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec3 nfEdge, nfDark; uniform vec2 nfTone;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      float away = abs(dot(normalize(normal), normalize(vViewPosition))); outgoingLight *= mix(vec3(1.), nfDark, smoothstep(nfEdge.x, nfEdge.y, away) * nfEdge.z);
      float g = dot(outgoingLight, vec3(.2126, .7152, .0722)); outgoingLight = max(vec3(0.), mix(vec3(g), outgoingLight, nfTone.y));
      outgoingLight *= g > nfTone.x ? (nfTone.x + (1. - nfTone.x) * (1. - exp(-(g - nfTone.x) / (1. - nfTone.x)))) / g : 1.; }
      #include <opaque_fragment>`);
  };
}
// the down of his white mane: warm in the middle, lilac halfway, cream at the tips, and a little darker where it turns down. Before it was one flat white shape
function down(m, D) {
  const c = v => new THREE.Color(v), U = { sdMid: { value: new THREE.Vector3(...D.middle) }, sdA: { value: c(D.root) }, sdB: { value: c(D.half) }, sdC: { value: c(D.tip) }, sdS: { value: new THREE.Vector4(D.from, D.to, D.shade, D.strong) } };
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-nearSeed';
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform vec3 sdMid; varying vec2 sdAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsdAt = vec2(length(position - sdMid), .5 + .5 * sin(position.x * 23. + position.y * 31. + position.z * 17.));');
    sh.fragmentShader = 'uniform vec3 sdA, sdB, sdC; uniform vec4 sdS; varying vec2 sdAt;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      float k = clamp((sdAt.x - sdS.x) / (sdS.y - sdS.x), 0., 1.); vec3 c = k < .5 ? mix(sdA, sdB, k * 2.) : mix(sdB, sdC, k * 2. - 1.); vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
      outgoingLight = c * sdS.w * (1. - sdS.z * (.5 - .5 * dot(normalize(normal), up)) - .14 * sdAt.y); }
      #include <opaque_fragment>`);
  };
}
// what shines on a small creature: buttons and embers take the picture, the seeds of the Blowball are drawn as soft layers on top of each other (the picture's alpha), so nothing in them has a hard edge
export const softSeeds = (map, kind) => ({ map, ...(kind === 'blowball' ? { transparent: true, depthWrite: false } : {}) });
const CUT = (map, line = '') => `#ifdef USE_MAP\n if (texture2D(map, vMapUv).a < ${map?.name.includes('bloom_near') ? '.42' : '-1.'}) discard;\n#endif\n` + line;   // loose ends of hay and frayed cloth. Not `alphaTest`: that would need a shadow program of its own
// ---- small creatures: their corners carry their colors, so the line can be the same color, only much darker
const inks = new Map();
function ink(map, colored) {
  const id = (map?.uuid || '') + colored; if (inks.has(id)) return inks.get(id); const S = NEAR_FOES.small, m = new THREE.MeshBasicMaterial({ map, vertexColors: colored, side: THREE.BackSide }); m.userData.soft = true; m.customProgramCacheKey = () => 'softLine';
  m.onBeforeCompile = sh => {
    sh.uniforms.olW = OL_WIDTH; sh.uniforms.slS = { value: new THREE.Vector4(S.near, S.far, S.from, S.to) }; sh.uniforms.slD = { value: new THREE.Vector4(...S.warm, S.depth) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW; uniform vec4 slS;').replace('#include <project_vertex>', OL_GLSL.replace('*olW*', '*olW*mix(slS.x,slS.y,smoothstep(slS.z,slS.w,gl_Position.w))*'));
    sh.fragmentShader = 'uniform vec4 slD;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', CUT(map) + 'outgoingLight = outgoingLight * slD.w + slD.xyz * .10 * dot(outgoingLight, vec3(.33));\n#include <opaque_fragment>');
  };
  inks.set(id, m); return m;
}
const paints = new Map(); let step = null;
function softPaint(src) {   // the same paint, calmer: from close by its hard steps and strong strokes looked like cut-out paper
  if (!src.isMeshToonMaterial) return src; if (paints.has(src)) return paints.get(src); const S = NEAR_FOES.small, m = src.clone(); m.name = src.name; m.gradientMap = step ??= ramp(S.shade);
  const U = { spCalm: { value: new THREE.Vector4(...S.calm, src.map?.name.includes('bloom_near') ? S.drawn : S.brush) }, spEdge: { value: new THREE.Vector4(...S.edge, S.own) }, spDark: { value: new THREE.Vector3(...S.edgeColor) } }, key = src.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-soft';
  m.onBeforeCompile = (sh, r) => {
    src.onBeforeCompile.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform vec4 spCalm, spEdge; uniform vec3 spDark;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 sp = texture2D(map, vMapUv); diffuseColor *= vec4(mix(spCalm.rgb * spCalm.rgb, sp.rgb, spCalm.w), 1.);\n#endif\n' + CUT(src.map)).replace('#include <opaque_fragment>', `{
      outgoingLight += diffuseColor.rgb * spEdge.w; outgoingLight *= mix(vec3(1.), spDark, smoothstep(spEdge.x, spEdge.y, abs(dot(normalize(normal), normalize(vViewPosition)))) * spEdge.z); }
      #include <opaque_fragment>`);
  };
  paints.set(src, m); return m;
}
export function softLine(root) {
  const list = []; root.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && !o.userData.noOutline) list.push(o); });
  for (const s of list) { s.material = softPaint(s.material); const o = s.clone(); o.material = ink(s.material.map, !!s.geometry.attributes.color); o.userData.ol = true; o.castShadow = false; o.raycast = () => {}; o.bind(s.skeleton, s.bindMatrix); s.parent.add(o); s.userData.noOutline = true; }
}
