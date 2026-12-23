// Solid little models for the ultimates, painted in flat facets with a dark ink edge, each one geometry and one draw:
// the star-tipped arrow and the last star of Star Volley, and the bony arms of Army of the Dead. Plus lightning made of ribbons.
import * as T from 'three';

const LIGHT = new T.Vector3(-.45, .75, .5).normalize(), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// parts: [geometry, light color, shadow color]. Every triangle gets one flat tone; the ink edge is the same shape a bit fatter, turned inside out.
function inked(parts, thick, ink) {
  const pos = [], col = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), n = new T.Vector3(), mid = new T.Vector3();
  for (const [geo, lit, dim] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; g.computeBoundingBox(); g.boundingBox.getCenter(mid);
    const out = v => { n.copy(v).sub(mid); const box = g.boundingBox, h = [(box.max.x - box.min.x) / 2, (box.max.y - box.min.y) / 2, (box.max.z - box.min.z) / 2]; return [n.x / (h[0] || 1), n.y / (h[1] || 1), n.z / (h[2] || 1)]; };
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); const N = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), k = N.dot(LIGHT), tone = mix(dim, lit, k > .45 ? 1 : k > -.05 ? .55 : 0);
      for (const v of [a, b, c]) { pos.push(v.x, v.y, v.z); col.push(...tone); }
      for (const v of [a, c, b]) { const d = out(v), w = v.clone(); pos.push(w.x + d[0] * thick, w.y + d[1] * thick, w.z + d[2] * thick); col.push(...ink); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
// A puffy star in ten bright and ten darker facets, white at its heart and deep gold at the points, facing +z.
export function facetStar({ heart, gold, deep, ink, high = .42, inner = .46, thick = .13 }) {
  const pos = [], col = [], rim = (i, s = 1) => { const a = i * Math.PI / 5, r = (i % 2 ? inner : 1) * s; return [Math.sin(a) * r, Math.cos(a) * r]; };
  const tri = (p, c) => { pos.push(...p.flat()); col.push(...c.flat()); };
  for (let i = 0; i < 10; i++) {
    const p = rim(i), q = rim(i + 1), lit = i % 2 === 0, tint = lit ? 1 : .66, at = j => (j % 2 ? gold : deep).map(v => v * tint), top = heart.map(v => v * (lit ? 1 : .86));
    tri([[0, 0, high], [...q, 0], [...p, 0]], [top, at(i + 1), at(i)]);
    // a second, smaller star of light in the middle keeps the change from gold to white soft
    const P = [p[0] * .55, p[1] * .55, high * .47], Q = [q[0] * .55, q[1] * .55, high * .47]; tri([[0, 0, high + .012], Q.map((v, k) => k === 2 ? v + .012 : v), P.map((v, k) => k === 2 ? v + .012 : v)], [top, mix(at(i + 1), top, .5), mix(at(i), top, .4)]);
    const s = 1 + thick, a = rim(i, s), b = rim(i + 1, s * 1.05); tri([[0, 0, -.06], [...b, -.06], [...a, -.06]], [ink, ink, ink]); tri([[0, 0, -.16], [...a, -.06], [...b, -.06]], [ink, ink, ink]);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g;
}
const join = list => { const g = new T.BufferGeometry(); for (const k of ['position', 'color']) g.setAttribute(k, new T.Float32BufferAttribute(list.flatMap(x => [...x.attributes[k].array]), 3)); return g; };
// The arrow points down: its star sits at 0, the feathers are at the top.
export function starArrow() {
  const ink = [.05, .03, .02], wood = [.62, .34, .12], dark = [.26, .11, .04], leaf = [.2, .85, .42], moss = [.04, .3, .2];
  const feather = turn => { const q = new T.Shape(); q.moveTo(.03, 1.12); q.lineTo(.23, 1.34); q.lineTo(.23, 1.78); q.lineTo(.03, 1.62); return new T.ExtrudeGeometry(q, { depth: .035, bevelEnabled: false }).translate(0, 0, -.017).rotateY(turn); };
  const body = inked([[new T.CylinderGeometry(.038, .038, 1.45, 5).translate(0, .95, 0), wood, dark], ...[.35, Math.PI - .35, Math.PI * 1.5].map(a => [feather(a), leaf, moss])], .03, ink);
  const head = facetStar({ heart: [1.25, 1.2, .95], gold: [1.05, .62, .08], deep: [.95, .32, .02], ink: [.2, .06, .01], thick: .2 }).scale(.36, .36, .36).translate(0, .12, 0);
  return join([body, head]);
}
// A skeleton's arm reaching up out of the ground, about a meter and a half tall, fingers bent like claws toward +z.
export function boneArm() {
  const bone = [.82, .9, .7], shade = [.2, .4, .3], parts = [], add = g => parts.push([g, bone, shade]);
  const stick = (from, to, r, r2 = r) => { const a = new T.Vector3(...from), b = new T.Vector3(...to), d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r, d.length(), 5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize())); add(g.translate(...a.add(b).multiplyScalar(.5).toArray())); };
  const knob = (at, r) => add(new T.IcosahedronGeometry(r, 0).translate(...at));
  stick([-.09, -.5, 0], [-.06, .78, 0], .055, .045); stick([.09, -.5, 0], [.06, .78, 0], .045, .055); knob([-.06, .8, 0], .085); knob([.07, .8, 0], .08);
  add(new T.BoxGeometry(.3, .2, .1).translate(0, .95, .01));
  [[-.16, 1, .92], [-.055, 1.12, 1], [.055, 1.12, 1], [.155, 1.02, .9]].forEach(([x, k], i) => { const y = 1.04, s = x * 1.5; stick([x, y, .01], [s, y + .24 * k, .03], .034); knob([s, y + .24 * k, .03], .045); stick([s, y + .24 * k, .03], [s * 1.12, y + .4 * k, .16], .03, .026); knob([s * 1.12, y + .4 * k, .16], .036); stick([s * 1.12, y + .4 * k, .16], [s * 1.1, y + .4 * k, .32], .026, .008); });
  stick([.15, .92, .03], [.32, 1.04, .1], .034); knob([.32, 1.04, .1], .042); stick([.32, 1.04, .1], [.3, 1.18, .24], .028, .01);
  return inked(parts, .032, [.01, .07, .06]);
}
// Crooked ribbons that always face the game camera, all in one draw: a dark violet edge, violet light, a thin white heart,
// wider in some places than in others. lay(paths, width, alpha, seed): paths = { a, b, bend, thick, flat }.
export function ribbons(group, most, steps, { edge, light, heart }, order) {
  const LAYERS = [[3.1, edge, 0, .5], [1.75, light, .012, .95], [.46, heart, .024, 1]], pos = new Float32Array(most * (steps + 1) * 6 * 3), col = new Float32Array(most * (steps + 1) * 6 * 4), idx = [];
  for (let p = 0; p < most; p++) for (let l = 0; l < 3; l++) for (let j = 0; j < steps; j++) { const v = (p * 3 + l) * (steps + 1) * 2 + j * 2; idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); }
  const geo = new T.BufferGeometry(), P = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage), C = new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage); geo.setAttribute('position', P); geo.setAttribute('color', C); geo.setIndex(idx);
  const m = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, forceSinglePass: true })); m.frustumCulled = false; m.renderOrder = order; group.add(m);
  const h = x => { const v = Math.sin(x * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }, a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), side = new T.Vector3(), cam = new T.Vector3(0, .8, .6);
  const point = (Q, j, sd, out) => { const f = j / steps, w = Q.bend * Math.sin(Math.PI * Math.min(1, f * 1.02)); return out.set(Q.a[0] + (Q.b[0] - Q.a[0]) * f + (h(sd + j * 7.7) - .5) * 2 * w, Q.a[1] + (Q.b[1] - Q.a[1]) * f + (Q.flat ? 0 : (h(sd + j * 3.1) - .5) * w), Q.a[2] + (Q.b[2] - Q.a[2]) * f + (h(sd + j * 5.3) - .5) * 2 * w); };
  return (paths, width, alpha, seed) => {
    m.visible = alpha > .01 && paths.length > 0; if (!m.visible) return; col.fill(0);
    paths.slice(0, most).forEach((Q, p) => { const sd = seed * 17 + p * 31; for (let j = 0; j <= steps; j++) {
      point(Q, j, sd, a); point(Q, Math.max(0, j - 1), sd, b); point(Q, Math.min(steps, j + 1), sd, d); d.sub(b); side.crossVectors(d, cam).normalize();
      const f = j / steps, w = width * (Q.thick ?? 1) * (.45 + 1.15 * h(sd + j * 11.3)) * (Q.flat ? Math.sin(Math.PI * (.08 + .84 * f)) : 1.35 - .8 * f);
      LAYERS.forEach(([k, c, near, al], l) => { const v = ((p * 3 + l) * (steps + 1) + j) * 2; for (const s of [0, 1]) { const o = (s ? 1 : -1) * w * k * .5, i = v + s; pos[i * 3] = a.x + side.x * o + cam.x * near; pos[i * 3 + 1] = a.y + side.y * o + cam.y * near; pos[i * 3 + 2] = a.z + side.z * o + cam.z * near; col[i * 4] = c[0]; col[i * 4 + 1] = c[1]; col[i * 4 + 2] = c[2]; col[i * 4 + 3] = al * alpha; } });
    } });
    geo.setDrawRange(0, Math.min(most, paths.length) * 3 * steps * 6); P.needsUpdate = C.needsUpdate = true;
  };
}
