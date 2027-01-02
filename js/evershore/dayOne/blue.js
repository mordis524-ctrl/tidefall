// BLUE, the butterfly who lives with Nolan (switch `threeDays`). One butterfly with a place to be; he flies there by himself, and sits down when it is somebody's shoulder.
//   const blue = createBlue({ scene, root });   blue.go(to, { sit, speed, snap, wide })   to = () => Vector3 (flat heights, as every body in the scene), or null = he is gone      blue.home(Object3D | null, true heights?) for his moment in the room
//   rail = he is exactly where `to` says in every picture (a flight that is drawn from place to place)      spin = how fast he circles (with wide)      fast = his wings beat as in alarm
//   sit = how he faces while he sits: () => angle      wide = circles around that place, that many meters      blue.there = he has arrived
import * as T from 'three';
import { makeButterfly } from '../../fx/butterflyLook.js'; import { sparkTrail } from '../../opening/trail.js'; import { raise } from '../../land/lift.js';
const S = Math.sin, C = Math.cos, wrap = a => Math.atan2(S(a), C(a));
export function createBlue({ scene }) {
  const b = makeButterfly({ size: .25, glow: .7 }), R = b.root, p = R.position, to = new T.Vector3(), was = new T.Vector3(), v = new T.Vector3(), d = new T.Vector3(); R.name = 'day:blue'; R.rotation.order = 'YXZ'; R.userData.eye = 0; R.visible = false; scene.add(R); const trail = sparkTrail(scene, 60), high = new T.Vector3(); trail.mesh.name = 'day:blueTrail';
  let goal = null, o = {}, t = 0, there = false, yaw = 0, sat = 0;
  const me = {
    root: R, get there() { return there; }, get on() { return !!goal; }, get at() { return p; }, held: false,
    go(to, more = {}) { goal = to; o = more; there = false; if (!to) { R.visible = false; return; } if (more.snap || !R.visible) { p.copy(to()); if (more.from) p.copy(more.from); v.set(0, 0, 0); there = !!more.snap && !!more.sit; sat = there ? 1 : 0; } R.visible = true; },
    wipe() { trail.clear(); },          // the camera has just been cut: no star hangs before its glass
    // small stars stay behind him when he shows the way
    tail(dt) { trail.update(dt, high.set(p.x, p.y + raise(p.x, p.z), p.z), R.visible && !me.held && !!o.tail); },
    update(dt) {
      me.tail(dt); if (!goal || me.held || !dt) return; t += dt; to.copy(goal()); const wide = o.wide || 0; if (o.rail) { v.subVectors(to, p).divideScalar(dt); p.copy(to); const sp = Math.hypot(v.x, v.z); if (sp > .15) yaw += wrap(Math.atan2(v.x, v.z) - yaw) * Math.min(1, dt * 8); R.rotation.set(.3, yaw + Math.PI, .18 * S(t * 3)); b.update(dt, { flap: 9, open: .30 }); there = true; return; }
      if (wide) to.add(d.set(S(t * (o.spin || 1.25)) * wide, .25 * S(t * 2.1 * (o.spin ? 2 : 1)), C(t * (o.spin || 1.25)) * wide)); else if (!o.sit) to.add(d.set(.16 * S(t * 1.1), .10 * S(t * 2.3), .14 * C(t * .9)));
      if (there && o.sit) { p.copy(to); yaw += wrap(o.sit() - yaw) * Math.min(1, dt * 8); sat = Math.min(1, sat + dt * 2.5); R.rotation.set(.10, yaw + Math.PI, 0); b.update(dt, { flap: .16 + .25 * Math.max(0, S(t * .7)), open: .55 }); return; }
      sat = 0; d.subVectors(to, p); const far = d.length(), most = o.speed || 4.2, want = Math.min(most, far * (o.sit ? 2.6 : 2.0) + .12); if (far < .05 && o.sit) { there = true; return; } if (far < .6) there = !o.sit; d.multiplyScalar(want / (far || 1)); v.lerp(d, 1 - Math.exp(-dt * (far < 1 && o.sit ? 7 : 3.2))); was.copy(p); p.addScaledVector(v, dt); p.y = Math.max(.12, p.y + (far > .5 ? .55 * S(t * 15) * dt : 0));
      const sp = Math.hypot(v.x, v.z); if (sp > .15) yaw += wrap(Math.atan2(v.x, v.z) - yaw) * Math.min(1, dt * 6); R.rotation.set(Math.max(-.7, Math.min(.5, v.y * .25)) + .12, yaw + Math.PI, .18 * S(t * 3)); b.update(dt, { flap: (o.fast ? 11 : 4.5) + Math.min(4, sp), open: .30 });
    },
    flap(dt, how) { b.update(dt, how); },
  };
  return me;
}
