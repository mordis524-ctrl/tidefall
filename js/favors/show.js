// FAVORS, the stage every favor plays on: the quiet dark, who is on it, what they say, the camera and the light of the world.
//   const stage = createStage(env);   const K = stage.kit(F);   (F = js/data/favors.js with the answer)   look = build(K)
//   K.group               put meshes here; x, z are meters from where the favor was called, never turned
//   K.mark/shafts/dots/rope/sculpt/card/many/person/piece    the paint box (paint.js, people.js, js/kit/stairwater.js)
//   K.dusk(dim, [{ x, z, r, k, y }])   this frame: the world is this dark, with these holes of light
//   K.say(text, { over: person | [x, y, z], loud, small, seconds, voice })      K.sfx(name)
//   K.feel({ shake, punch, hold, light, color }, x, z)      K.look(x, z, zoom, pull)   the camera leans over there
//   K.world(k, color, power, dir)   the sun and sky of the whole place, k = how much; dir = where the sun moves to, so the shadows swing around
// Reduced flashes: K.soft is .35 instead of 1, and every flash, blink and light goes through it. Reduced shake: no shake, no lean.
import * as T from 'three';
import { hemi, sun, sunDir } from '../core.js';
import { graphics } from '../graphics/preferences.js';
import { lookFor } from '../data/zoneLooks.js';
import { speak } from '../talk/mumble.js';
import { VOICES } from '../data/voices.js';
import { PEOPLE } from '../data/people/redmoon.js';
import { getVolume } from '../audio.js';
import { loadPiece } from '../kit/stairwater.js';
import * as paint from './paint.js';
import { person } from './people.js';
import { play as sound } from './sounds.js';

const HOLES = 8, folk = new Map(PEOPLE.map(p => [p.id, p])); let last = null;
for (const p of PEOPLE) if (p.voice && !VOICES['favor.' + p.id]) VOICES['favor.' + p.id] = p.voice;

export function createStage(env) {
  paint.screenColors.value = lookFor(env.ZONE) || env.painted ? 1 : 0; const { scene, camera, player } = env, raise = env.raise || (() => 0), V = new T.Vector3();
  // ---- the quiet dark: one sheet over the picture. How dark is worked out at its corners, so it costs next to nothing. ----
  const holes = Array.from({ length: HOLES }, () => new T.Vector4()), dimU = { value: 0 }, shade = { value: new T.Vector3() }, wide = { value: new T.Vector4() };
  const sheet = new T.Mesh(new T.PlaneGeometry(2, 2, 56, 32), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { tfScreen: paint.screenColors, holes: { value: holes }, dim: dimU, shade, wide },
    vertexShader: `uniform vec4 holes[${HOLES}], wide; uniform float dim, tfScreen; uniform vec3 shade; varying vec4 c; void main(){ float d, open = 1.; for (int i = 0; i < ${HOLES}; i++) { vec2 q = (position.xy - holes[i].xy) * wide.xy; q.y *= 1.28; open *= 1. - holes[i].w * (1. - smoothstep(.42, 1.25, length(q) / max(.001, holes[i].z))); } d = dim * open * (.86 + .14 * dot(position.xy, position.xy)); c = tfScreen > .5 ? vec4(shade * d, d) : vec4(pow(shade * d, vec3(2.2)) * 1.25, 1. - pow(1. - clamp(d, 0., 1.), 2.2)); gl_Position = vec4(position.xy, 0., 1.); }`,
    fragmentShader: 'varying vec4 c; void main(){ gl_FragColor = c; }' }));
  sheet.frustumCulled = false; sheet.renderOrder = 2.1; sheet.visible = false; sheet.userData.painted = true; scene.add(sheet);
  let want = 0, dim = 0, spots = [];

  // ---- the camera leans over (added a little every frame to the same easing the game uses, so it always comes back) ----
  const cam = { x: 0, z: 0, zoom: 1, now: 1, on: false };
  // ---- the light of the place, borrowed for a moment ----
  let borrowed = null; const col = new T.Color();
  function giveBack() { if (!borrowed) return; sun.color.copy(borrowed.sc); sun.intensity = borrowed.s; hemi.color.copy(borrowed.hc); hemi.groundColor.copy(borrowed.gc); hemi.intensity = borrowed.h; sunDir.copy(borrowed.d); borrowed = null; }
  const world = { k: 0, color: '#fff', power: 1 };

  // ---- words over heads ----
  const layer = document.createElement('div'); layer.id = 'favorSay'; layer.setAttribute('aria-live', 'polite'); document.body.append(layer); const said = [];
  function say(K, text, { over = null, loud = false, small = false, seconds, voice, lift = .35, side = 0, note = false } = {}) {
    if (!text) return; if (text.length > 27) { const mid = text.length / 2; let cut = -1; for (let i = 0; i < text.length; i++) if (text[i] === ' ' && Math.abs(i - mid) - (/[.!?…]/.test(text[i - 1]) ? 7 : 0) < Math.abs(cut - mid) - (cut > 0 && /[.!?…]/.test(text[cut - 1]) ? 7 : 0)) cut = i; if (cut > 0) text = text.slice(0, cut) + '\n' + text.slice(cut + 1); }   // two even lines
    const el = document.createElement('div'), inner = document.createElement('span'), rest = document.createElement('i'); el.className = 'fvSay' + (loud ? ' loud' : '') + (small ? ' small' : '') + (note ? ' note' : ''); el.style.setProperty('--card', K.F.colors.card); el.style.setProperty('--ink', K.F.colors.ink); el.style.setProperty('--edge', K.F.colors.edge); el.append(inner, rest); inner.textContent = text; layer.append(el);
    const s = { el, K, over, side, lift, t: 0, long: seconds ?? Math.min(3.4, 1.5 + text.length * .034), x: 0, y: 0 }; said.push(s);
    if (voice && !env.still) { try { last?.stop?.(); last = speak(text.replace(/…/g, ' '), 'favor.' + voice, { onLetters: n => { inner.textContent = text.slice(0, n); rest.textContent = text.slice(n); }, onDone: () => { inner.textContent = text; rest.textContent = ''; } }); } catch { inner.textContent = text; rest.textContent = ''; } }
    place(s); return s;
  }
  function place(s) {
    const o = s.over, g = s.K.group.position; if (o?.g) { V.copy(o.g.position); V.y += o.tall + s.lift; } else if (o) V.set(o[0], o[1], o[2]); else V.set(0, 2.4, 0);
    V.add(g); V.y += raise(V.x, V.z); V.project(camera); const w = s.el.offsetWidth || 160, h = s.el.offsetHeight || 44, W = innerWidth, H = innerHeight;
    s.x = Math.max(w / 2 + 14, Math.min(W - w / 2 - 14, (V.x + 1) / 2 * W + s.side)); s.y = Math.max(h + 70, Math.min(H - 190, (1 - V.y) / 2 * H));
    s.el.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) translate(-50%,-100%) scale(${(s.t < .16 ? paint.back(s.t / .16) : 1).toFixed(3)})`; s.el.style.opacity = Math.min(1, s.t / .06, (s.long - s.t) / .22).toFixed(2);
  }
  const quiet = K => { for (const s of said) if (!K || s.K === K) s.t = Math.max(s.t, s.long - .2); };

  // ---- one box of tools per favor ----
  const kits = new Set();
  function kit(F) {
    const group = new T.Group(); group.name = 'favor:' + F.id; group.visible = false; scene.add(group); const people = [], waits = [], clouds = [], crews = []; let feet = null;
    const K = {
      F, T, group, people, waits, paint, env, rand: Math.random, mine: true, get soft() { return graphics.reduceFlash ? .35 : 1; }, get high() { return graphics.high; },
      mark: (size, code, extra, o) => paint.mark(group, K.F, size, code, extra, o), shafts: (n, c) => paint.shafts(group, K.F, n, c), rope: (...a) => paint.rope(group, ...a), card: (...a) => paint.card(group, ...a), many: (...a) => paint.many(group, ...a),
      dots(n, order) { const d = paint.dots(group, n, order); clouds.push(d); return d; },
      sculpt(draw, o) { const m = paint.sculpt(draw, o); group.add(m); return m; },
      person(id, more = {}) { const w = folk.get(id), p = person(group, { weapon: null, ...w?.look, ...more }); p.id = id; people.push(p); return p; },
      // a piece of the Stairwater kit (a lamp, a boat): comes when its file is here
      piece(id, colors) { const h = new T.Group(); group.add(h); const wait = loadPiece(id, colors).then(p => { const m = p.make(); m.traverse(o => { if (o.isMesh) { o.castShadow = !/flower|leaf|glow/.test(o.material.name); o.frustumCulled = false; o.userData.painted = true; } }); h.add(m); h.info = p.info; h.ready = true; }).catch(e => { console.warn('Favor piece', id, e); h.ready = true; }); waits.push(wait); return h; },
      // n copies of a piece in a handful of draws: place the stand-ins it gives back (position, rotation, scale, visible); .glow = light of its lantern (a Color)
      pieces(id, n, colors) {
        const list = Array.from({ length: n }, () => Object.assign(new T.Object3D(), { glow: new T.Color(1.3, 1.3, 1.3) })), parts = [], m = new T.Matrix4(), none = new T.Matrix4().makeScale(0, 0, 0), wait = { ready: false };
        waits.push(loadPiece(id, colors).then(p => { const src = p.make(); src.updateMatrixWorld(true); src.traverse(o => { if (!o.isMesh) return; const lamp = o.material.name === 'glow', mat = lamp ? o.material.clone() : o.material; if (lamp) mat.color = new T.Color('#fff'); const i = new T.InstancedMesh(o.geometry, mat, n); i.castShadow = !/flower|leaf|glow/.test(o.material.name); i.frustumCulled = false; i.userData.painted = i.userData.shared = true; i.instanceMatrix.setUsage(T.DynamicDrawUsage); if (lamp) for (let k = 0; k < n; k++) i.setColorAt(k, list[k].glow); for (let k = 0; k < n; k++) i.setMatrixAt(k, none); group.add(i); parts.push({ i, at: o.matrixWorld.clone(), lamp }); }); wait.ready = true; }).catch(e => { console.warn('Favor piece', id, e); wait.ready = true; }));
        crews.push(() => { const any = list.some(o => o.visible); for (const p of parts) { p.i.visible = any; if (!any) continue; list.forEach((o, k) => { if (o.visible) { o.updateMatrix(); m.multiplyMatrices(o.matrix, p.at); p.i.setMatrixAt(k, m); if (p.lamp) p.i.setColorAt(k, o.glow); } else p.i.setMatrixAt(k, none); }); p.i.instanceMatrix.needsUpdate = true; if (p.lamp) p.i.instanceColor.needsUpdate = true; } }); crews.at(-1).wait = wait; return list;
      },
      dusk(k, list = []) { if (!K.mine) k *= .35; if (k * (K.fade ?? 1) >= want) { want = k * (K.fade ?? 1); spots = list.map(s => ({ ...s, x: s.x + group.position.x, z: s.z + group.position.z })); shade.value.set(...K.F.colors.dusk); } },
      say: (text, o) => say(K, text, o), hush: () => quiet(K),
      sfx(name, o) { if (!env.still) sound(name, { volume: K.mine ? 1 : .55, ...o }); },
      feel(f, x = 0, z = 0) { env.impact?.({ paint: { glow: f.color || '#ffd9a0', intensity: 1 }, hold: K.mine ? f.hold || 0 : 0, punch: K.mine ? (f.punch || 0) : 0, light: (f.light || 0) * (K.mine ? 1 : .5), flash: (f.flash || 0) * (K.mine ? 1 : 0), shake: (f.shake || 0) * (K.mine ? .6 : .25), shakeDuration: f.long || .18 + (f.shake || 0) * .5, rank: 4 }, V.set(x + group.position.x, 0, z + group.position.z).clone()); },
      look(x, z, zoom = 1, pull = .35) { if (!K.mine || graphics.reduceShake) return; cam.on = true; cam.x = (x + group.position.x - player.position.x) * pull; cam.z = (z + group.position.z - player.position.z) * pull; cam.zoom = zoom; },
      world(k, color, power = 1, dir = null) { world.k = Math.max(world.k, k * (K.mine ? 1 : .5)); world.color = color; world.power = power; world.dir = dir; },
      // where one of our heroes stands, in the group's own space
      hero() { const p = K.who?.position || player.position; return { x: p.x - group.position.x, z: p.z - group.position.z, y: p.y }; },
      get ready() { return crews.every(c => c.wait.ready) && people.every(p => p.ready || p.build()) && [...group.children].every(o => o.ready !== false); }, clouds,
      tick(dt) { for (const p of people) p.update(dt); for (const c of crews) c();
        // a soft round shadow under everybody: a body's real shadow costs as much as another body
        if (people.length) { feet ??= paint.blots(group, people.length); let any = false; people.forEach((p, i) => { const on = p.g.visible && p.g.position.y > -.6; any ||= on; feet.set(i, p.g.position.x, p.g.position.z, on ? .62 * p.scale * (1 - Math.min(.5, Math.max(0, p.g.position.y) * .3)) : 0); }); feet.done(any); }
        for (const c of clouds) c.update(dt); },
      clear() { for (const c of clouds) c.clear(); for (const p of people) { p.g.visible = false; p.pose({}); p.snap(); } K.fade = 1; },
    };
    kits.add(K); return K;
  }
  // First thing every frame (before the favors move), then `after` when they have said what they want.
  return {
    kit, quiet, say,
    before() { want = 0; spots = []; cam.on = false; world.k = 0; },
    after(dt) {
      paint.screen.value = env.pixels?.() || innerHeight;
      dim += (want - dim) * (1 - Math.exp(-dt * (want > dim ? 16 : 7))); if (dim < .004 && !want) dim = 0; dimU.value = dim; sheet.visible = dim > .004;
      if (sheet.visible) { const f = 1 / Math.tan(camera.fov * Math.PI / 360); wide.value.set(camera.aspect, 1, 0, 0); for (let i = 0; i < HOLES; i++) { const s = spots[i]; if (!s) { if (want) holes[i].w = 0; continue; } V.set(s.x, (s.y ?? .8) + raise(s.x, s.z), s.z); V.applyMatrix4(camera.matrixWorldInverse); const far = Math.max(.5, -V.z); V.applyMatrix4(camera.projectionMatrix); holes[i].set(V.x, V.y, s.r * f / far, s.k ?? 1); } }
      const soft = 1 - Math.exp(-dt * 6); if (cam.on) { camera.position.x += cam.x * soft; camera.position.z += cam.z * soft; }
      const goal = cam.on ? cam.zoom : 1; if (cam.now !== goal || camera.zoom !== cam.now) { cam.now += (goal - cam.now) * (1 - Math.exp(-dt * 5)); if (Math.abs(cam.now - goal) < .0008) cam.now = goal; camera.zoom = cam.now; camera.updateProjectionMatrix(); }
      if (world.k > .004) { borrowed ??= { sc: sun.color.clone(), s: sun.intensity, hc: hemi.color.clone(), gc: hemi.groundColor.clone(), h: hemi.intensity, d: sunDir.clone() }; const B = borrowed, k = Math.min(1, world.k); col.set(world.color); sun.color.copy(B.sc).lerp(col, k); hemi.color.copy(B.hc).lerp(col, k * .8); hemi.groundColor.copy(B.gc).lerp(col, k * .55); sun.intensity = B.s * (1 + (world.power - 1) * k); hemi.intensity = B.h * (1 + (world.power - 1) * .8 * k); if (world.dir) sunDir.copy(B.d).lerp(V.set(...world.dir), k).normalize(); } else giveBack();
      for (let i = said.length - 1; i >= 0; i--) { const s = said[i]; s.t += dt; if (s.t >= s.long) { s.el.remove(); said.splice(i, 1); } else place(s); }
    },
    clear() { quiet(); want = dim = 0; sheet.visible = false; giveBack(); if (cam.now !== 1) { cam.now = 1; camera.zoom = 1; camera.updateProjectionMatrix(); } last?.stop?.(); },
    warm(on) { sheet.visible = on; dimU.value = on ? .004 : 0; }, get muted() { return getVolume() <= 0; },
  };
}
