// MINNOW at her fire: her body (assets/models/minnow.glb), how she stands, sits, points and waves, and where she looks.
// Her own `idle` clip is lively (a wide stance, a turn, open hands), so in the quiet scenes she stands the way the Rogue does: that clip is
// turned to fit her bones, slowed down, with her arms hanging clear of the skirt. Poses are directions of the limbs, see js/favors/people.js.
import * as T from 'three';
import { MINNOW, PLACES } from '../data/opening.js';
import { MODELS, needModel } from '../models.js';
import { person } from '../favors/people.js';
import { glowTex } from '../core.js';

// x = her left, y = up, z = forward
const SIT = { spine: [.16, 0, 0], RL: [-.16, -.10, 1], RK: [-.02, -1, .10], LL: [.13, -.06, 1], LK: [-.05, -1, -.26], RA: [-.20, -1, .22], RF: [.16, -.30, 1], LA: [.20, -1, .18], LF: [-.12, -.34, 1] };
const STAND = { RA: [-.21, -1, .02], RF: [-.02, -1, .20], LA: [.24, -1, -.02], LF: [.02, -1, .18] };
const WARM = '#ffe6cf';

export function createMinnow({ group, G, groundY }) {
  needModel('minnow'); needModel('heroRogue');
  const her = person(group, { ...MINNOW, voice: 'minnow', lines: [] }), head = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); her.g.visible = true;
  const me = { mode: 'sit', x: PLACES.minnow[0], z: PLACES.minnow[1], face: PLACES.minnowFace, to: null, drop: PLACES.seat, eyes: null, g: her.g, run: 3.9 };
  const slip = [0, 0]; let sit = 1, look = [0, 0], t = 0, dressed = false;

  // the Rogue's quiet stance on her bones: every turn is measured from the resting pose of each body
  function borrow() {
    const M = MODELS.minnow, R = MODELS.heroRogue; if (M.clips?.calm) return true; if (!M.ready || !(R.ready || R.failed)) return false; if (R.failed) { M.clips.calm = M.clips.idle; return true; }
    const c = R.clips.idle.clone(), pre = new T.Quaternion(), q = new T.Quaternion(); c.name = 'calm'; c.tracks = c.tracks.filter(k => k.name.endsWith('.quaternion') && M.scene.getObjectByName(k.name.slice(0, -11)) && !/Hand/.test(k.name));
    for (const k of c.tracks) { const n = k.name.slice(0, -11), from = R.scene.getObjectByName(n), to = M.scene.getObjectByName(n), v = k.values = k.values.slice(); pre.copy(to.quaternion).multiply(from.quaternion.clone().invert()); for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i).premultiply(pre); q.toArray(v, i); } }
    M.clips.calm = c; return true;
  }
  const play = (name, speed = 1) => her.play(name === 'idle' ? 'calm' : name, name === 'idle' ? .7 : speed);
  function dress() { if (dressed || !her.body) return; dressed = true; her.body.traverse(o => { if (!o.isMesh || o.userData.ol) return; o.castShadow = true; o.material = o.material.clone(); o.material.color.set(WARM); }); }

  function update(dt) {
    if (!borrow()) return; t += dt; if (!her.ready) play('idle');
    if (me.watch && !me.to) me.face = Math.atan2(me.watch.position.x - me.x, me.watch.position.z - me.z);
    if (me.to) { const dx = me.to[0] - me.x, dz = me.to[1] - me.z, d = Math.hypot(dx, dz), s = me.run * dt; me.face = Math.atan2(dx, dz); if (d <= s) { me.to = null; play('idle'); } else { me.x += dx / d * s; me.z += dz / d * s; } }
    sit += ((me.mode === 'sit' ? 1 : 0) - sit) * (1 - Math.exp(-dt * 5)); let d = me.face - her.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); her.g.rotation.y += d * (1 - Math.exp(-dt * 7));
    slip[0] *= Math.exp(-dt * 5); slip[1] *= Math.exp(-dt * 5); her.g.position.set(me.x + slip[0], groundY(me.x, me.z) - PLACES.seat * sit, me.z + slip[1]);
    // she turns her head to whoever she talks to, and never farther than a neck goes
    let yaw = 0, nod = 0; if (me.eyes && !me.to) { her.point('head', a); b.copy(me.eyes.isObject3D ? me.eyes.position : me.eyes).sub(a); if (me.eyes.isObject3D) b.y += me.eyes.userData.eyeY ?? 1.62; yaw = Math.atan2(b.x, b.z) - her.g.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); yaw = Math.max(-1, Math.min(1, yaw)); nod = Math.max(-.5, Math.min(.5, -Math.atan2(b.y, Math.hypot(b.x, b.z)))); }
    const f = 1 - Math.exp(-dt * 5); look[0] += (yaw - look[0]) * f; look[1] += (nod - look[1]) * f; const breath = Math.sin(t * 1.7), near = [look[1] * .8 + .03 * Math.sin(t * .9), look[0] * .75, .05 * Math.sin(t * .7)];
    if (me.to) her.pose({}, 12);
    else if (me.mode === 'sit') her.pose({ ...SIT, spine: [.16 + .018 * breath, look[0] * .18, 0], head: near }, 9);
    else if (me.mode === 'wave') { const w = Math.sin(t * 8.5) * .42; her.pose({ ...STAND, RA: [-.95, .34, .28], RF: [-.22 + w, 1, .22], head: near }, 12); }
    else if (me.mode === 'point') her.pose({ ...STAND, RA: [-.62, -.52, .58], RF: [-.30, .10, .95], head: near }, 9);
    else if (me.mode === 'cheer') { const u = Math.abs(Math.sin(t * 7)); her.g.position.y += .09 * u; her.pose({ ...STAND, RA: [-.62, .55, .42], RF: [-.02 - .12 * u, 1, .16], LA: [.62, .55, .42], LF: [.02 + .12 * u, 1, .16], head: near }, 13); }
    else if (me.mode === 'gasp') her.pose({ ...STAND, RA: [-.25, -.9, .42], RF: [.45, .95, .35], LA: [.25, -.9, .42], LF: [-.45, .95, .35], head: near }, 14);
    else her.pose({ ...STAND, head: near, spine: [.015 * breath, look[0] * .15, 0] }, 8);
    her.update(dt); dress();
  }
  return Object.assign(me, { play, update, headAt: (out = head) => her.point('head', out).add(b.set(0, .10, 0)), stand(face = null) { if (me.mode === 'sit') { const a = PLACES.minnowFace, x = Math.sin(a) * .62, z = Math.cos(a) * .62; me.x += x; me.z += z; slip[0] -= x; slip[1] -= z; }/* a step away from the log */ me.mode = 'stand'; if (face != null) me.face = face; }, faceTo(x, z) { me.face = Math.atan2(x - me.x, z - me.z); } });
}
