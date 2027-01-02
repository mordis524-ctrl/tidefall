// A FACE THAT LIVES: real lids that blink, eyes that turn, brows that answer, a mouth that opens when she talks. For a model with the bones x_eyeL/R, x_lidL/R, x_browL/R, x_jaw, x_lipL/R (tools/blender-heroes/rig/minnow.py, nolan2_face.py).
//   addFace(body, 'minnow')   once per body (js/models.js, `face`), then   faceOf(body)   has:
//     .say('s3_nolan_1', () => audio.currentTime)   the mouth follows that recorded line (js/data/lips.js, made by tools/voices/lips.py) and stops with it. Without the clock it starts right now. false = no such line
//     .hush()                                       stop, when the player clicks on
//     .talk = true | false | [open 0..1, shape -1 round .. 1 wide]   for lines nobody recorded, or whoever works the mouth out himself (js/evershore/dayOne/mouth.js); a recorded one goes first      .look = Object3D | Vector3 | null (who her eyes follow)      .mood = 'calm' | 'happy' | 'sad' | 'surprised' | 'worried'      .closed = 0 .. 1 (1 = her eyes are shut, asleep)
import * as THREE from 'three';
import { FACES } from '../data/faces.js';
import { LIPS, LIPS_FPS } from '../data/lips.js';
import { camera } from '../core.js';

const X = new THREE.Vector3(1, 0, 0), Yy = new THREE.Vector3(0, 1, 0), Zz = new THREE.Vector3(0, 0, 1), a = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), RAD = Math.PI / 180, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const faceOf = body => { let f = null; body.traverse(o => { f ??= o.userData.face || null; }); return f; };
export function addFace(root, name) {
  const F = FACES[name]; let sk = null; root.traverse(o => { if (!sk && o.isSkinnedMesh && !o.userData.ol) sk = o.skeleton; }); if (!F || !sk || sk.userData_face) return null; sk.userData_face = true;
  const B = {}; for (const k of ['x_eyeL', 'x_eyeR', 'x_lidL', 'x_lidR', 'x_browL', 'x_browR', 'x_jaw', 'x_lipL', 'x_lipR']) { const o = sk.bones.find(o => o.name === k); if (!o) return null; B[k] = { o, q: o.quaternion.clone(), p: o.position.clone() }; } const head = sk.bones.find(o => /Head$/.test(o.name)), back = new THREE.Quaternion(); new THREE.Matrix4().copy(sk.boneInverses[sk.bones.indexOf(head)]).decompose(a, back, new THREE.Vector3());          // her head at rest looks along +z
  const me = { talk: false, look: null, mood: 'calm', closed: 0 }; root.userData.face = me; let t = Math.random() * 20, wait = 1 + Math.random() * 3, open = 0, wide = 0, shut = 0, yaw = 0, pitch = 0, dart = [0, 0], next = 0, last = 0, line = null; const mood = { ...F.moods.calm };
  me.say = (name, clock = null) => { const l = LIPS[name]; line = l ? { open: l[0], shape: l[1], clock, from: null } : null; return !!l; }; me.hush = () => { line = null; }; Object.defineProperty(me, 'saying', { get: () => !!line });
  const digit = (w, x, off) => { const i = Math.max(0, Math.floor(x)), f = x - i, at = k => k < w.length ? w.charCodeAt(k) - 48 : off; return x <= 0 ? at(0) : at(i) * (1 - f) + at(i + 1) * f; };
  // turn = degrees around her own three directions, move = meters along them
  const set = (k, x = 0, y = 0, z = 0, mx = 0, my = 0, mz = 0) => { const b = B[k]; q.setFromAxisAngle(X, x * RAD); if (y) q.premultiply(q2.setFromAxisAngle(Yy, y * RAD)); if (z) q.premultiply(q2.setFromAxisAngle(Zz, z * RAD)); b.o.quaternion.copy(b.q).multiply(q); b.o.position.copy(b.p); if (mx || my || mz) b.o.position.add(a.set(mx, my, mz).applyQuaternion(b.q)); b.o.updateMatrix(); b.o.matrixWorld.multiplyMatrices(b.o.parent.matrixWorld, b.o.matrix); };
  function run(dt) {
    t += dt; const k = 1 - Math.exp(-dt * 7), M = F.moods[me.mood] || F.moods.calm; for (const n in mood) mood[n] += ((M[n] ?? 0) - mood[n]) * k;
    // where she looks: at somebody, or somewhere near, in small quick jumps as eyes do
    let wy = 0, wp = 0; if (me.look) { head.matrixWorld.decompose(a, q, new THREE.Vector3()); const from = a.clone(); a.copy(me.look.isObject3D ? me.look.getWorldPosition(new THREE.Vector3()) : me.look); if (me.look.isObject3D && !me.look.isBone) a.y += me.lookUp ?? 1.6; a.sub(from).applyQuaternion(q.multiply(back).invert()); if (a.z > .05) { wy = clamp(Math.atan2(a.x, a.z) / RAD, -F.look[0], F.look[0]); wp = clamp(-Math.atan2(a.y - .08, Math.hypot(a.x, a.z)) / RAD, -F.look[1], F.look[1]); } }
    if ((next -= dt) < 0) { next = .5 + Math.random() * 2.2; const s = me.look ? 1.1 : 3.2; dart = [(Math.random() * 2 - 1) * s, (Math.random() * 2 - 1) * s * .45]; } const g = 1 - Math.exp(-dt * 26); yaw += (wy + dart[0] - yaw) * g; pitch += (wp + dart[1] - pitch) * g;
    if ((wait -= dt) < -F.blink) wait = Math.random() < .14 ? .10 : 1.9 + Math.random() * 3.6; const b = wait < 0 ? Math.sin(Math.min(1, -wait / F.blink) * Math.PI) ** .7 : 0; shut += (me.closed - shut) * (1 - Math.exp(-dt * 5)); const lid = clamp(Math.max(b, shut, mood.lid + pitch * .012 * (1 - b)), -.12, 1);
    for (const s of ['L', 'R']) { set('x_eye' + s, pitch, yaw); B['x_eye' + s].o.scale.setScalar(1 - .05 * Math.max(0, lid)); B['x_eye' + s].o.updateMatrix(); B['x_eye' + s].o.matrixWorld.multiplyMatrices(B['x_eye' + s].o.parent.matrixWorld, B['x_eye' + s].o.matrix); set('x_lid' + s, F.lid * lid, 0, 0, 0, 0, .0012 * Math.max(0, lid)); }
    // talking: syllables in groups with short rests, and two shapes of the mouth, wide and round
    let heard = null; if (line) { line.from ??= t; const s = (line.clock ? +line.clock() || 0 : t - line.from) + .05, x = s * LIPS_FPS; if (x > line.open.length) line = null; else heard = [digit(line.open, x, 0) / 9, (digit(line.shape, x, 5) - 5) / 4.5]; }          // a little early: lips move before the sound
    heard ??= Array.isArray(me.talk) ? me.talk : null; const say = heard ? 1 : me.talk ? (Math.sin(t * 1.9) + .6 * Math.sin(t * 3.1 + 1) > -.95 ? 1 : 0) : 0, want = heard ? heard[0] : say * Math.max(0, .30 + .42 * Math.sin(t * 15.1) + .30 * Math.sin(t * 9.3 + 1.3) + .18 * Math.sin(t * 23.7)), shape = heard ? heard[1] : say * Math.sin(t * 5.3 + .8 * Math.sin(t * 2.1)); open += (want - open) * (1 - Math.exp(-dt * (heard ? 34 : 24))); wide += (shape - wide) * (1 - Math.exp(-dt * 12)); const jaw = open + mood.jaw;
    set('x_jaw', F.jaw * jaw); const lip = (.0022 * wide + .0016 * mood.smile) - .0012 * open; for (const [s, m] of [['L', 1], ['R', -1]]) set('x_lip' + s, 0, 0, 0, m * lip, .0022 * mood.smile - .0030 * jaw, -.0008 * wide);
    const nod = say ? .0011 * Math.sin(t * 2.7) + .0009 * open : 0; for (const [s, m] of [['L', 1], ['R', -1]]) set('x_brow' + s, 0, 0, m * mood.tilt, 0, mood.brow * .001 + nod + .0006 * b * -1, 0);
  }
  const update = sk.update; sk.update = function () { const now = performance.now() / 1000, dt = now - last; if (dt > .0005) { last = now; if (me.always /* BIGTALK: he stands in a picture of his own */ || a.setFromMatrixPosition(head.matrixWorld).distanceTo(camera.position) < F.far) run(clamp(dt, .001, .1)); } update.call(sk); };
  return me;
}
