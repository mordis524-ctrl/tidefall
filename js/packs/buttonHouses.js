// BUTTON HOUSES: homes of Button Island put together from 3 floors, 3 roofs, a button window and a zipper door, nine colors, 1 to 3 floors high. Looks and walls only.
//   const town = await createButtonHouses({ scene, houses: [{ ...mixHouse(7), at: [x, z], face: 0 }] });      mixStreet(seed, 14) = fourteen that don't look alike
//   town.night(0 .. 1) = the button windows glow      town.list[0].root, .high      town.update() swaps near and far      town.dispose()
//   town.list[0].door.open() / .shut()      .at = 0 .. 1 how far      .moving      town.update(dt) runs them      doorSpots(house, [x, z], face) = where to stand in front of it, and inside
//   houseWalls(house, [x, z], face) = what nobody walks through, for land.solids, the same rules as js/data/villageHomes.js      meltHouse(kit, house, far) = its shape alone, to melt a whole street into one drawing
// One house is ONE thing to draw (near by its door is a second), all of them share one paint and one picture. Floors, colors, sizes: js/data/buttonHouses.js. How the kit was made: docs/BUTTONHOUSES.md
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera } from '../core.js'; import { castPaint } from '../looks/castPaint.js'; import { doorShape } from './zipDoor.js'; import { pullEase, zip } from './zipSound.js';
import { CLOTH, DYES, GLASS, GLOW, GOLDS, HOUSE_KIT as KIT, KNOBS, NO_BOBBLE_HAT, SECOND, TRIMS, WALLS, WOODS, ZIP } from '../data/buttonHouses.js';

// ---- which house ----------------------------------------------------------------------------------------------------
function dice(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SLEEVE = Math.PI * .75, apart = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));          // angles from the front (+z) toward +x
export function mixHouse(seed, tall = 0) {
  const r = dice(seed), one = l => l[Math.floor(r() * l.length)], n = tall || (r() < .6 ? 1 : r() < .8 ? 2 : 3), wall = one(Object.keys(WALLS)), W = WALLS[wall], bodies = Object.keys(KIT.bodies), floors = [];
  for (let i = 0; i < n; i++) floors.push(i ? { body: one(bodies.filter(b => b !== floors[i - 1].body)), front: 'window', turn: +((r() - .5) * 1.5).toFixed(2) } : { body: one(bodies), front: 'zip', turn: 0 });          // the door is always below, and always there
  const cloth = one(W.roof), door = one(W.front.filter(f => f !== cloth)); let below = wall; for (const f of floors.slice(1)) if (r() < .7) { const c = one(W.roof.concat(W.front).filter(c => WALLS[c] && c !== cloth && c !== below)); f.colors = { wall: CLOTH[c], front: CLOTH[one(WALLS[c].front.filter(x => x !== below))] }; below = c; }          // patchwork: most upper floors are made of another cloth
  const roof = one(Object.keys(KIT.roofs).filter(k => k !== 'hat' || !NO_BOBBLE_HAT.includes(cloth))), top = floors[n - 1]; let roofTurn = top.turn;
  if (!KIT.roofs[roof].still) for (let k = 0; k < 9; k++) { roofTurn = +(r() * 6.28).toFixed(2); if (!KIT.roofs[roof].tip || floors.every(f => f.body !== 'sweater' || apart(KIT.roofs[roof].tip + roofTurn, SLEEVE + f.turn) > .8)) break; }          // the bobble doesn't hang into the chimney
  return { floors, roof, roofTurn, size: +(.94 + r() * .14).toFixed(3), lit: r() < .85, cloth: [wall, cloth], colors: { wall: CLOTH[wall], front: CLOTH[door], roof: CLOTH[cloth], second: CLOTH[SECOND[cloth]], trim: one(TRIMS), gold: one(GOLDS), button: one(KNOBS), glass: one(GLASS), wood: one(WOODS) } };
}
// How different two of them look from across the street
export const houseDiffer = (a, b) => (a.cloth[0] !== b.cloth[0] ? 3 : 0) + (a.cloth[1] !== b.cloth[1] ? 2 : 0) + (a.roof !== b.roof ? 2 : 0) + (a.floors[0].body !== b.floors[0].body ? 2 : 0) + (a.floors.length !== b.floors.length ? 1.5 : 0);
export function mixStreet(seed, count) {          // neighbors count most
  const all = []; for (let i = 0; i < count; i++) { let best = null, far = -1; for (let k = 0; k < 24; k++) { const h = mixHouse(seed * 1000003 + i * 131 + k * 7); let d = 99; for (let j = 0; j < i; j++) d = Math.min(d, houseDiffer(h, all[j]) + Math.min(3, (i - j - 1) * .5)); if (d > far) { far = d; best = h; } } all.push(best); } return all;
}
export const houseHigh = h => (h.floors.length * KIT.floor + KIT.roofs[h.roof].high) * (h.size || 1);
// Two rings for every house: a core with a top (the camera and jumps ask for it) and a `slim` one .4 m around it that only stops the feet. Why: js/data/villageHomes.js, homeWalls. Four boxes across each other make it eight-sided.
export function houseWalls(h, [x, z], face = 0) {
  const s = h.size || 1, out = [], R = KIT.round * s, put = (u, w, W, D, yaw, high, slim) => { const c = Math.cos(face), k = Math.sin(face); out.push({ x: x + u * c + w * k, z: z - u * k + w * c, w: W, d: D, yaw: face + yaw, high, ...(slim ? { slim: true } : {}) }); }, side = Math.tan(Math.PI / 8) * 2, up = (h.floors.length * KIT.floor + 1.2) * s;
  for (const [r, slim] of [[R, false], [R + .4, true]]) for (let i = 0; i < 4; i++) put(0, 0, r * 2, r * side, i * Math.PI / 4, up, slim);
  const C = KIT.bodies[h.floors[0].body].chimney; if (C) put(Math.sin(SLEEVE) * C[0] * s, Math.cos(SLEEVE) * C[0] * s, C[1] * s, C[2] * s, SLEEVE, 3.5 * s, true);
  return out;
}

// In front of the door, and in the small room behind it, where one is out of sight when it is shut
export function doorSpots(h, [x, z], face = 0) { const s = h.size || 1, c = Math.cos(face), k = Math.sin(face), at = d => [x + k * d * s, z + c * d * s]; return { out: at(4.5), step: at(3.35), inside: at(1.95), face }; }

// ---- the kit, loaded once for all houses ------------------------------------------------------------------------------
let kit = null;
async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); }
async function load() {
  const [g, paint, lean] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(KIT.folder + '.glb'), pixels(KIT.folder + '_paint.webp'), pixels(KIT.folder + '_lean.webp')]); let mesh; g.scene.traverse(o => { if (o.isMesh) mesh = o; });
  const { near, far, kit: K } = { ...mesh.parent?.userData, ...mesh.userData }, A = mesh.geometry.attributes, index = mesh.geometry.index.array, cut = R => Object.fromEntries(Object.entries(R).map(([name, [from, n]]) => {
    const to = new Map(), I = new Uint16Array(n); for (let i = 0; i < n; i++) { const v = index[from + i]; let k = to.get(v); if (k === undefined) to.set(v, k = to.size); I[i] = k; } const m = to.size, P = new Float32Array(m * 3), N = new Float32Array(m * 3), U = new Float32Array(m * 2), Q = new Uint8Array(m * 3);
    for (const [v, k] of to) { for (let c = 0; c < 3; c++) { P[k * 3 + c] = K.box.at[c] + A.position.getComponent(v, c) * K.box.size; N[k * 3 + c] = A.normal.getComponent(v, c); Q[k * 3 + c] = A._kit.getComponent(v, c); } for (let c = 0; c < 2; c++) U[k * 2 + c] = A.uv.getComponent(v, c) * K.uv.over[c] - K.uv.add[c]; } return [name, { I, P, N, U, Q }];
  }));
  const w = paint.width, layers = K.layers.length, D = new Uint8Array(w * w * layers * 4); for (let i = 0; i < w * w * layers; i++) { D[i * 4] = paint.data[i * 4]; D[i * 4 + 1] = lean.data[i * 4]; D[i * 4 + 2] = lean.data[i * 4 + 1]; D[i * 4 + 3] = 255; }
  const pics = new T.DataArrayTexture(D, w, w, layers); pics.wrapS = pics.wrapT = T.RepeatWrapping; pics.magFilter = T.LinearFilter; pics.minFilter = T.LinearMipmapLinearFilter; pics.generateMipmaps = true; pics.anisotropy = 4; pics.needsUpdate = true;
  const k = { near: cut(near), far: cut(far), K, pics, night: { value: 0 } }; k.doors = { near: doorShape(k.near), far: doorShape(k.near, false) }; k.paint = paintOf(k); return k;
}
export const houseKit = () => kit ||= load();
// The villagers' paint (castPaint) with the color in every corner. Buttons and glass shine a little, glass glows at night where somebody is home.
function paintOf(k) {
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; const m = new T.MeshToonMaterial({ map: white, normalMap: white, side: T.DoubleSide }), glow = new T.Color(GLOW);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { kitPics: { value: k.pics }, kitNight: k.night, kitGlow: { value: glow } });
    s.vertexShader = 'attribute vec4 tint; attribute vec2 cloth; flat varying vec2 vCloth; flat varying float vIn; varying float vKitAo; varying vec3 vTint;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvIn = step(7.5, cloth.y); vCloth = vec2(cloth.y - 8. * vIn, tint.a); vKitAo = cloth.x / 255.; vTint = pow(tint.rgb, vec3(2.2));');
    s.fragmentShader = 'uniform mediump sampler2DArray kitPics; uniform float kitNight; uniform vec3 kitGlow; flat varying vec2 vCloth; flat varying float vIn; varying float vKitAo; varying vec3 vTint; vec3 kitInk; vec4 kitPic;\n' + s.fragmentShader
      .replace('#include <map_fragment>', 'kitPic = texture(kitPics, vec3(vMapUv, vCloth.x)); kitInk = vTint * pow(kitPic.r, 2.2) * vKitAo; if (vCloth.x < 2.5) kitInk *= 1. - .42 * smoothstep(.25, .85, length(kitPic.gb * 2. - 1.)); diffuseColor.rgb = kitInk;')
      .replace('#include <normal_fragment_maps>', 'vec3 kitFlat = normal; { float lean = (vCloth.x > 3.5 ? .4 : 1.) * smoothstep(.04, .5, abs(dot(normal, normalize(vViewPosition)))); /* seen from the side the stitches would sparkle */ vec3 kn = vec3((kitPic.gb * 2. - 1.) * vec2(1., -1.) * lean, 0.); kn.z = sqrt(max(.05, 1. - dot(kn.xy, kn.xy))); normal = normalize(tbn * kn); }')
      .replace('#include <opaque_fragment>', 'normal = kitFlat;\n#include <opaque_fragment>')          // the warm edge of light asks the shape, not every single stitch
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance *= kitInk * (1. - .75 * kitNight);
        if (vIn > .5) totalEmissiveRadiance += kitInk * vec3(1., .74, .46) * (.42 + .5 * kitNight * vCloth.y);          // the room behind the door is warm
        if (vCloth.x > 4.5) totalEmissiveRadiance += kitGlow * (kitNight * vCloth.y * (.3 + .32 * vKitAo));
        #if NUM_DIR_LIGHTS > 0
        if (vCloth.x > 2.5) { float hi = dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))); totalEmissiveRadiance += directionalLights[0].color * (vCloth.x > 3.5 ? .10 : .02) * (smoothstep(.90, 1., hi) * .5 + smoothstep(.975, .99, hi)) * vKitAo; }
        #endif`);
  };
  m.customProgramCacheKey = () => 'buttonHouses'; castPaint(m, 'buttonHouses'); m.emissive.setScalar(.14); m.name = 'buttonHouses'; return m;
}
const col = new T.Color(), rgb = {}, DEEP = [.17, .06, .20], PALE = [1, .95, .84];          // darker goes toward plum, lighter toward cream, so no color turns loud
function ink(d, h, own) { const [role, by] = [].concat(DYES[d]); col.set(role[0] === '#' ? role : own?.[role] || h.colors[role]); if (by) { col.getRGB(rgb, T.SRGBColorSpace); const to = by < 0 ? DEEP : PALE, k = Math.abs(by) * 2.6; col.setRGB(rgb.r + (to[0] - rgb.r) * k, rgb.g + (to[1] - rgb.g) * k, rgb.b + (to[2] - rgb.b) * k, T.SRGBColorSpace); } const x = col.getHex(T.SRGBColorSpace); return [x >> 16, x >> 8 & 255, x & 255, h.lit === false ? 0 : 255]; }
const tints = (k, h, own) => k.K.dyes.map(d => DYES[d] ? ink(d, h, own) : [255, 0, 255, 0]);
// the door alone, as it stands at `open`: near by a thing of its own that moves, far away or in a melted street a part of the house
function doorPiece(k, h, far) {
  const S = far ? k.doors.far : k.doors.near, n = S.corners, P = new Float32Array(n * 3), N = new Int8Array(n * 4), C = new Uint8Array(n * 4), Q = new Uint8Array(n * 2), own = h.floors[0].colors, dye = tints(k, h, own);
  for (const p of S.parts) { const c = DYES[p.dye] && ink(p.dye, h, own); for (let i = p.from; i < p.to; i++) { if (c) { C.set(c, i * 4); Q[i * 2] = p.ao * 255; Q[i * 2 + 1] = p.layer; } else { const q = S.dyeOf(i); C.set(dye[q[2]], i * 4); Q[i * 2] = q[0]; Q[i * 2 + 1] = q[1]; } } } S.pose(P, N, 0); return { S, P, N, U: new Float32Array(S.uv), C, Q, I: S.index };
}
function shapeOf({ P, N, U, C, Q, I }) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('tint', new T.BufferAttribute(C, 4, true)); g.setAttribute('cloth', new T.BufferAttribute(Q, 2)); g.setIndex(new T.BufferAttribute(I instanceof Array ? new Uint16Array(I) : I, 1)); return g; }
export function meltHouse(k, h, far = false, door = true) {          // door = false: without it, for a house whose door moves
  const from = far ? k.far : k.near, list = []; h.floors.forEach((f, i) => { const dye = tints(k, h, f.colors); list.push([from[f.body], f.turn || 0, i * KIT.floor, 0, dye], ...(KIT.fronts[f.front].parts || [f.front]).filter(p => p !== 'nook' || !door).map(p => [from[p], f.turn || 0, i * KIT.floor, KIT.seat, dye])); }); list.push([from[h.roof], h.roofTurn || 0, h.floors.length * KIT.floor, 0, tints(k, h)]);
  const shut = door && KIT.fronts[h.floors[0].front].door ? doorPiece(k, h, true) : null; let n = 0, m = 0; if (shut) { n += shut.P.length / 3; m += shut.I.length; } for (const [p] of list) { n += p.P.length / 3; m += p.I.length; } const P = new Float32Array(n * 3), N = new Int8Array(n * 4), U = new Float32Array(n * 2), C = new Uint8Array(n * 4), Q = new Uint8Array(n * 2), I = new (n > 65535 ? Uint32Array : Uint16Array)(m), s = h.size || 1; let a = 0, b = 0;
  for (const [p, turn, y, out, dye] of list) {
    const c = Math.cos(turn), d = Math.sin(turn), e = p.P.length / 3; for (let i = 0; i < p.I.length; i++) I[b + i] = p.I[i] + a; b += p.I.length; U.set(p.U, a * 2);
    for (let i = 0; i < e; i++) { const j = a + i, x = p.P[i * 3], z = p.P[i * 3 + 2] + out, u = p.N[i * 3], w = p.N[i * 3 + 2]; P[j * 3] = (x * c + z * d) * s; P[j * 3 + 1] = (p.P[i * 3 + 1] + y) * s; P[j * 3 + 2] = (z * c - x * d) * s; N[j * 4] = (u * c + w * d) * 127; N[j * 4 + 1] = p.N[i * 3 + 1] * 127; N[j * 4 + 2] = (w * c - u * d) * 127; Q[j * 2] = p.Q[i * 3]; Q[j * 2 + 1] = p.Q[i * 3 + 1]; C.set(dye[p.Q[i * 3 + 2]], j * 4); }
    a += e;
  }
  if (shut) { const e = shut.P.length / 3; for (let i = 0; i < e; i++) { P[(a + i) * 3] = shut.P[i * 3] * s; P[(a + i) * 3 + 1] = shut.P[i * 3 + 1] * s; P[(a + i) * 3 + 2] = (shut.P[i * 3 + 2] + KIT.seat) * s; } N.set(shut.N, a * 4); U.set(shut.U, a * 2); C.set(shut.C, a * 4); Q.set(shut.Q, a * 2); for (let i = 0; i < shut.I.length; i++) I[b + i] = shut.I[i] + a; }
  const g = shapeOf({ P, N, U, C, Q, I }); g.computeBoundingSphere(); return g;
}
// A door that moves. Its shape is only worked out again while it does.
function zipper(k, h, root, sound) {
  const D = doorPiece(k, h, false), g = shapeOf(D), s = h.size || 1, mesh = new T.Mesh(g, k.paint), P = g.attributes.position, N = g.attributes.normal; P.setUsage(T.DynamicDrawUsage); N.setUsage(T.DynamicDrawUsage); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.3, .1), 1.8); mesh.name = 'buttonDoor'; mesh.castShadow = mesh.receiveShadow = true; mesh.position.z = KIT.seat * s; mesh.scale.setScalar(s); root.add(mesh);
  let run = 1, from = 0, to = 0, swing = 0, push = 0, t = 0, drawn = -1, tab = 0;
  const go = want => { if (want === to) return me; from = me.at; to = want; run = 0; if (sound) { const d = EYE.setFromMatrixPosition(mesh.matrixWorld).distanceTo(camera.position); zip(want ? 'open' : 'shut', +(ZIP.slow[want ? 'open' : 'shut'] * Math.max(.35, Math.abs(to - from))).toFixed(1), Math.min(1, 7 / Math.max(4, d)) ** 1.3); } return me; };
  const me = { mesh, at: 0, get moving() { return run < 1; }, get swing() { return swing; }, get wanted() { return to; }, open: () => go(1), shut: () => go(0), set(x) { run = 1; from = to = me.at = x; return me; },
    update(dt) { if (run < 1) { run = Math.min(1, run + dt / (ZIP.slow[to > from ? 'open' : 'shut'] * Math.max(.35, Math.abs(to - from)))); me.at = from + (to - from) * pullEase(run); } const fast = run < 1 ? 4 * run * (1 - run) : 0; t += dt; push += (fast * 26 * Math.max(0, Math.sin(t * 15)) - 70 * swing - 5 * push) * Math.min(dt, .04); swing += push * Math.min(dt, .04); if (swing < 0) { swing = 0; push *= -.35; } if (!fast && swing < .006 && Math.abs(push) < .06) swing = push = 0; if (me.at !== drawn || swing !== tab) { D.S.pose(P.array, N.array, drawn = me.at, tab = swing); P.needsUpdate = N.needsUpdate = true; } },          // the button hangs from the slider, always down (the owner, Jan 1), and knocks against the cloth while it runs
    dispose() { root.remove(mesh); g.dispose(); } };
  return me;
}
const EYE = new T.Vector3();
export async function createButtonHouses({ scene, houses, sound = true }) {
  const k = await houseKit(), list = houses.map(h => {
    const near = meltHouse(k, h, false, false), far = meltHouse(k, h, true), mesh = new T.Mesh(near, k.paint), root = new T.Group(); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'buttonHouse'; root.add(mesh); root.position.set(h.at?.[0] || 0, h.y || 0, h.at?.[1] || 0); root.rotation.y = h.face || 0; scene.add(root); root.updateMatrixWorld(true); const door = zipper(k, h, root, sound);
    return { root, mesh, door, look: h, high: houseHigh(h), far: null /* true or false = keep the light or the full version */, geo: { near, far }, dispose() { root.removeFromParent(); door.dispose(); near.dispose(); far.dispose(); } };
  });
  return {
    list, paint: k.paint, night(x) { k.night.value = x; },
    update(dt = 0) { for (const h of list) { h.door.update(dt); const d = EYE.setFromMatrixPosition(h.root.matrixWorld).distanceTo(camera.position), light = h.door.at > 0 ? false : h.far ?? (h.mesh.geometry === h.geo.far ? d > KIT.near - 2 : d > KIT.near), g = light ? h.geo.far : h.geo.near; if (h.mesh.geometry !== g) { h.mesh.geometry = g; h.door.mesh.visible = !light; } } },
    dispose() { for (const h of list) h.dispose(); },
  };
}
