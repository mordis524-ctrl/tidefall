// FOES SEEN FROM CLOSE BY (switch nearFoes, numbers and reasons: js/data/nearFoes.js). One place for both:
//   nearGiant(o, def)    a mesh of a giant whose model says `near`: called once while the model loads (js/models.js). Later paint (edge light, hit flash) lies on top as before
//   nearWait(def)        a promise: his second picture is here
//   nearStill(paint, id)  the same light for his still copy far away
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
export function nearGiant(o, def, part) {
  const N = NEAR_FOES.giants[def.near2], m = o.material; if (!N?.pic || m.userData.near2) return; m.userData.near2 = true; if (!m.map) { if (N.seed) { if (part === 'glow_seed') softMane(o, N.seed); down(m, N.seed, part === 'glow_seed'); } return; }
  const old = m.map; coming.set(def.near2, new THREE.TextureLoader().loadAsync(N.pic).then(t => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = old.wrapS; t.wrapT = old.wrapT; t.anisotropy = 4; m.map = m.emissiveMap = t; m.needsUpdate = true; old.dispose(); }).catch(() => {}));   // no picture: he keeps the old one
  def.edge = N.rim; light(m, N);
}
function light(m, N, still) {
  m.gradientMap = ramp(N.shade); m.color.setScalar(N.gain); m.emissive.setScalar(still ? 0 : N.glow);
  const U = { nfEdge: { value: new THREE.Vector3(...N.edge) }, nfDark: { value: new THREE.Vector3(...N.edgeColor) }, nfTone: { value: new THREE.Vector2(N.knee, N.color) } }; m.userData.near = U;
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-nearFoe' + (still ? '-still' : '');
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, U);
    if (still) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * ${N.glow.toFixed(3)};`);
    sh.fragmentShader = 'uniform vec3 nfEdge, nfDark; uniform vec2 nfTone;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      float away = abs(dot(normalize(normal), normalize(vViewPosition))); outgoingLight *= mix(vec3(1.), nfDark, smoothstep(nfEdge.x, nfEdge.y, away) * nfEdge.z);
      float g = dot(outgoingLight, vec3(.2126, .7152, .0722)); outgoingLight = max(vec3(0.), mix(vec3(g), outgoingLight, nfTone.y));
      outgoingLight *= g > nfTone.x ? (nfTone.x + (1. - nfTone.x) * (1. - exp(-(g - nfTone.x) / (1. - nfTone.x)))) / g : 1.; }
      #include <opaque_fragment>`);
  };
}
export const nearLight = light;          // the same light for a body with a picture of his own (js/boss/captainDress.js)
// the still copy of a giant, far away, in the same light as the live one, so that nobody sees them change places (js/boss/bloomGiants.js). Its colors sit on its points
export const nearStill = (src, name) => { const t = src.clone(); t.name = src.name; t.vertexColors = true; t.side = THREE.DoubleSide; light(t, NEAR_FOES.giants[name], true); return t; };
// his white mane was a crowd of paper stars. Each star that sits on the outside becomes one painted seed at the same spot, on the same bone: same number of drawings, fewer triangles. The puffs under it stay
function softMane(o, D) {
  const g = o.geometry, P = g.attributes.position, J = g.attributes.skinIndex, ix = g.index, n = P.count, up = [...Array(n).keys()], root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let i = 0; i < ix.count; i += 3) { const a = root(ix.getX(i)); up[root(ix.getX(i + 1))] = a; up[root(ix.getX(i + 2))] = a; }
  const stars = new Map(), mid = new THREE.Vector3(...D.middle), v = new THREE.Vector3(); for (let i = 0; i < n; i++) { const r = root(i), s = stars.get(r) || { c: new THREE.Vector3(), n: 0, b: J.getX(i) }; s.c.add(v.fromBufferAttribute(P, i)); s.n++; stars.set(r, s); }
  const L = { pos: [], uv: [], col: [] }, nor = [], si = [], sw = [], q = new THREE.Quaternion(), y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); let k = 0;
  const outside = [...stars.values()].filter(s => s.n > 6/* stalks and pips are smaller */ && s.c.divideScalar(s.n).distanceTo(mid) >= D.crown), every = Math.min(1, D.most / outside.length); let due = 0;
  for (const s of outside) {
    due += every; if (due < 1) continue; due--; d.copy(s.c).sub(mid).normalize(); q.setFromUnitVectors(y, d); const w = .88 + .24 * ((k++ * .618) % 1), start = L.pos.length / 3;
    softSeed(L, (a, b, c) => { v.set(a, b, c).applyQuaternion(q).add(s.c).addScaledVector(d, -D.sink); return [v.x, v.y, v.z]; }, { tall: .54 * w, wide: .175 * w, r: .29 * w, cup: .06 });
    for (let i = start; i < L.pos.length / 3; i++) { nor.push(d.x, d.y, d.z); si.push(s.b, 0, 0, 0); sw.push(1, 0, 0, 0); }
  }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); h.setAttribute('uv', new THREE.Float32BufferAttribute(L.uv, 2)); h.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); h.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.dispose(); o.geometry = h; o.userData.softMane = true; o.material.map = seedPicture(); o.material.transparent = true; o.material.depthWrite = false; o.material.side = THREE.DoubleSide; o.material.needsUpdate = true;
}
// the down of his white mane: warm in the middle, lilac halfway, cream at the tips, and a little darker where it turns down. Before it was one flat white shape
function down(m, D, seeds) {
  const c = v => new THREE.Color(v), U = { sdMid: { value: new THREE.Vector3(...D.middle) }, sdA: { value: c(D.root) }, sdB: { value: c(D.half) }, sdC: { value: c(seeds ? D.tip : D.under) }, sdW: { value: c(D.web) }, sdS: { value: new THREE.Vector4(D.from, D.to, D.shade, D.strong) } };
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-nearSeed' + (seeds ? '-soft' : '');
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform vec3 sdMid; varying vec2 sdAt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsdAt = vec2(length(position - sdMid), .5 + .5 * sin(position.x * 23. + position.y * 31. + position.z * 17.));');
    sh.fragmentShader = 'uniform vec3 sdA, sdB, sdC, sdW; uniform vec4 sdS; varying vec2 sdAt;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      float k = clamp((sdAt.x - sdS.x) / (sdS.y - sdS.x), 0., 1.); vec3 c = k < .5 ? mix(sdA, sdB, k * 2.) : mix(sdB, sdC, k * 2. - 1.); vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
      outgoingLight = c * sdS.w * (1. - sdS.z * (.5 - .5 * dot(normalize(normal), up)) - .14 * sdAt.y);${seeds ? '\n      outgoingLight = mix(sdW * (1. - .22 * sdAt.y), outgoingLight, smoothstep(.45, .95, diffuseColor.a));   /* between the hairs it stays lilac, so one sees hairs and not one white cloud */' : ''} }
      #include <opaque_fragment>`);
  };
}
// what shines on a small creature: buttons and embers take the picture, the seeds of the Blowball are drawn as soft layers on top of each other (the picture's alpha), so nothing in them has a hard edge
export const softSeeds = (map, kind) => ({ map, ...(kind === 'blowball' ? { transparent: true, depthWrite: false } : {}) });
const CUT = (map, line = '') => `#ifdef USE_MAP\n if (texture2D(map, vMapUv).a < ${map?.name.includes('bloom_near') ? '.42' : '-1.'}) discard;\n#endif\n` + line;   // loose ends of hay and frayed cloth. Not `alphaTest`: that would need a shadow program of its own
// the picture of the small creatures (bloom_near.webp), for things without a model of their own: loose seeds (js/land/foes/bloomLeft.js) and the lion's tufts (js/fx/bloomGiantFx.js).
// softSeed(...) puts one seed into lists of points, picture places and colors: the whole seed from the side on two crossed cards, and its hairs from above on a shallow cone. at = (x, y, z) => a place, y up along the stalk
let picture = null;
const seedPicture = () => picture ??= (() => { const t = new THREE.TextureLoader().load('assets/models/blender/bloomland/bloom_near.webp'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })();
export const seedPaint = color => new THREE.MeshBasicMaterial({ map: seedPicture(), vertexColors: true, color, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false });
export function softSeed({ pos, uv, col }, at, { tall = .42, wide = .15, r = .27, cup = .10, foot = [.95, .62, .34], hair = [1, .97, .90], shade = [.90, .82, .95] } = {}) {
  const put = (x, y, z, u, v, c) => { pos.push(...at(x, y, z)); uv.push(u / 1024, v / 1024); col.push(...c); }, top = tall * .62;
  for (const [a, b] of [[wide, 0], [0, wide]]) for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) put(sx * a, sy * tall, sx * b, 832 + sx * 62, 766 - sy * 246, sy ? hair : foot);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708, b = a + 1.5708, P = t => [Math.sin(t) * r, top + cup, Math.cos(t) * r, 896 + 124 * (Math.sin(t + .7854) > 0 ? 1 : -1), 384 + 124 * (Math.cos(t + .7854) > 0 ? 1 : -1)]; put(0, top, 0, 896, 384, shade); put(...P(a), hair); put(...P(b), hair); }
}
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
