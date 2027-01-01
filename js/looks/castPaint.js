// CAST LOOK (switch `castLook`): Nell's paint (js/soulDemo/soulPaint.js) for anybody else: their own colors, soft shadows, a thin warm edge of light, no ink line.
// It is laid over the material they already have, so dyes, hair colors and the light in a crowd go on working. Numbers: js/data/castLook.js.
//   castModel(def, key)   once per model, when its file is there (js/models.js)      castPaint(material, who)   for a material that was made anew from it (js/looks/dye.js, js/opening/minnow.js)
import * as THREE from 'three';
import { CAST } from '../data/castLook.js';
import { reshape } from './castFace.js';
import { NEW } from '../data/newLooks.js';
import { makeSturdy } from './sturdy.js';

let gradient = null;
function ramp() {
  if (gradient) return gradient; const S = CAST.paint.shade, n = 64, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1); let v = S[0][1]; for (let k = 1; k < S.length; k++) if (x >= S[k - 1][0]) { const t = Math.min(1, (x - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); v = S[k - 1][1] + (S[k][1] - S[k - 1][1]) * t * t * (3 - 2 * t); } d[i] = Math.round(v * 255); }
  gradient = new THREE.DataTexture(d, n, 1, THREE.RedFormat); gradient.minFilter = gradient.magFilter = THREE.LinearFilter; gradient.needsUpdate = true; return gradient;
}
const rim = { value: new THREE.Color(CAST.paint.rim) }, rimK = { value: CAST.paint.rimK };
export function castPaint(m, who) {
  const face = CAST.people[who]?.face, before = m.onBeforeCompile, key = m.customProgramCacheKey(), own = CAST.paint.own;
  m.gradientMap = ramp(); m.emissiveMap = m.map; m.emissive.setRGB(own, own, own); m.color.set('#ffffff'); if (m.map) m.map.anisotropy = 8; m.userData.edge = 0; m.userData.calm = true;          // calm: without the world's extra light (js/graphics/actors.js), as Nell
  m.customProgramCacheKey = () => key + '-cast' + (face ? 'F' : '');
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, { castRim: rim, castRimK: rimK }); if (face) sh.uniforms.castDark = { value: face.brows.dark };
    if (face) sh.vertexShader = 'attribute float aBrow; varying float vBrow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBrow = aBrow;');
    sh.fragmentShader = `uniform vec3 castRim; uniform float castRimK;${face ? ' uniform float castDark; varying float vBrow;' : ''}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      vec3 cN = normalize(normal), cV = normalize(vViewPosition); float cf = 1. - clamp(abs(dot(cN, cV)), 0., 1.), up = .62 + .38 * clamp(dot(cN, (viewMatrix * vec4(0., 1., 0., 0.)).xyz) * .5 + .5, 0., 1.);
      ${face ? 'if (vBrow > .01) outgoingLight *= 1. - castDark * vBrow * (1. - smoothstep(.05, .22, dot(texture2D(map, vMapUv).rgb, vec3(.2126, .7152, .0722))));   // only what is dark there is brow' : ''}
      outgoingLight += castRim * (smoothstep(.70, 1., cf) * castRimK * up + smoothstep(.40, 1., cf) * .05); }
      #include <opaque_fragment>`);
  };
}
export function castModel(def, key) {
  const W = CAST.people[key], S = def.scene, done = new Set(); S.traverse(o => { if (!o.isMesh) return; if (!done.has(o.material)) { done.add(o.material); castPaint(o.material, key); }/* a piece of its own may share the paint (Minnow's bracelet) */ if (W.face && o.isSkinnedMesh) reshape(o, W.face); if (NEW.sturdyNolan && W.sturdy && o.isSkinnedMesh) makeSturdy(o, [W.sturdy]); });
  if (W.head) S.getObjectByName('mixamorigHead').scale.setScalar(W.head);
}
// what changes about a model before its file is asked for
export function castDef(def, key) { const W = CAST.people[key]; def.cast = key; delete def.near; delete def.glow;          // glow: that light is meant for enemies (js/fx/enemyGlow.js), it burned Minnow's skin white everywhere but in her own scene
  if (W.height) def.height = W.height; }
