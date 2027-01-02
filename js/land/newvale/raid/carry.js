// HE CARRIES TESS (switch `haulerCarry`): she lies in the Hauler's arms, picked up, held, carried and let go. Looks only: where he walks and when he lets go is index.js and catch.js.
// Both bodies have the same clips (lift, hold, carry, letgo), made together by tools/atelier/raiders/hauler_carry.py, and hers are counted from the spot HE stands on. So there is only one clock, his: every picture she takes the same second
// of the same clip, mixed exactly as his, and stands where he stands. Then his hands can't slip off her.
//   const c = createCarry({ rec, groundAt, heightOn })     c.load()     c.her(a)  a = one of js/town/bodies.js, or anything with { root, body }
//   c.lies(x, z, yaw)  she lies dazed before the spot where he is going to stand      c.held(e)  from here on she goes with him      c.falls(e, done)  she drops out of his arms, lands on her knees and gets up, then done()      c.off()
//   c.before() first thing in an update (her own clips must find their bones as they left them)      c.frame(dt) last of all, once the bodies stand right
import * as THREE from 'three';
import { loadClips } from '../../../packs/motions.js';
import { CARRY } from '../../../data/land/newvale/raid.js';
const V = () => new THREE.Vector3(), K = () => new THREE.Quaternion(), M = () => new THREE.Matrix4(), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function createCarry({ rec, groundAt, heightOn }) {
  let clips = null, job = null, me, root, body, hips, lids, bones = [], mode = 'off', e = null, t = 0, k = 1, soon = .15, done = null, laid = false; const spot = { x: 0, z: 0, yaw: 0, y: 0 };
  const own = new Map(), from = new Map(), out = new Map(), p0 = V(), pf = V(), po = V(), v = V(), q = K(), q1 = K(), m1 = M(), m2 = M(), sc = V(), lead = V();
  // the clips, read without a mixer: two mixers on one body would take each other's bones away
  const read = gltf => Object.fromEntries(gltf.map(c => [c.name, { long: c.duration, of: new Map(c.tracks.map(tr => { const [, bone, what] = /^(.*)\.(\w+)$/.exec(tr.name); return [bone + '.' + what, tr.createInterpolant(new Float32Array(tr.getValueSize()))]; })) }]));
  function sample(name, at, w, sum) {          // adds the clip's picture at that second, w = how much of it
    const c = clips[name]; if (!c || w <= 0) return sum; const all = sum + w, x = Math.min(c.long - 1e-4, Math.max(0, at)), P = c.of.get('pelvis.position')?.evaluate(x);
    for (const b of bones) { const r = c.of.get(b.name + '.quaternion')?.evaluate(x); if (!r) continue; q.fromArray(r); const o = out.get(b); if (!sum) o.copy(q); else o.slerp(q, w / all); } if (P) { v.fromArray(P); if (!sum) po.copy(v); else po.lerp(v, w / all); } return all;
  }
  // a new spot or a new clip: she goes on from exactly where she is now, and is there `s` seconds later
  function goOn(s, x, y, z, yaw) { hips.updateWorldMatrix(true, false); m1.copy(hips.matrixWorld); for (const b of bones) from.get(b).copy(b.quaternion); if (x !== undefined) { root.position.set(x, y, z); root.rotation.set(0, yaw, 0); body.rotation.set(0, 0, 0); } hips.parent.updateWorldMatrix(true, false); m2.copy(hips.parent.matrixWorld).invert().multiply(m1).decompose(pf, from.get(hips), sc); k = 0; soon = s; }
  const put = () => { root.position.set(spot.x, spot.y, spot.z); root.rotation.set(0, spot.yaw, 0); body.rotation.set(0, 0, 0); }, ahead = (f, s = 0) => [spot.x + Math.sin(spot.yaw) * f + Math.cos(spot.yaw) * s, spot.z + Math.cos(spot.yaw) * f - Math.sin(spot.yaw) * s];
  const his = () => { const f = rec(e), p = e.g.position; spot.x = p.x; spot.z = p.z; spot.y = heightOn(p.x, p.z) - (f?.low || 0); spot.yaw = f?.face ?? e.face ?? 0; return f; };
  const api = {
    load: () => job ??= loadClips(CARRY.file).then(g => { clips = read(g); }).catch(x => console.warn('carry', x.message)), ready: () => !!clips, get mode() { return mode; }, get spot() { return spot; },
    her(a) { me = a; root = a.root; body = a.body; hips = body.getObjectByName('pelvis'); lids = body.getObjectByName('x_lids'); bones = []; const names = new Set(Object.values(clips || {}).flatMap(c => [...c.of.keys()].map(n => n.split('.')[0]))); body.traverse(o => { if (names.has(o.name)) { bones.push(o); own.set(o, K()); from.set(o, K()); out.set(o, K()); } }); },
    lies(x, z, yaw) { const s = { x, z, yaw, y: groundAt(x, z) }; goOn(.16, s.x, s.y, s.z, s.yaw); Object.assign(spot, s); mode = 'lies'; },
    held(who) { e = who; if (mode === 'off') { his(); put(); k = 1; } mode = 'held'; },
    falls(who, then) { e = who; his(); goOn(.1); mode = 'falls'; t = 0; done = then; },
    off() { api.before(); mode = 'off'; done = null; },
    before() { if (!laid) return; laid = false; for (const b of bones) b.quaternion.copy(own.get(b)); hips.position.copy(p0); },
    frame(dt) {
      if (mode === 'off' || !clips || !bones.length) return; if (!laid) { for (const b of bones) own.get(b).copy(b.quaternion); p0.copy(hips.position); } laid = true; k = Math.min(1, k + dt / soon);
      if (mode === 'lies') { sample('lift', 0, 1, 0); put(); }
      else if (mode === 'held') {
        const f = his(), acts = f?.B.acts || {}; let sum = 0; for (const n of ['lift', 'hold', 'carry']) { const a = acts[n]; if (a) sum = sample(n, a.time, a.getEffectiveWeight(), sum); } if (!sum) sample('hold', 0, 1, 0);
        const a = acts.lift, low = a && a.getEffectiveWeight() > .5 ? 1 - soft(...CARRY.leaves, a.time) : 0; if (low) { const [x, z] = ahead(CARRY.before); spot.y += (groundAt(x, z) - spot.y) * low; } put();          // on a slope she lies on the sand, not on the height of his boots
      } else if (mode === 'falls') {
        t += dt; sample('letgo', t, 1, 0); const [x, z] = ahead(CARRY.lands[1], CARRY.lands[0]), y = spot.y; spot.y += (groundAt(x, z) - y) * soft(0, .5, t); put(); spot.y = y;
        if (t >= CARRY.up) { for (const b of bones) b.quaternion.copy(out.get(b)); hips.position.copy(po); const yaw = spot.yaw + CARRY.turned; goOn(.3, x, groundAt(x, z), z, yaw); mode = 'ends'; const f = done; done = null; f?.([x, z], yaw); }
      }
      if (mode === 'ends') { for (const b of bones) out.get(b).copy(own.get(b)); po.copy(p0); if (k >= 1) { api.off(); return; } }
      const w = k * k * (3 - 2 * k); for (const b of bones) { if (w < 1) b.quaternion.copy(from.get(b)).slerp(out.get(b), w); else b.quaternion.copy(out.get(b)); } if (w < 1) hips.position.copy(pf).lerp(po, w); else hips.position.copy(po);
      if (lids && (mode === 'lies' || mode === 'held' || t < .55)) lids.scale.set(1, 1, 1);          // dazed: her eyes are shut until she hits the sand
      root.updateMatrixWorld(true);
    },
  };
  return api;
}
