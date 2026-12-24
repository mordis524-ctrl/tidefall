// SOUL FLAMES: the crystal flame of a soul (numbers in js/data/soulFlames.js, model and light from tools/atelier/souls/).
//   loadFlames()                 fetches the model and the pictures once (a promise)
//   makeFlame(id, color, metal)  -> { g, mats, update(t), dispose() } or null: not loaded yet, or this soul has no flame
// The light inside the crystal is a grey picture lit in Blender; the shader gives it the rarity color, moves the fire and
// lets a glint run over it. Two programs for every soul there is. Geometry and pictures are shared, dispose() leaves them.
import * as THREE from 'three';
import { gltfLoader } from '../models.js';
import { SOUL_FLAMES, FLAME as F } from '../data/soulFlames.js';

let parts = null, wait = null, failed = false; const pics = {};
export const hasFlame = id => !!SOUL_FLAMES[id];
export const flamesReady = () => !!parts, flamesFailed = () => failed;
export function loadFlames() {
  return wait ??= (async () => {
    const tl = new THREE.TextureLoader(), shapes = Object.keys(F.frame), P = {};
    const [gltf] = await Promise.all([gltfLoader.loadAsync('assets/models/blender/souls.glb'),
      ...shapes.map(async s => { const t = await tl.loadAsync(`assets/art/souls/flame_${s}.webp`); t.flipY = false; t.anisotropy = 4; pics[s] = t; })]);
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(o => { if (o.isMesh) P[o.name] = o.geometry; });
    parts = P; return true;
  })().catch(e => { failed = true; throw e; });
}

const VERT = `varying vec2 vUv; varying vec3 vN, vP; void main(){ vUv = uv; vP = position; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const GLINT = `float glint(vec3 p, float t){ float d = p.y * .8 + p.x * .75 - (mod(t, gap) / gap * 9. - 2.); return exp(-d * d * 55.) + .4 * exp(-pow(d + .22, 2.) * 300.); }`;
const OUT = `gl_FragColor = vec4(c, 1.); #include <tonemapping_fragment>
#include <colorspace_fragment>`.replace('1.); #', '1.);\n#');
const crystal = (map, color, well, at) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, col: { value: color }, time: { value: 0 }, gap: { value: F.glint }, bright: { value: F.bright }, flick: { value: F.flicker }, low: { value: F.range[0] }, high: { value: F.range[1] }, well: { value: well }, at: { value: new THREE.Vector3(...at) } },
  vertexShader: VERT,
  fragmentShader: `uniform sampler2D map; uniform vec3 col; uniform float time, gap, bright, flick, low, high, well; uniform vec3 at; varying vec2 vUv; varying vec3 vN, vP; ${GLINT}
    void main(){
      float wob = sin(vP.y * 9. - time * 3.1 + sin(vP.x * 7.) * 1.4) * .5 + .5, v = texture2D(map, vUv + vec2(sin(vP.y * 11. - time * 2.6), 0.) * .006 * flick).r;
      v = clamp((v - low) / (high - low), 0., 1.);   // the full range from deep shadow to white fire
      v = clamp(v + well * (1. - smoothstep(.55, 1.25, length(vP.xy - at.xy) / at.z)), 0., 1.);   // a darker or lighter patch behind the mark
      float fire = smoothstep(.35, .95, v);
      v += (wob - .4) * flick * fire * .55;
      vec3 N = normalize(vN); float edge = pow(1. - abs(N.z), 1.6);
      vec3 dark = col * vec3(.1, .1, .2) + vec3(.004, .002, .014), lit = mix(col, vec3(1.), .72);
      vec3 c = v < .5 ? mix(dark, col, pow(v * 2., .85)) : mix(col, lit, smoothstep(.5, 1.05, v));
      c += mix(col, vec3(1.), .35) * edge * .16;
      c = c * bright + vec3(1.) * glint(vP, time) * (.18 + .5 * v) * .75;
      ${OUT}
    }` });
const cut = o => new THREE.ShaderMaterial({
  uniforms: { low: { value: new THREE.Color(o.low) }, high: { value: new THREE.Color(o.high) }, time: { value: 0 }, gap: { value: F.glint }, shine: { value: o.shine }, bright: { value: F.bright } },
  vertexShader: VERT,
  fragmentShader: `uniform vec3 low, high; uniform float time, gap, shine, bright; varying vec2 vUv; varying vec3 vN, vP; ${GLINT}
    void main(){ vec3 c = mix(low, high, smoothstep(.12, .85, vUv.x)) * bright + vec3(1.) * glint(vP, time) * shine; ${OUT} }` });
const metalFrom = new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('marks');
export const METAL = F.marks[metalFrom] ? metalFrom : F.metal;

export function makeFlame(id, color, metal = METAL) {
  const s = SOUL_FLAMES[id]; if (!s || !parts) return null;
  const col = new THREE.Color(color), M = F.marks[metal], fr = F.frame[s.shape], g = new THREE.Group(), all = new THREE.Group();
  const bed = M.bed < 0 ? col.clone().multiplyScalar(1 + M.bed) : col.clone().lerp(new THREE.Color('#fff'), M.bed);
  const mats = [crystal(pics[s.shape], col, M.well, fr.mark), cut({ low: bed, high: bed, shine: 0 }), cut({ low: M.low, high: M.high, shine: M.glint })];
  ['flame_' + s.shape, 'seat_' + s.mark, 'mark_' + s.mark].forEach((k, i) => { const m = new THREE.Mesh(parts[k], mats[i]); m.userData.shared = true; all.add(m); });
  const k = F.height[s.shape] / (fr.high - fr.low); all.scale.setScalar(k); all.position.y = -(fr.low + fr.high) / 2 * k; g.add(all);
  const ph = Math.random() * F.glint;
  return { g, mats, half: F.height[s.shape] / 2, float: F.float[s.shape],
    // leans back toward the camera, which never turns, and sways from side to side
    update(t) { g.rotation.set(-F.lean, Math.sin(t * F.swaySpeed + ph) * F.sway, Math.sin(t * 1.7 + ph) * .04, 'XYZ'); for (const m of mats) m.uniforms.time.value = t + ph; },
    dispose() { for (const m of mats) m.dispose(); } };
}
