// BUTTON FOREST: trees of cord with lace for leaves, pincushion mushrooms, yarn moss, ferns, flowers, chain vines, a knitted path. Looks and walls only.
//   const wood = await createButtonForest({ scene, plants: [{ ...mixPlant('giant', 7), at: [x, z], y: ground, face: 1 }], heightAt })      wood.update(dt) every frame      wood.dispose()
//   plantWalls(plant) = what nobody walks through, for land.solids      wood.add(await buttonPath({ points: [[x, z], ...], wide: 3.4, heightAt })) = the path      buttonGround(size, heightAt) = knitted ground
// Everything of one kind is ONE drawing, however many there are, and all of it shares one paint. Kinds, colors, sizes: js/data/buttonForest.js. How the kit was made: docs/BUTTONFOREST.md
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera } from '../core.js'; import { castPaint } from '../looks/castPaint.js';
import { CAPS, DYES, FOREST_KIT as KIT, MOSSES, OWN, PETALS, SIZES, TREES, YARN } from '../data/buttonForest.js';

// ---- which plant ------------------------------------------------------------------------------------------------------
function dice(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const often = (list, r) => { let x = r() * list.reduce((a, l) => a + l[0], 0); return list.find(l => (x -= l[0]) < 0) || list[0]; };
export function mixPlant(kind, seed) {
  const r = dice(seed * 31 + kind.length * 7919), one = l => l[Math.floor(r() * l.length)], [a, b] = SIZES[kind], p = { kind, size: +(a + r() * (b - a)).toFixed(3), face: +(r() * 6.283).toFixed(2), colors: {} }, K = KIT.plants[kind];
  if (K.tops) { const [, main, beside, second] = often(TREES[kind], r); p.color = main; p.tops = K.tops.map((t, i) => { const other = i < K.tops.length - 1 && r() < .3; return { shape: one(KIT.shapes), turn: +(r() * 6.283).toFixed(2), wide: +(.95 + r() * .14).toFixed(2), high: +(.9 + r() * .3).toFixed(2), Leaf: other ? one(beside) : main, Second: r() < .8 ? second : main }; }); p.vines = K.vines.filter(() => r() < .6).map(() => +(.6 + r() * .5).toFixed(2)); }
  if (kind.startsWith('shroom')) p.colors.Cap = p.color = often(CAPS, r)[1]; if (kind === 'flowers') p.colors = one(PETALS); if (kind === 'moss') p.colors.Moss = one(MOSSES); return p;
}
export function plantWalls(p) { const s = p.size || 1, c = Math.cos(p.face || 0), d = Math.sin(p.face || 0); return (KIT.plants[p.kind].solid || []).map(([x, z, r, high]) => ({ x: p.at[0] + (x * c + z * d) * s, z: p.at[1] + (z * c - x * d) * s, r: r * s, high: high * s })); }

// ---- the kit, loaded once ---------------------------------------------------------------------------------------------
let kit = null; const ROWS = 256;
async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); }
const red = (im, size) => { const d = new Uint8Array(size); for (let i = 0; i < size; i++) d[i] = im.data[i * 4]; return d; };
async function load() {
  const [g, paint, lean, lace] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(KIT.folder + '.glb'), ...['_paint', '_lean', '_lace'].map(n => pixels(KIT.folder + n + '.webp'))]); let mesh; g.scene.traverse(o => { if (o.isMesh) mesh = o; });
  const { near, far, kit: K } = { ...mesh.parent?.userData, ...mesh.userData }, A = mesh.geometry.attributes, index = mesh.geometry.index.array, cut = R => Object.fromEntries(Object.entries(R).map(([name, [from, n]]) => {
    const to = new Map(), I = new Uint16Array(n), fit = K.fit[name]; for (let i = 0; i < n; i++) { const v = index[from + i]; let k = to.get(v); if (k === undefined) to.set(v, k = to.size); I[i] = k; } const m = to.size, P = new Float32Array(m * 3), N = new Int8Array(m * 4), U = new Float32Array(m * 2), Q = new Uint8Array(m * 4);
    for (const [v, k] of to) { for (let c = 0; c < 3; c++) { P[k * 3 + c] = fit.at[c] + A.position.getComponent(v, c) * fit.size; N[k * 4 + c] = A.normal.getComponent(v, c) * 127; } for (let c = 0; c < 4; c++) Q[k * 4 + c] = A._kit.getComponent(v, c); for (let c = 0; c < 2; c++) U[k * 2 + c] = A.uv.getComponent(v, c) * K.uv.over[c] - K.uv.add[c]; } return [name, { I, P, N, U, Q }];
  }));
  const w = paint.width, layers = K.layers.length, D = new Uint8Array(w * w * layers * 4); for (let i = 0; i < w * w * layers; i++) { D[i * 4] = paint.data[i * 4]; D[i * 4 + 1] = lean.data[i * 4]; D[i * 4 + 2] = lean.data[i * 4 + 1]; D[i * 4 + 3] = 255; }
  const soft = (t, wrap) => { t.wrapS = t.wrapT = wrap; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }, pics = soft(new T.DataArrayTexture(D, w, w, layers), T.RepeatWrapping), holes = soft(new T.DataTexture(red(lace, lace.width * lace.height), lace.width, lace.height, T.RedFormat), T.ClampToEdgeWrapping);
  const names = [...new Set([...K.dyes, ...Object.keys(DYES)])], dyed = new Uint8Array(names.length * 2 * ROWS * 4), table = new T.DataTexture(dyed, names.length * 2, ROWS); table.needsUpdate = true;          // every mix of colors is a row: each dye's dark side, then its light side
  const k = { near: cut(near), far: cut(far), K, pics, holes, names, dyed, table, rows: new Map(), time: { value: 0 } }; k.paint = paintOf(k); k.shadow = shadowOf(k); return k;
}
export const forestKit = () => kit ||= load();
const col = new T.Color(), rgb = {}, DEEP = [.10, .05, .22], PALE = [1, .95, .82], pair = y => Array.isArray(y) ? y : YARN[y];
function rowOf(k, colors = {}) {          // -> which row of the table these colors are
  const key = JSON.stringify(colors); if (k.rows.has(key)) return k.rows.get(key); const row = k.rows.size; if (row >= ROWS) { console.warn('buttonForest: more than', ROWS, 'mixes of colors'); return 0; } k.rows.set(key, row);
  k.names.forEach((n, i) => { const d = DYES[n] || ['#ff00ff', '#ff00ff'], by = typeof d[1] === 'number' ? d[1] : 0, what = by ? d[0] : d, own = typeof what === 'string' && (colors[what] || OWN[what]), two = pair(own || what); two.forEach((c, j) => { col.set(c).getRGB(rgb, T.SRGBColorSpace); const to = by < 0 ? DEEP : PALE, f = Math.abs(by), o = (row * k.names.length * 2 + i * 2 + j) * 4; k.dyed[o] = (rgb.r + (to[0] - rgb.r) * f) * 255; k.dyed[o + 1] = (rgb.g + (to[1] - rgb.g) * f) * 255; k.dyed[o + 2] = (rgb.b + (to[2] - rgb.b) * f) * 255; k.dyed[o + 3] = 255; }); });
  k.table.needsUpdate = true; return row;
}
// Everything moves a little in the wind, what is farther from where it holds on moves more. look = [row of colors, how much it sways]
const SWAY = 'vec3 at = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float swing = look.y * abs(transformed.y); transformed.x += swing * (sin(kitTime * 1.1 + at.x * .7 + transformed.z * .5) + .4 * sin(kitTime * 2.7 + at.z + transformed.x)); transformed.z += swing * .7 * sin(kitTime * .9 + at.z * .6 + transformed.x * .5);';
function paintOf(k) {
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; const m = new T.MeshToonMaterial({ map: white, normalMap: white, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kitPics: { value: k.pics }, kitHoles: { value: k.holes }, kitDyes: { value: k.table }, kitTime: k.time });
    s.vertexShader = 'attribute vec4 cloth; attribute vec2 look; uniform highp sampler2D kitDyes; uniform float kitTime; flat varying float vLayer; varying float vKitAo; varying vec3 vTint;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vLayer = cloth.y; vKitAo = cloth.x / 255.; { int c = int(cloth.z + .5) * 2, r = int(look.x + .5); vTint = pow(mix(texelFetch(kitDyes, ivec2(c, r), 0).rgb, texelFetch(kitDyes, ivec2(c + 1, r), 0).rgb, cloth.w / 255.), vec3(2.2)); } { ${SWAY} }`);
    s.fragmentShader = 'uniform mediump sampler2DArray kitPics; uniform sampler2D kitHoles; flat varying float vLayer; varying float vKitAo; varying vec3 vTint; vec3 kitInk; vec4 kitPic;\n' + s.fragmentShader
      .replace('#include <map_fragment>', `if (vLayer > 3.5) { float far = clamp(log2(max(length(dFdx(vMapUv)), length(dFdy(vMapUv))) * 1024.) / 4., 0., 1.); if (texture2D(kitHoles, vMapUv).r < mix(.5, .34, far)) discard; }          // far away its threads would vanish
        kitPic = texture(kitPics, vec3(vMapUv, vLayer)); kitInk = vTint * pow(kitPic.r, 1.6) * vKitAo; if (vLayer < 2.5) kitInk *= 1. - .40 * smoothstep(.25, .85, length(kitPic.gb * 2. - 1.)); diffuseColor.rgb = kitInk;`)
      .replace('#include <normal_fragment_maps>', 'vec3 kitFlat = normal; { float lean = (vLayer > 2.5 ? .5 : 1.) * smoothstep(.04, .5, abs(dot(normal, normalize(vViewPosition)))); vec3 kn = vec3((kitPic.gb * 2. - 1.) * vec2(1., -1.) * lean, 0.); kn.z = sqrt(max(.05, 1. - dot(kn.xy, kn.xy))); normal = normalize(tbn * kn); }')
      .replace('#include <opaque_fragment>', 'normal = kitFlat;\n#include <opaque_fragment>')
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance *= kitInk;
        #if NUM_DIR_LIGHTS > 0
        if (vLayer > 3.5) totalEmissiveRadiance += kitInk * directionalLights[0].color * .20 * smoothstep(-.1, .8, -dot(kitFlat, directionalLights[0].direction));          // the sun shines through the lace
        if (vLayer > 2.5 && vLayer < 3.5) { float hi = dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))); totalEmissiveRadiance += directionalLights[0].color * .09 * (smoothstep(.90, 1., hi) * .5 + smoothstep(.975, .99, hi)) * vKitAo; }
        #endif`);
  };
  m.customProgramCacheKey = () => 'buttonForest'; castPaint(m, 'buttonForest'); const cast = m.onBeforeCompile; m.onBeforeCompile = (x, r) => { cast.call(m, x, r); x.fragmentShader = x.fragmentShader.replace('castRim * (', 'castRim * (.55 * vKitAo * vKitAo) * ('); };          // in the gaps between two cords the warm edge of light would draw gray lines
  m.emissive.setScalar(.15); m.name = 'buttonForest'; return m;
}
function shadowOf(k) {          // the shadow has the holes of the lace too
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kitHoles: { value: k.holes }, kitTime: k.time }); s.vertexShader = 'attribute vec4 cloth; attribute vec2 look; uniform float kitTime; flat varying float vLayer; varying vec2 vKitUv;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvLayer = cloth.y; vKitUv = uv; { ${SWAY} }`);
    s.fragmentShader = 'uniform sampler2D kitHoles; flat varying float vLayer; varying vec2 vKitUv;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (vLayer > 3.5 && texture2D(kitHoles, vKitUv).r < .4) discard;'); }; m.customProgramCacheKey = () => 'buttonForestShadow'; return m;
}
function shapeOf({ I, P, N, U, Q }, looks) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('cloth', new T.BufferAttribute(Q, 4)); g.setIndex(new T.BufferAttribute(I, 1)); g.setAttribute('look', looks); return g; }

// ---- a whole forest ---------------------------------------------------------------------------------------------------
const M = new T.Matrix4(), M2 = new T.Matrix4(), q = new T.Quaternion(), q2 = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), one = new T.Vector3(), UP = new T.Vector3(0, 1, 0), cone = new T.Frustum(), ball = new T.Sphere();
export async function createButtonForest({ scene, plants }) {
  const k = await forestKit(), root = new T.Group(), lots = new Map(), more = []; root.name = 'buttonForest'; scene.add(root);
  const put = (piece, m, row, sway, high) => { const l = lots.get(piece) || lots.set(piece, []).get(piece), s = Math.hypot(m.elements[0], m.elements[1], m.elements[2]); l.push({ m: m.clone(), row, sway, x: m.elements[12], y: m.elements[13], z: m.elements[14], r: high * s, near: KIT.near[piece], far: undefined }); };
  for (const p of plants) {
    const K = KIT.plants[p.kind], s = p.size || 1; e.set(p.tilt?.[0] || 0, p.face || 0, p.tilt?.[1] || 0, 'YXZ'); M.compose(v.set(p.at[0], p.y || 0, p.at[1]), q.setFromEuler(e), one.set(s * (p.stretch || 1), s * (p.flat || 1), s)); put(p.kind, M, rowOf(k, p.colors), K.tops ? 0 : K.sway || 0, K.tall + (K.tops ? 6 : 2));
    if (p.tops) p.tops.forEach((t, i) => { const [x, y, z, r] = K.tops[i], w = r / KIT.round * t.wide; M2.compose(v.set(x, y - KIT.drop, z), q.setFromAxisAngle(one.set(z, 0, -x).normalize(), KIT.leans * Math.min(1, Math.hypot(x, z) / 5)).multiply(q2.setFromAxisAngle(UP, t.turn)), one.set(w, w * t.high, w)).premultiply(M); put(t.shape, M2, rowOf(k, { Leaf: t.Leaf, Second: t.Second }), K.sway, 9); });
    if (p.vines) p.vines.forEach((h, i) => { const [x, y, z] = K.vines[i]; M2.compose(v.set(x, y, z), q.setFromAxisAngle(UP, i * 2.1 + h * 9), one.set(h, h, h)).premultiply(M); put('vine', M2, rowOf(k, {}), .05, 5); });
  }
  const meshes = []; for (const [piece, all] of lots) for (const light of [false, true]) { const looks = new T.InstancedBufferAttribute(new Float32Array(all.length * 2), 2), mesh = new T.InstancedMesh(shapeOf((light ? k.far : k.near)[piece], looks), k.paint, all.length); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = !KIT.flat.includes(piece); mesh.receiveShadow = true; mesh.customDepthMaterial = k.shadow; mesh.name = piece + (light ? 'Light' : ''); root.add(mesh); meshes.push({ mesh, looks, all, light }); }
  const was = new T.Matrix4(); let t = 0; was.elements[0] = 9;
  function sort() {          // near or far version, and nothing that is out of sight (with room for the shadow it throws)
    camera.updateMatrixWorld(); M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); let off = 0; for (let i = 0; i < 16; i++) off = Math.max(off, Math.abs(M.elements[i] - was.elements[i]) / (i > 11 ? 8 : 1)); if (off < .02) return; was.copy(M); cone.setFromProjectionMatrix(M); const c = camera.position;
    for (const all of lots.values()) for (const o of all) { const d = Math.hypot(o.x - c.x, o.y - c.y, o.z - c.z); o.far = wood.light ?? (o.far ? d > o.near - 2 : d > o.near); ball.center.set(o.x, o.y, o.z); ball.radius = o.r * 1.6 + 2; o.seen = cone.intersectsSphere(ball); }
    for (const { mesh, looks, all, light } of meshes) { let n = 0; for (const o of all) if (o.seen && o.far === light) { o.m.toArray(mesh.instanceMatrix.array, n * 16); looks.array[n * 2] = o.row; looks.array[n * 2 + 1] = o.sway; n++; } mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = looks.needsUpdate = true; }
  }
  const wood = { root, plants, paint: k.paint, light: null /* true or false = all of them light or full */, again() { was.elements[0] = 9; }, add(mesh) { root.add(mesh); more.push(mesh); return mesh; }, update(dt = 0) { t += dt; k.time.value = t; sort(); }, dispose() { root.removeFromParent(); for (const { mesh } of meshes) { mesh.geometry.dispose(); mesh.dispose(); } for (const m of more) { m.geometry.dispose(); m.dispose?.(); } } }; return wood;
}

// ---- ground and path, knitted in the same wool --------------------------------------------------------------------------
function cloth(k, { P, N, U, Q, I }, name) { const g = shapeOf({ P: new Float32Array(P), N: new Int8Array(N), U: new Float32Array(U), Q: new Uint8Array(Q), I: new (P.length / 3 > 65535 ? Uint32Array : Uint16Array)(I) }, new T.InstancedBufferAttribute(new Float32Array([rowOf(k, {}), 0]), 2)), m = new T.InstancedMesh(g, k.paint, 1); m.setMatrixAt(0, M.identity()); m.receiveShadow = true; m.frustumCulled = false; m.name = name; return m; }
const lean = (h, x, z, d = .25) => { v.set(h(x - d, z) - h(x + d, z), 2 * d, h(x, z - d) - h(x, z + d)).normalize(); return [v.x * 127, v.y * 127, v.z * 127, 0]; };
export async function buttonGround({ size = 60, step = 1.25, at = [0, 0], heightAt }) {
  const k = await forestKit(), n = Math.round(size * 2 / step), o = { P: [], N: [], U: [], Q: [], I: [] }, d = k.names.indexOf('Ground');
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = at[0] - size + i * step, z = at[1] - size + j * step, y = heightAt(x, z); o.P.push(x, y, z); o.N.push(...lean(heightAt, x, z)); o.U.push(x / 2.6, z / 2.6); o.Q.push(225, 0, d, Math.max(0, Math.min(255, 95 + 55 * Math.sin(x * .31 + Math.sin(z * .23) * 2) + 30 * Math.sin(z * .47 + x * .11) + y * 34))); if (i < n && j < n) { const a = j * (n + 1) + i; o.I.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } } return cloth(k, o, 'buttonGround');
}
export async function buttonPath({ points, wide = 3.4, heightAt }) {          // a knitted ribbon, a braid along each side, white running stitches inside it
  const k = await forestKit(), curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))), L = curve.getLength(), n = Math.ceil(L / .55), o = { P: [], N: [], U: [], Q: [], I: [] }, dye = d => k.names.indexOf(d), W = 8, rows = [];
  for (let i = 0; i <= n; i++) { const c = curve.getPointAt(i / n), t = curve.getTangentAt(i / n); rows.push([c.x, c.z, t.z, -t.x, i / n * L]); }
  const on = ([x, z, a, b], s) => [x + a * s, z + b * s], rise = s => .05 + .05 * (1 - (2 * s / wide) ** 2);
  rows.forEach((r, i) => { for (let j = 0; j <= W; j++) { const s = (j / W - .5) * wide, [x, z] = on(r, s); o.P.push(x, heightAt(x, z) + rise(s), z); o.N.push(...lean(heightAt, x, z)); o.U.push((s + 99) / 1.5, r[4] / 1.5); o.Q.push(250, 0, dye('Path'), 130 + 60 * Math.sin(r[4] * .5 + s) + 50 * (1 - Math.abs(2 * s / wide))); if (i < n && j < W) { const a = i * (W + 1) + j; o.I.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2); } } });
  const tube = (pts, r, d, tile, round = 6) => { const s = o.P.length / 3, w = round + 1; let l = 0; pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], m = Math.hypot(dx, dz) || 1, end = pts.length < 7 && (i === 0 || i === pts.length - 1) ? .35 : 1; if (i) l += Math.hypot(p[0] - pts[i - 1][0], p[2] - pts[i - 1][2]); for (let j = 0; j < w; j++) { const q = j / round * 6.2832, c = Math.cos(q), u = Math.sin(q); o.P.push(p[0] + dz / m * c * r * end, p[1] + u * r * end, p[2] - dx / m * c * r * end); o.N.push(dz / m * c * 127, u * 127, -dx / m * c * 127, 0); o.U.push(j / round, l / tile); o.Q.push(205 + 50 * u, 2, dye(d), 130 + 110 * u); if (i < pts.length - 1 && j < round) { const g = s + i * w + j; o.I.push(g, g + 1, g + w, g + 1, g + w + 1, g + w); } } }); };
  for (const side of [-1, 1]) {
    for (const turn of [0, Math.PI]) tube(rows.flatMap(r => [0, .5].map(h => { const a = (r[4] + h * L / n) * 3.1 + turn, [x, z] = on(r, side * (wide / 2 + .02 + Math.cos(a) * .07)); const f = h * L / n; return [x + -r[3] * f * 1, heightAt(x, z) + .09 + Math.sin(a) * .05, z + r[2] * f]; })), .10, 'PathEdge', .7, 5);          // two cords around each other
    for (let d = .3; d < L - .56; d += .95) { const pts = []; for (let i = 0; i <= 4; i++) { const t = (d + i / 4 * .55) / L, c = curve.getPointAt(t), g = curve.getTangentAt(t), s = side * (wide / 2 - .34), x = c.x + g.z * s, z = c.z - g.x * s; pts.push([x, heightAt(x, z) + rise(s) + .005 + .035 * Math.sin(i / 4 * Math.PI), z]); } tube(pts, .045, 'PathStitch', .3, 7); }
  }
  return cloth(k, o, 'buttonPath');
}
