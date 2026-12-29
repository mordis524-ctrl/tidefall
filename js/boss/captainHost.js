// THE NEW CAPTAIN AS A HOST (switch `newCaptain`): how he sits at his table, his own chair, and a clip laid over whatever his body is doing. Used by js/boss/captainSeat.js (so by the one who only sits there
// before the fight) and by his scenes js/boss/acts/captainHost.js. Looks only. Numbers: js/data/captainNew.js.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { CANDLES, SEAT } from '../data/captainNew.js';
import { toonOf } from '../core.js';
import { gltfLoader } from '../models.js';
import { candles, drapeOf, paintCaptain } from './captainDress.js';

// ---------- a clip on top: k = 1 only this clip, 0 nothing of it. After the mixer of this frame. drop() gives every bone back ----------
const cache = new WeakMap(), q = new THREE.Quaternion(), v = new THREE.Vector3();
function reader(clip) { let R = cache.get(clip); if (!R) cache.set(clip, R = clip.tracks.map(t => { const [bone, what] = t.name.split('.'); return { bone, turn: what === 'quaternion', f: t.createInterpolant() }; })); return R; }
export function lay(e, name, t, k = 1) {
  const B = e.mdl?.body, clip = e.mdl?.acts[name]?.getClip(); if (!B || !clip || k <= 0) return; const bones = e.laid ??= new Map();
  for (const T of reader(clip)) {
    let o = bones.get(T.bone); if (!o) { const b = B.getObjectByName(T.bone); if (!b) continue; bones.set(T.bone, o = { b, q: b.quaternion.clone(), p: b.position.clone(), qo: null, po: null }); }
    const { b } = o, val = T.f.evaluate(Math.min(t, clip.duration));
    // the mixer writes a bone only when its own clip moves it: what was laid on last time is taken off first
    if (T.turn) { if (o.qo && b.quaternion.equals(o.qo)) { if (o.at !== e.laidAt) b.quaternion.copy(o.q); } else o.q.copy(b.quaternion); q.fromArray(val); if (k >= 1) b.quaternion.copy(q); else b.quaternion.slerp(q, k); (o.qo ??= new THREE.Quaternion()).copy(b.quaternion); }
    else { if (o.po && b.position.equals(o.po)) { if (o.at !== e.laidAt) b.position.copy(o.p); } else o.p.copy(b.position); v.fromArray(val); if (k >= 1) b.position.copy(v); else b.position.lerp(v, k); (o.po ??= new THREE.Vector3()).copy(b.position); }
  }
}
export function drop(e) { if (!e.laid) return; for (const o of e.laid.values()) { if (o.qo && o.b.quaternion.equals(o.qo)) o.b.quaternion.copy(o.q); if (o.po && o.b.position.equals(o.po)) o.b.position.copy(o.p); } e.laid = null; }
export const loopAt = (e, name, t) => { const d = e.mdl?.acts[name]?.getClip().duration || 1; return (t % d + d) % d; };
export function turnHead(e, angle, nod = 0) {          // to his right, on top
  if (!angle && !nod) return; for (const [n, k] of [['neck', .45], ['head', .55]]) { const o = e.mdl?.body.getObjectByName(n); if (!o) continue; o.quaternion.multiply(q.setFromAxisAngle(v.set(0, 1, 0), -angle * k)).multiply(q.setFromAxisAngle(v.set(1, 0, 0), nod * k)); const L = e.laid?.get(n); if (L?.qo) L.qo.copy(o.quaternion); }
}

// ---------- in his chair ----------
export function sits(e, t, look = 0) { lay(e, 'sit', loopAt(e, 'sit', t)); turnHead(e, look); behind(e, 1); }
export function behind(e, k) { const D = drapeOf(e.mdl?.body); if (D) D.seat = k > 0 ? { k, ...SEAT.back } : null; }          // his cloth falls over the back of the chair
let asked = null;
export function chairFor(mesh, [x, z], floor) {          // his chair takes the place of the old one's shape: same mesh, so everything that moves or hides it still does
  asked ??= gltfLoader.loadAsync('assets/models/blender/bosses/captain_new_chair.glb'); asked.then(g => { let c = null; g.scene.traverse(o => { if (o.isMesh) c = o; }); if (!c || !mesh) return; const m = toonOf(c.material); m.emissiveMap = m.map; paintCaptain(m); mesh.geometry = c.geometry.clone().rotateY(-Math.PI / 2).translate(x, floor, z); mesh.material = m; mesh.castShadow = true; }).catch(err => console.warn('His chair failed', err));
}
// every frame of the fight: how many candles burn. One goes out with every seventh of his health and never comes back while he fights; the last one burns until the sea closes over him (js/boss/acts/captainHost.js)
export function burning(e, sfx) {
  if (!e?.mdl) return; behind(e, 0); if (!NEW.captainCandles) { candles(e.mdl.body, 7); return; }
  const n = Math.max(1, Math.min(7, Math.ceil(7 * Math.max(0, e.hp) / (e.max || e.def.hp)))); if (n < e.wicks) sfx?.('lampOut', { volume: .9, pitch: 1.25 - (6 - n) * .07 }); e.wicks = n; candles(e.mdl.body, n, false, CANDLES.fades);
}
