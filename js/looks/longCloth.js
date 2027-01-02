// LONG CLOTH AND LONG HAIR: a skirt down to her calves, hair down her back, the ends of a bow. They swing by themselves, whatever clip plays, and give way before a leg, an arm or her back reaches them.
// Looks only, no game rule reads it. Numbers: js/data/longCloth.js. Like js/looks/flow.js it runs right before the body is drawn (Skeleton.update), so it also follows bones that somebody bent after the clip.
//   addLongCloth(body, 'minnow')   once per body (js/models.js, `longCloth`)
//   body.userData.cloth = { fresh: true }   she is suddenly in another pose (a cut of the camera): cloth and hair begin anew, nothing stays hooked on a leg
//   body.userData.cloth = { over: [[x, y, z], [x, y, z], r] }   what she sits on, a round log from a to b (heights as her own feet count them): the skirt lies over it. null = nothing
import * as THREE from 'three';
import { LONG_CLOTH } from '../data/longCloth.js';
import { camera } from '../core.js';

const V = () => new THREE.Vector3(), Qt = () => new THREE.Quaternion(), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0), STEP = 1 / 120, AT = [1, .68, .34];
const a = V(), b = V(), d = V(), n = V(), e = V(), q = Qt(), q2 = Qt(), m = new THREE.Matrix4(), one = V();

export function addLongCloth(root, name) {
  const D = LONG_CLOTH[name]; let sk = null; root.traverse(o => { if (!sk && o.isSkinnedMesh && !o.userData.ol) sk = o.skeleton; }); if (!D || !sk || sk.userData_longCloth) return; sk.userData_longCloth = true; const run = cloth(sk, D, root), update = sk.update; let last = 0;
  sk.update = function () { const t = performance.now() / 1000, dt = t - last; if (dt > .0005) { last = t; run(clamp(dt, .001, .10)); } update.call(sk); };
}

function cloth(sk, D, root) {
  const list = new Map(sk.bones.map((o, i) => [o.name.replace('mixamorig', '').replace(':', ''), { o, i }])), bone = k => list.get(k)?.o, rest = k => m.copy(sk.boneInverses[list.get(k).i]).invert(), restAt = k => V().setFromMatrixPosition(rest(k)), restTurn = k => { const r = Qt(); rest(k).decompose(a, r, one); return r; };
  // a place on a bone: where it is now
  const spot = (k, at) => { const o = bone(k), p = V().fromArray(at || restAt(k).toArray()), own = p.clone().applyMatrix4(sk.boneInverses[list.get(k).i]); return { rest: p, now: V(), set() { this.now.copy(own).applyMatrix4(o.matrixWorld); } }; };
  const bodies = {}; for (const [k, l] of Object.entries(D.bodies)) bodies[k] = l.map(([A, pa, ra, B, pb, rb]) => ({ a: spot(A, pa), b: spot(B, pb), ra, rb }));
  // how a bone and everything fixed to it has moved since the model was made: a turn and a place
  const mover = k => { const o = bone(k), back = restTurn(k).invert(), from = restAt(k); return { q: Qt(), at: V(), from, old: V(), oldQ: Qt(), set() { this.old.copy(this.at); this.oldQ.copy(this.q); o.matrixWorld.decompose(this.at, this.q, one); this.q.multiply(back); this.size = one.x; }, put(p, out) { return out.copy(p).sub(from).multiplyScalar(this.size).applyQuaternion(this.q).add(this.at); } }; };
  const sets = D.cloth.map(C => {
    const on = mover(C.on), by = C.by && mover(C.by), chains = [];
    for (let c = 0; bone(`${C.bones}${c}_0`); c++) {
      const row = []; for (let r = 0; bone(`${C.bones}${c}_${r}`); r++) row.push(`${C.bones}${c}_${r}`); const at = row.map(restAt), R = row.map(restTurn), L = row.length > 1 ? at.at(-1).distanceTo(at.at(-2)) : .1; at.push(at.at(-1).clone().add(V().set(0, L, 0).applyQuaternion(R.at(-1))));
      const ch = { bones: row.map(bone), rest: at, turn: R, len: [], dir: [], p: at.map(V), v: at.map(V), goal: at.map(V), q: row.map(Qt), out: V().copy(at[0]).sub(on.from).setY(0).normalize(), side: V() }; for (let r = 0; r < row.length; r++) { ch.len.push(at[r].distanceTo(at[r + 1])); ch.dir.push(V().subVectors(at[r + 1], at[r]).normalize()); }
      // how near it may come to each body: as thick as that is, or as near as it is at rest
      ch.near = (bodies[C.hit] || []).map(B => at.map((p, r) => AT.map(t => { if (!r) return 0; b.lerpVectors(at[r - 1], p, t); const s = along(b, B.a.rest, B.b.rest), far = e.copy(B.a.rest).lerp(B.b.rest, s).distanceTo(b); return Math.min(B.ra + (B.rb - B.ra) * s + C.thick, far - .002); })));
      chains.push(ch);
    }
    const K = chains.length, pairs = []; for (let c = 0; c < (C.ring ? K : K - 1); c++) { if (!C.wide) break; const A = chains[c], B = chains[(c + 1) % K]; pairs.push({ A, B, far: A.rest.map((p, r) => p.distanceTo(B.rest[r])), near: (bodies[C.hit] || []).map(Z => [0, .5].map(u => A.rest.map((p, r) => { b.lerpVectors(p, B.rest[r], .5); if (u && r) b.lerp(a.lerpVectors(A.rest[r - 1], B.rest[r - 1], .5), u); const s = along(b, Z.a.rest, Z.b.rest); return Math.min(Z.ra + (Z.rb - Z.ra) * s + C.thick * .6, e.copy(Z.a.rest).lerp(Z.b.rest, s).distanceTo(b) - .002); }))) }); }
    return { C, on, by, chains, pairs, low: V(), lift: 0 };
  });
  const thighs = ['Left', 'Right'].map(s => [bone(s + 'UpLeg'), bone(s + 'Leg'), bone(s + 'Foot')]), head = bone('Head'), ground = V(), eye = V(); let fresh = true, left = 0, light = false, over = null;

  function along(p, A, B) { d.subVectors(B, A); const l = d.lengthSq(); return l ? clamp(n.subVectors(p, A).dot(d) / l, 0, 1) : 0; }
  // out of a body: -> how far it had to go (in `n`)
  function outOf(p, B, r, side) { const s = along(p, B.a.now, B.b.now); e.copy(B.a.now).lerp(B.b.now, s); n.subVectors(p, e); const x = n.length(); if (x >= r) return 0; n.divideScalar(x || 1); if (side) { n.addScaledVector(side, .9).normalize(); } return r - x; }

  function goals(S) {
    const { C, on, by, chains } = S; on.set(); by?.set();
    // straight up: the way she looks is kept, the lean is taken out. When she lies down there is no up any more
    a.copy(UP).applyQuaternion(on.q); const lies = 1 - ease((a.y - .35) / .35), k = (C.upright || 0) * (1 - lies); q.setFromUnitVectors(a, UP); if (a.y < -.99) q.identity(); q2.identity().slerp(q, k); const turn = S.turn = (S.turn || Qt()).copy(q2).multiply(on.q); let sit = 0, pitch = 0;
    if (C.sit) { let lo = 180, sum = 0; for (const [u, l] of thighs) { b.setFromMatrixPosition(l.matrixWorld).sub(e.setFromMatrixPosition(u.matrixWorld)).applyQuaternion(q.copy(turn).invert()); const g = Math.atan2(b.z, -b.y) / RAD; lo = Math.min(lo, g); sum += g / 2; } S.lies = lies; sit = ease((lo - C.sit[0]) / (C.sit[1] - C.sit[0])) * (1 - lies); pitch = Math.min(96, sum) * sit; S.sits = sit; }
    // lying down the cloth lies along her legs: the middle line between them, and how far along it a place is
    if (C.lies && lies > .01) { const L = S.line ??= [V(), V(), V()]; for (let i = 0; i < 3; i++) L[i].setFromMatrixPosition(thighs[0][i].matrixWorld).add(a.setFromMatrixPosition(thighs[1][i].matrixWorld)).multiplyScalar(.5); }
    for (const c of chains) {
      c.side.copy(c.out).applyQuaternion(turn); c.goal.forEach((g, r) => {
        if (!r) return on.put(c.rest[0], g); q.copy(turn); if (by) q.slerp(by.q, (C.with[r - 1] || 0)); c.q[r - 1].copy(q);
        if (sit) { const last = r === c.goal.length - 1, ahead = (1 + c.out.z) / 2, up = pitch * (last ? .06 : r > 1 ? .90 - .34 * ahead : .86 + .10 * ahead); q2.setFromAxisAngle(a.set(1, 0, 0), -up * RAD); c.q[r - 1].multiply(q2); q.copy(c.q[r - 1]); }
        g.copy(c.dir[r - 1]).applyQuaternion(q).multiplyScalar(c.len[r - 1] * on.size).add(c.goal[r - 1]);
      });
      if (C.lies && lies > .01) { const [A, K, F] = S.line, l1 = A.distanceTo(K), l2 = K.distanceTo(F); let s = 0; c.goal.forEach((g, r) => { if (!r) return; s += c.len[r - 1] * on.size * .98; const t = s - .04 * on.size; if (t < l1) b.lerpVectors(A, K, t / l1); else b.lerpVectors(K, F, Math.min(1.15, (t - l1) / l2)); b.addScaledVector(c.side, C.lies * on.size); g.lerp(b, lies); }); for (let r = 1; r < c.goal.length; r++) { a.copy(c.dir[r - 1]).applyQuaternion(on.q); b.subVectors(c.goal[r], c.goal[r - 1]).normalize(); q.setFromUnitVectors(a, b).multiply(on.q); c.q[r - 1].slerp(q, lies); } }
      if (by) c.goal.forEach((g, r) => { if (r) { by.put(c.rest[r], b); g.lerp(b, (C.with[r - 1] || 0) * .8); } });
    }
  }
  function step(S, h) {
    const { C, chains, pairs } = S, B = bodies[C.hit] || [], z = S.on.size;
    for (const c of chains) for (let r = 1; r < c.p.length; r++) { const p = c.p[r], v = c.v[r]; c.was ??= c.p.map(V); c.was[r].copy(p); const sit = 1 + 1.6 * (S.sits || 0); v.addScaledVector(a.subVectors(c.goal[r], p), C.pull[r - 1] * sit  * h); v.y -= C.weight * h; v.multiplyScalar(Math.exp(-C.drag[r - 1] * sit * h)); const f = v.length(); if (f > 3.2) v.multiplyScalar(3.2 / f); p.addScaledVector(v, h); }
    for (let k = 0; k < 3; k++) {
      for (const { A, B: Z, far } of pairs) for (let r = 1; r < A.p.length; r++) { a.subVectors(Z.p[r], A.p[r]); const l = a.length() || 1e-4, want = clamp(l, far[r] * C.wide[0] * z, far[r] * C.wide[1] * z); if (want !== l) { a.multiplyScalar((l - want) / l * .5); A.p[r].add(a); Z.p[r].sub(a); } }
      for (let i = 0; i < B.length; i++) {
        for (const c of chains) for (let r = 1; r < c.p.length; r++) for (let t = 0; t < AT.length; t++) { const f = AT[t]; b.lerpVectors(c.p[r - 1], c.p[r], f); const o = outOf(b, B[i], c.near[i][r][t] * z, c.side); if (o) { c.p[r].addScaledVector(n, o * f * 1.15); if (t && r > 1) c.p[r - 1].addScaledVector(n, o * (1 - f) * 1.15); } }
        for (const { A, B: Z, near } of pairs) for (let r = 1; r < A.p.length; r++) for (let u = 0; u < 2; u++) { b.lerpVectors(A.p[r], Z.p[r], .5); if (u) b.lerp(a.lerpVectors(A.p[r - 1], Z.p[r - 1], .5), .5); d.copy(A.side).add(Z.side).normalize(); const o = outOf(b, B[i], near[i][u][r] * z, one.copy(d)); if (o) { A.p[r].addScaledVector(n, o * (u ? .8 : 1)); Z.p[r].addScaledVector(n, o * (u ? .8 : 1)); if (u && r > 1) { A.p[r - 1].addScaledVector(n, o * .5); Z.p[r - 1].addScaledVector(n, o * .5); } } }
      }
      // what she sits on: the skirt lies over it
      if (over && C.ring) { const r0 = (over.r + C.thick) * 1; for (const c of chains) for (let r = 1; r < c.p.length; r++) for (const f of AT) { b.lerpVectors(c.p[r - 1], c.p[r], f); const o = outOf(b, over, r0, c.side); if (o) { c.p[r].addScaledVector(n, o * f * 1.1); if (r > 1) c.p[r - 1].addScaledVector(n, o * (1 - f) * 1.1); } }
        for (const { A, B: Z } of pairs) for (let r = 1; r < A.p.length; r++) { b.lerpVectors(A.p[r], Z.p[r], .5); const o = outOf(b, over, r0, one.copy(A.side).add(Z.side).normalize()); if (o) { A.p[r].addScaledVector(n, o); Z.p[r].addScaledVector(n, o); } } }
      for (const c of chains) for (let r = 1; r < c.p.length; r++) {
        if (C.front) { a.subVectors(c.p[r], c.goal[r]); const o = -a.dot(c.side) - C.front; if (o > 0) c.p[r].addScaledVector(c.side, o); }
        a.subVectors(c.p[r], c.p[r - 1]); const l = a.length() || 1e-4; c.p[r].copy(c.p[r - 1]).addScaledVector(a, c.len[r - 1] * z / l); if (C.floor && c.p[r].y < ground.y + C.floor) c.p[r].y = ground.y + C.floor;
      }
    }
    // it gets no speed from being pushed, and keeps none that points into what pushed it
    for (const c of chains) for (let r = 1; r < c.p.length; r++) { a.subVectors(c.p[r], c.was[r]).divideScalar(h); const f = a.length(); if (f > 3.2) a.multiplyScalar(3.2 / f); c.v[r].lerp(a, .75); }
  }
  function pose(S) {
    for (const c of S.chains) { c.bones.forEach((o, r) => { const par = r ? c.now : (o.parent.getWorldQuaternion(q2)); a.copy(c.dir[r]).applyQuaternion(c.q[r]); b.subVectors(c.p[r + 1], c.p[r]).normalize(); q.setFromUnitVectors(a, b).multiply(c.q[r]).multiply(c.turn[r]);          // q = its turn in the world
      o.quaternion.copy(par).invert().multiply(q); if (!r) c.now ??= Qt(); c.now.copy(q); o.updateMatrix(); o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); }); }
  }
  return dt => {
    const own = root.userData.cloth ?? root.parent?.userData.cloth; if (own?.fresh) { fresh = true; own.fresh = false; } if (own?.over) { over ??= { a: { now: V() }, b: { now: V() }, r: 0 }; over.a.now.fromArray(own.over[0]); over.b.now.fromArray(own.over[1]); over.r = own.over[2]; } else over = null;
    ground.setFromMatrixPosition(root.matrixWorld); const was = light; light = eye.setFromMatrixPosition(head.matrixWorld).distanceTo(camera.position) > D.far; if (was !== light) fresh = true; for (const l of Object.values(bodies)) for (const B of l) { B.a.set(); B.b.set(); }
    for (const S of sets) {
      goals(S); const o = S.on, jump = fresh || o.at.distanceToSquared(o.old) > 2.2; if (jump || light) { for (const c of S.chains) c.p.forEach((p, r) => { p.copy(c.goal[r]); c.v[r].set(0, 0, 0); }); if (!light) for (let i = 0; i < 40; i++) step(S, STEP); pose(S); continue; }
      // it goes along with her: most of her way and of her turn, the rest is wind
      q.copy(o.oldQ).invert().premultiply(o.q); q2.identity().slerp(q, S.C.turn); a.subVectors(o.at, o.old); for (const c of S.chains) { const r0 = c.p[0]; r0.copy(c.goal[0]); for (let r = 1; r < c.p.length; r++) c.p[r].sub(o.old).applyQuaternion(q2).add(o.old).addScaledVector(a, S.C.follow); }
      const k = clamp(Math.round(dt / STEP), 1, 8), h = dt / k; for (let i = 0; i < k; i++) step(S, h); pose(S);
    }
    fresh = false;
  };
}
