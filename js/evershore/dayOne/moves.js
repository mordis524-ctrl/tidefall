// RECORDED MOTIONS ON NOLAN'S BODY (switch `threeDays`): kneeling, sitting, sleeping, talking, picking something up (assets/films/motions/nolan.glb, docs/MOTIONS.md), laid over whatever his own animation does and taken off again, softly both ways.
//   const m = createMoves({ url, body: () => heroModel.body });   m.play('KneelDown', { from, to: seconds of the clip (stays there), pace, loop, fade })   m.stop(fade)   m.now, m.time
//   m.before() before his clips move, m.after(dt) when they have moved. The clips have no fingers: our own hand poses go on top (js/looks/handPose.js). Hair and collar stay with js/looks/flow.js
import * as T from 'three';
import { gltfLoader } from '../../models.js'; import { handsOf } from '../../looks/handPose.js'; import { handAt } from '../../data/handPoses.js';
const soft = k => k * k * (3 - 2 * k), FINGER = /Hand(Thumb|Index|Middle|Ring|Pinky)\d$/;
export function createMoves({ url, body }) {
  let clips = null, failed = false, owner = null, bones = null, hands = null, fingers = [], laid = false, now = null, t = 0, o = {}, w = 0, goal = 0, fade = .35, mix = 1; const q = new T.Quaternion(), v = new T.Vector3();
  gltfLoader.loadAsync(url).then(g => { clips = Object.fromEntries(g.animations.map(c => [c.name, { long: c.duration, tracks: c.tracks.map(k => { const p = T.PropertyBinding.parseTrackName(k.name); return { bone: p.nodeName.replace(':', ''), pos: p.propertyName === 'position', at: k.createInterpolant() }; }) }])); }).catch(e => { failed = true; console.warn('day one, motions:', e.message); });
  function own() {
    const b = body(); if (!b || !clips) return false; if (b === owner) return true; owner = b; laid = false; bones = new Map(); fingers = []; b.traverse(x => { if (!x.isBone) return; const n = x.name.replace(':', ''); bones.set(n, { o: x, was: new T.Quaternion(), last: new T.Quaternion(), from: new T.Quaternion(), wasP: new T.Vector3(), lastP: new T.Vector3(), fromP: new T.Vector3(), on: false }); if (FINGER.test(n)) fingers.push(bones.get(n)); }); hands = handsOf(b); return true;
  }
  return {
    ready: () => !!clips || failed, get now() { return goal ? now : null; }, get time() { return t; }, get weight() { return w; },
    play(name, { from = 0, to = null, pace = 1, loop = false, fade: f = .35 } = {}) { if (w > .02 && bones) for (const B of bones.values()) { B.from.copy(B.last); B.fromP.copy(B.lastP); } mix = w > .02 ? 0 : 1; now = name; t = from; o = { to, pace, loop }; goal = 1; fade = Math.max(.01, f); },
    stop(f = .35) { goal = 0; fade = Math.max(.01, f); }, off() { goal = w = 0; now = null; },
    before() { if (!laid) return; laid = false; for (const B of bones.values()) if (B.on) { B.o.quaternion.copy(B.was); if (B.pos) B.o.position.copy(B.wasP); B.on = false; } },          // a clip doesn't write a bone again that stands still
    after(dt) {
      if (!own() || !now) return; const c = clips[now]; if (!c) return; w = goal ? Math.min(1, w + dt / fade) : Math.max(0, w - dt / fade); mix = Math.min(1, mix + dt / fade); if (!w) { now = null; return; }
      t += dt * o.pace; if (o.loop) t = (t % c.long + c.long) % c.long; else { const end = o.to ?? (o.pace < 0 ? 0 : c.long); t = o.pace < 0 ? Math.max(end, t) : Math.min(end, t); } const k = soft(w), m = soft(mix); laid = true;
      for (const s of c.tracks) { const B = bones.get(s.bone); if (!B) continue; if (!B.on) { B.was.copy(B.o.quaternion); B.wasP.copy(B.o.position); B.on = true; B.pos = false; } const r = s.at.evaluate(t);
        if (s.pos) { B.pos = true; v.fromArray(r); if (mix < 1) v.lerpVectors(B.fromP, v, m); B.lastP.copy(v); B.o.position.lerpVectors(B.wasP, v, k); } else { q.fromArray(r).normalize(); if (mix < 1) q.slerpQuaternions(B.from, q, m); B.last.copy(q); B.o.quaternion.slerpQuaternions(B.was, q, k); } }
      if (hands) { for (const B of fingers) { B.was.copy(B.o.quaternion); B.on = true; B.pos = false; } for (const s of ['Left', 'Right']) hands[s].apply(handAt(now, s, t)); if (k < 1) for (const B of fingers) B.o.quaternion.slerpQuaternions(B.was, q.copy(B.o.quaternion), k); }
    },
  };
}
