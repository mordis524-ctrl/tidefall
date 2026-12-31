// LIMBS THAT POINT SOMEWHERE, laid over whatever clip a body plays (mixamo names): the same idea as js/favors/people.js, for a body that is already there.
//   const f = createFigure(body);   f.pose({ RA: [x, y, z], ... }, speed)   directions in the body's own space: x = its left, y = up, z = forward. spine, head = [x, y, z] turns in radians. {} = the clip alone
//   f.before() before its clips move, f.after(dt) when they have moved
import * as T from 'three';
const NAMES = { RA: 'RightArm', RF: 'RightForeArm', RH: 'RightHand', LA: 'LeftArm', LF: 'LeftForeArm', LH: 'LeftHand', spine: 'Spine1', head: 'Head', RL: 'RightUpLeg', RK: 'RightLeg', RT: 'RightFoot', LL: 'LeftUpLeg', LK: 'LeftLeg', LT: 'LeftFoot' };
const NEXT = { RA: 'RF', RF: 'RH', LA: 'LF', LF: 'LH', RL: 'RK', RK: 'RT', LL: 'LK', LK: 'LT' }, ORDER = ['spine', 'head', 'RL', 'RK', 'LL', 'LK', 'RA', 'RF', 'LA', 'LF'];
const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), q = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion(), bq = new T.Quaternion(), e = new T.Euler();
export function createFigure(body) {
  const bone = {}, at = {}, laid = new Map(); let target = {}, ease = 10; body.traverse(o => { if (o.isBone) for (const k in NAMES) if (o.name.replace(':', '') === 'mixamorig' + NAMES[k]) bone[k] = o; });
  const turned = B => { B.updateWorldMatrix(false, true); }, own = B => { let l = laid.get(B); if (!l) laid.set(B, l = { was: new T.Quaternion(), mine: new T.Quaternion(), on: false }); if (!l.on) { l.was.copy(B.quaternion); l.on = true; } return l; };
  function put(B) { B.getWorldQuaternion(wq); B.parent.getWorldQuaternion(pq); B.quaternion.copy(pq.invert()).multiply(q).multiply(wq); turned(B); }
  function aim(k, dir, w) { const B = bone[k], N = bone[NEXT[k]]; if (!B || !N) return; own(B); B.getWorldPosition(a); N.getWorldPosition(b); b.sub(a).normalize(); d.set(...dir).normalize().applyQuaternion(bq); q.setFromUnitVectors(b, d); if (w < 1) q.slerp(wq.identity(), 1 - w); put(B); }
  function turn(k, [x = 0, y = 0, z = 0], w) { const B = bone[k]; if (!B) return; own(B); q.setFromEuler(e.set(x * w, y * w, z * w, 'YXZ')); q.premultiply(bq).multiply(pq.copy(bq).invert()); put(B); }
  return {
    bone, get posed() { return ORDER.some(k => at[k]); }, pose(p, speed = 10) { target = p; ease = speed; }, snap() { for (const k of ORDER) { if (target[k]) at[k] = { v: [...target[k]], w: 1 }; else delete at[k]; } },
    point(k, out = new T.Vector3()) { return bone[k] ? bone[k].getWorldPosition(out) : out.copy(body.position); },
    before() { for (const [B, l] of laid) if (l.on) { if (B.quaternion.equals(l.mine)) B.quaternion.copy(l.was); l.on = false; } },          // a clip doesn't write a bone again that stands still
    after(dt) {
      const f = 1 - Math.exp(-dt * ease); if (!ORDER.some(k => target[k] || at[k])) return; body.updateWorldMatrix(true, true); body.getWorldQuaternion(bq);
      for (const k of ORDER) { const goal = target[k]; let s = at[k]; if (!goal && !s) continue; if (!s) s = at[k] = { v: [...goal], w: 0 }; s.w += ((goal ? 1 : 0) - s.w) * f; if (goal) for (let i = 0; i < 3; i++) s.v[i] += (goal[i] - s.v[i]) * f; if (!goal && s.w < .02) { delete at[k]; continue; } k === 'spine' || k === 'head' ? turn(k, s.v, s.w) : aim(k, s.v, s.w); }
      for (const [B, l] of laid) if (l.on) l.mine.copy(B.quaternion);
    },
  };
}
