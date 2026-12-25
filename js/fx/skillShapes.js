// The solid little models of the skill effects (js/fx/skillFx.js): rib cage, bone, bone spear, thorny vine, spirit wolf, long arrow, poison vial. Chunky shapes with a dark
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

// ---------- PACK SIGNAL, PIERCING SHOT, VENOM CLOUD ----------
// One smooth skin over a row of ovals: rings = [[x, y, z, half width, half height]...]. `up` = the ovals lie flat (for a leg or a flask), else they stand (for a body).
const loft = (rings, sides = 10, up = false) => {
  const pos = [], idx = []; rings.forEach(([x, y, z, w, h]) => { for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2, c = Math.cos(a) * w, s = Math.sin(a) * h; pos.push(x + c, up ? y : y + s, up ? z - s : z); } });
  for (let i = 1; i < rings.length; i++) for (let j = 0; j < sides; j++) { const a = (i - 1) * sides + j, b = (i - 1) * sides + (j + 1) % sides, c = a + sides, d = b + sides; idx.push(a, b, d, a, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
// a pointed tuft of fur or flame from a to b, flat and wide in the middle
const tuft = (a, b, wide, flat = .45) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), g = new T.ConeGeometry(1, 1, 5, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) + .5, r = Math.sin(Math.PI * Math.min(1, .28 + .72 * y)) * wide / Math.max(.001, 1 - y || 1); const k = y > .99 ? 0 : r; P.setXYZ(i, P.getX(i) * k, y * L, P.getZ(i) * k * flat); }
  g.computeVertexNormals(); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); return g.translate(...a); };
const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, k)));

// The spirit wolf runs toward +z, paws on 0, about 2.4 m from nose to tail. The shader (WOLF in js/fx/skillFx.js) moves it:
// tag x = what it is (0 body, 1 front leg, 2 back leg, 3 mane, 4 tail), y = how far along it, z = its own beat.
export const wolf = () => once('wolf', () => {
  const PALE = [.70, 1.0, .84], JADE = [.06, .52, .34], DEEP = [.012, .20, .15], FLAME = [.26, .84, .58], parts = [], add = (geo, color, tag = [0, 0, 0], line = 1) => parts.push({ geo, color, tag, line });
  const fur = p => p.z > .90 ? mix3(JADE, PALE, (p.z - .95) / .25) : mix3(DEEP, JADE, (p.y - .60) / .55);
  add(loft([[0, .88, -.80, .02, .02], [0, .88, -.76, .17, .17], [0, .89, -.58, .25, .25], [0, .87, -.28, .20, .21], [0, .87, .06, .26, .28], [0, .92, .34, .32, .34], [0, .98, .56, .29, .32], [0, 1.06, .74, .22, .25], [0, 1.12, .86, .23, .22],
    [0, 1.15, .98, .27, .22], [0, 1.14, 1.10, .24, .19], [0, 1.09, 1.20, .15, .13], [0, 1.05, 1.36, .115, .10], [0, 1.03, 1.47, .085, .075], [0, 1.03, 1.51, .02, .02]], 12), fur);
  add(knob([0, 1.09, 1.50], .055, 1.1, .8, .8), [.02, .05, .05], [0, 0, 0], .6);                                                          // nose
  for (const s of [-1, 1]) {
    add(tuft([s * .17, 1.24, .94], [s * .33, 1.80, .80], .15, .5), FLAME); add(tuft([s * .175, 1.29, .985], [s * .315, 1.70, .87], .085, .4), PALE, [0, 0, 0], 0);   // ears
    add(new T.OctahedronGeometry(.062, 0).scale(1.25, .6, .8).rotateZ(s * .35).translate(s * .155, 1.245, 1.145), [2.2, 2.6, 2.2], [0, 0, 0], .5);              // eyes
    add(tuft([s * .20, 1.08, .96], [s * .44, 1.02, .66], .10), PALE, [3, .5, s]);                                                          // cheeks
    // front leg, back leg: hip, knee, ankle, paw
    const leg = (front, beat) => { const z = front ? .40 : -.56, x = s * .24, R = front ? [[x * .8, .98, z, .10, .12], [x, .80, z, .125, .15], [x, .60, z - .02, .095, .11], [x, .42, z - .05, .072, .08], [x, .20, z, .062, .066], [x, .06, z + .02, .07, .07]] : [[x * .7, 1.0, z, .10, .14], [x, .80, z + .02, .15, .20], [x, .58, z + .08, .12, .15], [x, .44, z + .03, .08, .09], [x, .30, z - .10, .06, .07], [x, .06, z - .04, .068, .07]], tag = [front ? 1 : 2, 0, beat];
      add(loft([...R].reverse(), 8, true), p => mix3(DEEP, JADE, p.y / .75), tag); add(knob([x, .07, z + (front ? .08 : .03)], .105, 1, .72, 1.25), PALE, tag); };
    leg(true, s * .32); leg(false, s * .28);
  }
  // the mane: flames that stream back from neck and spine, like the fur behind the paw on the button
  for (const [n, z, y, r, L, out] of [[7, .84, 1.12, .17, .50, .30], [6, .58, 1.02, .26, .66, .26]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 3.5, c = Math.sin(a), u = Math.cos(a), j = .8 + .4 * ((i * 7 + n) % 5) / 4; add(tuft([c * r * .8, y + u * r * .7, z], [c * (r + out * j), y + u * (r + out * .75 * j), z - L * j], .105, .55), (i + n) % 2 ? PALE : FLAME, [3, 1, i * 1.7 + z * 9]); }
  add(loft([[0, .92, -.70, .05, .05], [0, .97, -.88, .10, .10], [0, 1.02, -1.10, .17, .15], [0, 1.05, -1.34, .18, .15], [0, 1.08, -1.56, .11, .10], [0, 1.12, -1.80, .01, .01]].reverse(), 9), p => mix3(JADE, PALE, (-p.z - 1.0) / .5), p => [4, Math.min(1, (-p.z - .70) / 1.1), 0]);
  for (const s of [-1, 1]) add(tuft([s * .08, 1.03, -1.12], [s * .30, 1.10, -1.58], .11), FLAME, p => [4, Math.min(1, (-p.z - .70) / 1.1), 0]);
  return shape(parts, .030);
});
// The long arrow points to +z, its tip at 0, 2.7 m long: steel head, gold collar, slim shaft, leaf green feathers cut in steps.
export const longArrow = () => once('arrow', () => {
  const parts = [], add = (geo, color, line = 1, hub) => parts.push({ geo, color, line, hub }), GOLD = [.86, .46, .10], WOOD = [.42, .19, .07], STEEL = [.70, .80, .96], LEAF = [.52, 1.0, .16];
  const head = new T.OctahedronGeometry(1, 0), P = head.attributes.position; for (let i = 0; i < P.count; i++) { const z = P.getZ(i); P.setXYZ(i, P.getX(i) * .17, P.getY(i) * .085, z > 0 ? z * .50 : z * .16); } head.computeVertexNormals();
  add(head.translate(0, 0, -.50), p => p.x * p.y > 0 ? STEEL : [.42, .54, .78], 1, [0, 0, -.50]); add(stick([0, 0, -2.62], [0, 0, -.60], .036, .042), WOOD); add(stick([0, 0, -.80], [0, 0, -.62], .068, .078), GOLD); add(knob([0, 0, -2.66], .066), GOLD);
  // a feather = five slanted leaves with gaps between them, on four sides
  for (let q = 0; q < 4; q++) for (let i = 0; i < 5; i++) { const L = .27 - Math.abs(i - 1.5) * .022; add(new T.BoxGeometry(L, .03, .085).rotateY(.75).translate(.02 + L * .37, 0, -1.98 - i * .13 - L * .30).rotateZ(q * Math.PI / 2 + Math.PI * .1), i % 2 ? [.34, .80, .08] : LEAF, .8); }
  return shape(parts, .026);
});
// The poison vial of the button: a round flask half full of green, gold around its neck. The middle of the belly at 0, .62 m high.
export const vial = () => once('vial', () => {
  const GLASS = [.46, .40, .62], LIME = [.36, .95, .08], GOLD = [.92, .50, .10], parts = [], ball = [[0, -.23, 0, .02, .02], [0, -.22, 0, .10, .10], [0, -.15, 0, .19, .19], [0, 0, 0, .245, .245], [0, .12, 0, .20, .20], [0, .20, 0, .10, .10], [0, .33, 0, .082, .082]];
  parts.push({ geo: loft(ball, 12, true), color: p => p.y < .06 ? LIME : GLASS }); for (const [y, r] of [[.20, .115], [.33, .135]]) parts.push({ geo: loft([[0, y - .03, 0, r, r], [0, y + .03, 0, r, r]], 10, true), color: GOLD }); parts.push({ geo: knob([0, .37, 0], .085, 1, .6, 1), color: [.42, .22, .10] });
  return shape(parts, .022);
});
// What is left of it: a curved splinter of glass (tag 0) and, once, the gold neck
export const splinter = () => once('splinter', () => shape([{ geo: new T.TetrahedronGeometry(.13, 0).scale(1.2, .35, .8), color: [.62, .58, .82] }], .014));
export const chip = () => once('chip', () => shape([{ geo: new T.OctahedronGeometry(.12, 0).scale(.55, .35, 1.9), color: [.80, 1.0, .88] }], .018));   // the light diamonds around every button, as solid pieces
export const bubble = () => once('bubble', () => shape([{ geo: new T.IcosahedronGeometry(.11, 1), color: [.50, 1.05, .16] }], .016));
// The poison lies on a round net, radius 1; the shader lifts it into rolling lumps.
export const poisonNet = () => once('net', () => { const pos = [0, 0, 0], idx = [], A = 84, B = 30; for (let i = 1; i <= B; i++) for (let j = 0; j < A; j++) { const r = i / B, a = (j + (i % 2) * .5) / A * Math.PI * 2; pos.push(Math.sin(a) * r, 0, Math.cos(a) * r); }
  for (let j = 0; j < A; j++) idx.push(0, 1 + j, 1 + (j + 1) % A); for (let i = 1; i < B; i++) for (let j = 0; j < A; j++) { const a = 1 + (i - 1) * A + j, b = 1 + (i - 1) * A + (j + 1) % A, c = a + A, d = b + A; idx.push(a, c, d, a, d, b); }
  const n = new T.BufferGeometry(); n.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); n.setIndex(idx); return n; });
