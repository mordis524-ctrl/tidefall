// BUTTON ISLAND'S CREATURES: a yarn dog and a yarn cat, the pincushion hedgehog, the tape measure snake, the Snarl. Looks and moves only: who decides what they do is the page or, later, the brain in the game.
//   const zoo = await createCreatures({ scene, who: [{ who: 'dog', at: [x, z], face: 0, coat: 'cocoa', size: 1, colors: {} }] });      zoo.update(dt) every frame      zoo.dispose()
//   const d = zoo.list[0];      d.play('sit')   d.moves = what it can do   d.look(x, y, z) or d.look() = where it looks   d.flinch() = it was hit   d.root = move it yourself, `d.speed` tells the feet how fast, so they never slide
//   Dog, cat: stand, walk, run, sit, play, `.wag` 0 .. 1, `.bliss` = eyes shut.      Hedgehog, snake, Snarl: see js/packs/creatures/
// One creature = one drawing (and one for the shadow). Numbers, colors: js/data/buttonCreatures.js. How they were made: docs/BUTTONCREATURES.md
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera } from '../core.js'; import { castPaint } from '../looks/castPaint.js'; import { COATS, CREATURE_KIT as KIT } from '../data/buttonCreatures.js';
import { Rig } from './creatures/rig.js'; import { pet } from './creatures/pets.js'; import { hedgehog } from './creatures/hedgehog.js'; import { snake } from './creatures/snake.js'; import { snarl } from './creatures/snarl.js';
const HOW = { dog: pet, cat: pet, hedgehog, snake, snarl }; export const CREATURES = Object.keys(HOW);

// ---- the kit, loaded once for everybody --------------------------------------------------------------------------------
let kit = null;
async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); }
async function load() {
  const [g, paint, lean] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(KIT.folder + '.glb'), pixels(KIT.folder + '_paint.webp'), pixels(KIT.folder + '_lean.webp')]); let mesh; g.scene.traverse(o => { if (o.isMesh) mesh = o; });
  const { near, far, kit: K } = { ...mesh.parent?.userData, ...mesh.userData }, A = mesh.geometry.attributes, index = mesh.geometry.index.array, geo = {};
  // every creature gets corners of its own, so a page with one cat doesn't carry a snake to the graphics card
  for (const who of CREATURES) {
    const to = new Map(), parts = who === 'snarl' ? ['snarl', 'rope'] : [who], P = [], N = [], U = [], Q = [], B = [], H = [], take = ([from, n], fit) => { const I = new Uint16Array(n); for (let i = 0; i < n; i++) { const v = index[from + i]; let k = to.get(v); if (k === undefined) { to.set(v, k = to.size); for (let c = 0; c < 3; c++) { P.push(fit.at[c] + A.position.getComponent(v, c) * fit.size); N.push(A.normal.getComponent(v, c)); } for (let c = 0; c < 2; c++) U.push(A.uv.getComponent(v, c) * K.uv.over[c] - K.uv.add[c]); for (let c = 0; c < 4; c++) { Q.push(A._kit.getComponent(v, c)); B.push(A._bone.getComponent(v, c)); H.push(A._hold.getComponent(v, c)); } } I[i] = k; } return I; };
    const L = Object.fromEntries([['near', near], ['far', far]].map(([w, R]) => [w, parts.map(p => take(R[p], K.fit[p]))])), att = { position: new T.Float32BufferAttribute(P, 3), normal: new T.Float32BufferAttribute(N, 3), uv: new T.Float32BufferAttribute(U, 2), kit: new T.Uint8BufferAttribute(Q, 4), skinIndex: new T.Uint8BufferAttribute(B, 4), skinWeight: new T.Float32BufferAttribute(H, 4) };
    const W = K.who[who], ball = new T.Sphere(new T.Vector3(0, W.high[1] / 2, 0), Math.hypot(...W.high.map((h, c) => Math.max(h, -W.low[c]))) * 1.15), shape = l => { const s = new T.BufferGeometry(); for (const a in att) s.setAttribute(a, att[a]); const I = new Uint16Array(l.reduce((n, x) => n + x.length, 0)); let o = 0; for (const x of l) { I.set(x, o); o += x.length; } s.setIndex(new T.BufferAttribute(I, 1)); s.boundingSphere = ball; return s; };
    geo[who] = { near: shape([L.near[0]]), far: shape([L.far[0]]), ...(L.near[1] && { nearLine: shape(L.near), farLine: shape(L.far) }) };
  }
  const w = paint.width, layers = paint.height / w, D = new Uint8Array(w * w * layers * 4); for (let i = 0; i < w * w * layers; i++) { D[i * 4] = paint.data[i * 4]; D[i * 4 + 1] = lean.data[i * 4]; D[i * 4 + 2] = lean.data[i * 4 + 1]; D[i * 4 + 3] = 255; }
  const pics = new T.DataArrayTexture(D, w, w, layers); pics.wrapS = pics.wrapT = T.RepeatWrapping; pics.magFilter = T.LinearFilter; pics.minFilter = T.LinearMipmapLinearFilter; pics.generateMipmaps = true; pics.anisotropy = 4; pics.needsUpdate = true; const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
  return { geo, pics, white, K };
}
export const creatureKit = () => kit ||= load();
// Nell's paint (castPaint) as the villagers wear it. Pictures 0 .. 4 = knitting, yarn, felt, velvet, linen; 5 = buttons and pin heads that shine, 6 = gold.
const MOST = 16;
function paint(k, dyes, colors) {
  const m = new T.MeshToonMaterial({ map: k.white, normalMap: k.white, side: T.DoubleSide }), pal = Array.from({ length: MOST }, (_, i) => new T.Color(colors[dyes[i]] || '#ffffff')); m.userData.palette = pal;
  m.onBeforeCompile = s => {
    s.uniforms.kitPal = { value: pal }; s.uniforms.kitPics = { value: k.pics };
    s.vertexShader = 'attribute vec4 kit; flat varying vec2 vKit; varying float vKitAo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKit = kit.yz; vKitAo = kit.x / 255.;');
    s.fragmentShader = `uniform vec3 kitPal[${MOST}]; uniform mediump sampler2DArray kitPics; flat varying vec2 vKit; varying float vKitAo; vec3 kitInk; vec4 kitPic;\n` + s.fragmentShader
      .replace('#include <map_fragment>', 'kitPic = vKit.x > 4.5 ? vec4(1., .5, .5, 1.) : texture(kitPics, vec3(vMapUv, vKit.x)); kitInk = kitPal[int(vKit.y + .5)] * pow(kitPic.r, 1.8) * vKitAo; if (vKit.x < 1.5) kitInk *= 1. - .34 * smoothstep(.25, .85, length(kitPic.gb * 2. - 1.)); diffuseColor.rgb = kitInk;')
      .replace('#include <normal_fragment_maps>', 'vec3 kitFlat = normal; if (vKit.x < 4.5) { float lean = smoothstep(.04, .5, abs(dot(normal, normalize(vViewPosition)))); vec3 kn = vec3((kitPic.gb * 2. - 1.) * vec2(1., -1.) * lean, 0.); kn.z = sqrt(max(.05, 1. - dot(kn.xy, kn.xy))); normal = normalize(tbn * kn); }')
      .replace('#include <opaque_fragment>', 'normal = kitFlat;\n#include <opaque_fragment>')          // the warm edge of light asks the shape, not every single stitch
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance *= kitInk;
        #if NUM_DIR_LIGHTS > 0
        if (vKit.x > 4.5) { float hi = dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))); totalEmissiveRadiance += directionalLights[0].color * (vKit.x > 5.5 ? kitInk * .5 : vec3(.05)) * (smoothstep(.86, 1., hi) * .35 + smoothstep(.982, .992, hi)) * vKitAo; }
        #endif`);
  };
  m.customProgramCacheKey = () => 'buttonCreatures'; castPaint(m, 'buttonCreatures'); const cast = m.onBeforeCompile; m.onBeforeCompile = (x, r) => { cast.call(m, x, r); x.fragmentShader = x.fragmentShader.replace('castRim * (', 'castRim * (.55 * vKitAo * vKitAo) * ('); }; m.name = 'buttonCreatures'; return m;          // less of the warm edge of light, or fat yarn gets gray outlines
}

// ---- one of them ---------------------------------------------------------------------------------------------------------
const EYE = new T.Vector3();
function creature(k, v) {
  const W = k.K.who[v.who], geo = k.geo[v.who], colors = { ...W.colors, ...COATS[v.who]?.[v.coat || ''], ...v.colors }, mat = paint(k, W.dyes, colors), rig = new Rig(W.bones), root = new T.Group(), mesh = new T.SkinnedMesh(geo.near, mat), size = v.size || 1; let light = false, line = false;
  mesh.bindMode = T.DetachedBindMode; mesh.bind(new T.Skeleton(rig.bones, rig.back), new T.Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = geo.near.boundingSphere; mesh.scale.setScalar(size); root.add(mesh); mesh.name = root.name = 'button ' + v.who;
  const me = { who: v.who, root, mesh, rig, size, kit: W, speed: 0, doing: 'stand', since: 0 /* seconds in this move */, far: null /* true or false = keep him in the light or the full version */, tall: W.high[1] * size, seen: null, hurt: 0,
    play(n) { if (!me.moves.includes(n)) n = 'stand'; if (n !== me.doing) { me.was = me.doing; me.doing = n; me.since = 0; me.begin?.(n); } return me; },
    look(x, y, z) { me.seen = x === undefined ? null : (me.seen || new T.Vector3()).set(x, y, z); return me; }, flinch() { me.hurt = 1; return me; },
    dye(c) { Object.assign(colors, c); W.dyes.forEach((d, i) => mat.userData.palette[i].set(colors[d])); return me; }, at: n => new T.Matrix4().copy(rig.W[rig.of[n]]).premultiply(mesh.matrixWorld),
    wide(y) { mesh.frustumCulled = !y; }, thread(y) { line = y; },          // wide = a part of him is somewhere else (pins, the loop), draw him always. thread = with the Snarl's line
    update(dt) {
      dt = Math.min(dt, .1); me.since += dt; root.updateMatrixWorld(true); const d = EYE.setFromMatrixPosition(root.matrixWorld).distanceTo(camera.position); light = me.far ?? (light ? d > KIT.near - 1 : d > KIT.near); const g = geo[(light ? 'far' : 'near') + (line ? 'Line' : '')]; if (mesh.geometry !== g) mesh.geometry = g;
      me.hurt = Math.max(0, me.hurt - dt * 2.6); rig.rest(); me.move(dt); rig.solve(me.later);
    },
    dispose() { root.removeFromParent(); mat.dispose(); mesh.skeleton.dispose(); },
  };
  HOW[v.who](me, v); return me;
}
export async function createCreatures({ scene, who }) {
  const k = await creatureKit(), put = v => { const m = creature(k, v); m.root.position.set(v.at?.[0] || 0, v.y || 0, v.at?.[1] || 0); m.root.rotation.y = v.face || 0; scene.add(m.root); m.play(v.do || 'stand'); m.update(0); return m; };
  const list = who.map(put); return { list, add(v) { const m = put(v); list.push(m); return m; }, update(dt) { for (const m of list) m.update(dt); }, dispose() { for (const m of list) m.dispose(); } };
}
