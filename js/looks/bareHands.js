// NOTHING IN HIS HANDS (js/places/calm.js says when): every weapon he holds can't be seen, his fingers are loose, and he stands and runs without one.
// The weapon stays where it is, so it is back at once. From one way of standing to the other his whole body goes softly, whatever clips play.
import * as THREE from 'three';
import { CALM, LOOSE_HAND } from '../data/calm.js';
// A hero's own run keeps the arm with the weapon still. Without one that arm swings like the other: the left arm's way, mirrored, half a stride later. The bones of both arms
// mirror each other in every body we have (x, -y, -z, w)
const runs = new Map();
export function bareRun(clip) {
  if (!clip) return null; if (runs.has(clip)) return runs.get(clip); const c = clip.clone(); c.name = 'RunBare';
  for (const t of c.tracks) { const m = t.name.match(/^(.*)Right(Shoulder|Arm|ForeArm|Hand)\.quaternion$/), L = m && clip.tracks.find(q => q.name === `${m[1]}Left${m[2]}.quaternion`); if (!L) continue; const n = L.times.length - 1, V = new Float32Array(L.values.length); for (let i = 0; i <= n; i++) { const j = (i + Math.round(n / 2)) % n * 4, v = L.values; V[i * 4] = v[j]; V[i * 4 + 1] = -v[j + 1]; V[i * 4 + 2] = -v[j + 2]; V[i * 4 + 3] = v[j + 3]; if (i) { let d = 0; for (let k = 0; k < 4; k++) d += V[i * 4 + k] * V[i * 4 - 4 + k]; if (d < 0) for (let k = 0; k < 4; k++) V[i * 4 + k] *= -1; } } t.times = L.times; t.values = V; }
  runs.set(clip, c); return c;
}
const soft = k => k * k * (3 - 2 * k);
export function createBare() {
  let on = false, left = 0, shown = 1, body = null, bones = [], dirty = false;          // left = seconds of the way from one pose to the other, shown = how much of the weapon is there
  const held = b => { const out = []; for (const n of ['RightHand', 'LeftHand', 'LeftForeArm']) for (const c of b.getObjectByName('mixamorig' + n)?.children || []) if (c.userData.weapon) out.push(c); return out; };
  function meet(b) { if (b === body) return; body = b; bones = []; left = 0; dirty = false; b.traverse(o => { if (o.isBone) bones.push({ o, raw: o.quaternion.clone(), from: o.quaternion.clone() }); }); }
  return {
    empty() { shown = 0; },          // TESSSWORD: it broke, so it is gone at once
    get on() { return on; }, get shown() { return shown; },
    turn(v) { if (v === on) return; on = v; if (body) { left = CALM.ease; for (const b of bones) b.from.copy(b.o.quaternion); } },
    // before his animation plays: what was laid over it in the last picture is taken off
    before(b) { meet(b); if (dirty) for (const q of bones) q.o.quaternion.copy(q.raw); dirty = false; },
    after(b, right, leftHand, dt) {
      if (!on && left <= 0 && shown === 1) return;
      if (on || left > 0) { for (const q of bones) q.raw.copy(q.o.quaternion); dirty = true; }
      if (on) { right?.apply(LOOSE_HAND); leftHand?.apply(LOOSE_HAND); }
      if (left > 0) { const k = 1 - soft(left / CALM.ease); left = Math.max(0, left - dt); for (const q of bones) q.o.quaternion.slerpQuaternions(q.from, q.o.quaternion.clone(), k); }
      shown = Math.max(0, Math.min(1, shown + (on ? -dt : dt) / CALM.weapon));
      for (const p of held(b)) { p.visible = shown > 0; for (const c of p.children) { const s = c.userData.fullSize ??= c.scale.clone(); c.scale.copy(s).multiplyScalar(Math.max(.001, soft(shown))); } }
    },
  };
}
