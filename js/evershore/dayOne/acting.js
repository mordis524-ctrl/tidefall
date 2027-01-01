// A MOVE MADE BY HAND IN BLENDER, played on his own body in a short scene (switch `threeDays`). The first one: he catches a fish (tools/blender-heroes/film/fishing.py).
//   const a = createActing({ url, body: () => heroModel.body });   a.at(seconds) = this moment of it, until a.stop()      a.fish(seconds, position, turn), a.pole(seconds) -> [lean, bend]: what he has in his hands
//   a.before() before his clips move, a.after() when they have moved. Hair and collar (bones x_...) stay with js/looks/flow.js
import * as T from 'three';
const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export function createActing({ url, body }) {
  const q = new T.Quaternion(), q2 = new T.Quaternion(), v = new T.Vector3(), was = []; let D = null, t = null, bones = null, owner = null, laid = false, failed = false;
  fetch(url).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { D = { ...j, q: Float32Array.from(new Int16Array(raw(j.q)), x => x / 32767), hips: new Float32Array(raw(j.hips)), pole: new Float32Array(raw(j.pole)), fish: new Float32Array(raw(j.fish)) }; }).catch(e => { failed = true; console.warn('day one, acting:', e.message); });
  const spot = s => { const f = Math.max(0, Math.min(D.n - 1, s * D.fps)), a = Math.floor(f); return [a, Math.min(D.n - 1, a + 1), f - a]; }, hips = new T.Vector3();
  function own() { const b = body(); if (!b || !D) return false; if (b === owner) return true; owner = b; const all = {}; b.traverse(o => { if (o.isBone) all[o.name.replace(':', '')] = o; }); bones = D.bones.map(n => n.startsWith('x_') ? null : all['mixamorig' + n] || null); bones.forEach((_, i) => { was[i] = new T.Quaternion(); }); return true; }
  return {
    get data() { return D; }, get on() { return t !== null; }, ready: () => !!D || failed, at(s) { t = s; }, stop() { t = null; },
    pole(s) { if (!D) return [0, 0]; const [a, b, k] = spot(s), P = D.pole; return [0, 1].map(c => P[a * 2 + c] + (P[b * 2 + c] - P[a * 2 + c]) * k); },
    fish(s, at, turn) { if (!D) return; const [a, b, k] = spot(s), F = D.fish; at.fromArray(F, a * 7).lerp(v.fromArray(F, b * 7), k); turn.fromArray(F, a * 7 + 3).slerp(q2.fromArray(F, b * 7 + 3), k); },
    before() { if (!laid) return; laid = false; bones.forEach((o, i) => o && o.quaternion.copy(was[i])); bones[0].position.copy(hips); },          // a clip doesn't write a bone again that stands still
    after() { if (t === null || !own()) return; const [a, b, k] = spot(t), B = bones.length; laid = true; hips.copy(bones[0].position); bones.forEach((o, i) => { if (!o) return; was[i].copy(o.quaternion); o.quaternion.copy(q.fromArray(D.q, (a * B + i) * 4).slerp(q2.fromArray(D.q, (b * B + i) * 4), k)); }); bones[0].position.fromArray(D.hips, a * 3).lerp(v.fromArray(D.hips, b * 3), k); },
  };
}
