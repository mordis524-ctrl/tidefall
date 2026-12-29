// CLOTH AND HAIR THAT MOVE BY THEMSELVES: a skirt that swings with every step, spin and stop, and is pushed by the real legs, whatever animation
// plays. Nothing is baked into the clips. It runs right before the body is drawn (Skeleton.update), so it also follows bones that somebody bent
// after the animation (js/openCamera/body.js). A stiff collar (bone x_collar on the chest) leans with the head. Looks only: no game rule reads it. Numbers: js/data/heroFlow.js.
import * as THREE from 'three';
import { FLOW } from '../data/heroFlow.js';

const V = () => new THREE.Vector3(), a = V(), b = V(), d = V(), n = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m = new THREE.Matrix4(), one = V(), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), RAD = Math.PI / 180;

export function addFlow(root, name) {
  const F = FLOW[name]; if (!F) return;
  root.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && !o.skeleton.userData_flow) { o.skeleton.userData_flow = true; hook(o.skeleton, F); } });
}

function hook(sk, F) {
  const bone = n => sk.bones.find(b => b.name.replace('mixamorig', '').replace(':', '') === n), hips = bone('Hips'), head = bone('Head'), chains = [];
  for (let c = 0; bone(`x_skirt${c}_0`); c++) { const row = []; for (let r = 0; bone(`x_skirt${c}_${r}`); r++) row.push(bone(`x_skirt${c}_${r}`)); chains.push(chain(row, hips)); }
  for (const p of F.panels) p.forEach((c, i) => { if (chains[c]) chains[c].near = [chains[p[i - 1]], chains[p[i + 1]]].filter(Boolean); });
  const hair = []; for (let c = 0; bone('x_hair' + c); c++) { const h = chain([bone('x_hair' + c)], head); h.own = F.hair.each?.[c] || null; hair.push(h); }
  const collar = F.collar && bone('x_collar') && collarOf();
  const legs = ['Left', 'Right'].map(s => [bone(s + 'UpLeg'), bone(s + 'Leg'), bone(s + 'Foot')]), J = legs.map(() => [V(), V(), V()]);
  const spots = [{ at: V(), q: new THREE.Quaternion() }, { at: V(), q: new THREE.Quaternion() }]; let last = 0, fresh = true, clock = 0, soft = 1; const update = sk.update;

  // rest = the bones' own places, seen from the bone they hang on
  function chain(row, on) {
    const c = { row, on, rest: [], len: [], p: [], v: [], out: V(), near: [] }; m.identity(); const at = V(), s = V(), e = V();
    for (const b of row) { m.multiply(new THREE.Matrix4().compose(b.position, b.quaternion, one.set(1, 1, 1))); m.decompose(at, q, s); c.rest.push({ at: at.clone(), q: q.clone() }); }
    // where the last bone ends: as long as the one before it, or a hand's width
    const L = c.rest, l = row.length > 1 ? L[1].at.distanceTo(L[0].at) : .10; e.copy(L.at(-1).at).add(d.set(0, l, 0).applyQuaternion(L.at(-1).q)); L.push({ at: e.clone() });
    for (let i = 1; i < L.length; i++) { c.len.push(L[i].at.distanceTo(L[i - 1].at)); c.p.push(V()); c.v.push(V()); }
    c.dir = c.len.map((_, i) => V().subVectors(L[i + 1].at, L[i].at).normalize()); c.out.copy(L[0].at).setY(0).normalize(); c.goal = c.p.map(V); return c;
  }
  const seg = (p, a, b, ra, rb, out) => {       // out of a leg: a tapered tube from a to b
    d.subVectors(b, a); const l2 = d.lengthSq(), t = clamp(n.subVectors(p, a).dot(d) / l2, 0, 1), r = ra + (rb - ra) * t; n.copy(p).sub(a).addScaledVector(d, -t); const x = n.length(); if (x >= r) return false;
    n.divideScalar(x || 1).addScaledVector(out, 1.1).normalize(); p.addScaledVector(n, (r - x) * .9); return true;
  };
  function step(dt) {
    clock += dt; const scale = hips.getWorldScale(one).x;
    for (const [i, o] of [hips, head].entries()) { const s = spots[i]; s.was ??= { at: V(), q: new THREE.Quaternion() }; s.was.at.copy(s.at); s.was.q.copy(s.q); o.matrixWorld.decompose(s.at, s.q, a); if (fresh || s.at.distanceToSquared(s.was.at) > 4) { s.was.at.copy(s.at); s.was.q.copy(s.q); s.jump = true; } }
    legs.forEach((l, i) => l.forEach((o, k) => o && J[i][k].setFromMatrixPosition(o.matrixWorld)));
    const n2 = clamp(Math.ceil(dt * 200), 1, 8), h = dt / n2;      // small steps of the same size, so 30 and 120 pictures a second look the same
    for (const [list, s, C] of [[chains, spots[0], F], [hair, spots[1], F.hair]]) {
      q.copy(s.was.q).invert().premultiply(s.q);          // what he has turned since the last picture, q = now * was^-1
      q2.identity().slerp(q, C.turn);
      for (const c of list) {
        c.top = (c.top || V()).copy(c.rest[0].at).multiplyScalar(scale).applyQuaternion(s.q).add(s.at); c.side = (c.side || V()).copy(c.out).applyQuaternion(s.q);
        c.goal.forEach((g, i) => g.copy(c.rest[i + 1].at).multiplyScalar(scale).applyQuaternion(s.q).add(s.at));
        if (fresh || s.jump) { c.p.forEach((p, i) => { p.copy(c.goal[i]); c.v[i].set(0, 0, 0); }); continue; }
        c.p.forEach(p => { p.sub(s.was.at).applyQuaternion(q2).add(s.was.at); p.addScaledVector(a.subVectors(s.at, s.was.at), C.follow); });
      }
      s.jump = false; if (fresh) continue;
      for (let k = 0; k < n2; k++) {
        for (const c of list) c.p.forEach((p, i) => {
          const v = c.v[i], pull = c.own?.pull ?? (Array.isArray(C.pull) ? C.pull[i] : C.pull), L = c.len[i] * scale; a.copy(p);
          v.multiplyScalar(Math.exp(-C.drag * h)); if (C === F) { v.y -= F.weight * h * .35; if (F.air) v.addScaledVector(c.side, F.air * Math.sin(clock * 2.1 + c.out.x * 3 + c.out.z * 2) * h * 4); }
          v.addScaledVector(b.subVectors(c.goal[i], p), pull * pull * h * .55); p.addScaledVector(v, h);
          const o = i ? c.p[i - 1] : c.top;
          hold(p, o, c, i, L, s, C); v.subVectors(p, a).divideScalar(h); const f = v.length(), fast = C === F ? F.fast : 7; if (f > fast) v.multiplyScalar(fast / f);
          // a leg moves the cloth, but it doesn't throw it: the cloth keeps no speed that points into the leg and gets none from being pushed out
          if (C === F && (b2.copy(p), push(p, o, c, L, s, i))) { b2.subVectors(p, b2).normalize(); const into = v.dot(b2); if (into < 0) v.addScaledVector(b2, -into); }
        });
        if (C === F) for (let i = 0; i < 2; i++) { for (const c of list) { const g = c.g ??= [V(), V()]; g[i].subVectors(c.p[i], c.goal[i]); } for (const c of list) { if (!c.near.length || !c.p[i]) continue; a.set(0, 0, 0); for (const o of c.near) a.add(o.g[i]); a.divideScalar(c.near.length).sub(c.g[i]); c.p[i].addScaledVector(a, 1 - Math.exp(-F.share * h)); d.subVectors(c.p[i], i ? c.p[i - 1] : c.top).setLength(c.len[i] * scale); c.p[i].copy(i ? c.p[i - 1] : c.top).add(d); } }
      }
    }
    soft = fresh ? 1 : 1 - Math.exp(-dt * F.soft); fresh = false;
    for (const c of chains) { c.seen ??= c.p.map(V); pose(c, spots[0]); } for (const c of hair) pose(c, spots[1]);
  }
  // the right length, and not farther from its own shape than it may
  function hold(p, o, c, i, L, s, C) {
    d.subVectors(p, o).normalize(); b.copy(c.dir[i]).applyQuaternion(s.q); let most = (c.own?.most ?? (Array.isArray(C.most) ? C.most[i] : C.most)) * RAD; const ang = d.angleTo(b); if (c.own?.inward && ang > 1e-4) { n.set(0, 0, 1).applyQuaternion(s.q); const to = n2_.copy(d).addScaledVector(b, -d.dot(b)).normalize().dot(n); if (to < 0) most += (c.own.inward * RAD - most) * -to; }          // a loose piece in front swings less toward his face than away from it
    if (ang > most) { n.crossVectors(b, d).normalize(); d.copy(b).applyAxisAngle(n, most); }
    p.copy(o).addScaledVector(d, L);
  }
  function push(p, o, c, L, s, i) {
    const T = F.legs; let hit = false;
    for (const [A, B, C] of J) for (const t of i ? [1, .5] : [1, .55]) { b.lerpVectors(o, p, t); n.copy(b); const x = b.x, y = b.y, z = b.z; let h = seg(b, A, B, T.thigh, T.knee, c.side); h = seg(b, B, C, T.knee, T.shin, c.side) || h; if (h) { hit = true; p.x += (b.x - x) / t; p.y += (b.y - y) / t; p.z += (b.z - z) / t; } }
    // never inside the hips: at least as far out as it hangs at rest
    if (!i) { a_.subVectors(p, c.goal[0]); const inn = a_.dot(c.side); if (inn < 0) p.addScaledVector(c.side, -inn * .9); }
    if (hit) { d.subVectors(p, o).setLength(L); p.copy(o).add(d); } return hit;
  }
  // how his head leans against his chest, seen from the pose the model was made in: that lean, and a part of its turn, is the collar's
  function collarOf() {
    const me = bone('x_collar'), on = bone('Spine2'), rest = b => { sk.boneInverses[sk.bones.indexOf(b)].clone().invert().decompose(a, q, one); return q.clone(); }, back = rest(on).invert(), top = rest(head).invert(), mine = rest(me), up = V(), Y = V().set(0, 1, 0), lean = new THREE.Quaternion(), way = new THREE.Quaternion(), rel = new THREE.Quaternion(), C = F.collar;
    return () => {
      on.getWorldQuaternion(q).multiply(back); head.getWorldQuaternion(q2).multiply(top); rel.copy(q).invert().multiply(q2);          // the chest's and the head's turn since the resting pose
      up.copy(Y).applyQuaternion(rel); lean.setFromUnitVectors(Y, up); way.copy(lean).invert().multiply(rel); const turn = 2 * Math.atan2(way.y, way.w), an = Y.angleTo(up); if (an > 1e-4) lean.setFromAxisAngle(a.crossVectors(Y, up).normalize(), an * C.lean);
      me.quaternion.copy(back).multiply(lean).multiply(way.setFromAxisAngle(Y, Math.atan2(Math.sin(turn), Math.cos(turn)) * C.turn)).multiply(mine); me.updateMatrix(); me.matrixWorld.multiplyMatrices(on.matrixWorld, me.matrix);
    };
  }
  const n2_ = V(), a_ = V(), b2 = V(), up = new THREE.Quaternion(), was = V(), now = V();
  function pose(c, s) {
    up.copy(s.q);
    c.row.forEach((bone, i) => {
      was.copy(c.dir[i]).applyQuaternion(s.q); now.subVectors(c.p[i], i ? c.p[i - 1] : c.top).normalize();
      if (c.seen) { const e = c.seen[i]; if (soft >= 1) e.copy(now).applyQuaternion(q2.copy(s.q).invert()); else { now.applyQuaternion(q2.copy(s.q).invert()); now.copy(e.lerp(now, soft * Math.min(1, e.distanceTo(now) / F.calm)).normalize()); } if (soft < 1) now.applyQuaternion(s.q); } q.setFromUnitVectors(was, now).multiply(q2.copy(s.q).multiply(c.rest[i].q));       // q = its new turn in the world
      bone.quaternion.copy(up).invert().multiply(q); bone.updateMatrix(); bone.matrixWorld.multiplyMatrices(bone.parent.matrixWorld, bone.matrix); up.copy(q);
    });
  }
  sk.update = function () { const t = performance.now() / 1000, dt = t - last; if (dt > .0005) { last = t; step(clamp(dt, .001, .05)); if (collar) collar(); } update.call(sk); };
}
