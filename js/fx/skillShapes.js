// The solid little models of the skill effects (js/fx/skillFx.js): rib cage, bone, bone spear, thorny vine. Chunky shapes with a dark
// ink edge, like the marble buttons (tools/marble-buttons). Each is built once, one geometry and one draw, and used by every cast.
//   shape(parts, thick)   parts = [{ geo, color, tag: [a, b, c] or point => [a, b, c] }]. The ink edge is the same shape turned inside out;
//   the shader pushes it outward by `thick` (aux.w). tag = three numbers of its own for the shader (aux.xyz): which side, which piece...
import * as T from 'three';

const V = (...a) => new T.Vector3(...a), UP = V(0, 1, 0);
export const INK = [.012, .016, .03];
export function shape(parts, thick) {
  const pos = [], nor = [], col = [], aux = [], n = V(), p = V();
  for (const ink of [1, 0]) for (const { geo, color, tag = [0, 0, 0], line = 1, hub } of parts) {   // the ink first, the paint over it. hub = the middle of a shape with sharp edges: its ink grows away from there, without gaps
    if (ink && !line) continue; const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i += 3) for (const j of ink ? [0, 2, 1] : [0, 1, 2]) {
      p.fromBufferAttribute(P, i + j); n.fromBufferAttribute(N, i + j); if (ink && hub) n.set(p.x - hub[0], p.y - hub[1], p.z - hub[2]).normalize(); const c = ink ? INK : typeof color === 'function' ? color(p) : color, t = typeof tag === 'function' ? tag(p) : tag;
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); col.push(...c); aux.push(...t, ink * thick * line);
    }
  }
  const out = new T.BufferGeometry();
  for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['tone', col, 3], ['aux', aux, 4]]) out.setAttribute(k, new T.Float32BufferAttribute(a, s));
  return out;
}
const stick = (a, b, r, r2 = r, sides = 7) => { const A = V(...a), d = V(...b).sub(A), g = new T.CylinderGeometry(r2, r, d.length(), sides); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); return g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2); };
const knob = (at, r, sx = 1, sy = 1, sz = 1) => new T.IcosahedronGeometry(r, 1).scale(sx, sy, sz).translate(...at);
const cache = {}, once = (k, make) => cache[k] ??= make();

const BONE = [.80, .76, .63], WORN = [.62, .60, .47];
// The rib cage, front toward +z, the middle of the chest at 0, about a meter wide. tag: x = which half (-1, 1; 0 = spine), y = 1 for the breastbone.
export const ribCage = () => once('cage', () => {
  const parts = [], add = (geo, side = 0, front = 0, color = BONE) => parts.push({ geo, color, tag: [side, front, 0] });
  const rx = [.30, .40, .46, .48, .45, .38], rz = [.25, .31, .34, .35, .34, .30], reach = [1, 1, 1, 1, .84, .66];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const y = .30 - i * .125, pts = [];
    for (let k = 0; k <= 9; k++) { const a = Math.PI * (k / 9) * reach[i] * .97; pts.push(V(s * Math.sin(a) * rx[i], y - .10 * (1 - Math.cos(a)) * .5 + (i > 3 ? -.07 * (k / 9) ** 3 : .03 * (k / 9) ** 2), -Math.cos(a) * rz[i])); }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .043 - (i > 3 ? .006 : 0), 6, false), s);
    if (i > 3) add(knob([pts[9].x, pts[9].y, pts[9].z], .042), s);
  }
  for (let i = 0; i < 9; i++) add(knob([0, .34 - i * .125, -.30], .068, 1.15, .82, 1), 0, 0, i % 2 ? WORN : BONE);        // the spine
  add(knob([0, .27, .27], .085, 1.15, 1, .6), 0, 1); for (let i = 0; i < 4; i++) add(knob([0, .16 - i * .1, .315 + .012 * i], .066 - i * .004, 1, 1.05, .62), 0, 1);   // the breastbone
  for (const s of [-1, 1]) {
    add(stick([s * .07, .33, .24], [s * .42, .40, .07], .036, .042), s);                                                     // collarbones
    add(new T.IcosahedronGeometry(.19, 1).scale(1.12, .66, 1.05).rotateZ(-s * .42).translate(s * .55, .42, .0), s);          // shoulder plates, two lobes each
    add(new T.IcosahedronGeometry(.155, 1).scale(1.0, .62, 1.0).rotateZ(-s * .75).translate(s * .66, .24, .02), s, 0, WORN);
  }
  return shape(parts, .024);
});
// One loose bone, .4 m long, for the pieces that fly off
export const looseBone = () => once('bone', () => shape([stick([0, -.14, 0], [0, .14, 0], .035, .035, 6), ...[[-.04, -.16], [.04, -.16], [-.04, .16], [.04, .16]].map(([x, y]) => knob([x, y, 0], .052))].map(geo => ({ geo, color: BONE })), .02));
// The spear points to +z, its tip at 0, 2.5 m long: a leg bone ground down to a blade, wrapped in jade cord, with marks cut in.
export const boneSpear = () => once('spear', () => {
  const parts = [], add = (geo, color = BONE, line = 1, hub) => parts.push({ geo, color, line, hub }), blade = new T.OctahedronGeometry(1, 0);
  const P = blade.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); P.setXYZ(i, P.getX(i) * .19, P.getY(i) * .085, z > 0 ? z * .72 : z * .34); } blade.computeVertexNormals(); add(blade.translate(0, 0, -.72), BONE, 1, [0, 0, -.72]);
  add(stick([0, 0, -2.3], [0, 0, -.8], .068, .092)); for (const x of [-.09, .09]) add(knob([x, 0, -2.38], .125)); add(knob([0, 0, -2.24], .1));
  const JADE = [.10, .62, .30]; for (let i = 0; i < 4; i++) add(new T.TorusGeometry(.092, .03, 5, 9).translate(0, 0, -1.18 - i * .075), JADE);
  const CUT = [.10, .07, .05]; for (const [z, s] of [[-.62, .8], [-1.72, .7]]) for (let i = 0; i < 3; i++) add(stick([(i % 2 ? .045 : -.045) * s, .088 - (z > -1 ? .012 : 0), z - i * .07], [(i % 2 ? -.045 : .045) * s, .088 - (z > -1 ? .012 : 0), z - (i + 1) * .07], .014, .014, 4), CUT, 0);
  return shape(parts, .034);
});
// The vine is not bent here: the shader lays it along any curve. position = x, y across the vine; aux.x = where along it (0 root, 1 tip),
// aux.y = how far ahead of that spot in meters. The same vine is the whip and the coil around an enemy.
export const VINE = 8;   // meters from root to tip
export const vine = () => once('vine', () => {
  const parts = [], LIME = [.56, 1.0, .17], DEEP = [.30, .72, .08], ROSE = [.80, .10, .17], LEAF = [.66, .98, .26], N = 88, S = 6, r = u => .092 * (1 - .70 * u ** 3), idx = [], pos = [], nor = [], at = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const u = i / N, a = j / S * Math.PI * 2; pos.push(Math.cos(a) * r(u), Math.sin(a) * r(u), u); nor.push(Math.cos(a), Math.sin(a), 0); if (i && j) { const v = i * (S + 1) + j; idx.push(v - S - 2, v - S - 1, v, v - S - 2, v, v - 1); } }
  const tube = new T.BufferGeometry(); tube.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tube.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); tube.setIndex(idx);
  parts.push({ geo: tube, color: p => p.y > .02 ? LIME : DEEP, tag: p => [p.z, 0, 0] });
  // a thorn or a leaf stands on the vine at u, turned by `turn` around it, and leans toward the tip
  const on = (geo, u, turn, color, lean) => { geo.rotateX(lean).rotateZ(turn).translate(-Math.sin(turn) * r(u) * .7, Math.cos(turn) * r(u) * .7, 0); parts.push({ geo, color, tag: p => [u, p.z, 0] }); };
  for (let i = 0; i < 30; i++) { const u = .02 + i * .0322, k = 1 - .45 * u; on(new T.ConeGeometry(.075 * k, .36 * k, 5).translate(0, .15 * k, 0), u, i * 2.4, ROSE, -.55); }
  for (let i = 0; i < 9; i++) { const u = .07 + i * .105; on(new T.IcosahedronGeometry(.13, 1).scale(.62, 1.25, .2).translate(0, .17, 0), u, i * 1.9 + .8, LEAF, .7); }
  const g = shape(parts, .036), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0); return g;   // z lives in aux now
});
