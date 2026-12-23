// PET BATTLES: the place where a battle is seen. Its own small scene, drawn instead of the land while it lasts, so it looks the same from a
// land with hills, a room or a test page, and costs the land nothing. Which place: js/battles/places/ (a wall by the sea, one day a cloud).
//   const stage = await createStage({ renderer, place:'harbor', sky? });     stage.frame(dt) draws one picture
//   stage.run(seconds, k => ...) and wait(seconds) are promises on the stage's own clock · stage.fast = 6 hurries everything
//   stage.shot({ at, look, fov }, seconds) moves the camera there · stage.shot('home', 1) goes back · stage.shake(k)
import * as T from 'three';
import { gamePost } from '../graphics/post.js';
import { createBits } from './bits.js';
import { createMat } from './mat.js';
import { harbor } from './places/harbor.js';
import { mood } from './actor.js';

const PLACES = { harbor };
export const smooth = k => k * k * (3 - 2 * k), out = k => 1 - (1 - k) ** 3, back = k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, mix = (a, b, k) => a + (b - a) * k;
export async function createStage({ renderer, place = 'harbor', sky = null, small = false }) {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(34, innerWidth / innerHeight, .1, 1500); scene.name = 'petBattle'; scene.fog = new T.FogExp2('#5a3a80', .004);
  const set = await PLACES[place]({ scene, renderer, sky, small }); const bits = createBits(scene), mat = createMat(); scene.add(mat); mood.rim.value.set(set.light.rim); mood.rimDir.value.set(...set.light.rimFrom).normalize();
  const hemi = new T.HemisphereLight(set.light.sky, set.light.ground, set.light.fill), key = new T.DirectionalLight(set.light.key, set.light.strength); key.position.set(...set.light.from); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 3; scene.add(hemi, key, key.target);
  const flash = new T.PointLight('#ffd9a0', 0, 9, 1.6); scene.add(flash);
  const post = gamePost(renderer, scene, cam, set.look), tasks = [], actors = [], ticks = []; let t = 0, shake = 0, wide = 1, dark = 0, fast = 1;
  // ---- the camera ----
  // `home` says what has to be seen; the lens opens until it fits, so a phone held upright shows both pets too
  const now = { at: new T.Vector3(), look: new T.Vector3(), fov: 34, lift: 0, tilt: 0 }, V = new T.Vector3();
  const tall = () => innerWidth / innerHeight < .9;
  function home() { const p = tall(); return p ? { at: [1.55, 1.55, -6.2], look: [-.08, .98, .9], fov: 44, lift: .17 } : { at: [1.15, 1.18, -5.35], look: [-.18, 1.02, 1.1], fov: innerWidth / innerHeight > 1.5 ? 33 : 38, lift: .105 }; }
  const full = s => ({ fov: 34, lift: 0, tilt: 0, ...(s === 'home' ? home() : s) }); let goal = 'home', on = 0;
  function set_(s) { s = full(s); now.at.set(...s.at); now.look.set(...s.look); now.fov = s.fov; now.lift = s.lift; now.tilt = s.tilt; }
  function shot(s, seconds = 1, ease = smooth) { const mine = ++on, a = { at: now.at.clone(), look: now.look.clone(), fov: now.fov, lift: now.lift, tilt: now.tilt }, b = full(s); goal = s; if (!seconds) { set_(s); return Promise.resolve(); }
    return run(seconds, k => { if (mine !== on) return; const e = ease(k); now.at.lerpVectors(a.at, V.set(...b.at), e); now.look.lerpVectors(a.look, V.set(...b.look), e); now.fov = mix(a.fov, b.fov, e); now.lift = mix(a.lift, b.lift, e); now.tilt = mix(a.tilt, b.tilt, e); }); }
  function lens() {
    cam.aspect = innerWidth / innerHeight; const open = tall() ? Math.max(1, .62 / cam.aspect) : 1; cam.fov = Math.min(74, now.fov * (goal === 'home' ? 1 : tall() ? 1.45 : 1) * Math.min(open, 1.3)); const sw = .012 + shake * .09;
    cam.position.copy(now.at).add(V.set(Math.sin(t * .31) * .035 + Math.sin(t * 41) * shake * .05, Math.sin(t * .43 + 1) * .022 + Math.sin(t * 53) * shake * .05, 0)); cam.lookAt(now.look.x + Math.sin(t * .27) * sw, now.look.y + Math.cos(t * .37) * sw * .6, now.look.z); cam.rotateZ(now.tilt); cam.setViewOffset(innerWidth, innerHeight, 0, now.lift * innerHeight, innerWidth, innerHeight); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  // ---- time ----
  const run = (seconds, fn = () => {}) => new Promise(ok => tasks.push({ t: 0, seconds: Math.max(.001, seconds), fn, ok })), wait = s => run(s);
  /** a pose from here to there: act(actor, {y:.4, tall:1.2}, .2, out) */
  const act = (a, to, seconds = .3, ease = smooth) => { const from = {}; for (const k in to) from[k] = a.pose[k]; return run(seconds, k => { const e = ease(k); for (const p in to) a.pose[p] = mix(from[p], to[p], e); }); };
  function step(dt) {
    for (const q of [...tasks]) { q.t += dt; const k = Math.min(1, q.t / q.seconds); q.fn(k, dt); if (k >= 1) { tasks.splice(tasks.indexOf(q), 1); q.ok(); } }
    t += dt; shake = Math.max(0, shake - dt * 2.4); flash.intensity *= Math.exp(-dt * 7); lens(); for (const a of actors) a.update(dt, cam.position); for (const f of ticks) f(dt, t); bits.update(dt); set.update(t, dt, cam);
  }
  const base = { hemi: hemi.intensity, key: key.intensity, rim: mood.rimK.value };
  const me = { scene, cam, bits, set, mat, key, hemi, run, wait, act, shot, actors, ticks, now, get t() { return t; }, set fast(v) { fast = v; }, get fast() { return fast; },
    shake(k = .4) { shake = Math.max(shake, k); }, light(at, color, k = 14) { flash.position.set(...at); flash.color.set(color); flash.intensity = k; },
    /** 0 = as always, 1 = only what glows can be seen (for the grand moves) */
    dim(to, seconds = .8) { const a = dark; return run(seconds, k => { dark = mix(a, to, smooth(k)); hemi.intensity = base.hemi * (1 - .72 * dark); key.intensity = base.key * (1 - .85 * dark); mood.rimK.value = base.rim * (1 - .3 * dark); mood.tint.value.setRGB(1 - .52 * dark, 1 - .50 * dark, 1 - .36 * dark); set.dim?.(dark); }); }, get dark() { return dark; },
    add(a) { actors.push(a); scene.add(a.root); return a; }, remove(a) { const i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); a.dispose(); },
    /** where a point of the world is on the window: [x, y] in pixels, or null behind the camera */
    screen(p) { V.set(...p).project(cam); return V.z > 1 ? null : [(V.x + 1) / 2 * innerWidth, (1 - V.y) / 2 * innerHeight]; },
    frame(dt) { step(Math.min(.05, dt) * fast); post.render(); }, step, draw: () => post.render(), size() { post.setSize(innerWidth, innerHeight); lens(); },
    dispose() { mood.tint.value.set('#fff'); for (const a of [...actors]) me.remove(a); set.dispose?.(); bits.dispose(); mat.geometry.dispose(); mat.material.map.dispose(); mat.material.dispose(); key.shadow.map?.dispose(); scene.clear(); } };
  set_('home'); lens(); return me;
}
