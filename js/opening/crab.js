// THE FIRST CRAB: a big Plunder Crab that only does what the lesson needs. He stands in the game's own list of enemies, so every class
// hits him with its real attacks, but he moves by this file alone (`staged`), and he never dies: he gives up when his shell cracks.
import * as T from 'three';
import { ENEMIES } from '../data/enemies.js';
import { MODELS, needModel } from '../models.js';
import { PLACES } from '../data/opening.js';

const lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), X = new T.Vector3(), q = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion();
export function createCrab({ scene, enemies, makeEnemy, circles, groundY, sfx, burst, ringFx, poof, G, st }) {
  const C = PLACES.crab, HP = 1000; needModel('barrelCrab');
  const mark = new T.Group(), ringM = new T.MeshBasicMaterial({ color: '#ff5b3c', transparent: true, opacity: .95, depthWrite: false, toneMapped: false }), fillM = new T.MeshBasicMaterial({ color: '#ff5b3c', transparent: true, opacity: .34, depthWrite: false, toneMapped: false });
  const ring = new T.Mesh(new T.RingGeometry(.93, 1, 56).rotateX(-Math.PI / 2), ringM), fill = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), fillM); mark.add(ring, fill); mark.visible = false; mark.renderOrder = 4; for (const m of [ring, fill]) m.userData.painted = true; scene.add(mark);
  let e = null, solid = null, now = '', arm = 0, want = 0, armEase = 9, big = 1, last = HP, shown = 1, mood = 0, tilt = 0, bones = null, gone = false;
  const api = { hits: 0, taken: 0, get on() { return !!e && !gone; }, get g() { return e?.g; }, get e() { return e; },
    ready: () => !!MODELS.barrelCrab?.ready,
    make(x, z, y = groundY(x, z)) {
      const def = { ...ENEMIES.crab, name: 'Crab', model: 'barrelCrab', rig: 'clips', flipY: 1.6, hp: HP, dmg: 0, xp: 0, size: 2, frontArmor: 0, kbMul: 0, steady: true, ownMoves: true, yields: () => { e.hp = 1; return true; } };
      makeEnemy('crab', x, z, def); e = enemies.at(-1); e.spawn = 1; e.staged = true; e.pooled = false; e.g.scale.setScalar(C.scale); e.g.position.set(x, y, z); for (const c of e.g.children) if (c.isSprite) c.visible = false;
      const B = {}; e.g.traverse(o => { if (o.isBone) B[o.name] = o; }); bones = B; api.play('idle'); return e; },
    play(name, speed = 1) { const A = e?.crabMdl?.acts; if (!A?.[name] || now === name) return; const n = A[name], o = A[now]; n.reset(); n.enabled = true; n.setEffectiveWeight(1); n.timeScale = speed; n.play(); if (o && o !== n) o.crossFadeTo(n, .22, false); now = name; },
    bars(on) { for (const c of e.g.children) if (c.isSprite) c.visible = on; if (on && !solid) circles.push(solid = { x: 0, z: 0, r: C.solid }); },
    // the big claw: 0 = rest, 1 = high up, -1 = down in the sand
    claw(v, speed = 9) { want = v; armEase = speed; }, flinch(k = 1) { mood = k; }, tilt(v) { tilt = v; },
    face(p, k = 1) { const w = Math.atan2(p.x - e.g.position.x, p.z - e.g.position.z); let d = w - e.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); e.g.rotation.y += d * k; },
    mark(x, z, r, k) { mark.visible = k != null; if (k == null) return; mark.position.set(x, groundY(x, z) + .07, z); ring.scale.setScalar(r); fill.scale.setScalar(Math.max(.02, r * k)); ringM.opacity = .7 + .3 * Math.sin(G.t * 14); },
    health(v) { shown = v; },
    // where the big claw is, on the ground
    tip(out = new T.Vector3()) { (bones?.clawR || e.g).getWorldPosition(out); return out; },
    leave() { gone = true; if (solid) { circles.splice(circles.indexOf(solid), 1); solid = null; } e.staged = true; const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); if (st.target === e) st.target = null; },
    remove() { if (e) { if (!gone) api.leave(); scene.remove(e.g); } scene.remove(mark); mark.visible = false; e = null; },
    update(dt) {
      if (!e) return; const M = e.crabMdl; M?.mixer.update(dt); e.stun = 0; e.flip = 0; e.kb.set(0, 0, 0);
      if (e.hp < last) { api.hits++; api.taken += last - e.hp; mood = Math.max(mood, .7); } e.hp = last = HP; if (e.fg) { e.fg.scale.x += (Math.max(.02, shown) * e.bw - e.fg.scale.x) * (1 - Math.exp(-dt * 8)); }
      arm += (want - arm) * (1 - Math.exp(-dt * armEase)); mood = Math.max(0, mood - dt * 2.6); if (solid) { solid.x = e.g.position.x; solid.z = e.g.position.z; }
      if (e.crab) { e.crab.rotation.x = -.16 * mood * Math.sin(Math.min(1, mood) * Math.PI) - .13 * Math.max(0, arm) + .10 * Math.max(0, -arm) + tilt; e.crab.position.z = -.16 * mood; }
      if (bones) { X.set(1, 0, 0).applyAxisAngle(T.Object3D.DEFAULT_UP, e.g.rotation.y); const up = arm > 0 ? arm : 0, dn = arm < 0 ? -arm : 0; turn(bones.arm1R, -1.15 * up + .50 * dn); turn(bones.arm2R, -.55 * up + .42 * dn); big += ((Math.abs(arm) > .1 ? 1.45 : 1.18) - big) * (1 - Math.exp(-dt * 6)); bones.clawR?.scale.setScalar(big); }
    } };
  function turn(b, a) { if (!b || Math.abs(a) < .002) return; b.updateWorldMatrix(true, false); b.getWorldQuaternion(wq); b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(X, a); b.quaternion.copy(pq.invert()).multiply(q).multiply(wq); }
  return api;
}
