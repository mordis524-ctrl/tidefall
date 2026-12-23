// THE STONES YOU WEAR, SEEN ON YOUR WEAPON: one real gem per socket in its own color, set along the lower half of the weapon, on both
// faces. A higher rank glows more; an empty socket is a metal collar around deep blue. One draw call for all of them. Rendering only.
// Put on by js/stones/weaponLooks.js, for the hero and for a friend. Switch: weaponGems (js/data/newLooks.js).
import * as T from 'three';
import { STONES, parseKey } from '../data/tidestones.js';

const SIDES = 7, paint = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
// a cut stone lying flat, its top toward +Z: [corner points, color] per triangle, light from the upper left baked in
function gem(out, at, face, side, size, color, power) {
  const n = side, u = face === 'x' ? [0, 0, -1] : [1, 0, 0], w = face === 'x' ? [n, 0, 0] : [0, 0, n], c = new T.Color(color), k = .62 + power * .2;
  const P = (x, y, z) => [at[0] + u[0] * x + w[0] * z, at[1] + y, at[2] + u[2] * x + w[2] * z];
  const tri = (a, b, d, col) => { const flip = (face === 'x') !== (n < 0); for (const p of flip ? [a, d, b] : [a, b, d]) { out.p.push(...p); out.c.push(col.r, col.g, col.b); } };
  const ring = (r, z) => Array.from({ length: SIDES }, (_, i) => { const a = i / SIDES * Math.PI * 2; return [Math.sin(a) * r, Math.cos(a) * r * 1.18, z, a]; });
  const rim = ring(size * 1.32, 0), low = ring(size, size * .28), top = ring(size * .56, size * .72);
  for (let i = 0; i < SIDES; i++) {
    const j = (i + 1) % SIDES, a = (rim[i][3] + (j ? rim[j][3] : Math.PI * 2)) / 2, l = .5 + .5 * Math.cos(a + .7), q = (A, B) => [P(...A.slice(0, 3)), P(...B.slice(0, 3))];
    const gold = (power ? new T.Color(1.05, .72, .28) : new T.Color(.95, .98, 1.1)).multiplyScalar(.35 + .8 * l), side1 = c.clone().multiplyScalar(k * (.45 + 1.15 * l)), up = c.clone().lerp(new T.Color(1, 1, 1), .1 + .16 * l).multiplyScalar(k * 1.2);
    const [a0, a1] = q(rim[i], rim[j]), [b0, b1] = q(low[i], low[j]), [t0, t1] = q(top[i], top[j]);
    tri(a0, b1, a1, gold); tri(a0, b0, b1, gold);
    if (power) { tri(b0, t1, b1, side1); tri(b0, t0, t1, side1); tri(t0, P(0, 0, size * .8), t1, up); }
    else {   // an empty socket: a metal collar around a small bowl of deep blue, lit on its far wall like a real hollow
      const floor = ring(size * .5, size * .05), [f0, f1] = q(floor[i], floor[j]), wall = new T.Color(.03, .1, .3).lerp(new T.Color(.2, .55, 1.05), Math.max(0, 1 - 1.5 * l)), deep = new T.Color(.02, .06, .2);
      tri(b0, f1, b1, wall); tri(b0, f0, f1, wall); tri(f0, P(0, 0, size * .05), f1, deep);
    }
  }
}
// Where the weapon's faces are at a height y: { x, z, half, face } from its own points (pivot space, blade along +Y).
function slices(pivot, heights, bow) {
  const inv = pivot.matrixWorld.clone().invert(), m = new T.Matrix4(), v = new T.Vector3(), S = heights.map(() => ({ x0: 9, x1: -9, z0: 9, z1: -9, n: 0, all: [] }));
  pivot.traverse(o => {
    if (!o.isMesh || o.userData.gems || !o.geometry.attributes.position || o.material?.isShaderMaterial) return;
    m.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : P.count, a = new T.Vector3(), b = new T.Vector3();
    // every edge that crosses the height gives a point of the outline
    for (let t = 0; t + 2 < n; t += 3) for (let e = 0; e < 3; e++) {
      const i = I ? I.getX(t + e) : t + e, j = I ? I.getX(t + (e + 1) % 3) : t + (e + 1) % 3; a.fromBufferAttribute(P, i).applyMatrix4(m); b.fromBufferAttribute(P, j).applyMatrix4(m);
      heights.forEach((h, k) => { if ((a.y - h) * (b.y - h) > 0 || a.y === b.y) return; v.lerpVectors(a, b, (h - a.y) / (b.y - a.y)); const s = S[k]; s.x0 = Math.min(s.x0, v.x); s.x1 = Math.max(s.x1, v.x); s.z0 = Math.min(s.z0, v.z); s.z1 = Math.max(s.z1, v.z); s.n++; if (bow) s.all.push([v.x, v.z]); });
    }
  });
  return S.map(s => { if (!s.n) return null;
    if (bow) {   // the string is thin and has few points: stay with the limb, where most of them are
      const xs = s.all.map(p => p[0]).sort((a, b) => a - b), zs = s.all.map(p => p[1]).sort((a, b) => a - b), mx = xs[xs.length >> 1], mz = zs[zs.length >> 1], near = s.all.filter(p => Math.hypot(p[0] - mx, p[1] - mz) < bow);
      s.x0 = Math.min(...near.map(p => p[0])); s.x1 = Math.max(...near.map(p => p[0])); s.z0 = Math.min(...near.map(p => p[1])); s.z1 = Math.max(...near.map(p => p[1]));
    }
    const w = s.x1 - s.x0, d = s.z1 - s.z0, face = w >= d ? 'z' : 'x'; return { x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, half: Math.min(w, d) / 2, wide: Math.max(w, d), face }; });
}
export function createWeaponGems({ pivot, weapon, middle = false, gems = null }) {
  pivot.updateWorldMatrix(true, true);
  const box = new T.Box3(), part = new T.Box3(), inv = pivot.matrixWorld.clone().invert(), m = new T.Matrix4();
  pivot.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position || o.material?.isShaderMaterial) return; o.geometry.computeBoundingBox(); box.union(part.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld))); });
  if (box.isEmpty()) return null;
  const n = weapon.sockets || 0, top = box.max.y, s = pivot.getWorldScale(new T.Vector3()).y || 1;
  // from just above the hand to a little past the middle (a short weapon needs its whole length). A bow has its gems on both limbs, close to the grip
  const short = top * s < .95, from = short ? .15 : .2, to = short ? .8 : .66;
  const heights = gems || Array.from({ length: n }, (_, i) => middle ? (i % 2 ? -1 : 1) * top * (.19 + .2 * (i >> 1)) : top * (from + (to - from) * (n > 1 ? i / (n - 1) : .35)));
  const order = [...heights].sort((a, b) => a - b), gap = Math.min(9, ...order.slice(1).map((h, i) => (h - order[i]) * s)), most = gap * .31;   // neighbors never touch
  const spots = slices(pivot, heights, middle ? .1 / s : 0), out = { p: [], c: [] };
  heights.forEach((h, i) => {
    const at = spots[i]; if (!at) return; const key = weapon.stones?.[i], st = key && parseKey(key), thin = Math.min(at.wide, at.half * 2);
    // a flat blade shows its two faces. A round shaft (hammer, wand, bow) can be seen from anywhere, so the gem is set on all four sides:
    // one of them always looks at the camera
    const round = middle || at.wide < thin * 1.75 || at.wide * s < .11, size = Math.min(most, middle ? .07 : round ? .06 : .064, Math.max(middle ? .062 : .052, at.wide * s * .36)) / s;
    for (const face of round ? ['x', 'z'] : [at.face]) for (const side of [1, -1]) {
      const half = face === at.face ? at.half : at.wide / 2, off = Math.max(.012 / s, half + (middle ? .022 / s : round ? -size * .12 : 0));
      gem(out, face === 'x' ? [at.x + off * side, h, at.z] : [at.x, h, at.z + off * side], face, side, size, st ? STONES[st.id].color : '#0b1626', st ? st.rank : 0);
    }
  });
  if (!out.p.length) return null;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(out.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(out.c, 3));
  const mesh = new T.Mesh(g, paint); mesh.userData.gems = mesh.userData.wfx = true; mesh.name = 'weaponGems'; pivot.add(mesh);
  return { mesh, dispose() { mesh.removeFromParent(); g.dispose(); } };
}
