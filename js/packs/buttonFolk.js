// BUTTON VILLAGERS: people of Button Island put together from 25 parts (4 buttons, 3 arms, 3 legs, 4 boots, 4 capes or none, 3 eyes, 4 mouths), seven colors and any height. Looks only.
//   const folk = await createButtonFolk({ scene, people: [{ ...mixVillager(7), at: [x, z], face: 0 }] });      mixVillage(seed, 40) = forty who don't look alike
//   folk.list[0].play('stand' | 'walk' | 'talk' | 'wave' | 'cheer').feel('happy' | 'sad' | 'sly' | 'amazed' | '')      folk.update(dt)      folk.dispose()
// Walking: move `root` yourself, `speed` (meters a second) tells the feet how fast, so they never slide. Looks, colors, numbers: js/data/buttonFolk.js. How the kit was made: docs/BUTTONFOLK.md
// Arms and legs are yarn: a chain of small pieces that bends like a garden hose, no elbow and no knee. The whole body is one thing to draw.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera } from '../core.js'; import { castPaint } from '../looks/castPaint.js';
import { AGES, BUTTONS, BUTTON_KIT as KIT, CAPES, MOODS, MOVES as M, WELTS, YARNS } from '../data/buttonFolk.js';

// ---- who he is -------------------------------------------------------------------------------------------------------
function dice(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function mixVillager(seed, age = '') {
  const r = dice(seed), one = l => l[Math.floor(r() * l.length)], span = ([a, b]) => a + (b - a) * r(), part = k => 1 + Math.floor(r() * KIT.parts[k]); let n = r() * AGES.reduce((s, a) => s + a.of, 0), A = AGES.find(a => (n -= a.of) < 0) || AGES[2]; if (age) A = AGES.find(a => a.name === age) || A;
  const b = one(BUTTONS), c = CAPES[one(b.cape)], bare = r() < A.bare, smile = r();
  return { age: A.name, pace: A.pace, size: +span(A.size).toFixed(3), long: +span(A.long).toFixed(3), body: part('body'), arms: part('arms'), legs: part('legs'), boots: part('boots'), cape: bare ? 0 : part('cape'), eyes: part('eyes'), mouth: smile < .66 ? 1 : smile < .92 ? 3 : smile < .96 ? 4 : 2,          // a happy village: few of them frown
    colors: { Button: b.color, Yarn: one(YARNS), Face: one(b.face), Cape: c.color, Boots: one(c.boots), Braid: c.braid, Welt: one(WELTS) } };
}
// How different two of them look from across the street: the button counts most, legs and eyes don't count.
const differ = (a, b) => (a.colors.Button !== b.colors.Button ? 3 : 0) + (a.body !== b.body ? 2 : 0) + (!a.cape !== !b.cape ? 2 : a.cape && a.colors.Cape !== b.colors.Cape ? 2 : 0) + (a.age !== b.age ? 1.5 : 0) + (a.colors.Boots !== b.colors.Boots ? .7 : 0) + (a.cape !== b.cape ? .5 : 0);
export function mixVillage(seed, count) {          // for everybody a few are drawn, and the one who looks least like somebody who is already there stays
  const all = []; for (let i = 0; i < count; i++) { let best = null, far = -1; for (let k = 0; k < 14; k++) { const v = mixVillager(seed * 1000003 + i * 131 + k * 7); let d = 99; for (let j = 0; j < all.length; j++) d = Math.min(d, differ(v, all[j]) + Math.min(1, (i - j) * .05)); if (d > far) { far = d; best = v; } } all.push(best); } return all;
}
export const alike = differ;

// ---- the kit, loaded once for everybody --------------------------------------------------------------------------------
let kit = null;
async function pixels(url) { const b = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(b, 0, 0); return x.getImageData(0, 0, b.width, b.height); }
async function load() {
  const [g, paint, lean] = await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(KIT.folder + '.glb'), pixels(KIT.folder + '_paint.webp'), pixels(KIT.folder + '_lean.webp')]); let mesh; g.scene.traverse(o => { if (o.isMesh) mesh = o; });
  const { near, far, kit: K } = { ...mesh.parent?.userData, ...mesh.userData }, G = mesh.geometry, A = G.attributes, n = A.position.count, geo = new T.BufferGeometry(), P = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) P[i * 3 + c] = K.box.at[c] + A.position.getComponent(i, c) * K.box.size; for (let c = 0; c < 2; c++) U[i * 2 + c] = A.uv.getComponent(i, c) * K.uv.over[c] - K.uv.add[c]; }
  geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); geo.setAttribute('normal', A.normal); geo.setAttribute('kit', A._kit); geo.setAttribute('skinIndex', A._bone); geo.setAttribute('skinWeight', A._hold);
  const w = paint.width, layers = K.layers.length, D = new Uint8Array(w * w * layers * 4); for (let i = 0; i < w * w * layers; i++) { D[i * 4] = paint.data[i * 4]; D[i * 4 + 1] = lean.data[i * 4]; D[i * 4 + 2] = lean.data[i * 4 + 1]; D[i * 4 + 3] = 255; }
  const pics = new T.DataArrayTexture(D, w, w, layers); pics.wrapS = pics.wrapT = T.RepeatWrapping; pics.magFilter = T.LinearFilter; pics.minFilter = T.LinearMipmapLinearFilter; pics.generateMipmaps = true; pics.anisotropy = 4; pics.needsUpdate = true;
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true; const at = Object.fromEntries(K.bones.map(([name], i) => [name, i])), V = v => new T.Vector3(...v), style = s => ({ at: V(s.at), end: V(s.end), dirs: s.dirs.map(V), long: s.long });
  return { near, far, geo, index: G.index.array, pics, white, at, K, home: K.bones.map(b => V(b[1])), back: K.bones.map(b => new T.Matrix4().makeTranslation(-b[1][0], -b[1][1], -b[1][2])), arms: K.styles.arms.map(s => ({ L: style(s.L), R: style(s.R) })), legs: K.styles.legs.map(s => ({ L: style(s.L), R: style(s.R) })), worn: new Map() };
}
export const buttonKit = () => kit ||= load();
// What somebody wears is a list of triangles, one for near and one for far. All four mouths are in it, three of them shrunk to nothing.
function dressed(k, v) {
  const key = [v.body, v.arms, v.boots, v.cape, v.eyes].join('-'), has = k.worn.get(key); if (has) return has; const list = ['body' + v.body, 'arms' + v.arms, 'legs', 'boots' + v.boots, ...(v.cape ? ['cape' + v.cape] : []), 'eyes' + v.eyes, 'mouth1', 'mouth2', 'mouth3', 'mouth4'];
  const cut = R => { const g = new T.BufferGeometry(), out = new k.index.constructor(list.reduce((a, p) => a + R[p][1], 0)); let o = 0; for (const p of list) { out.set(k.index.subarray(R[p][0], R[p][0] + R[p][1]), o); o += R[p][1]; } for (const a in k.geo.attributes) g.setAttribute(a, k.geo.attributes[a]); g.setIndex(new T.BufferAttribute(out, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, .7, 0), 1.3); return g; };
  const g = { near: cut(k.near), far: cut(k.far) }; k.worn.set(key, g); return g;
}
// Nell's paint (castPaint) over seven colors and five pictures. A button shines a little, yarn and wool don't.
function paint(k, colors) {
  const m = new T.MeshToonMaterial({ map: k.white, normalMap: k.white, side: T.DoubleSide }), pal = k.K.dyes.map(d => new T.Color(colors[d])); m.userData.palette = pal;
  m.onBeforeCompile = s => {
    s.uniforms.kitPal = { value: pal }; s.uniforms.kitPics = { value: k.pics };
    s.vertexShader = 'attribute vec4 kit; flat varying vec2 vKit; varying float vKitAo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvKit = kit.yz; vKitAo = kit.x / 255.;');
    s.fragmentShader = `uniform vec3 kitPal[${pal.length}]; uniform mediump sampler2DArray kitPics; flat varying vec2 vKit; varying float vKitAo; vec3 kitInk; vec4 kitPic;\n` + s.fragmentShader
      .replace('#include <map_fragment>', 'kitPic = texture(kitPics, vec3(vMapUv, vKit.x)); kitInk = kitPal[int(vKit.y + .5)] * pow(kitPic.r, 2.2) * vKitAo; diffuseColor.rgb = kitInk;')
      .replace('#include <normal_fragment_maps>', `{ float lean = vKit.x > 2.5 ? .9 : vKit.x > .5 ? .5 : 1.; vec3 kn = vec3((kitPic.gb * 2. - 1.) * vec2(1., -1.) * lean, 0.); kn.z = sqrt(max(.05, 1. - dot(kn.xy, kn.xy))); normal = normalize(tbn * kn); }`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance *= kitInk;
        #if NUM_DIR_LIGHTS > 0
        if (vKit.x > .5 && vKit.x < 2.5) { float hi = dot(normal, normalize(directionalLights[0].direction + normalize(vViewPosition))); totalEmissiveRadiance += directionalLights[0].color * (vKit.x < 1.5 ? .085 : .03) * (smoothstep(.90, 1., hi) * .5 + smoothstep(.975, .99, hi)) * vKitAo; }
        #endif`);
  };
  m.customProgramCacheKey = () => 'buttonFolk'; castPaint(m, 'buttonFolk'); return m;
}

// ---- how he moves ------------------------------------------------------------------------------------------------------
const RAD = Math.PI / 180, DOWN = new T.Vector3(0, -1, 0), X = new T.Vector3(1, 0, 0), ONE = new T.Vector3(1, 1, 1), ease = x => x * x * (3 - 2 * x), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2;
const q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), e0 = new T.Euler(), a0 = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), a4 = new T.Vector3(), m0 = new T.Matrix4(), m1 = new T.Matrix4(), list = n => Array.from({ length: n }, () => new T.Vector3()), way = list(8), EYE = new T.Vector3();
// Lay a limb: n bones from `start` along `dirs`, and the hand or nothing at the end. grow = how much longer each piece is than it was sculpted. Same rule as frames() in tools/atelier/packs/buttonfolk.py.
function lay(out, first, n, start, dirs, long, grow, hand, twist) {
  a0.copy(start); let d = DOWN; q0.identity(); for (let i = 0; i < n; i++) { q0.premultiply(q1.setFromUnitVectors(d, dirs[i])); d = dirs[i]; out[first + i].compose(a0, q0, a1.set(1, grow, 1)); a0.addScaledVector(d, long[i] * grow); } if (hand >= 0) { if (twist) q0.multiply(twist); out[hand].compose(a0, q0, ONE); } return a0;
}
// A yarn leg from hip to foot: when they come closer it bows, more in the middle, like a hose. `bow` = where to. own = the crooked way this pair of legs stands.
function leg(out, first, n, hip, foot, bow, st, long) {
  let L = 0; for (let i = 0; i < n; i++) L += st.long[i]; L *= long; a1.copy(foot).sub(hip); const c = a1.length(), turn = c >= L ? 0 : Math.min(2.7, Math.sqrt(24 * (1 - c / L))); a1.divideScalar(c); a2.copy(bow).addScaledVector(a1, -bow.dot(a1)).normalize(); a4.copy(st.end).sub(st.at).normalize(); a3.set(0, 0, 0);
  for (let i = 0; i < n; i++) { const a = turn * (.5 - (i + .5) / n), d = way[i].copy(a1).multiplyScalar(Math.cos(a)).addScaledVector(a2, Math.sin(a)).add(st.dirs[i]).sub(a4).normalize(); a3.addScaledVector(d, st.long[i]); }
  const s = a3.length(); q2.setFromUnitVectors(a3.divideScalar(s), a1); for (let i = 0; i < n; i++) way[i].applyQuaternion(q2); return lay(out, first, n, hip, way, st.long, c / s, -1);
}
function villager(k, v) {
  const B = k.at, N = k.K.bones.length, { arm: NA, leg: NL } = k.K, geo = dressed(k, v), mat = paint(k, v.colors), bones = Array.from({ length: N }, () => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; }), W = bones.map(b => b.matrixWorld), mesh = new T.SkinnedMesh(geo.near, mat), root = new T.Group(), size = v.size || 1, long = v.long || 1;
  mesh.bindMode = T.DetachedBindMode; mesh.bind(new T.Skeleton(bones, k.back), new T.Matrix4()); mesh.castShadow = mesh.receiveShadow = true; mesh.boundingSphere = geo.near.boundingSphere; mesh.scale.setScalar(size); root.add(mesh);
  const waist = k.home[B.body], reach = k.legs[0].L.at.y - k.legs[0].L.end.y, up = reach * (long - 1), A = k.arms[v.arms - 1], EASY = k.arms[0], Lg = k.legs[v.legs - 1], r = dice(Math.round(size * 1e4 + long * 1e3) + v.body * 7 + v.boots * 31), rnd = (a, b) => a + (b - a) * r();
  const on = { walk: 0, talk: 0, wave: 0, cheer: 0 }, sides = ['L', 'R'].map((s, i) => ({ s, k: i ? -1 : 1, arm: B['arm' + s + '0'], hand: B['hand' + s], leg: B['leg' + s + '0'], foot: B['foot' + s], ankle: new T.Vector3().copy(k.legs[0][s].end).sub(k.home[B['foot' + s]]), at: new T.Vector3(), dirs: list(NA), twist: new T.Quaternion(), shoulder: new T.Vector3(), hip: new T.Vector3() })), cape = [0, 1, 2].map(c => [0, 1, 2].map(j => B['cape' + c + j]));
  const hem = Math.min(1, .3 + .75 * long) /* short legs, shorter cape, or it drags over the ground */, pos = new T.Vector3(), turn = new T.Quaternion(), body = W[B.body], bow = new T.Vector3(), lift = [0, 0, 0]; let t = rnd(0, 20), step = rnd(0, 1), name = 'stand', mood = '', blink = rnd(1, 4), look = 0, lookTo = 0, lookIn = rnd(1, 4), light = false, hop = 0, open = 0, air = 0, airWas = 0, hang = 0;
  const me = {
    root, mesh, look: v, speed: M.walk.speed * size * (v.pace || 1), tall: (KIT.tall + up) * size, get doing() { return name; }, get light() { return light; }, far: null /* true or false = keep him in the light or the full version */,
    play(n) { if (n !== name) { name = n in on || n === 'stand' ? n : 'stand'; if (n === 'cheer') hop = 0; } return me; }, feel(m = '') { mood = m; return me; }, say(y) { return me.play(y ? 'talk' : 'stand'); },
    dye(c) { Object.assign(v.colors, c); k.K.dyes.forEach((d, i) => mat.userData.palette[i].set(v.colors[d])); return me; }, bones: B, at: n => m0.copy(W[B[n]]).premultiply(mesh.matrixWorld),
    update(dt) {
      dt = Math.min(dt, .1); t += dt; const d = EYE.setFromMatrixPosition(root.matrixWorld).distanceTo(camera.position), l = me.far ?? (light ? d > KIT.near - 1 : d > KIT.near); if (l !== light) { light = l; mesh.geometry = l ? geo.far : geo.near; } for (const n in on) on[n] += ((name === n ? 1 : 0) - on[n]) * Math.min(1, dt * (n === 'walk' ? 7 : 9));
      const g = on.walk, still = 1 - g, w = M.walk, s = M.stand, st = w.step * Math.min(1.15, .35 + .65 * long), v1 = me.speed / size; step = (step + dt * w.ground * v1 / st * (name === 'walk' ? 1 : g)) % 1; const ph = step * TAU, breath = Math.sin(t / s.every * TAU);
      if ((lookIn -= dt) < 0) { lookIn = rnd(...s.wait); lookTo = r() < .35 ? 0 : rnd(-1, 1) * s.look; } look += (lookTo * still * (1 - on.wave) * (1 - on.cheer) - look) * Math.min(1, dt * 4.5);
      // cheering: down, up into the air, and down again
      hop = (hop + dt / M.cheer.every) % 1; const h = hop < .32 ? -Math.sin(hop / .32 * Math.PI) * M.cheer.low : Math.sin((hop - .32) / .68 * Math.PI) * M.cheer.high, jump = h * on.cheer, off = Math.max(0, jump); air = off; hang += (((air - airWas) / Math.max(dt, .004)) - hang) * Math.min(1, dt * 10); airWas = air;
      const slow = Math.sin(t * .83 + 1) * still * (1 - on.cheer), nod = on.talk * (Math.sin(t * 5.1) * .6 + Math.sin(t * 3.3) * .5);
      pos.set(slow * s.shift + g * Math.sin(ph) * w.side, waist.y + up + breath * s.breath * still + jump + g * (Math.cos(ph * 2) * w.bob - w.low), 0);
      e0.set((g * w.lean + nod * M.talk.nod - on.cheer * 5 + (jump < 0 ? -jump * 90 : 0)) * RAD, (look + g * Math.cos(ph) * w.turn) * RAD, (-slow * s.roll - g * Math.sin(ph) * w.roll + on.wave * M.wave.tilt + on.talk * Math.sin(t * 2.1) * 2) * RAD, 'YXZ'); turn.setFromEuler(e0); body.compose(pos, turn, ONE);
      for (const o of sides) {
        const S = A[o.s], E = EASY[o.s], i = o.k > 0 ? 0 : 1, p = (step + i * .5) % 1, home = k.home[o.foot]; let z = 0, y = 0, tip = 0;          // foot
        if (p < w.ground) { z = st * (.5 - p / w.ground); const e = p / w.ground; tip = e < .15 ? -w.toe * (1 - e / .15) : e > .8 ? w.heel * (e - .8) / .2 : 0; y = e > .8 ? (e - .8) / .2 * .018 : 0; } else { const e = (p - w.ground) / (1 - w.ground); z = st * (ease(e) - .5); y = Math.sin(e * Math.PI) * w.lift + (1 - e) * .018; tip = w.heel * (1 - e) * Math.cos(e * 1.4) - w.toe * e; }
        o.at.set(home.x, home.y + y * g + off * .92, z * g); q0.setFromAxisAngle(X, (tip * g + on.cheer * clamp(off * 150, 0, 24)) * RAD); W[o.foot].compose(o.at, q0, ONE); o.at.add(a0.copy(o.ankle).applyQuaternion(q0));
        o.hip.copy(k.legs[0][o.s].at).sub(waist).applyMatrix4(body); bow.set(o.k * (.45 + .5 * on.cheer), 0, 1); leg(W, o.leg, NL, o.hip, o.at, bow, Lg[o.s], long);
        // arm: first the way he likes to hold it, then what he does with it
        const loose = g * (v.arms === 2 ? .85 : .35), swing = Math.cos(ph + (i ? Math.PI : 0)), wave = o.k < 0 ? on.wave : 0, talk = on.talk * (i ? .55 + .45 * Math.sin(t * 1.3) : .5 - .5 * Math.sin(t * 1.3)), both = on.cheer;
        for (let j = 0; j < NA; j++) {
          const q = (j + .5) / NA, D = o.dirs[j].copy(S.dirs[j]).lerp(E.dirs[j], loose);
          D.applyAxisAngle(X, (-g * (w.arms[0] * .28 + w.arms[0] * (.55 + .5 * q) * (-Math.cos(ph + (i ? Math.PI : 0) - j * w.arms[1] * .6))) + still * (breath * 2 + Math.sin(t * 1.1 + j * .5) * 2 * q)) * RAD); D.x += o.k * .02 * Math.abs(swing) * g;
          if (wave + both > .01) { const u = M.wave, a = (u.from + ((v.body === 3 ? u.wide : u.to) + (wave > both ? Math.sin(t / u.every * TAU - q) * u.swing : Math.sin(t * 9 + i) * 8) - u.from) * Math.pow(q, 1.5)) * RAD; a4.set(o.k * Math.cos(a), Math.sin(a), .34 - .2 * q).normalize(); D.lerp(a4, ease(Math.min(1, wave + both))); }
          if (talk > .01) { const a = (-62 + 88 * q + Math.sin(t * 4.3 + i * 2) * 20 * q) * RAD; a4.set(o.k * (.42 + .1 * Math.sin(t * 2.7)) * Math.cos(a), Math.sin(a), Math.cos(a) * .8).normalize(); D.lerp(a4, ease(talk) * .9); }
          D.y += clamp(-hang * .12, -.25, .3) * on.cheer * q; D.normalize().applyQuaternion(turn);
        }
        o.shoulder.copy(S.at).sub(waist).applyMatrix4(body); o.twist.setFromAxisAngle(a4.set(0, 0, 1), wave * Math.sin(t / M.wave.every * TAU - 1.2) * .35); lay(W, o.arm, NA, o.shoulder, o.dirs, S.long, 1, o.hand, o.twist);
      }
      if (v.cape) for (let c = 0; c < 3; c++) {          // it hangs from his back, swings behind every step and flies up when he comes down
        const C = M.cape, side = c - 1; let P = body, from = waist; for (let j = 0; j < 3; j++) {
          const a = (j ? 0 : C.back * g) + (Math.sin(t * 1.3 + c * 1.1 - j * .8) + 1) * C.sway * (j ? .5 : .35) + g * Math.sin(ph * 2 - j * 1.1 + c * .5) * C.wave * (j ? 1 : .5) + clamp(-hang * 14, -3, 26) * on.cheer, H = k.home[cape[c][j]];
          q0.setFromEuler(e0.set(Math.max(j ? -2.5 : 0, a) * RAD, 0, (g * Math.cos(ph - j * .9) * 3.5 + Math.sin(t * .9 + j) * .8 + side * on.cheer * clamp(-hang * 4, 0, 8)) * RAD, 'XYZ')); W[cape[c][j]].compose(a0.copy(H).sub(from), q0, j ? ONE : a1.set(1, hem, 1)).premultiply(P); P = W[cape[c][j]]; from = H;
        }
      }
      if ((blink -= dt) < -.15) blink = r() < .16 ? .14 : rnd(...M.blink); const shut = blink < 0 ? Math.sin(clamp(-blink / .15, 0, 1) * Math.PI) : 0; face(B.eyeL, 1 + (mood === 'amazed' ? .14 : 0), (1 + (mood === 'amazed' ? .14 : 0)) * (1 - .88 * shut)); face(B.eyeR, 1 + (mood === 'amazed' ? .14 : 0), (1 + (mood === 'amazed' ? .14 : 0)) * (1 - .88 * shut));
      const want = name === 'talk' ? Math.max(0, Math.sin(t * 13.1) * .5 + Math.sin(t * 7.3 + 1) * .45 + .25) * (Math.sin(t * 1.7) > -.72 ? 1 : 0) : name === 'cheer' ? .9 : 0; open += (want - open) * Math.min(1, dt * 20);
      const own = MOODS[mood] || (name === 'cheer' ? 1 : v.mouth), O = open > .3, show = name === 'cheer' ? 1 : O ? 4 : own; for (let n = 1; n < 5; n++) { const b = B['mouth' + n]; if (n !== show) face(b, .0001, .0001); else if (O && n === 4) face(b, .78 + .2 * open, .35 + .75 * open); else face(b, 1 + (name === 'cheer' ? .12 : 0), 1 + (name === 'cheer' ? .15 : 0)); }
    },
    dispose() { root.removeFromParent(); mat.dispose(); mesh.skeleton.dispose(); },
  };
  function face(b, x, y) { W[b].compose(a0.copy(k.home[b]).sub(waist), q0.identity(), a1.set(x, y, Math.min(1, x))).premultiply(body); }
  return me;
}
export async function createButtonFolk({ scene, people }) {
  const k = await buttonKit(), all = people.map(p => { const m = villager(k, { ...p, colors: { ...p.colors } }); m.root.position.set(p.at?.[0] || 0, p.y || 0, p.at?.[1] || 0); m.root.rotation.y = p.face || 0; scene.add(m.root); m.update(0); return m.play(p.do || 'stand'); });
  return { list: all, update(dt) { for (const m of all) m.update(dt); }, dispose() { for (const m of all) m.dispose(); } };
}
