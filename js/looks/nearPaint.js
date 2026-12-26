// HOW A HERO IS PAINTED WHEN THE CAMERA STANDS CLOSE BEHIND HIM: soft painted shadows instead of hard steps, steel and gold that catch the
// light, and a thin line in the color of what it runs around (navy around cloth, brown around leather) instead of black.
// A model asks for it with `near: '<name>'` in js/models.js. Which part is steel or gold comes from his dye map (blue = metal, green = trim).
import * as THREE from 'three';
import { OL_GLSL, OL_WIDTH } from '../core.js';
import { NEAR } from '../data/nearPaint.js';

const ramps = new Map();
function ramp(name) {
  if (ramps.has(name)) return ramps.get(name); const S = NEAR[name].shade, n = 64, d = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1); let v = S[0][1]; for (let k = 1; k < S.length; k++) if (x >= S[k - 1][0]) { const t = Math.min(1, (x - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); v = S[k - 1][1] + (S[k][1] - S[k - 1][1]) * t * t * (3 - 2 * t); } d[i] = Math.round(v * 255); }
  const t = new THREE.DataTexture(d, n, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; ramps.set(name, t); return t;
}
// called by js/looks/dye.js for a material whose model has `near`: runs after the dye, so dyed steel shines too
export function nearPaint(m, name, map) {
  const N = NEAR[name]; if (!N) return; m.gradientMap = ramp(name); m.userData.edge = N.edge; const before = m.onBeforeCompile, key = m.customProgramCacheKey(), tex = map?.tex || null;
  m.customProgramCacheKey = () => key + '-near' + name + (tex ? 'T' : '');
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r); Object.assign(sh.uniforms, { nearMask: { value: tex }, nearSteel: { value: new THREE.Vector4(...N.steel) }, nearGold: { value: new THREE.Vector4(...N.gold) }, nearEnd: { value: new THREE.Vector3(...N.shoulder) }, nearCool: { value: new THREE.Vector3(...N.tintSteel) }, nearBare: { value: new THREE.Vector3(...N.tintBare) }, nearWarm: { value: new THREE.Vector3(...N.tintGold) }, nearTone: { value: new THREE.Vector3(N.color, N.lift, N.depth) } });
    sh.fragmentShader = 'uniform sampler2D nearMask; uniform vec4 nearSteel, nearGold; uniform vec3 nearTone, nearEnd, nearCool, nearWarm, nearBare;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{
      vec3 nN = normalize(normal), nV = normalize(vViewPosition); vec3 zone = ${tex ? 'texture2D(nearMask, vMapUv).rgb' : 'vec3(0.)'};
      float up = nN.y * .5 + .5, lit = 0.;
      #if NUM_DIR_LIGHTS > 0
        vec3 nL = directionalLights[0].direction; lit = max(0., dot(nN, normalize(nL + nV))); 
      #endif
      // a bright patch where the sun is mirrored, a soft sky from above, and a dark band below it: that is what makes metal look like metal
      vec3 mirror = reflect(-nV, nN); float sky = smoothstep(-.15, .75, mirror.y), band = smoothstep(-.55, -.05, mirror.y) * (1. - smoothstep(-.05, .40, mirror.y));
      vec3 paint = diffuseColor.rgb;
      outgoingLight += zone.b * paint * (nearSteel.x * smoothstep(.90, .985, lit) + nearSteel.y * sky - nearSteel.z * band) * vec3(.93, .98, 1.08);
      outgoingLight += zone.g * paint * (nearGold.x * smoothstep(.90, .985, lit) + nearGold.y * sky - nearGold.z * band) * vec3(1.10, 1., .80);
      outgoingLight *= mix(vec3(1.), nearCool, zone.b) * mix(vec3(1.), nearWarm, zone.g) * mix(vec3(1.), nearBare, (1. - clamp(zone.r + zone.g + zone.b, 0., 1.)) * smoothstep(.10, .42, dot(paint, vec3(.2126, .7152, .0722))));
      float g = dot(outgoingLight, vec3(.2126, .7152, .0722)); outgoingLight = max(vec3(0.), mix(vec3(g), outgoingLight, nearTone.x)) * (1. + nearTone.y); outgoingLight *= mix(1. - nearTone.z, 1., up) * (1. - nearEnd.z * smoothstep(nearEnd.x, nearEnd.y, g));
      }
      #include <opaque_fragment>`);
  };
}
// the line around him: his own paint, much darker
const inks = new Map();
export function nearInk(root, name) {
  const N = NEAR[name]; if (!N) return; let map = null; root.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) map ??= o.material.map; });
  let ink = inks.get(name); if (!ink) {
    ink = new THREE.MeshBasicMaterial({ color: new THREE.Color(...N.ink), map, side: THREE.BackSide }); ink.customProgramCacheKey = () => 'nearInk';
    ink.onBeforeCompile = sh => { sh.uniforms.olW = OL_WIDTH; sh.uniforms.olK = { value: N.line }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW, olK;').replace('#include <project_vertex>', OL_GLSL.replace('*olW*', '*olW*mix(olK,1.,inkFar)*').replace('vec4 olN=', 'inkFar=smoothstep(9.,19.,gl_Position.w); vec4 olN=')).replace('void main() {', 'varying float inkFar;\nvoid main() {');
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float inkFar;\nvoid main() {').replace('#include <opaque_fragment>', 'outgoingLight *= 1. - .55 * inkFar;   // from far away (the high camera) the line is as bold as everybody else\'s\n#include <opaque_fragment>'); };
    inks.set(name, ink);
  }
  root.traverse(o => { if (o.isSkinnedMesh && o.userData.ol) o.material = ink; });
}
