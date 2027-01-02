// Bones of a button creature, without clips: a move sets angles, rig.solve() puts everything where it belongs. Angles in degrees, +z is forward, +x his left.
//   rig.turn('head', pitch, yaw, roll)   adds up (pitch > 0 = nose down)      rig.shift('hips', x, y, z)      rig.grow('eyeL', 1, .1, 1)      rig.put('pawFL', x, y, z, pitch) = exactly there
//   rig.hose(['armL0' .. ], from, to, bow) = a yarn arm between two places, it bends like a garden hose      after the bones: later(rig) may write rig.W[i] itself
import * as T from 'three';
const RAD = Math.PI / 180, q0 = new T.Quaternion(), e0 = new T.Euler(0, 0, 0, 'YXZ'), a0 = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), m0 = new T.Matrix4(), m1 = new T.Matrix4(), ONE = new T.Vector3(1, 1, 1);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2, S = Math.sin, C = Math.cos;
export const near = (a, b, dt, rate) => a + (b - a) * (1 - Math.exp(-dt * rate));          // goes there softly, the same with 30 and with 144 pictures a second
export function dice(seed) { let s = (seed * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export class Rig {
  constructor(list) {
    this.of = Object.fromEntries(list.map(([n], i) => [n, i])); this.names = list.map(b => b[0]); this.up = list.map(b => b[2] ? this.of[b[2]] : -1); this.home = list.map(b => new T.Vector3(...b[1])); this.bones = list.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.W = this.bones.map(b => b.matrixWorld); this.back = this.home.map(h => new T.Matrix4().makeTranslation(-h.x, -h.y, -h.z)); const n = list.length; this.r = new Float32Array(n * 3); this.p = new Float32Array(n * 3); this.s = new Float32Array(n * 3); this.step = this.home.map((h, i) => this.up[i] < 0 ? h.clone() : h.clone().sub(this.home[this.up[i]])); this.mine = new Uint8Array(n);
  }
  rest() { this.r.fill(0); this.p.fill(0); this.s.fill(1); }
  turn(n, x, y = 0, z = 0) { const i = this.of[n] * 3; this.r[i] += x; this.r[i + 1] += y; this.r[i + 2] += z; }
  shift(n, x, y, z) { const i = this.of[n] * 3; this.p[i] += x; this.p[i + 1] += y; this.p[i + 2] += z; }
  grow(n, x, y = x, z = x) { const i = this.of[n] * 3; this.s[i] *= x; this.s[i + 1] *= y; this.s[i + 2] *= z; }
  solve(later) {
    const { r, p, s } = this; for (let i = 0; i < this.W.length; i++) { const k = i * 3; e0.set(r[k] * RAD, r[k + 1] * RAD, r[k + 2] * RAD); const W = this.W[i].compose(a0.set(p[k], p[k + 1], p[k + 2]).add(this.step[i]), q0.setFromEuler(e0), a1.set(s[k], s[k + 1], s[k + 2])); if (this.up[i] >= 0) W.premultiply(this.W[this.up[i]]); }
    later?.(this);
  }
  place(n, out) { return out.setFromMatrixPosition(this.W[this.of[n]]); }          // where a bone is now, inside the creature
  spot(n, at, out) { return out.copy(at).sub(this.home[this.of[n]]).applyMatrix4(this.W[this.of[n]]); }          // where a place of the body at rest is now, if bone n carries it
  set(n, at, q, size = ONE) { this.W[this.of[n]].compose(at, q, size); }
  hose(names, from, to, bow, thin = 1) {          // bones along a soft curve. Each is turned from how it was sculpted, and pulled longer along the arm
    const H = names.map(n => this.home[this.of[n]]), n = names.length, first = H[0], last = H[n - 1], long = a3.copy(last).sub(first).length(), dir = a3.divideScalar(long).clone(), at = t => { const u = 1 - t; return new T.Vector3().addScaledVector(from, u * u).addScaledVector(bow, 2 * u * t).addScaledVector(to, t * t); }; let L = 0, was = from; for (let i = 1; i <= 8; i++) { const p = at(i / 8); L += p.distanceTo(was); was = p; } const k = L / long;
    for (let i = 0; i < n; i++) { const t = i / (n - 1); a1.copy(bow).sub(from).multiplyScalar(1 - t).addScaledVector(a2.copy(to).sub(bow), t).normalize(); q0.setFromUnitVectors(dir, a1); m1.makeRotationFromQuaternion(q0); const e = m0.identity().elements, d = [dir.x, dir.y, dir.z]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) e[b * 4 + a] = (a === b ? thin : 0) + (k - thin) * d[a] * d[b]; this.W[this.of[names[i]]].copy(m1).multiply(m0).setPosition(at(t)); }
  }
}
// FEET: a paw stands still on the ground while the body goes over it. p = its place in the step 0 .. 1, M = { step, ground, lift } -> how far forward, how high, how it tips
export function foot(p, M, out) { p = ((p % 1) + 1) % 1; if (p < M.ground) { const e = p / M.ground; out.z = M.step * (.5 - e); out.y = 0; out.tip = e > .82 ? (e - .82) / .18 * 16 : 0; } else { const e = (p - M.ground) / (1 - M.ground); out.z = M.step * (ease(e) - .5); out.y = S(e * Math.PI) * M.lift; out.tip = 16 * (1 - e) - 10 * S(e * Math.PI) * e; } return out; }
// Blinking: returns 1 = open .. 0 = shut
export function blinker(r, every = [1.8, 5]) { let t = mix(...every, r()); return dt => { if ((t -= dt) < -.16) t = r() < .18 ? .14 : mix(...every, r()); return t < 0 ? 1 - S(clamp(-t / .16) * Math.PI) : 1; }; }
// Where it looks: turn and lift of the head toward me.seen, softly, or around by itself now and then
export function gaze(me, r, far, height) {
  let yaw = 0, tilt = 0, to = 0, up = 0, wait = mix(1, 4, r()); const v = new T.Vector3();
  return (dt, free = 1, rate = 5) => { let y = 0, t = 0; if (me.seen) { v.copy(me.seen).applyMatrix4(m0.copy(me.mesh.matrixWorld).invert()); y = clamp(Math.atan2(v.x, v.z) / RAD, -far, far); if (Math.abs(Math.atan2(v.x, v.z) / RAD) > 150) y *= .2; t = clamp(-Math.atan2(v.y - height, Math.hypot(v.x, v.z)) / RAD, -38, 30); } else { if ((wait -= dt) < 0) { wait = mix(1.4, 5, r()); to = r() < .3 ? 0 : mix(-.8, .8, r()) * far; up = mix(-8, 10, r()); } y = to * free; t = up * free; } yaw = near(yaw, y, dt, rate); tilt = near(tilt, t, dt, rate); return [yaw, tilt]; };
}
