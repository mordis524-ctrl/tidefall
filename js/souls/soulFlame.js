// SOUL FLAMES: the frozen glass flame of a soul (numbers in js/data/soulFlames.js, model and light from tools/atelier/souls/).
//   loadFlames()          fetches the model and the pictures once (a promise)
//   makeFlame(id, color)  -> { g, mats, half, float, update(t), dispose() } or null: not loaded yet, or this soul has no flame
// Real glass would cost a lot: here its light was worked out once in Blender and is only a picture (red = light on the glass,
// green = the fire frozen inside, alpha = how solid). The shader adds the rarity color, the flicker and a glint. Two draws and two
// programs for every soul there is. Geometry and pictures are shared, dispose() leaves them.
import * as THREE from 'three';
import { gltfLoader } from '../models.js';
import { SOUL_FLAMES, FLAME as F } from '../data/soulFlames.js';

let parts = null, wait = null, failed = false; const pics = {};
export const hasFlame = id => !!SOUL_FLAMES[id];
export const flamesReady = () => !!parts, flamesFailed = () => failed;
export function loadFlames() {
  return wait ??= (async () => {
    const tl = new THREE.TextureLoader(), P = {};
    const [gltf] = await Promise.all([gltfLoader.loadAsync('assets/models/blender/souls.glb'),
      ...Object.keys(F.frame).map(async s => { const t = await tl.loadAsync(`assets/art/souls/flame_${s}.webp`); t.flipY = false; t.anisotropy = 4; pics[s] = t; })]);
    gltf.scene.traverse(o => { if (o.isMesh) P[o.name] = o.geometry; });
    parts = P; return true;
  })().catch(e => { failed = true; throw e; });
}

const VERT = `varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const HEAD = `uniform vec3 col; uniform float time, gap, bright; varying vec2 vUv; varying vec3 vP;
  float glint(vec3 p){ float d = p.y * .8 + p.x * .75 - (mod(time, gap) / gap * 9. - 2.); return exp(-d * d * 55.) + .4 * exp(-pow(d + .22, 2.) * 300.); }`;
const TAIL = `
      #include <tonemapping_fragment>
      #include <colorspace_fragment>`;
const base = col => ({ col: { value: col }, time: { value: 0 }, gap: { value: F.glint }, bright: { value: F.bright } });

const glass = (map, col, [x, y, size]) => new THREE.ShaderMaterial({ transparent: true, vertexShader: VERT,
  uniforms: { ...base(col), map: { value: map }, solid: { value: F.solid }, fire: { value: F.fire }, flick: { value: F.flicker }, halo: { value: F.cut.halo }, at: { value: new THREE.Vector3(x, y, size) } },
  fragmentShader: `uniform sampler2D map; uniform vec3 at; uniform float solid, fire, flick, halo; ${HEAD}
    void main(){
      vec4 p = texture2D(map, vUv); float v = p.a > .01 ? p.r : 0., near = 1. - smoothstep(.5, 1.3, length(vP.xy - at.xy) / at.z);
      // the fire licks upward: its picture is pulled from side to side, more toward the tip, and it breathes unevenly
      float up = clamp(vP.y + .4, 0., 1.2), lick = sin(vP.y * 9. - time * 6.3) + .6 * sin(vP.y * 17. - time * 9.7 + 1.3);
      float f = texture2D(map, vUv + vec2(lick * .022 * flick * up, 0.)).g;
      f *= fire * (1. + halo * near) * (1. - flick * .3 * (.5 + .5 * sin(time * 7.1 + sin(time * 3.3) * 2.)) );
      vec3 mid = col * .95, ice = v < .42 ? mix(col * vec3(.16, .2, .34), mid, v / .42) : mix(mid, vec3(1.), smoothstep(.42, .8, v));
      vec3 inside = mix(col * (.34 + .5 * smoothstep(.5, .8, solid)), mix(col, mix(col, vec3(1.), .8), f * .75), smoothstep(0., .75, f));
      vec3 c = mix(inside, ice, p.a); float g = glint(vP), a = max(p.a, solid + (1. - solid) * smoothstep(.05, .7, f));
      gl_FragColor = vec4(c * bright + g * .55, max(max(a, near * .72), g * .8));${TAIL}
    }` });
// The mark and its bed in one piece: vUv.x = brightness of that wall of the cut (below 0 = the bed), vUv.y = how deep. The bed fades out like a frosted edge.
const cut = col => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: VERT,
  uniforms: { ...base(col), dark: { value: new THREE.Color(F.cut.dark) }, lit: { value: col.clone().multiplyScalar(F.cut.lit) }, bed: { value: col.clone().lerp(new THREE.Color('#fff'), F.cut.bed) }, bedSolid: { value: F.cut.bedSolid } },
  fragmentShader: `uniform vec3 dark, lit, bed; uniform float bedSolid; ${HEAD}
    void main(){
      gl_FragColor = vUv.x < 0. ? vec4(bed * bright, smoothstep(0., .62, vUv.y) * bedSolid) : vec4(mix(dark, lit, smoothstep(.12, .85, vUv.x)) * bright + glint(vP) * .25, 1.);${TAIL}
    }` });

export function makeFlame(id, color) {
  const s = SOUL_FLAMES[id]; if (!s || !parts) return null;
  const col = new THREE.Color(color), fr = F.frame[s.shape], g = new THREE.Group(), all = new THREE.Group(), mats = [glass(pics[s.shape], col, fr.mark), cut(col)];
  ['flame_' + s.shape, 'mark_' + s.mark].forEach((k, i) => { const m = new THREE.Mesh(parts[k], mats[i]); m.userData.shared = true; m.renderOrder = 2 + i; all.add(m); });
  const k = F.height[s.shape] / (fr.high - fr.low); all.scale.setScalar(k); all.position.y = -(fr.low + fr.high) / 2 * k; g.add(all);
  const ph = Math.random() * F.glint;
  return { g, mats, half: F.height[s.shape] / 2, float: F.float[s.shape],
    // leans back toward the camera, which never turns, and sways from side to side
    update(t) { g.rotation.set(-F.lean, Math.sin(t * F.swaySpeed + ph) * F.sway, Math.sin(t * 1.7 + ph) * .04, 'XYZ'); for (const m of mats) m.uniforms.time.value = t + ph; },
    dispose() { for (const m of mats) m.dispose(); } };
}
