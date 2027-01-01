// THE NEW MINNOW (switch `newMinnow`): her body with everything that lives on it, for whoever puts her somewhere. Numbers and colors: js/data/minnowLook.js.
//   const her = createMinnowBody({ scene });   her.ready()   her.root (where she stands, rotation.y = where she looks)
//   her.play('stand' | 'walk' | 'run' | 'talk' | 'wave' | 'sitDown' | 'sit' | 'standUp' | 'sleep' | 'kneelDown' | 'kneel' | 'pickUp' | 'terrified' | 'walkBack', { speed: meters a second, from, to: seconds of the clip, pace: -1 = backwards })      her.update(dt)
//   her.face: .talk, .look, .mood, .closed (js/looks/face.js)      her.bracelet(false)      her.colors({ hair: '#5a3a22', eyes: '#3b6ea8', dress: '#7a4a9a', ribbon: '#3a2050', edge: '#3a2050' })
import * as THREE from 'three';
import { MODELS, needModel, spawnModel } from '../models.js';
import { actorMaterial } from '../graphics/actors.js';
import { dyeMap, dyeReady, lookMaterial, markHead } from './dye.js';
import { faceOf } from './face.js';
import { loadClips, withHands } from '../packs/motions.js';
import { MINNOW_BRACELET, MINNOW_COLORS, MINNOW_MORE, MINNOW_MOVES } from '../data/minnowLook.js';

const KEY = 'minnow';
// her colors on any copy of her body: each part is recolored by the two pictures beside her model (.dye.png, .hair.png)
export function colorMinnow(body, c) {
  const dye = { main: c.dress, trim: c.ribbon, metal: c.eyes, lining: c.edge }; body.traverse(o => { if (!o.isMesh || o.userData.ol) return; const own = o.userData.painted ??= o.material; if (!Object.values(c).some(Boolean)) { o.material = own; return; } o.material = lookMaterial(own, { hair: c.hair || null, dye }, dyeMap(KEY)); actorMaterial(o.material, ''); });
}
export const wearBracelet = (body, on) => body.traverse(o => { if (o.isMesh && o.name === 'bracelet') o.visible = !!on; });
export function createMinnowBody({ scene, colors = MINNOW_COLORS, bracelet = MINNOW_BRACELET }) {
  needModel(KEY); dyeMap(KEY); const root = new THREE.Group(); root.name = 'minnow'; scene.add(root); let mdl = null, face = null, now = '', act = null, want = ['stand', {}], own = {}, taught = [], rate = 1, until = null, tint = { ...colors }, wears = bracelet;
  function build() {
    if (mdl) return true; if (!MODELS[KEY].ready || !dyeReady(KEY)) return false; markHead(MODELS[KEY]); mdl = spawnModel(KEY); for (const a of new Set(Object.values(mdl.acts))) a.stop(); mdl.body.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); root.add(mdl.body); face = faceOf(mdl.body); colorMinnow(mdl.body, tint); wearBracelet(mdl.body, wears); teach(); start(...want); return true;
  }
  const moveOf = n => own[n] || MINNOW_MOVES[n], teach = () => { for (const c of taught.splice(0)) mdl.acts['own_' + c.name] = mdl.mixer.clipAction(c); };
  const more = () => loadClips(MINNOW_MORE).then(list => { if (!build()) return; for (const c of list) mdl.acts[c.name] ??= mdl.mixer.clipAction(withHands(c, mdl.body)); }).catch(e => console.warn('minnow:', e.message));
  function start(name, { speed = 0, soft = .28, from = null, to = null, pace = 1 } = {}) {
    const M = moveOf(name); if (M.more && !mdl.acts[M.clip]) { more().then(() => { if (want[0] === name && mdl.acts[M.clip]) start(...want); }); return; } const next = mdl.acts[M.clip]; if (!next) return; const same = act === next; if (!same) { next.reset(); next.setLoop(M.loop ? THREE.LoopRepeat : THREE.LoopOnce); next.clampWhenFinished = !M.loop; next.setEffectiveWeight(1).play(); if (act) { if (soft) next.crossFadeFrom(act, soft, false); else act.stop(); } act = next; }
    rate = pace; until = to; act.timeScale = M.walks && speed ? speed / M.walks * pace : pace; if (from !== null) { act.paused = false; act.enabled = true; act.time = from; } now = name; if (face) { face.talk = !!M.talk; face.closed = M.asleep ? 1 : 0; face.mood = M.mood || 'calm'; }
  }
  return {
    root, ready: build, get body() { return mdl?.body; }, get face() { return face; }, get doing() { return now; },
    play(name, o = {}) { want = [name, o]; if (mdl) start(name, o); },
    more /* fetches the moves marked `more` (js/data/minnowLook.js) before one needs them */, bracelet(on) { wears = on; if (mdl) wearBracelet(mdl.body, on); }, colors(c) { tint = { ...MINNOW_COLORS, ...c }; if (mdl) colorMinnow(mdl.body, tint); },
    update(dt) { if (!build()) return; mdl.mixer.update(dt); const M = moveOf(now), end = until ?? (rate < 0 ? 0 : act.getClip().duration); if (rate < 0 ? act.time <= end + .05 : act.time >= end - .05) { if (M.then) start(M.then, { soft: M.soft ?? .25 }); else if (until !== null) { act.time = until; act.timeScale = 0; } } },
    // clips of her own file of motions (assets/films/motions/minnow.glb, made by tools/films/motions.py), and what they are called here: { kneel: { clip: 'own_KneelIdle', loop: true }, ... }
    learn(clips, moves) { taught.push(...clips); Object.assign(own, moves); if (mdl) teach(); },
    dispose() { mdl?.mixer.stopAllAction(); root.removeFromParent(); },
  };
}
