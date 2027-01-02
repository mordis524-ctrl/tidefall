// WENDELL ROWS, AND WAVES (switch `dayThree`): his two arms go to the oars, or one of them goes up, laid over the motion he sits in. He looks where he is going and pushes the oars, as one does in a tiny boat.
//   const r = createRowing({ row, old })   row = createRowboat(...), old = createWendell(...)      r.mode = null | 'row' | 'wave' | 'rest'      r.update(dt) after old.update(dt)      r.stroke = 0..1, how hard the boat is pushed right now
import * as T from 'three'; import { COLORS, painted } from './rowboat.js';
const V = () => new T.Vector3(), S = Math.sin, C = Math.cos, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), PIVOT = [.60, .47, -.40], IN = .42, OUT = 1.45;
export function createRowing({ row, old }) {
  const mesh = row.root.children.find(o => o.isMesh), oars = [1, -1].map(s => { const g = new T.Group(), parts = [painted(new T.CylinderGeometry(.018, .021, IN + OUT, 7).rotateZ(Math.PI / 2).translate((OUT - IN) / 2, 0, 0), COLORS.oar, '#f2e2c6'), painted(new T.BoxGeometry(.44, .018, .12).translate(OUT + .1, 0, 0), COLORS.oar, '#dcc6a2')]; for (const p of parts) { const m = new T.Mesh(p, mesh.material); m.userData.painted = true; m.castShadow = true; g.add(m); } g.position.set(PIVOT[0] * s, PIVOT[1], PIVOT[2]); g.rotation.order = 'YZX'; g.userData.s = s; row.root.add(g); return g; });
  const a = V(), b = V(), c = V(), d = V(), e = V(), to = V(), q = new T.Quaternion(), q2 = new T.Quaternion(), at = (o, out) => out.setFromMatrixPosition(o.matrixWorld), spin = (o, r) => { o.parent.getWorldQuaternion(q2); o.quaternion.premultiply(q2.clone().invert().multiply(r).multiply(q2)); o.updateMatrixWorld(true); };
  let t = 0, k = [0, 0], w = 0;
  // shoulder, elbow, hand to a place, the elbow hanging down and out
  function reach(one, two, end, goal, much, side) {
    const was = [one.quaternion.clone(), two.quaternion.clone()]; at(one, a); at(two, b); at(end, c); const l1 = a.distanceTo(b), l2 = b.distanceTo(c), far = clamp(a.distanceTo(goal), Math.abs(l1 - l2) + .01, (l1 + l2) * .995), now = a.distanceTo(c), open = x => Math.acos(clamp((l1 * l1 + l2 * l2 - x * x) / (2 * l1 * l2), -1, 1));
    d.subVectors(a, b).cross(e.subVectors(c, b)); if (d.lengthSq() < 1e-8) d.set(1, 0, 0); d.normalize(); spin(two, q.setFromAxisAngle(d, open(far) - open(now))); at(end, c); spin(one, q.setFromUnitVectors(d.subVectors(c, a).normalize(), e.subVectors(goal, a).normalize()));
    at(one, a); at(two, b); at(end, c); const line = c.clone().sub(a).normalize(), x = b.clone().sub(a), y = V().set(0, -1, 0).addScaledVector(side, .5); x.addScaledVector(line, -x.dot(line)); y.addScaledVector(line, -y.dot(line)); if (x.lengthSq() > 1e-5 && y.lengthSq() > 1e-5) spin(one, q.setFromUnitVectors(x.normalize(), y.normalize()));
    if (much < 1) { one.quaternion.copy(was[0].slerp(one.quaternion, much)); two.quaternion.copy(was[1].slerp(two.quaternion, much)); one.updateMatrixWorld(true); }
  }
  const me = {
    mode: null, stroke: 0, oars,
    update(dt) {
      const rows = me.mode === 'row', waves = me.mode === 'wave'; w = clamp(w + (rows ? dt : -dt) / .5, 0, 1); t += dt * (rows ? 1 : .0); const u = (t / 1.9) % 1, push = u < .5 ? u / .5 : 0, sweep = u < .5 ? -.42 + .84 * (.5 - .5 * C(push * Math.PI)) : .42 - .84 * (.5 - .5 * C((u - .5) / .5 * Math.PI)), dip = u < .5 ? .30 + .10 * S(push * Math.PI) : .30 - .26 * S((u - .5) / .5 * Math.PI); me.stroke = rows && u < .5 ? S(push * Math.PI) : 0;
      // the blade goes back while he pushes, and comes forward again over the water. At rest both oars lie along the rim
      for (const g of oars) { const s = g.userData.s, yaw = (1 - w) * 1.52 + w * sweep, low = w * dip; g.rotation.set(0, s > 0 ? yaw : Math.PI - yaw, -low); g.position.y = PIVOT[1] + (1 - w) * .01; }
      const B = old.body && old.arms; if (!B || !old.root.visible) return; row.root.updateMatrixWorld(true); old.root.updateMatrixWorld(true); const yaw = old.root.rotation.y, out = [V().set(C(yaw), 0, -S(yaw)), V().set(-C(yaw), 0, S(yaw))];          // his left side, his right side
      for (const i of [0, 1]) {
        const up = waves && i === 1; k[i] = clamp(k[i] + (rows || up ? dt : -dt) / .4, 0, 1); if (!k[i]) continue; const soft = k[i] * k[i] * (3 - 2 * k[i]);
        if (up || !rows && me.was === 'wave') { at(B[i], to); to.addScaledVector(out[i], .30 + .11 * S(t2 * 9)); to.y += .46; to.x += S(yaw) * .14; to.z += C(yaw) * .14; } else { const g = oars[i]; to.set(-IN + .05, .03, 0).applyMatrix4(g.matrixWorld); to.y -= row.root.parent.position.y - old.root.position.y; }          /* the boat is drawn at true heights, he lives at 0 and is raised when he is drawn */
        reach(B[i], B[i + 2], B[i + 4], to, soft, out[i]);
      }
      t2 += dt; if (me.mode) me.was = me.mode;
    },
    was: null,
  };
  let t2 = 0; return me;
}
