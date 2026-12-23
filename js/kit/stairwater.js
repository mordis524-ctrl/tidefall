// REDMOON: the Stairwater kit (houses, stairs, street pieces, palace) sculpted by tools/atelier/redmoon/*.py.
//   const kit = await loadPiece('house_a', { roof:'rosewine', cloth:'bay' });   // colors: a palette name from the JSON, or '#hex'
//   scene.add(kit.make());  kit.info = the JSON (size, blocks, stand, lights...)  kit.clips = animation clips, if any
// All pieces share three pictures and one material per name + color, so copies are cheap and merge well.
// The alpha of the vertex color holds lantern light baked by the sculpting script; `stairLight` turns it up and down.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneRig } from 'three/addons/utils/SkeletonUtils.js';
import { toonOf } from '../core.js';
import { breeze } from '../graphics/materials.js';

const DIR = 'assets/models/blender/redmoon/';
export const stairLight = {
  lamp: { value: 1.6 },                              // strength of the baked lantern light (0 = daytime)
  lampColor: { value: new T.Color('#ff9a45') },
  glow: new T.Color(1.3, 1.3, 1.3),                   // strength of windows and lanterns
  leaf: { value: new T.Color('#ffffff') },            // light on flowers and leaves
  moon: { value: new T.Vector3(.16, .62, -.78).normalize() },   // where the big moon stands (for wet stone)
  moonColor: { value: new T.Color('#ff5a3c') },
  wet: { value: 1 },                                  // 0 = dry streets
  lamps: { value: Array.from({ length: 6 }, () => new T.Vector4(0, -99, 0, .01)) },   // the nearest lanterns, mirrored in wet stone
};
/** all = [[x, y, z], ...] in world space. Call when the hero has moved a few meters: the six nearest lanterns shine in the wet street. */
export function nearLamps(all, x, z) {
  const near = all.map(p => [p, (p[0] - x) ** 2 + (p[2] - z) ** 2]).sort((a, b) => a[1] - b[1]);
  stairLight.lamps.value.forEach((v, i) => near[i] ? v.set(...near[i][0], 1) : v.set(0, -99, 0, 0));
}
const loader = new GLTFLoader(), files = new Map(), pictures = new Map(), mats = new Map();
const PARTS = { flower: 'flowers', leaf: 'leaves', cloth: 'awning' };   // not 'cloth': the zone paint would sway only the colored stripes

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
  } else if (name === 'ray') {
    // ROOMS: a beam of light, added on top. Its color is the vertex color; it breathes slowly.
    m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
    m.onBeforeCompile = sh => { sh.uniforms.kitTime = breeze; sh.vertexShader = 'uniform float kitTime;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb *= .82 + .18 * sin(kitTime * .7 + position.x * 1.7);'); };
    m.customProgramCacheKey = () => 'kit-ray';
  } else if (name === 'sway') {
    // CHECKROOM: tags, coats and cages that hang and swing. The alpha of the vertex color says how far a corner moves.
    m = toonOf(src).clone(); m.map = map; m.side = T.DoubleSide; m.emissive.set(0x000000);
    m.onBeforeCompile = sh => { sh.uniforms.kitTime = breeze; sh.vertexShader = 'uniform float kitTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #if defined(USE_COLOR_ALPHA)
        vec3 kitH = (modelMatrix * vec4(position, 1.)).xyz; float kitA = kitH.x * 1.3 + kitH.z * .9;
        transformed.x += color.a * .085 * sin(kitTime * 1.15 + kitA); transformed.z += color.a * .05 * sin(kitTime * .83 + kitA * 1.7);
      #endif`); };
    m.customProgramCacheKey = () => 'kit-sway';
  } else if (name === 'lit') {
    // ROOMS: things that shine in their own color (the bay outside a window, jars of jellies). Tall ones sway like weeds.
    m = new T.MeshBasicMaterial({ map, vertexColors: true, side: T.DoubleSide });
    m.onBeforeCompile = sh => { sh.uniforms.kitTime = breeze; sh.vertexShader = 'uniform float kitTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.x += .045 * max(0., position.y - .4) * sin(kitTime * .9 + position.x * .7 + position.y * .8);'); };
    m.customProgramCacheKey = () => 'kit-lit';
  } else if (name === 'glow') {
    // Unlit, so the paint layer and the evening light can't wash the lanterns out (palace helper).
    m = new T.MeshBasicMaterial({ map: shared(src.emissiveMap), toneMapped: false }); m.color = stairLight.glow;
  } else {
    m = toonOf(src).clone(); m.map = map;
    if (typeof pick === 'string') m.color.set(pick);
    if (name === 'glow') { m.emissiveMap = shared(src.emissiveMap); m.emissive.set('#ffffff'); m.emissiveIntensity = 1.0; m.color.set('#1c0c06'); }
    else m.emissive.set(0x000000);
    m.side = T.DoubleSide; m.shadowSide = T.FrontSide;
    const wet = name === 'wet', tiled = /^(grand_|candle_|stairwater_names)/.test(map?.name || '');   // the landmarks' pictures repeat, so the cloth patch test below must not touch them
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { kitLamp: stairLight.lamp, kitLampColor: stairLight.lampColor, kitMoon: stairLight.moon, kitMoonColor: stairLight.moonColor, kitWet: stairLight.wet, kitLamps: stairLight.lamps, kitTime: breeze });
      sh.vertexShader = 'varying vec3 kitP; uniform float kitTime;\n' + sh.vertexShader.replace('#include <project_vertex>', `
        #if defined(USE_MAP) && ${tiled ? 0 : 1}   // whatever is painted with the cloth part of the picture moves in the wind, all stripes together
          vec3 kitC = (modelMatrix * vec4(transformed, 1.)).xyz;
          float kitH = step(.75, uv.x) * step(.25, uv.y) * step(uv.y, .5) * clamp(position.y - 1.3, 0., 1.);
          transformed.z += kitH * .035 * sin(kitTime * 1.7 + kitC.x * 1.3); transformed.y += kitH * .018 * sin(kitTime * 2.3 + kitC.x * 2.1 + kitC.z);
        #endif
        vec4 kitQ = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          kitQ = instanceMatrix * kitQ;
        #endif
        kitP = (modelMatrix * kitQ).xyz;
        #include <project_vertex>`);
      sh.fragmentShader = 'uniform float kitLamp,kitWet,kitTime; uniform vec3 kitLampColor,kitMoon,kitMoonColor; varying vec3 kitP;' + (wet ? 'uniform vec4 kitLamps[6];' : '') + '\n' + sh.fragmentShader
        .replace('#include <opaque_fragment>', `
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
          outgoingLight += diffuseColor.rgb * kitLampColor * (vColor.a * kitLamp * 1.9);
          ${wet ? WET : ''}
          #endif
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'kit-solid' + (wet ? '-wet' : '') + (tiled ? '-tiled' : '');
  }
  m.name = name; mats.set(key, m); return m;
}
// Wet stone: the painted streaks in the picture become puddle shine. Red moon to the north, amber from the lamps.
const WET = `
  { vec3 V = normalize(cameraPosition - kitP), N = normalize((vec4(normal, 0.) * viewMatrix).xyz);
    float g = dot(texture2D(map, vMapUv).rgb, vec3(.33));
    vec2 q = kitP.xz * .55 + vec2(0., kitP.y);
    float pud = sin(q.x*2.3 + 1.7*sin(q.y*1.9)) + sin(q.y*2.7 + 1.3*sin(q.x*1.6 + 2.)) + .6*sin(q.x*6.1 - q.y*4.7);
    pud = smoothstep(.1, 1.1, pud + (g - .82) * 5.);                                   // puddles lie in the hollows, broken up by the brush marks
    float film = .4 + .6 * pud;
    vec3 nn = normalize(N + (1. - .75*pud) * ((g-.82) * vec3(.6, 0., .6) + vec3(sin(kitP.x*5.3+kitP.z*2.1), 0., sin(kitP.z*7.1-kitP.x*1.7)) * .035));
    vec3 Rf = reflect(-V, nn), sq = vec3(1.7, .42, 1.), Rs = normalize(Rf * sq);           // sq = stretch toward the eye, like light on water
    float md = max(dot(Rs, normalize(kitMoon * sq)), 0.);
    vec3 shine = kitMoonColor * (pow(md, 14.) * .55 + pow(md, 60.) * 1.1 + pow(md, 420.) * 2.);
    for (int i = 0; i < 6; i++) { vec3 L = kitLamps[i].xyz - kitP; float d = length(L); L /= d;
      float fall = kitLamps[i].w * max(0., 1. - d / 12.), h = max(dot(Rs, normalize(L * sq)), 0.);
      shine += kitLampColor * fall * (pow(h, 16.) * 1.6 + pow(h, 70.) * 3.2 + pow(h, 420.) * 5.);
      outgoingLight += diffuseColor.rgb * kitLampColor * (2.6 * max(L.y, 0.) * fall * fall * fall); }
    shine += vec3(.36,.30,.78) * (.10 + .9 * pow(1. - max(dot(N, V), 0.), 3.)) * .5;
    outgoingLight = outgoingLight * (1. - .3 * pud * kitWet) + kitWet * max(N.y, 0.) * film * shine + kitLampColor * diffuseColor.rgb * vColor.a; }`;

const at = id => id.includes('/') ? 'assets/models/blender/' + id : DIR + id;   // 'candlewhile/house_a' = another land's folder
const load = id => { if (!files.has(id)) files.set(id, Promise.all([loader.loadAsync(at(id) + '.glb'), fetch(at(id) + '.json').then(r => r.json())])); return files.get(id); };
export const loadModel = load;   // LAND: [gltf, info] as they come, for the batched land (js/land/dress.js)
/** colors: { stone, roof, cloth, shutter, flower } each a palette name from the piece's JSON or a '#hex' (flower: three hexes, dark to light). */
export async function loadPiece(id, colors = {}) {
  const [gltf, info] = await load(id), pick = {};
  for (const [k, v] of Object.entries(colors)) pick[k] = info.palettes?.[k]?.[v] !== undefined ? info.palettes[k][v] : v;
  return { id, info, clips: gltf.animations, make() {
    const g = info.rig ? cloneRig(gltf.scene) : gltf.scene.clone(true);   // a rigged one (Seventeen) needs its own bones
    g.traverse(o => {
      if (!o.isMesh) return;
      o.material = make(o.material, pick); const n = o.material.name;
      o.userData.part = PARTS[n] || n;
      o.castShadow = n !== 'glow' && n !== 'leaf' && n !== 'lit' && n !== 'ray' && !/^shell/.test(o.name);   // 'shell' = the walls of a cut-away room
      o.receiveShadow = !(n in PARTS) || n === 'cloth';
      for (let q = o; q && info.noShadow; q = q.parent) if (info.noShadow.includes(q.name)) o.castShadow = false;   // rooms: the tall north wall must not darken its own floor
    });
    g.name = id; return g;
  } };
}
