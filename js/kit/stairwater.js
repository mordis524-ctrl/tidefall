// REDMOON: the Stairwater kit (houses, stairs, street pieces, palace) sculpted by tools/atelier/redmoon/*.py.
//   const kit = await loadPiece('house_a', { roof:'rosewine', cloth:'bay' });   // colors: a palette name from the JSON, or '#hex'
//   scene.add(kit.make());  kit.info = the JSON (size, blocks, stand, lights...)  kit.clips = animation clips, if any
// All pieces share three pictures and one material per name + color, so copies are cheap and merge well.
// The alpha of the vertex color holds lantern light baked by the sculpting script; `stairLight` turns it up and down.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { toonOf } from '../core.js';
import { breeze } from '../graphics/materials.js';

const DIR = 'assets/models/blender/redmoon/';
export const stairLight = {
  lamp: { value: 1.6 },                              // strength of the baked lantern light (0 = daytime)
  lampColor: { value: new T.Color('#ff9a45') },
  glow: new T.Color(1.3, 1.3, 1.3),                   // strength of windows and lanterns
  leaf: { value: new T.Color('#ffffff') },            // light on flowers and leaves
  moon: { value: new T.Vector3(.25, .42, -.87).normalize() },   // where the big moon stands (for wet stone)
  moonColor: { value: new T.Color('#ff5a3c') },
  wet: { value: 1 },                                  // 0 = dry streets
};
const loader = new GLTFLoader(), files = new Map(), pictures = new Map(), mats = new Map();
const PARTS = { flower: 'flowers', leaf: 'leaves', cloth: 'cloth' };

// One texture per picture, whatever the number of files that use it.
function shared(t) {
  if (!t) return null;
  const k = t.name || t.source?.data?.src || t.image?.width + 'x' + t.image?.height;
  if (!pictures.has(k)) { t.anisotropy = 4; pictures.set(k, t); }
  return pictures.get(k);
}
const FOLIAGE = `#include <begin_vertex>
  vec4 kitW = modelMatrix * vec4(transformed, 1.);
  float kitS = sin(kitTime * 1.9 + kitW.x * .9 + kitW.z * .6) + .5 * sin(kitTime * 3.1 + kitW.y * 2.);
  transformed.x += .022 * kitS; transformed.z += .012 * kitS;`;
function make(src, colors) {
  const name = src.name, pick = colors[name], map = shared(src.map || (name === 'glow' ? src.emissiveMap : null)), key = name + '|' + (pick || '') + '|' + map?.uuid;
  if (mats.has(key)) return mats.get(key);
  let m;
  if (name === 'flower' || name === 'leaf') {
    // Unlit like the blossom tree: the painted ramp is the shading.
    m = new T.MeshBasicMaterial({ map, vertexColors: true, alphaTest: .42, side: T.DoubleSide });
    const ramp = Array.isArray(pick) ? pick.map(c => new T.Color(c)) : null;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { kitTime: breeze, kitLeaf: stairLight.leaf, ...(ramp ? { rA: { value: ramp[0] }, rB: { value: ramp[1] }, rC: { value: ramp[2] } } : {}) });
      sh.vertexShader = 'uniform float kitTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', FOLIAGE);
      sh.fragmentShader = 'uniform vec3 kitLeaf' + (ramp ? ',rA,rB,rC' : '') + ';\n' + sh.fragmentShader
        .replace('#include <map_fragment>', '#include <map_fragment>' + (ramp ? `
          if(diffuseColor.r > diffuseColor.g * 1.12){ float q = clamp(dot(diffuseColor.rgb, vec3(.55,.35,.1)) * 1.5, 0., 1.);
            diffuseColor.rgb = q < .45 ? mix(rA, rB, q / .45) : mix(rB, rC, (q - .45) / .55); }` : ''))
        .replace('#include <opaque_fragment>', 'outgoingLight *= kitLeaf;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'kit-leaf' + (ramp ? '-ramp' : '');
  } else if (name === 'glow') {
    // Unlit, so the paint layer and the evening light can't wash the lanterns out (palace helper).
    m = new T.MeshBasicMaterial({ map: shared(src.emissiveMap), toneMapped: false }); m.color = stairLight.glow;
  } else {
    m = toonOf(src).clone(); m.map = map;
    if (typeof pick === 'string') m.color.set(pick);
    if (name === 'glow') { m.emissiveMap = shared(src.emissiveMap); m.emissive.set('#ffffff'); m.emissiveIntensity = 1.25; m.color.set('#241208'); }
    else m.emissive.set(0x000000);
    m.side = T.DoubleSide; m.shadowSide = T.FrontSide;
    const wet = name === 'wet';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { kitLamp: stairLight.lamp, kitLampColor: stairLight.lampColor, kitMoon: stairLight.moon, kitMoonColor: stairLight.moonColor, kitWet: stairLight.wet, kitTime: breeze });
      sh.vertexShader = 'varying vec3 kitP;\n' + sh.vertexShader.replace('#include <project_vertex>', `
        vec4 kitQ = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          kitQ = instanceMatrix * kitQ;
        #endif
        kitP = (modelMatrix * kitQ).xyz;
        #include <project_vertex>`);
      sh.fragmentShader = 'uniform float kitLamp,kitWet,kitTime; uniform vec3 kitLampColor,kitMoon,kitMoonColor; varying vec3 kitP;\n' + sh.fragmentShader
        .replace('#include <opaque_fragment>', `
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
          outgoingLight += diffuseColor.rgb * kitLampColor * (vColor.a * kitLamp * 1.9);
          ${wet ? WET : ''}
          #endif
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'kit-solid' + (wet ? '-wet' : '');
  }
  m.name = name; mats.set(key, m); return m;
}
// Wet stone: the painted streaks in the picture become puddle shine. Red moon to the north, amber from the lamps.
const WET = `
  { vec3 V = normalize(cameraPosition - kitP), N = normalize((vec4(normal, 0.) * viewMatrix).xyz);
    float g = dot(texture2D(map, vMapUv).rgb, vec3(.33)), film = smoothstep(.62, .93, g);
    vec3 nn = normalize(N + vec3(sin(kitP.x*5.3+kitP.z*2.1), 0., sin(kitP.z*7.1-kitP.x*1.7)) * .045 + (g-.8)*.18);
    vec3 Rf = reflect(-V, nn);
    float m1 = pow(max(dot(Rf, kitMoon), 0.), 14.), m2 = pow(max(dot(Rf, kitMoon), 0.), 90.);
    float fres = .12 + .88 * pow(1. - max(dot(N, V), 0.), 3.);
    outgoingLight += kitWet * N.y * film * (kitMoonColor * (m1 * .55 + m2 * 1.2) + vec3(.55,.42,.85) * fres * .30 + kitLampColor * vColor.a * vColor.a * 1.1); }`;

const load = id => { if (!files.has(id)) files.set(id, Promise.all([loader.loadAsync(DIR + id + '.glb'), fetch(DIR + id + '.json').then(r => r.json())])); return files.get(id); };
/** colors: { stone, roof, cloth, shutter, flower } each a palette name from the piece's JSON or a '#hex' (flower: three hexes, dark to light). */
export async function loadPiece(id, colors = {}) {
  const [gltf, info] = await load(id), pick = {};
  for (const [k, v] of Object.entries(colors)) pick[k] = info.palettes?.[k]?.[v] !== undefined ? info.palettes[k][v] : v;
  return { id, info, clips: gltf.animations, make() {
    const g = gltf.scene.clone(true);
    g.traverse(o => {
      if (!o.isMesh) return;
      o.material = make(o.material, pick); const n = o.material.name;
      o.userData.part = PARTS[n] || n;
      o.castShadow = n !== 'glow' && n !== 'leaf'; o.receiveShadow = !(n in PARTS) || n === 'cloth';
    });
    g.name = id; return g;
  } };
}
