// FAVORS, people: somebody from js/data/people/ who can walk, stand and be posed bone by bone.
//   p = person(group, who, { scale }); p.g = where it stands (position, rotation.y; +z is its face); p.pose({ RA: [x, y, z], ... }) = where the limbs point,
//   in the body's own space (x = its left, y = up, z = forward); p.pose({}) lets the clip play. p.play('run'), p.carry(thing, 'R'), p.update(dt)
import * as T from 'three';
import { createPeople } from '../land/people.js';
import { DRESS } from '../data/people/redmoonDress.js';
import { idleArms } from '../looks/idleArms.js';

const FIND = { RA: /(RightArm|^arm1R)$/, RF: /(RightForeArm|^arm2R)$/, RH: /(RightHand|^handR|^clawR)$/, LA: /(LeftArm|^arm1L)$/, LF: /(LeftForeArm|^arm2L)$/, LH: /(LeftHand|^handL|^clawL)$/, spine: /(Spine1|^chest|^body)$/, head: /(Head|^head)$/,
  RL: /(RightUpLeg|^leg1R)$/, RK: /(RightLeg|^leg2R)$/, RT: /(RightFoot|^footR)$/, LL: /(LeftUpLeg|^leg1L)$/, LK: /(LeftLeg|^leg2L)$/, LT: /(LeftFoot|^footL)$/ };
const NEXT = { RA: 'RF', RF: 'RH', LA: 'LF', LF: 'LH', RL: 'RK', RK: 'RT', LL: 'LK', LK: 'LT' };
const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), q = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion(), bq = new T.Quaternion(), e = new T.Euler();

// Who they are and what they wear is exactly what the land shows (js/land/people.js, js/data/people/): its tailor makes the body, we move it.
export function person(group, who, { scale = who.look?.scale || 1, without = [], glow = null } = {}) {
  const home = new T.Group(), kit = DRESS[who.id] || {}, dress = { ...kit, seat: null, beside: null, poses: null, wear: (kit.wear || []).filter(w => !without.includes([].concat(w)[0])) }; group.add(home);
  const me = createPeople({ scene: home, people: [{ ...who, at: [0, 0], look: { ...who.look, scale } }], dress: { [who.id]: dress }, near: 1e9 }).list[0], g = me.root, carried = []; g.visible = false; me.skin.visible = true;
  let mdl = null, hero = false, now = '', want = 'idle', rate = 1, target = {}, ease = 12; const bone = {}, at = {}, own = new Map();   // own = how the clip left a bone we then turned: three.js doesn't write a bone again that stands still
  function build() {
    if (mdl) return true; me.build(); if (!me.mdl) return false; mdl = me.mdl; hero = /^hero/.test(mdl.body.userData.modelKey);
    mdl.body.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; if (glow && o.material?.emissive && !o.userData.ol) { o.material = o.material.clone(); o.material.emissive.lerp(new T.Color(glow), .35); } } if (o.isBone) for (const k in FIND) if (!bone[k] && FIND[k].test(o.name)) bone[k] = o; });
    mdl.mixer.stopAllAction(); now = ''; play(want, rate, true); return true;
  }
  function play(name, speed = 1, force) {
    want = name; rate = speed; if (!mdl) return; const A = mdl.acts, pickOf = { idle: A.idle || A.run, run: A.run || A.running || A.idle, walk: A.walking || A.running || A.run }[name] || A[name]; if (!pickOf) return;
    pickOf.timeScale = name === 'idle' && !A.idle ? 0 : speed; if (now === name && !force) return; const old = now && mdl.last; now = name; if (old && old !== pickOf) old.fadeOut(.14);
    pickOf.reset(); pickOf.setEffectiveWeight(1); pickOf.play(); if (old && old !== pickOf) pickOf.fadeIn(.14); mdl.last = pickOf;
  }
  // turns one bone so that the next one lies in the wanted direction
  function aim(k, dir, w) {
    const B = bone[k], N = bone[NEXT[k]]; if (!B || !N) return; B.getWorldPosition(a); N.getWorldPosition(b); b.sub(a).normalize(); d.set(...dir).normalize().applyQuaternion(bq);
    q.setFromUnitVectors(b, d); if (w < 1) q.slerp(wq.identity(), 1 - w); B.getWorldQuaternion(wq); B.parent.getWorldQuaternion(pq); B.quaternion.copy(pq.invert()).multiply(q).multiply(wq); B.updateWorldMatrix(false, true);
  }
  function turn(k, [x = 0, y = 0, z = 0], w) { const B = bone[k]; if (!B) return; q.setFromEuler(e.set(x * w, y * w, z * w, 'YXZ')); q.premultiply(bq).multiply(pq.copy(bq).invert()); B.getWorldQuaternion(wq); B.parent.getWorldQuaternion(pq); B.quaternion.copy(pq.invert()).multiply(q).multiply(wq); B.updateWorldMatrix(false, true); }
  const api = {
    g, scale, get ready() { return !!mdl; }, get body() { return mdl?.body; }, build, play, tall: 1.85 * scale * (kit.build?.[0] || 1),
    pose(p, speed = 12) { target = p; ease = speed; },
    snap() { for (const k in at) delete at[k]; },
    // 'R' or 'L' = in that hand, 'head' = on the head, 'spine' = on the chest
    carry(thing, side = 'R', off = [0, 0, 0]) { carried.push({ thing, side, off }); g.add(thing); return thing; },
    // a point on the body, in the group's own space
    point(k, out = new T.Vector3()) { if (!bone[k]) return out.set(0, api.tall * .8, 0).add(g.position); bone[k].getWorldPosition(out); return group.worldToLocal(out); },
    update(dt) {
      if (!g.visible || !build()) return; for (const [B, w] of own) B.quaternion.copy(w); own.clear(); mdl.mixer.update(dt); for (const k in FIND) if (bone[k] && (target[k] || at[k] || /^[RL][AF]$/.test(k))) own.set(bone[k], bone[k].quaternion.clone()); g.updateWorldMatrix(true, true); if (hero && now === 'idle') idleArms(mdl.body, 1);
      g.getWorldQuaternion(bq); const f = 1 - Math.exp(-dt * ease);
      for (const k of ['spine', 'head', 'RL', 'RK', 'LL', 'LK', 'RA', 'RF', 'LA', 'LF']) {
        const goal = target[k]; let s = at[k]; if (!goal && !s) continue; if (!s) s = at[k] = { v: [...goal], w: 0 };
        s.w += ((goal ? 1 : 0) - s.w) * f; if (goal) for (let i = 0; i < 3; i++) s.v[i] += (goal[i] - s.v[i]) * f; if (!goal && s.w < .02) { delete at[k]; continue; }
        k === 'spine' || k === 'head' ? turn(k, s.v, s.w) : aim(k, s.v, s.w);
      }
      for (const c of carried) { const B = bone[c.side + 'H'] || bone[c.side]; if (!B) continue; B.getWorldPosition(a); g.worldToLocal(a); if (c.side.length > 1) { B.getWorldQuaternion(wq).premultiply(pq.copy(bq).invert()); if (!c.rest) { c.rest = wq.clone().invert(); c.turn = c.thing.quaternion.clone(); } wq.multiply(c.rest); d.set(...c.off).applyQuaternion(wq); c.thing.position.set(a.x + d.x, a.y + d.y, a.z + d.z); c.thing.quaternion.copy(wq).multiply(c.turn); }   // worn things lean and nod with the body
        else c.thing.position.set(a.x + c.off[0], a.y + c.off[1], a.z + c.off[2]); }
    },
  };
  build(); return api;
}
