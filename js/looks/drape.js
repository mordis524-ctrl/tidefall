// CLOTH THAT HANGS AND SWINGS BY ITSELF: a cape, the tails of a coat, long hair. Strips of points that hang from a bone, are pushed by the body's real limbs and lie on the floor, whatever clip plays.
// Nothing of it is in the clips. It runs right before the body is drawn (Skeleton.update) and writes only where its own bones are in the world. Looks only: no rule reads it.
// The body brings bones without a turn of their own in the resting pose. Numbers come from the caller (js/data/captainNew.js, DRAPE). The hero's skirt has its own, older one: js/looks/flow.js.
//   const d = createDrape(root, spec)     d.seat = { k, z, top, yaw } while he sits: cloth below `top` falls behind the back of his chair      d.fresh() after a jump to another place
import * as THREE from 'three';

const V = () => new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), DOWN = new THREE.Vector3(0, -1, 0);
const a = V(), b = V(), d = V(), n = V(), x = V(), y = V(), z = V(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), one = new THREE.Vector3();

export function createDrape(root, spec) {
  let skin = null; root.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) skin ??= o; }); if (!skin) return null;
  const sk = skin.skeleton, by = new Map(sk.bones.map(o => [o.name, o])), restAt = new Map(), inv = new THREE.Matrix4(); sk.bones.forEach((o, i) => { inv.copy(sk.boneInverses[i]).invert(); restAt.set(o.name, V().setFromMatrixPosition(inv)); });
  const caps = spec.body.map(([f, t, r0, r1, who]) => ({ f: by.get(f), t: by.get([].concat(t)[0]), t2: Array.isArray(t) ? by.get(t[1]) : null, r0, r1, who, a: V(), b: V() })).filter(c => c.f && c.t);
  const frame = (dir, side, out) => { y.copy(dir).normalize(); x.copy(side).addScaledVector(y, -side.dot(y)); if (x.lengthSq() < 1e-8) x.set(1, 0, 0).addScaledVector(y, -y.x); x.normalize(); z.crossVectors(x, y); return out.setFromRotationMatrix(m.makeBasis(x, y, z)); };
  const sets = spec.sets.map(S => {
    const on = by.get(S.on), strips = [], home = restAt.get(S.on);
    const make = (row, len) => { const rest = row.map(o => restAt.get(o.name).clone()), l = rest.length, end = l > 1 ? rest[l - 1].clone().multiplyScalar(2).sub(rest[l - 2]) : rest[0].clone().add(new THREE.Vector3(0, -len, 0)); rest.push(end); return { row, rest, off: rest.map(p => p.clone().sub(home)), len: row.map((_, i) => rest[i].distanceTo(rest[i + 1])), p: rest.map(V), v: rest.map(V), goal: rest.map(V), rq: [], q: row.map(() => new THREE.Quaternion()) }; };
    if (S.locks) for (const l of S.locks) { const o = by.get(l); if (o) strips.push(make([o], S.length)); }
    else for (let i = 0; i < S.strips; i++) { const row = []; for (let r = 0; r < S.rows; r++) { const o = by.get(`${S.name}${i}_${r}`); if (o) row.push(o); } if (row.length) strips.push(make(row)); }
    strips.forEach((c, i) => { c.L = strips[i - 1]; c.R = strips[i + 1]; c.phase = i * .9; });
    if (!S.locks) for (const c of strips) { c.gap = c.R ? c.rest.map((p, r) => p.distanceTo(c.R.rest[r])) : null; c.row.forEach((_, r) => { c.rq[r] = frame(d.subVectors(c.rest[r + 1], c.rest[r]), n.subVectors((c.R || c).rest[r], (c.L || c).rest[r]), new THREE.Quaternion()).invert(); }); }
    return { ...S, on, strips, caps: caps.filter(c => !c.who || c.who === S.name) };
  }).filter(s => s.on && s.strips.length); for (const s of sets) if (s.over) s.below = sets.find(o => o.name === s.over);
  const me = { seat: null, wind: V(), fresh() { fresh = true; }, sets }; let last = 0, fresh = true, clock = 0; const was = V(), now = V(), rootQ = new THREE.Quaternion(), hold = V();

  function goals(s) { s.on.matrixWorld.decompose(a, q, one); s.scale = one.x; s.q = (s.q || new THREE.Quaternion()).copy(q); s.at = (s.at || V()).copy(a); for (const c of s.strips) c.goal.forEach((g, i) => g.copy(c.off[i]).multiplyScalar(s.scale).applyQuaternion(q).add(a)); }
  function collide(s, p, r, floor) {
    for (const c of s.caps) { d.subVectors(c.b, c.a); const l = d.lengthSq() || 1, t = clamp(n.subVectors(p, c.a).dot(d) / l, 0, 1), R = (c.r0 + (c.r1 - c.r0) * t) * s.scale; n.copy(p).sub(c.a).addScaledVector(d, -t); const e = n.length(); if (e < R) { if (s.behind != null) n.addScaledVector(back, R * .9).normalize(); else n.divideScalar(e || 1); p.copy(c.a).addScaledVector(d, t).addScaledVector(n, R); } }
    if (s.behind != null) { n.subVectors(p, s.at); const f = -n.dot(back) - s.behind * s.scale; if (f > 0 && r < 5) p.addScaledVector(back, f); }          // a cape stays behind him
    if (me.seat?.k > .02 && s.behind != null) { const S = me.seat; n.subVectors(p, now); const out = n.dot(back), top = S.top * s.scale; if (r > 1 && p.y - now.y < top) { const f = (-S.z + .19) * s.scale - out; if (f > 0) p.addScaledVector(back, f * S.k); } else if (r === 1 && out < -S.z * s.scale - .02) p.y = Math.max(p.y, now.y + (top + .10 * s.scale) * S.k); }
    if (p.y < floor) p.y = floor;
  }
  const back = V(), right = V(), b2 = V();
  // one cloth on top of another: wherever the lower one reaches farther back at the same height and side, the upper one goes out over it
  function lieOn(s) {
    const lo = s.below, R = right.set(1, 0, 0).applyQuaternion(rootQ).setY(0).normalize(), far = .34 * s.scale;
    for (const c of s.strips) for (let i = 1; i < c.p.length; i++) { const p = c.p[i], px = p.dot(R), pz = p.dot(back); let out = -1e9; for (const o of lo.strips) for (let r = 0; r < o.p.length; r++) { const e = o.p[r], dy = Math.abs(e.y - p.y), dx = Math.abs(e.dot(R) - px); if (dy < far * 1.3 && dx < far) out = Math.max(out, e.dot(back) - (dx / far) ** 2 * .10 - Math.max(0, dy / far - .8) * .2); } const f = out + s.under * s.scale - pz; if (f > 0) p.addScaledVector(back, f); }
  }
  function lengths(s, floor) { for (const c of s.strips) for (let i = 1; i < c.p.length; i++) { const p = c.p[i], L = c.len[i - 1] * s.scale; d.subVectors(p, c.p[i - 1]); const l = d.length() || 1e-6; p.addScaledVector(d, (L - l) / l); if (p.y < floor) p.y = floor; } }
  function neighbors(s) {
    if (s.spread != null) for (const c of s.strips) if (c.R) for (let i = 1; i < c.p.length; i++) { const p = c.p[i], o = c.R.p[i], G = c.gap[i] * s.scale; d.subVectors(o, p); const l = d.length() || 1e-6, lo = G * (1 - s.spread * 3.5), hi = G * (1 + s.spread), t = l < lo ? lo : l > hi ? hi : l; if (t !== l) { d.multiplyScalar((t - l) / l * .5); o.add(d); p.sub(d); } }
    if (s.fan) { const M = s.strips[(s.strips.length - 1) >> 1]; right.set(1, 0, 0).applyQuaternion(s.q).setY(0).normalize(); for (const c of s.strips) if (c !== M) for (let i = 1; i < c.p.length; i++) { const f = ((c.off[i].x - M.off[i].x) * s.scale - d.subVectors(c.p[i], M.p[i]).dot(right)) * s.fan; c.p[i].addScaledVector(right, f); c.o[i].addScaledVector(right, f * .8); } }          // strips never cross: each one keeps its side
  }
  function step(dt) {
    clock += dt; root.matrixWorld.decompose(now, rootQ, one); back.set(0, 0, -1).applyQuaternion(rootQ).setY(0).normalize(); const jump = now.distanceToSquared(was) > 4 || fresh, move = hold.subVectors(now, was); was.copy(now);
    for (const c of caps) { c.a.setFromMatrixPosition(c.f.matrixWorld); c.b.setFromMatrixPosition(c.t.matrixWorld); if (c.t2) c.b.add(a.setFromMatrixPosition(c.t2.matrixWorld)).multiplyScalar(.5); }
    const floor = (me.floor ?? now.y) + spec.floor; let steps = clamp(Math.ceil(dt / spec.step), 1, spec.most), h = dt / steps; if (jump) { steps = 70; h = 1 / 60; }
    for (const s of sets) {
      goals(s);
      for (const c of s.strips) { if (jump) c.p.forEach((p, i) => { p.copy(c.goal[i]); c.v[i].set(0, 0, 0); }); else for (let i = 1; i < c.p.length; i++) c.p[i].addScaledVector(move, spec.follow); }
      for (let k = 0; k < steps; k++) {
        const drag = Math.exp(-s.drag * h);
        for (const c of s.strips) {
          c.p[0].copy(c.goal[0]);
          for (let i = 1; i < c.p.length; i++) {
            const p = c.p[i], v = c.v[i], pull = s.pull[i - 1] ?? 0; v.multiplyScalar(drag); v.y -= spec.gravity * h * (pull > 20 ? .3 : 1);
            const w = s.air * Math.sin(clock * 1.7 + c.phase + i * .55) * Math.sin(clock * .53 + i * .2); v.addScaledVector(back, w * h * 2.2).addScaledVector(me.wind, h); if (pull) v.addScaledVector(a.subVectors(c.goal[i], p), pull * h * 2);
            c.o ??= c.p.map(V); c.o[i].copy(p); p.addScaledVector(v, h);
          }
        }
        // first it only hangs and swings, and that is its speed; then the body pushes it aside, and that gives it none (or it would float off his legs for ever)
        for (let it = 0; it < spec.passes; it++) { lengths(s, floor); neighbors(s); }
        for (const c of s.strips) for (let i = 1; i < c.p.length; i++) { const v = c.v[i].subVectors(c.p[i], c.o[i]).divideScalar(h), f = v.length(); if (f > 8) v.multiplyScalar(8 / f); c.o[i].copy(c.p[i]); }
        for (let it = 0; it < 2; it++) { for (const c of s.strips) for (let i = 1; i < c.p.length; i++) collide(s, c.p[i], i, floor); lengths(s, floor); }
        if (s.below) lieOn(s);
        for (const c of s.strips) for (let i = 1; i < c.p.length; i++) { b2.subVectors(c.p[i], c.o[i]); const l = b2.length(), v = c.v[i]; if (l > 1e-4) { const into = v.dot(b2.divideScalar(l)); if (into < 0) v.addScaledVector(b2, -into); v.multiplyScalar(.97); } if (c.p[i].y <= floor + .002) { v.x *= .72; v.z *= .72; if (v.y < 0) v.y = 0; } }
      }
    }
    fresh = false;
  }
  // where its bones are: along the strip, turned with its neighbors
  function pose(s) {
    for (const c of s.strips) c.row.forEach((o, r) => {
      d.subVectors(c.p[r + 1], c.p[r]); if (s.locks) q.setFromUnitVectors(a.subVectors(c.goal[r + 1], c.goal[r]).normalize(), b.copy(d).normalize()).multiply(s.q); else { const e = r + 1, L = c.L || c, R = c.R || c; n.subVectors(R.p[r], L.p[r]).add(a.subVectors(R.p[e], L.p[e])); frame(d, n, q).multiply(c.rq[r]); }
      o.matrixWorld.compose(c.p[r], q, one.setScalar(s.scale));
    });
  }
  const update = sk.update;
  sk.update = function () { const t = performance.now() / 1000, dt = t - last; if (dt > .0005) { last = t; step(clamp(dt, .001, .05)); me.after?.(clamp(dt, .001, .05), Math.min(dt, .5)); } for (const s of sets) pose(s); update.call(sk); };
  return me;
}
