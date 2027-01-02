// THE BUTTON CASTLE: the king's tower of stacked buttons, towers of thread, quilted walls with real buttons on them, a tent gate, a bridge, pennants in the wind, and a zipper door that opens. Looks and walls only.
//   const castle = await createButtonCastle({ scene, at: [x, z], y, face })      castle.update(dt) every frame      castle.night(0 .. 1)      castle.dispose()      plan = another layout (CASTLE in js/data/buttonCastle.js)
//   castle.door.open() / .shut()   .at = 0 .. 1   .moving      castle.walls() = what nobody walks through, for land.solids (boxes and circles, `door: true` = only while it is shut)      castle.deckAt(x, z) = how high the bridge is there, or null
//   createButtonPieces({ scene, things }) = only pieces, each where its line says (the one-by-one view, a needle in a hill)
// Everything of one kind is ONE drawing and all of it shares one paint. Pieces, places, colors: js/data/buttonCastle.js. How the kit was made: docs/BUTTONCASTLE.md
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera } from '../core.js'; import { castPaint } from '../looks/castPaint.js'; import { doorShape } from './zipDoor.js'; import { pullEase, zip } from './zipSound.js';
import { CASTLE, CASTLE_KIT as KIT, DYE, DYES, GLOW, KING, KNOBS, OWN } from '../data/buttonCastle.js';

// ---- the kit, loaded once ---------------------------------------------------------------------------------------------
let kit = null; const ROWS = 64;
async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); }
// Another kit of the same make (the harbor) brings its own book: { KIT, DYE, DYES, OWN, GROW, WAVE, name, rim }
export async function loadKit(book) {
  const { KIT, DYES } = book;
  const [g, paint, lean] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(KIT.folder + '.glb'), pixels(KIT.folder + '_paint.webp'), pixels(KIT.folder + '_lean.webp')]); let mesh; g.scene.traverse(o => { if (o.isMesh) mesh = o; });
  const { near, far, kit: K } = { ...mesh.parent?.userData, ...mesh.userData }, A = mesh.geometry.attributes, index = mesh.geometry.index.array, cut = R => Object.fromEntries(Object.entries(R).map(([name, [from, n]]) => {
    const to = new Map(), I = new Uint16Array(n), fit = K.fit[name]; for (let i = 0; i < n; i++) { const v = index[from + i]; let k = to.get(v); if (k === undefined) to.set(v, k = to.size); I[i] = k; } const m = to.size, P = new Float32Array(m * 3), N = new Int8Array(m * 4), U = new Float32Array(m * 2), Q = new Uint8Array(m * 4);
    for (const [v, k] of to) { for (let c = 0; c < 3; c++) { P[k * 3 + c] = fit.at[c] + A.position.getComponent(v, c) * fit.size; N[k * 4 + c] = A.normal.getComponent(v, c) * 127; } for (let c = 0; c < 4; c++) Q[k * 4 + c] = A._kit.getComponent(v, c); for (let c = 0; c < 2; c++) U[k * 2 + c] = A.uv.getComponent(v, c) * K.uv.over[c] - K.uv.add[c]; } return [name, { I, P, N, U, Q }];
  }));
  const w = paint.width, layers = paint.height / w, D = new Uint8Array(w * w * layers * 4); for (let i = 0; i < w * w * layers; i++) { D[i * 4] = paint.data[i * 4]; D[i * 4 + 1] = lean.data[i * 4]; D[i * 4 + 2] = lean.data[i * 4 + 1]; D[i * 4 + 3] = 255; }
  const pics = new T.DataArrayTexture(D, w, w, layers); pics.wrapS = pics.wrapT = T.RepeatWrapping; pics.magFilter = T.LinearFilter; pics.minFilter = T.LinearMipmapLinearFilter; pics.generateMipmaps = true; pics.anisotropy = 4; pics.needsUpdate = true;
  const names = [...new Set([...K.dyes, ...Object.keys(DYES)])], dyed = new Uint8Array(names.length * ROWS * 4), table = new T.DataTexture(dyed, names.length, ROWS); table.needsUpdate = true;          // every mix of colors is a row
  const k = { near: cut(near), far: cut(far), K, pics, names, dyed, table, rows: new Map(), time: { value: 0 }, night: { value: 0 } }, bit = p => ({ I: p.I, P: p.P, U: p.U, N: Float32Array.from({ length: p.P.length }, (_, i) => p.N[Math.floor(i / 3) * 4 + i % 3] / 127), Q: Uint8Array.from({ length: p.P.length }, (_, i) => p.Q[Math.floor(i / 3) * 4 + i % 3]) });
  k.book = book; k.paint = paintOf(k); k.shadow = shadowOf(k); if (!k.far.doorTooth) return k; const bits = { tooth: bit(k.far.doorTooth), slider: bit(k.near.doorSlider), tab: bit(k.near.tab) }; k.king = { near: doorShape(bits, true, KING), far: doorShape(bits, false, KING) }; return k;
}
export const castleKit = () => kit ||= loadKit({ KIT, DYE, DYES, OWN, GROW, WAVE, name: 'buttonCastle' });
const col = new T.Color(), rgb = {}, DEEP = [.17, .06, .20], PALE = [1, .95, .84];          // darker goes toward plum, lighter toward cream, so no color turns loud
export function rowOf(k, colors = {}) { const { DYE, DYES, OWN } = k.book;          // -> which row of the table these colors are
  const key = JSON.stringify(colors); if (k.rows.has(key)) return k.rows.get(key); const row = k.rows.size; if (row >= ROWS) { console.warn('buttonCastle: more than', ROWS, 'mixes of colors'); return 0; } k.rows.set(key, row);
  k.names.forEach((n, i) => { const [role, by = 0] = [].concat(DYES[n] || '#ff00ff'), own = colors[role] || OWN[role] || role; col.set(own[0] === '#' ? own : DYE[own]).getRGB(rgb, T.SRGBColorSpace); const to = by < 0 ? DEEP : PALE, f = Math.abs(by) * 2, o = (row * k.names.length + i) * 4; k.dyed[o] = (rgb.r + (to[0] - rgb.r) * f) * 255; k.dyed[o + 1] = (rgb.g + (to[1] - rgb.g) * f) * 255; k.dyed[o + 2] = (rgb.b + (to[2] - rgb.b) * f) * 255; k.dyed[o + 3] = 255; });
  k.table.needsUpdate = true; return row;
}
// look = [row of colors, how many meters of thread more than the kit's tall tower, where its flag is in the wind]. cloth = [shade, which cloth (8 more = in the light of the hall), dye, how far out on a pennant]
const [FROM, LONG] = KIT.wound, GROW = `if (look.y != 0.) transformed.y += look.y * clamp((transformed.y - ${FROM.toFixed(2)}) / ${LONG.toFixed(2)}, 0., 1.);
  if (cloth.w > .5) { float u = cloth.w / 255., a = u * 6.5 - kitTime * 4.2 + look.z; transformed.z += (sin(a) * .62 + .18 * sin(a * 2.3 + look.z)) * pow(u, .85); transformed.y += .16 * u * sin(a * .8 + 1.) - .55 * u * u; transformed.x -= .5 * u * u; }`;
const WAVE = 'if (cloth.w > .5) { float u = cloth.w / 255., a = u * 6.5 - kitTime * 4.2 + look.z, side = sign(objectNormal.z); objectNormal = normalize(vec3(-(cos(a) * .62 + .41 * cos(a * 2.3 + look.z)) * pow(u, .85) * 1.05 * side, 0., side)); }';
function paintOf(k) { const { GROW, WAVE, name } = k.book;
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; const m = new T.MeshToonMaterial({ map: white, normalMap: white, side: T.DoubleSide }), glow = new T.Color(GLOW);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kitPics: { value: k.pics }, kitDyes: { value: k.table }, kitTime: k.time, kitNight: k.night, kitGlow: { value: glow } });
    s.vertexShader = 'attribute vec4 cloth; attribute vec3 look; uniform highp sampler2D kitDyes; uniform float kitTime; flat varying float vLayer; flat varying float vIn; varying float vKitAo; varying vec3 vTint;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + WAVE).replace('#include <begin_vertex>', `#include <begin_vertex>
      vIn = step(7.5, cloth.y); vLayer = cloth.y - 8. * vIn; vKitAo = cloth.x / 255.; vTint = pow(texelFetch(kitDyes, ivec2(int(cloth.z + .5), int(look.x + .5)), 0).rgb, vec3(2.2)); ${GROW}`);
    s.fragmentShader = 'uniform mediump sampler2DArray kitPics; uniform float kitNight; uniform vec3 kitGlow; flat varying float vLayer; flat varying float vIn; varying float vKitAo; varying vec3 vTint; vec3 kitInk; vec4 kitPic;\n' + s.fragmentShader
      .replace('#include <map_fragment>', 'kitPic = texture(kitPics, vec3(vMapUv, min(vLayer, 4.))); kitInk = vTint * pow(kitPic.r, 2.) * vKitAo; if (vLayer < 2.5) kitInk *= 1. - .42 * smoothstep(.25, .85, length(kitPic.gb * 2. - 1.)); diffuseColor.rgb = kitInk;')
      .replace('#include <normal_fragment_maps>', 'vec3 kitFlat = normal; { float lean = (vLayer > 3.5 ? .3 : 1.) * smoothstep(.04, .5, abs(dot(normal, normalize(vViewPosition)))); vec3 kn = vec3((kitPic.gb * 2. - 1.) * vec2(1., -1.) * lean, 0.); kn.z = sqrt(max(.05, 1. - dot(kn.xy, kn.xy))); normal = normalize(tbn * kn); }')
      .replace('#include <opaque_fragment>', 'normal = kitFlat;\n#include <opaque_fragment>')          // the warm edge of light asks the shape, not every single stitch
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance *= kitInk * (1. - .75 * kitNight);
        if (vIn > .5) totalEmissiveRadiance += kitInk * vec3(1., .76, .5) * (.5 + .4 * kitNight);          // the hall is warm
        if (vLayer > 6.5) totalEmissiveRadiance += kitGlow * mix(.16, .68, kitNight) * (.45 + .55 * vKitAo);
        #if NUM_DIR_LIGHTS > 0
        if (vLayer > 3.5) { float hi = dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))), brass = step(4.5, vLayer) * step(vLayer, 5.5); totalEmissiveRadiance += directionalLights[0].color * mix(vec3(.10), vTint * .55, brass) * (smoothstep(.86, 1., hi) * .5 + smoothstep(.975, .99, hi)) * vKitAo; }
        #endif`);
  };
  m.customProgramCacheKey = () => name; castPaint(m, name); if (k.book.rim) { const cast = m.onBeforeCompile; m.onBeforeCompile = (x, r) => { cast.call(m, x, r); x.fragmentShader = x.fragmentShader.replace('castRim * (', `castRim * (${k.book.rim.toFixed(2)} * vKitAo * vKitAo) * (`); }; }          // as in the forest: less of the warm edge of light, or fat braids get gray outlines
  m.emissive.setScalar(.14); m.name = name; return m;
}
function shadowOf(k) { const { GROW, name } = k.book, m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.kitTime = k.time; s.vertexShader = 'attribute vec4 cloth; attribute vec3 look; uniform float kitTime;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GROW); }; m.customProgramCacheKey = () => name + 'Shadow'; return m; }          // higher towers and waving flags throw the right shadow
export function shapeOf({ I, P, N, U, Q }, looks) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('cloth', new T.BufferAttribute(Q, 4)); g.setIndex(new T.BufferAttribute(I, 1)); g.setAttribute('look', looks); return g; }
export const single = (k, shape, row = 0, name = '') => { const m = new T.InstancedMesh(shapeOf(shape, new T.InstancedBufferAttribute(new Float32Array([row, 0, 0]), 3)), k.paint, 1); m.setMatrixAt(0, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = k.shadow; m.name = name; return m; };          // one thing by itself in the same paint

// ---- what stands where --------------------------------------------------------------------------------------------------
function dice(s) { let a = s * 7919 + 13; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function wallButtons(w, gate, first = 0) {          // the real buttons on a wall, on both sides, where its seams cross
  const out = [], c = Math.cos(w.face || 0), s = Math.sin(w.face || 0); for (const side of [1, -1]) [-3.75, -1.25, 1.25, 3.75].forEach((x, i) => { if (gate && Math.abs(x) < 2) return; for (const [j, y] of [.95, 2.87].entries()) { const u = x * (w.wide || 1), d = side * .91; out.push({ piece: 'knob', at: [w.at[0] + u * c + d * s, w.at[1] - u * s + d * c], y: (w.y || 0) + y, face: (w.face || 0) + (side < 0 ? Math.PI : 0), colors: KNOBS[(i + j * 2 + first + (side < 0 ? 1 : 0)) % KNOBS.length] }); } }); return out;
}
export function castlePlan(C = CASTLE) {
  const out = [], r = dice(5), put = (piece, x, z, more = {}) => { const p = { piece, at: [x, z], face: 0, ...more }; out.push(p); return p; }, fly = (p, size) => put('flag', ...p.at, { y: ((KIT.top[p.piece] + (p.high ? p.high - KIT.wound[2] : 0)) * (p.size || 1)) + (p.y || 0), size, face: C.wind + (r() - .5) * .3, phase: r() * 6.28 });
  if (C.keep) fly(put('keep', 0, 0, C.keep), 1.15); if (C.keep) put('nook', 0, 0, { hall: true }); for (const [x, z, m] of C.tall) fly(put('tall', x, z, { y: -.14, ...m }), .85); for (const [x, z, m] of C.small) fly(put('small', x, z, m), .6);
  let n = 0; for (const [x, z, m] of C.walls) out.push(...wallButtons(put('wall', x, z, m), false, n++)); for (const [x, z, m] of C.gates) out.push(...wallButtons(put('gate', x, z, m), true, n++)); for (let i = 0; i < C.spans; i++) put('bridge', 0, C.start + KIT.span * (i + .5), { y: -KIT.deck, face: Math.PI / 2 }); const round = out.filter(p => p.piece === 'small' || p.piece === 'tall' || p.piece === 'keep').map(p => [...p.at, { small: 1.9, tall: 2.8, keep: 7.1 }[p.piece] * (p.size || 1)]); return out.filter(p => p.piece !== 'knob' || round.every(([x, z, r]) => Math.hypot(p.at[0] - x, p.at[1] - z) > r + .3));          // no button half inside a tower
}
// For land.solids. The keep is a ring of boxes with a way in, so one can stand in the hall behind the door.
export function castleWalls(plan, [X, Z] = [0, 0], turn = 0, Y = 0) {
  const out = [], C = Math.cos(turn), S = Math.sin(turn), put = (x, z, more) => { const p = { x: X + x * C + z * S, z: Z + z * C - x * S, ...more }; if ('w' in p) p.yaw = (p.yaw || 0) + turn; out.push(p); };
  for (const p of plan) {
    const s = p.size || 1, [x, z] = p.at, c = Math.cos(p.face || 0), d = Math.sin(p.face || 0), on = (u, w, more) => put(x + u * c + w * d, z + w * c - u * d, { yaw: p.face || 0, ...more });
    if (p.piece === 'small') put(x, z, { r: 1.82 * s, high: 11 * s }); if (p.piece === 'tall') { put(x, z, { r: 2.8 * s, high: .75 * s }); put(x, z, { r: 2.3 * s, high: (p.high || 22) * s }); } if (p.piece === 'wall') on(0, 0, { w: KIT.wall * (p.wide || 1), d: 2, high: 3.84 }); if (p.piece === 'gate') for (const k of [1, -1]) on(k * (5 + KIT.gap.clear) / 2, 0, { w: 5 - KIT.gap.clear, d: 2, high: 3.84 });
    if (p.piece === 'bridge') { for (const k of [1, -1]) on(0, k * 1.83, { w: KIT.span, d: .34, high: 1, rail: true }); for (const k of [1, -1]) on(k * 5.75, 0, { w: .9, d: 4, high: 0, foot: true }); }
    if (p.piece === 'keep') { for (let i = 2; i < 15; i++) { const a = i * Math.PI / 8; on(Math.sin(a) * 6.1, Math.cos(a) * 6.1, { yaw: (p.face || 0) + a, w: 2.84, d: 1.9, high: 37 }); } for (const k of [1, -1]) { on(k * 1.95, 4.95, { w: 1.3, d: 3.9, high: 37 }); on(k * 3.15, 4.6, { w: 1.7, d: 3.3, high: 37 }); } on(0, 1.55, { w: 6, d: 1.3, high: 37 }); on(0, 6.15, { w: 3, d: .9, high: 5, door: true }); }
  } return out;
}

// ---- the king's door ------------------------------------------------------------------------------------------------------
const EYE = new T.Vector3();
function kingDoor(k, root, sound) {
  const make = S => { const n = S.corners, Q = new Uint8Array(n * 4); for (const p of S.parts) { const d = k.names.indexOf(p.dye); for (let i = p.from; i < p.to; i++) if (d >= 0) Q.set([p.ao * 255, p.layer, d, 0], i * 4); else Q.set(S.dyeOf(i), i * 4); } const shape = { I: new Uint16Array(S.index), P: new Float32Array(n * 3), N: new Int8Array(n * 4), U: new Float32Array(S.uv), Q }; S.pose(shape.P, shape.N, 0); const m = single(k, shape, 0, 'kingDoor'); m.position.set(0, 0, KING.at); m.scale.setScalar(KING.size); root.add(m); return m; };
  const near = make(k.king.near), far = make(k.king.far), P = near.geometry.attributes.position, N = near.geometry.attributes.normal; P.setUsage(T.DynamicDrawUsage); N.setUsage(T.DynamicDrawUsage); far.castShadow = false;
  let run = 1, from = 0, to = 0, swing = 0, push = 0, t = 0, drawn = 0, tab = 0; const go = want => { if (want === to) return me; from = me.at; to = want; run = 0; if (sound) { const d = EYE.setFromMatrixPosition(near.matrixWorld).distanceTo(camera.position); zip(want ? 'open' : 'shut', +(KING.slow[want ? 'open' : 'shut'] * Math.max(.35, Math.abs(to - from))).toFixed(1), Math.min(1, 9 / Math.max(5, d)) ** 1.3, KING.deep); } return me; };
  const me = { at: 0, get moving() { return run < 1; }, get wanted() { return to; }, get swing() { return swing; }, open: () => go(1), shut: () => go(0), set(x) { run = 1; from = to = me.at = x; return me; },
    update(dt, light) { if (run < 1) { run = Math.min(1, run + dt / (KING.slow[to > from ? 'open' : 'shut'] * Math.max(.35, Math.abs(to - from)))); me.at = from + (to - from) * pullEase(run); } const fast = run < 1 ? 4 * run * (1 - run) : 0, d = Math.min(dt, .04); t += dt; push += (fast * 20 * Math.max(0, Math.sin(t * 11)) - 42 * swing - 4 * push) * d; swing += push * d; if (swing < 0) { swing = 0; push *= -.35; } if (!fast && swing < .006 && Math.abs(push) < .06) swing = push = 0; if (me.at !== drawn || swing !== tab) { k.king.near.pose(P.array, N.array, drawn = me.at, tab = swing); P.needsUpdate = N.needsUpdate = true; } far.visible = light && me.at === 0; near.visible = !far.visible; } };
  return me;
}

// ---- pieces, as many as one likes -------------------------------------------------------------------------------------------
const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(), cone = new T.Frustum(), ball = new T.Sphere();
export async function createButtonPieces({ scene, things, at = [0, 0], y = 0, face = 0, from = castleKit() }) {
  const k = await from, { KIT } = k.book, root = new T.Group(), lots = new Map(); root.name = 'buttonCastle'; root.position.set(at[0], y, at[1]); root.rotation.y = face; scene.add(root); root.updateMatrixWorld(true);
  for (const p of things) { const s = p.size || 1, B = k.K.boxes[p.piece], grow = p.high ? p.high - KIT.wound[2] : 0; e.set(p.tilt?.[0] || 0, p.face || 0, p.tilt?.[1] || 0, 'YXZ'); M.compose(v.set(p.at[0], p.y || 0, p.at[1]), q.setFromEuler(e), one.set(s * (p.wide || 1), s, s)); const mid = v.set((B[0][0] + B[1][0]) / 2, (B[0][1] + B[1][1] + grow) / 2, (B[0][2] + B[1][2]) / 2).applyMatrix4(M).applyMatrix4(root.matrixWorld), r = Math.hypot(...[0, 1, 2].map(c => (B[1][c] - B[0][c] + (c === 1 ? grow : 0)) / 2)) * s * (p.wide || 1); (lots.get(p.piece) || lots.set(p.piece, []).get(p.piece)).push({ m: M.clone(), row: rowOf(k, p.colors), grow, phase: p.phase || 0, hall: p.hall, x: mid.x, y: mid.y, z: mid.z, r, near: KIT.near[p.piece], far: undefined }); }
  const meshes = []; for (const [piece, all] of lots) for (const light of [false, true]) { const looks = new T.InstancedBufferAttribute(new Float32Array(all.length * 3), 3), mesh = new T.InstancedMesh(shapeOf((light ? k.far : k.near)[piece], looks), k.paint, all.length); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = !KIT.still.includes(piece) && piece !== 'nook'; mesh.receiveShadow = true; mesh.customDepthMaterial = k.shadow; mesh.name = piece + (light ? 'Light' : ''); root.add(mesh); meshes.push({ mesh, looks, all, light }); }
  const was = new T.Matrix4(); let t = 0, hall = true; was.elements[0] = 9;
  function sort() {          // near or far version, and nothing that is out of sight (with room for the shadow it throws)
    camera.updateMatrixWorld(); M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); let off = 0; for (let i = 0; i < 16; i++) off = Math.max(off, Math.abs(M.elements[i] - was.elements[i]) / (i > 11 ? 8 : 1)); if (off < .02) return; was.copy(M); cone.setFromProjectionMatrix(M); const c = camera.position;
    for (const all of lots.values()) for (const o of all) { const d = Math.hypot(o.x - c.x, Math.max(0, Math.abs(o.y - c.y) - o.r), o.z - c.z); o.far = me.light ?? (o.far ? d > o.near - 2 : d > o.near); ball.center.set(o.x, o.y, o.z); ball.radius = o.r * 1.5 + 2; o.seen = (!o.hall || hall) && cone.intersectsSphere(ball); }
    for (const { mesh, looks, all, light } of meshes) { let n = 0; for (const o of all) if (o.seen && o.far === light) { o.m.toArray(mesh.instanceMatrix.array, n * 16); looks.array[n * 3] = o.row; looks.array[n * 3 + 1] = o.grow; looks.array[n * 3 + 2] = o.phase; n++; } mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = looks.needsUpdate = true; }
  }
  const me = { root, kit: k, things, light: null /* true or false = all of them light or full */, again() { was.elements[0] = 9; }, hall(x) { if (x !== hall) { hall = x; me.again(); } }, night(x) { k.night.value = x; }, update(dt = 0) { t += dt; k.time.value = t; sort(); }, dispose() { root.removeFromParent(); for (const { mesh } of meshes) { mesh.geometry.dispose(); mesh.dispose(); } } }; return me;
}
export async function createButtonCastle({ scene, at = [0, 0], y = 0, face = 0, plan = CASTLE, sound = true }) {
  const things = castlePlan(plan), all = await createButtonPieces({ scene, things, at, y, face }), door = plan.keep ? kingDoor(all.kit, all.root, sound) : null, solids = castleWalls(things, at, face, y), c = Math.cos(face), s = Math.sin(face), base = all.update, gone = all.dispose;
  return Object.assign(all, { plan, door, walls: () => solids.filter(w => !w.door || door.at < .9), deckAt(x, z) { const dx = x - at[0], dz = z - at[1], u = dx * c - dz * s, w = dz * c + dx * s; return Math.abs(u) < 2 && w > plan.start && w < plan.start + plan.spans * KIT.span ? y : null; },
    update(dt = 0) { if (door) { const d = EYE.setFromMatrixPosition(all.root.matrixWorld).distanceTo(camera.position); door.update(dt, d > 46); all.hall(door.at > 0); } base(dt); }, dispose() { gone(); all.root.traverse(o => { if (o.name === 'kingDoor') o.geometry.dispose(); }); } });
}
