// DYE + HAIR SHADER for class models. One material patch does both:
//  - DYE: each model has a dye map next to its file (assets/models/<name>.dye.png, made by tools/dyemap.py):
//    red = main, green = trim, blue = metal. A dyed zone takes the dye's color at the zone's average brightness and
//    keeps every texel's own light and shade (texel brightness / zone brightness, from <name>.dye.json).
//    Soft emblems: <name>.emblem.png (white = emblem) puts a clean emblem color back over dyed main cloth.
//    A FOURTH ZONE, only for a model whose .dye.json has `lining` (Nolan's gold lining and cuff): it is the blue of <name>.hair.png.
//    Rare finishes: metallic (rim shine), shift (slow drift toward hex2), glow (faint self-light).
//  - HAIR: models with a hair map (assets/models/<name>.hair.png, made by tools/hairmap.py) recolor exactly those
//    texels (red = hair, green = a second hair color such as a streak or tips, when the .hair.json has `lum2`): the hair on top of the head, never stubble, brows, eyes or armor. Models without one fall back to the
//    old guess (dark warm texels near the top of the body, aHead from markHead). Dyed texels are never hair.
// Rendering only; the hero's dye choice lives in hero.cosmetics.wardrobe (js/looks/heroLooks.js).
import * as THREE from 'three';
import { MODELS } from '../models.js';
import { DYES } from '../data/dyes.js';
import { nearPaint } from './nearPaint.js';
import { castPaint } from './castPaint.js';   // CAST LOOK

const ZONES = ['main', 'trim', 'metal'];
const maps = new Map();
export const DYE_TIME = { value: 0 };   // shared clock for the 'shift' finish
// 0..1: turns every hero-look material into a glowing white silhouette (the evolution screen, js/looks/evolution.js)
export const LOOK_FLASH = { value: 0 };
export function tickDyes(dt) { DYE_TIME.value += dt; }

// The dye map of a model: { state: 'loading' | 'ready' | 'none', tex, lum: [main, trim, metal] }. Starts loading on first ask.
export function dyeMap(key) {
  if (maps.has(key)) return maps.get(key);
  const entry = { state: 'loading', tex: null, lum: [.2, .2, .2], lining: 0, hair: null, hairLum: .11, hairLum2: 0, emb: null, embCol: null, embLum: .35, near: MODELS[key]?.near, cast: MODELS[key]?.cast };
  maps.set(key, entry);
  const url = MODELS[key]?.url;
  if (!url) { entry.state = 'none'; return entry; }
  if (key === 'heroM') { entry.state = 'none'; return entry; }   // this body has no dye or hair map: don't ask for files that aren't there
  const base = url.replace(/\.glb$/i, '');
  const raw = t => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };   // same layout as the glTF texture
  const json = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const dye = Promise.all([json(base + '.dye.json'), new THREE.TextureLoader().loadAsync(base + '.dye.png')])
    .then(([info, tex]) => { entry.tex = raw(tex); entry.lum = ZONES.map(z => Math.max(.01, info.zones?.[z]?.lum ?? .2)); entry.lining = info.zones?.lining?.lum || 0;
      if (!info.emblem) return true;   // SOFT EMBLEM (tools/dyemap.py): a grey map of the emblem on the main cloth
      return new THREE.TextureLoader().loadAsync(base + '.emblem.png').then(t => {
        entry.emb = raw(t); entry.embCol = new THREE.Color(info.emblem.color); entry.embLum = Math.max(.02, info.emblem.lum ?? .35); return true;
      }).catch(() => true); })
    .catch(() => false);   // no dye map yet: the model just can't be dyed
  const hair = Promise.all([json(base + '.hair.json'), new THREE.TextureLoader().loadAsync(base + '.hair.png')])
    .then(([info, tex]) => { entry.hair = raw(tex); entry.hairLum = Math.max(.005, info.lum ?? .11); entry.hairLum2 = info.lum2 || 0; })
    .catch(() => {});      // no hair map: the old top-of-body guess is used
  Promise.all([dye, hair]).then(([ok]) => { entry.state = ok ? 'ready' : 'none'; });
  return entry;
}
export const dyeReady = key => dyeMap(key).state !== 'loading';

// Hair zone: every vertex in the top 20% of the body gets aHead = 1 (once per model, from its rest pose).
export function markHead(def) {
  def.scene.traverse(o => {
    if (!o.isSkinnedMesh || o.geometry.getAttribute('aHead')) return;
    const p = o.geometry.attributes.position; o.geometry.computeBoundingBox();
    const b = o.geometry.boundingBox, axis = (b.max.y - b.min.y) >= (b.max.z - b.min.z) ? 'y' : 'z';
    const lo = b.min[axis], hi = b.max[axis], cut = lo + (hi - lo) * .8;
    const a = new Float32Array(p.count); const get = axis === 'y' ? i => p.getY(i) : i => p.getZ(i);
    for (let i = 0; i < p.count; i++) a[i] = Math.min(1, Math.max(0, (get(i) - cut) / ((hi - lo) * .03)));
    o.geometry.setAttribute('aHead', new THREE.BufferAttribute(a, 1));
  });
}

const cache = new Map(), PLAIN = {};
// a dye of the list, or any color written as '#rrggbb' (somebody who isn't a hero: js/data/minnowLook.js)
const dyeOf = id => DYES[id] || (/^#[0-9a-f]{6}$/i.test(id || '') ? (PLAIN[id] ??= { hex: id }) : null);
const dyeKey = d => [...ZONES, 'lining'].map(z => d?.[z] || '-').join(',');

// mat = the model's own material; look = { hair: '#hex' | null, dye: { main, trim, metal } }; map = dyeMap(key).
export function lookMaterial(mat, { hair = null, hair2 = null, dye = null } = {}, map = null) {
  const ids = ZONES.map(z => (dyeOf(dye?.[z]) ? dye[z] : null));
  const four = map?.state === 'ready' && map.lining && map.hair && mat.map && dyeOf(dye?.lining) || null;          // the fourth zone
  const useDye = map?.state === 'ready' && !!mat.map && (ids.some(Boolean) || !!four);
  if (!map?.hairLum2) hair2 = null;   // only models with a second hair color
  const hairMap = (hair || hair2) && mat.map && map?.hair ? map.hair : null;
  const emb = useDye && map.emb ? map.emb : null;
  const key = mat.uuid + '|' + (hair || '') + (hair2 ? '+' + hair2 : '') + (hairMap ? 'M' : '') + '|' + (useDye ? dyeKey(dye) : '') + (emb ? 'E' : '');
  if (cache.has(key)) return cache.get(key);
  const m = mat.clone();
  const col = ids.map(id => new THREE.Color(dyeOf(id)?.hex || '#ffffff'));
  const col2 = ids.map(id => new THREE.Color(dyeOf(id)?.hex2 || dyeOf(id)?.hex || '#ffffff'));
  const fin = f => new THREE.Vector3(...ids.map(id => (dyeOf(id)?.finish === f ? 1 : 0)));
  const uniforms = {
    uHair: { value: new THREE.Color(hair || '#000000') }, uHairOn: { value: hair ? 1 : 0 },
    uHair2: { value: new THREE.Color(hair2 || '#000000') }, uHair2On: { value: hair2 ? 1 : 0 }, uHairLum2: { value: map?.hairLum2 || .11 },
    uHairMask: { value: hairMap }, uHairLum: { value: map?.hairLum ?? .11 },
    uMask: { value: useDye ? map.tex : null }, uDyeOn: { value: new THREE.Vector3(...ids.map(id => (id && useDye ? 1 : 0))) },
    uLum: { value: new THREE.Vector3(...(map?.lum || [.2, .2, .2])) },
    uC0: { value: col[0] }, uC1: { value: col[1] }, uC2: { value: col[2] },
    uD0: { value: col2[0] }, uD1: { value: col2[1] }, uD2: { value: col2[2] },
    uShine: { value: fin('metallic') }, uShift: { value: fin('shift') }, uGlow: { value: fin('glow') },
    uTime: DYE_TIME, uFlash: LOOK_FLASH,
    ...(four ? { uFour: { value: map.hair }, uC3: { value: new THREE.Color(four.hex) }, uD3: { value: new THREE.Color(four.hex2 || four.hex) }, uF3: { value: new THREE.Vector4(map.lining, +(four.finish === 'metallic'), +(four.finish === 'shift'), +(four.finish === 'glow')) } } : {}),
    uEmb: { value: emb }, uEmbCol: { value: map?.embCol || new THREE.Color(1, 1, 1) }, uEmbLum: { value: map?.embLum ?? .35 },
  };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHead;\nvarying float vHead;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHead = aHead;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform vec3 uHair, uHair2; uniform float uHairOn, uHairLum, uHair2On, uHairLum2; varying float vHead; uniform sampler2D uHairMask;
      uniform sampler2D uMask, uEmb; uniform vec3 uEmbCol; uniform float uEmbLum; uniform vec3 uDyeOn, uLum, uC0, uC1, uC2, uD0, uD1, uD2, uShine, uShift, uGlow; uniform float uTime, uFlash;${four ? ' uniform sampler2D uFour; uniform vec3 uC3, uD3; uniform vec4 uF3;' : ''}
      vec3 dyeCol = vec3(0.), lookCol = vec3(0.); float dyeAmt = 0., dyeShine = 0., dyeGlow = 0., lookAmt = 0.;
      vec3 dyeZone(vec3 a, vec3 b, float shift, float ratio) {
        vec3 c = mix(a, b, shift * (.5 + .5 * sin(uTime * .7)));
        return min(c * ratio, vec3(1.25));
      }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb;
        float lumL = dot(c, vec3(.2126, .7152, .0722));
        ${useDye ? `vec3 w = texture2D(uMask, vMapUv).rgb * uDyeOn;` : 'vec3 w = vec3(0.);'}
        ${four ? 'float w4 = texture2D(uFour, vMapUv).b;' : ''} float tot = w.r + w.g + w.b${four ? ' + w4' : ''};
        if (tot > .001) {
          vec3 r = clamp(vec3(lumL) / uLum, .1, 2.4);
          ${emb ? `float e = texture2D(uEmb, vMapUv).r * uDyeOn.x; r.x = mix(r.x, 1., e);   // under the emblem: plain dyed cloth` : ''}
          dyeCol = (dyeZone(uC0, uD0, uShift.x, r.x) * w.r + dyeZone(uC1, uD1, uShift.y, r.y) * w.g + dyeZone(uC2, uD2, uShift.z, r.z) * w.b${four ? ' + dyeZone(uC3, uD3, uF3.z, clamp(lumL / uF3.x, .1, 2.4)) * w4' : ''}) / tot;
          dyeAmt = clamp(tot, 0., 1.); dyeShine = (dot(w, uShine)${four ? ' + w4 * uF3.y' : ''}) / tot; dyeGlow = (dot(w, uGlow)${four ? ' + w4 * uF3.w' : ''}) / tot;
          c = mix(c, dyeCol, dyeAmt);
          ${emb ? `c = mix(c, uEmbCol * clamp(lumL / uEmbLum, .55, 1.25), e);   // then the clean emblem on top, faded at its edge` : ''}
        }
        float lum = dot(diffuseColor.rgb, vec3(.299, .587, .114));
        ${hairMap ? `float hw = uHairOn * texture2D(uHairMask, vMapUv).r * (1. - dyeAmt);
        diffuseColor.rgb = mix(c, uHair * clamp(lum / uHairLum, .3, 2.), hw);${hair2 ? `
        float hw2 = uHair2On * texture2D(uHairMask, vMapUv).g * (1. - dyeAmt); diffuseColor.rgb = mix(diffuseColor.rgb, uHair2 * clamp(lum / uHairLum2, .3, 2.), hw2); hw = max(hw, hw2);` : ''}`
        : `float hw = uHairOn * vHead * smoothstep(.34, .16, lum) * step(diffuseColor.g, diffuseColor.r * 1.02) * (1. - dyeAmt);
        diffuseColor.rgb = mix(c, uHair * clamp(lum / .11, .25, 2.2), hw);`}
        lookCol = diffuseColor.rgb; lookAmt = max(dyeAmt, hw); }`)
      // the hero's soft self-light uses the texture (emissiveMap = map, js/models.js): follow the new colors there too
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance = mix(totalEmissiveRadiance, emissive * lookCol, lookAmt);
      totalEmissiveRadiance += dyeCol * dyeAmt * dyeGlow * (.45 + .15 * sin(uTime * 2.));`)
      .replace('#include <opaque_fragment>', `
      { vec3 V = normalize(vViewPosition); float rim = pow(1. - abs(dot(normalize(normal), V)), 3.);
        outgoingLight += dyeAmt * dyeShine * (rim * .9 + .18) * dyeCol;
        outgoingLight = mix(outgoingLight, vec3(2.2, 2.1, 1.9) * (.75 + .25 * rim), uFlash); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'look' + (useDye ? 'D' : '') + (hair ? 'H' : '') + (hairMap ? 'M' : '') + (hair2 ? '2' : '') + (emb ? 'E' : '') + (four ? '4' : '');
  if (map?.near) nearPaint(m, map.near, map);   // NEAR
  if (map?.cast) castPaint(m, map.cast);   // CAST LOOK
  cache.set(key, m); return m;
}
