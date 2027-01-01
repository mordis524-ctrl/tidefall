// HOIST, what one walks on: three steps of old paving around the harbor, the walls between them, stairs, the stone edges and the rope along them.
// The rows of stones follow the bend of the bowl. One picture of paving and one of wall, both painted here (paintStones), so nothing has to be downloaded.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STEPS, STAIRS, STREET, JETTIES, MID, DEG, at } from '../../data/land/hoist/shape.js';
import { STONE, WALLSTONE, EARTH, COPING, WOOD } from '../../data/land/hoist/look.js';
import { HOMES_AT, FORGE, SCULPTED } from '../../data/land/hoist/town.js';
import { ROOMS } from '../../data/land/hoist/rooms.js';

const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// rows of rounded stones on a square that repeats. rows, wide = stones across, flat = how square they are
function paintStones(P, { rows, wide, size = 1024, round = .36, seed = 1, moss = .12 }) {
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size }), g = c.getContext('2d'), r = seeded(seed), H = size / rows; g.fillStyle = P.gap; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < .5 ? '#00000018' : '#ffffff10'; const s = 2 + r() * 6; g.fillRect(r() * size, r() * size, s, s); }
  const stone = (x, y, w, h, tone, k) => { const e = Math.min(w, h) * round, j = () => (r() - .5) * e * .55; const path = (d, o = 0) => { g.beginPath(); const a = [x + d + o, y + d + o], b = [x + w - d + o, y + h - d + o], q = Math.max(1, e - d); g.moveTo(a[0] + q + j(), a[1]); g.lineTo(b[0] - q + j(), a[1]); g.quadraticCurveTo(b[0], a[1], b[0], a[1] + q); g.lineTo(b[0], b[1] - q); g.quadraticCurveTo(b[0], b[1], b[0] - q, b[1]); g.lineTo(a[0] + q, b[1]); g.quadraticCurveTo(a[0], b[1], a[0], b[1] - q); g.lineTo(a[0], a[1] + q); g.quadraticCurveTo(a[0], a[1], a[0] + q, a[1]); g.closePath(); };
    g.fillStyle = '#3c2c4699'; path(0, H * .05); g.fill(); g.fillStyle = tone; path(0); g.fill(); g.save(); g.clip();
    const l = g.createLinearGradient(x, y, x + w * .25, y + h); l.addColorStop(0, P.light + 'b0'); l.addColorStop(.32, P.light + '00'); l.addColorStop(.7, '#4a345800'); l.addColorStop(1, '#4a34586a'); g.fillStyle = l; g.fillRect(x, y, w, h);
    for (let i = 0; i < 7; i++) { g.strokeStyle = r() < .5 ? P.light + '38' : '#3a284630'; g.lineWidth = 1 + r() * 3; g.beginPath(); const a = x + r() * w, b = y + r() * h; g.moveTo(a, b); g.quadraticCurveTo(a + w * .2 * (r() - .3), b + h * .1, a + w * .4 * (r() - .3), b + h * .25 * (r() - .5)); g.stroke(); }
    if (k) { g.fillStyle = P.moss + 'a0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(x + r() * w, y + h - r() * h * .3, w * (.04 + r() * .1), h * (.05 + r() * .09), r() * 3, 0, 7); g.fill(); } } g.restore(); };
  for (let j = 0; j < rows; j++) { const cuts = []; let x = 0; const base = size / wide, off = (j % 2) * base * .5 + r() * base * .2; while (x < size - base * .5) { cuts.push(x); x += base * (.72 + r() * .6); } const gap = H * .075;
    cuts.forEach((a, i) => { const b = i + 1 < cuts.length ? cuts[i + 1] : size, tone = P.set[Math.floor(r() * P.set.length)], k = r() < moss, seedNow = r(); for (const s of [-size, 0]) { const X = a + off + s; if (X + (b - a) < 0 || X > size) continue; const keep = r; stone(X + gap / 2, j * H + gap / 2, b - a - gap, H - gap, tone, k); void keep; void seedNow; } }); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 12; return t;
}
const NOISE = 'float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float hn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }';
const rgb = c => { const q = new THREE.Color(c); return `vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`; };
let paving = null, wallpic = null;
// paving with worn earth where many feet go. color attribute = shade at walls (r) and how much earth (g), wet = b
export function pavePaint() {
  paving ??= paintStones(STONE, { rows: 10, wide: 7.5, seed: 11, moss: .1 }); const m = new THREE.MeshLambertMaterial({ map: paving, vertexColors: true }); m.name = 'hoist paving'; m.userData.late = 3; m.customProgramCacheKey = () => 'tf-hoist-pave';
  m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 hP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhP=position;'); sh.fragmentShader = `varying vec3 hP;\n${NOISE}\n` + sh.fragmentShader.replace('#include <color_fragment>', `
    { float a=hn(hP.xz*.16),b=hn(hP.xz*.55+7.),c=hn(hP.xz*2.6),d=hn(hP.xz*9.); vec3 earth=mix(mix(${rgb(EARTH[0])},${rgb(EARTH[1])},b),mix(${rgb(EARTH[2])},${rgb(EARTH[3])},d),.42*c+.1)*(.93+.14*d); vec3 pic=diffuseColor.rgb; float lum=dot(pic,vec3(.33));
      float worn=smoothstep(.42,.60,a*.55+b*.30+.16*c+vColor.g*.62-lum*.30); diffuseColor.rgb=mix(pic,earth,worn*.92); diffuseColor.rgb*=mix(vec3(.93,.90,1.02),vec3(1.05,1.02,.95),smoothstep(.3,.7,hn(hP.xz*.085+3.)));
      diffuseColor.rgb*=mix(vec3(.46,.40,.62),vec3(1.),vColor.r); diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.66,.76),vColor.b*(.55+.45*b)); }`); }; return m;
}
export function wallPaint() {
  wallpic ??= paintStones(WALLSTONE, { rows: 7, wide: 5, seed: 29, round: .22, moss: .26 }); const m = new THREE.MeshLambertMaterial({ map: wallpic, vertexColors: true, side: THREE.DoubleSide }); m.name = 'hoist wall'; m.userData.late = 2; m.customProgramCacheKey = () => 'tf-hoist-wall';
  m.onBeforeCompile = sh => { sh.vertexShader = 'varying vec3 hP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nhP=position;'); sh.fragmentShader = `varying vec3 hP;\n${NOISE}\n` + sh.fragmentShader.replace('#include <color_fragment>', `
    { float n=hn(vec2(hP.x+hP.z,hP.y)*.5),k=hn(vec2(hP.x-hP.z,hP.y*2.)*1.7); diffuseColor.rgb*=vColor.rgb*(.88+.24*n); float ivy=smoothstep(.58,.70,n*.7+k*.36+.10*vColor.r); diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(WALLSTONE.moss)}*(.62+.6*k),ivy*.75);
      float low=smoothstep(1.3,-.1,hP.y); diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.56,.56),low); }`); }; return m;
}
// a flat piece of a ring. shade(deg, r) -> [light 0..1, earth 0..1, wet 0..1]
function ring({ from, to, r0, r1, h }, shade, hole = null) {
  const nd = Math.max(8, Math.round((to - from) / 1.5)), nr = Math.max(3, Math.round((r1 - r0) / 1.1)), P = [], N = [], U = [], C = [], I = [];
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= nd; i++) { const deg = from + (to - from) * i / nd, r = r0 + (r1 - r0) * j / nr, [x, z] = at(deg, r); P.push(x, h, z); N.push(0, 1, 0); U.push(deg * DEG * (r0 + r1) / 2 / 3.6, r / 3.6); C.push(...shade(deg, r)); }
  for (let j = 0; j < nr; j++) for (let i = 0; i < nd; i++) { const a = j * (nd + 1) + i, deg = from + (to - from) * (i + .5) / nd, r = r0 + (r1 - r0) * (j + .5) / nr; if (hole?.(deg, r)) continue; I.push(a, a + 1, a + nd + 1, a + 1, a + nd + 2, a + nd + 1); }
  return geo(P, N, U, C, I);
}
function geo(P, N, U, C, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }
// a wall along a bend: from the bottom to the top, looking at the harbor
function bend(from, to, r, y0, y1) {
  const n = Math.max(2, Math.round((to - from) * DEG * r / 1.2)), P = [], N = [], U = [], C = [], I = [];
  for (let i = 0; i <= n; i++) { const deg = from + (to - from) * i / n, s = Math.sin(deg * DEG), c = Math.cos(deg * DEG); for (const [y, l] of [[y0, .62], [y0 + (y1 - y0) * .4, .92], [y1, 1]]) { const lean = (y1 - y) * .05, [x, z] = at(deg, r - lean); P.push(x, y, z); N.push(-s, .05, c); U.push(deg * DEG * r / 4.6, y / 4.6); C.push(l, l, l * 1.03); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k; I.push(a, a + 3, a + 1, a + 3, a + 4, a + 1); } return geo(P, N, U, C, I);
}
// a wall straight outward at one angle (the ends of a step). way = 1 looks to the right, -1 to the left
function end(deg, r0, r1, y0, y1, way) { const P = [], N = [], U = [], C = [], c = Math.cos(deg * DEG), s = Math.sin(deg * DEG); for (const [r, y] of [[r0, y0], [r1, y0], [r0, y1], [r1, y1]]) { const [x, z] = at(deg, r); P.push(x, y, z); N.push(c * way, 0, s * way); U.push(r / 4.6, y / 4.6); C.push(.9, .9, .92); } return geo(P, N, U, C, [0, 1, 2, 1, 3, 2]); }
const boxGeo = (w, h, d, uv = 4.6) => { const g = new THREE.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.abs(n.getX(i)) > .5, b = Math.abs(n.getY(i)) > .5; u.setXY(i, (a ? Z : X) / uv, (b ? Z : Y) / uv); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };

export function createGround({ root }) {
  const S = STEPS, pave = pavePaint(), stone = wallPaint(), tops = [], walls = [], cope = [], add = (g, m, name, cast = false) => { g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.name = name; o.receiveShadow = true; o.castShadow = cast; o.userData.painted = true; o.matrixAutoUpdate = false; root.add(o); return o; };
  // darker where a house or a wall stands, more earth in front of doors and where stairs end
  const feet = [...HOMES_AT.map(h => [h.deg, h.r, h.y, 4.2]), ...SCULPTED.map(h => [h.deg, h.r, h.y, 5]), [FORGE.deg, FORGE.r, FORGE.y, 5.4], ...ROOMS.map(r => { const dx = r.at[0] - MID[0], dz = MID[1] - r.at[1]; return [Math.atan2(dx, dz) / DEG, Math.hypot(dx, dz), r.foot - .05, r.x[1]]; })];
  const shade = (s, back) => (deg, r) => { let l = 1, e = 0; const [x, z] = at(deg, r); if (back) l = Math.min(l, .52 + .48 * Math.min(1, (s.r1 - r) / 2.2)); for (const [d, q, y, half] of feet) { if (Math.abs(y - s.h) > .2) continue; const [a, b] = at(d, q), t = Math.hypot(a - x, b - z); if (t < half + 2) l = Math.min(l, .5 + .5 * Math.max(0, (t - half) / 2)); const [u, v] = at(d, q - half - 1.4), f = Math.hypot(u - x, v - z); e = Math.max(e, 1 - f / 3.4); } for (const w of STAIRS) for (const k of [0, 1]) if (Math.abs(w.h[k] - s.h) < .1) { const [u, v] = at(w.deg, w.r[k] + (k ? 1.4 : -1.6)); e = Math.max(e, 1 - Math.hypot(u - x, v - z) / 3.8); } return [l, Math.max(0, e), 0]; };
  const wet = f => (deg, r) => { const v = f(deg, r); v[2] = Math.max(0, 1 - (r - S.quay.r0) / 2.4) * .8; return v; };
  tops.push(ring({ ...S.quay, r1: S.quay.r1 }, wet(shade(S.quay, true))), ring(S.market, shade(S.market, true)), ring(S.upper, shade(S.upper, false)),
    ring({ from: S.upper.from - 2.2, to: S.upper.from, r0: 59, r1: 67, h: S.upper.h - .02 }, shade(S.upper, false)));          // OPENHOLLOW: the doorstep of the hollow. The ground dips under everything built, and one saw into that gap
  walls.push(bend(S.quay.from, S.quay.to, S.quay.r0, -4.4, S.quay.h), bend(S.market.from, S.market.to, S.market.r0, S.quay.h - .1, S.market.h), bend(S.upper.from, S.upper.to, S.upper.r0, S.market.h - .1, S.upper.h));
  walls.push(end(S.quay.from, S.quay.r0, S.quay.r1 + 3, -4.4, S.quay.h, -1), end(S.quay.to, S.quay.r0, S.quay.r1 + 3, -4.4, S.quay.h, 1), end(S.market.from, S.market.r0, S.market.r1, S.quay.h - 2, S.market.h, -1), end(S.market.to, S.market.r0, S.market.r1, S.quay.h - 2, S.market.h, 1), end(S.upper.from, S.upper.r0, S.upper.r1, S.market.h - .1, S.upper.h, -1), end(S.upper.to, S.upper.r0, S.upper.r1, S.market.h - .1, S.upper.h, 1));
  // the outer edge of the market step beside the gap of the street
  walls.push(bend(S.upper.to, S.market.to, S.market.r1, -2.6, S.market.h).applyMatrix4(new THREE.Matrix4()));
  // stairs: broad stone steps between two low walls
  for (const w of STAIRS) { const long = w.r[1] - w.r[0], n = Math.round((w.h[1] - w.h[0]) / .29), up = (w.h[1] - w.h[0]) / n, deep = long / n, yaw = -w.deg * DEG, M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), one = new THREE.Vector3(1, 1, 1), put = (g, side, y, r, list) => { const [x, z] = at(w.deg, r), c = Math.cos(yaw), s = Math.sin(yaw); g.applyMatrix4(M.compose(new THREE.Vector3(x + side * c, y, z - side * s), Q, one)); list.push(g); };
    for (let i = 0; i < n; i++) { const top = w.h[0] + up * (i + .72), g = boxGeo(w.w, up + .5, deep + .10, 3.4); const c = g.attributes.color, p = g.attributes.position; for (let k = 0; k < p.count; k++) { const l = p.getY(k) > 0 ? 1.06 : .55; c.setXYZ(k, l, l, l); } put(g, 0, top - (up + .5) / 2, w.r[0] + deep * (i + .5), walls); }
    for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const k = (i + .5) / 5, y = w.h[0] + (w.h[1] - w.h[0]) * k; put(boxGeo(.42, 1.5, long / 5 + .02), e * (w.w / 2 + .16), y - .18, w.r[0] + long * k, walls); put(boxGeo(.56, .14, long / 5 + .02), e * (w.w / 2 + .16), y + .62, w.r[0] + long * k, cope); } }
  add(mergeGeometries(tops), pave, 'nv:hoistTop'); add(mergeGeometries(walls), stone, 'nv:hoistWall', true);
  // ---- the stone edge of every step, with gaps for stairs, jetties and the street ----
  const gaps = r => (deg, room = .4) => STAIRS.some(w => Math.abs(w.r[1] - r) < 1.4 && Math.abs(deg - w.deg) * DEG * r < w.w / 2 + room) || r < 20 && JETTIES.some(j => Math.abs(deg - j.deg) * DEG * r < j.w / 2 + room) || r > 50 && deg > S.upper.to && Math.abs(deg - STREET.deg) * DEG * r < STREET.w / 2 + room;
  const posts = [], rails = [], edges = [[S.quay, S.quay.from + 1, S.quay.to - 1, false], [S.market, S.market.from + 1, S.market.to - 1, true], [S.upper, S.upper.from + 1, S.upper.to - 1, true]];
  const dress = (r, h, from, to, rope) => { const gap = gaps(r), long = 1.15, n = Math.round((to - from) * DEG * r / long); let last = null;
    for (let i = 0; i < n; i++) { const deg = from + (to - from) * (i + .5) / n; if (gap(deg)) { last = null; continue; } const g = boxGeo(long - .05, .3, .62, 3), [x, z] = at(deg, r + .26); g.rotateY(-deg * DEG).translate(x, h + .06 + .02 * Math.sin(i * 7), z); cope.push(g);
      if (rope && i % 2 === 0) { const [a, b] = at(deg, r + .3); posts.push([a, h, b, i]); if (last) rails.push([last, [a, h, b]]); last = [a, h, b]; } } };
  for (const [s, from, to, rope] of edges) dress(s.r0, s.h, from, to, rope); dress(S.market.r1 - .5, S.market.h, S.upper.to + .5, S.market.to - 1, true);
  const cm = new THREE.MeshLambertMaterial({ color: COPING, vertexColors: true }); cm.map = wallpic; add(mergeGeometries(cope), cm, 'nv:hoistEdge', true);
  // posts and two ropes between them
  { const g = new THREE.CylinderGeometry(.09, .12, 1.05, 7).translate(0, .52, 0), m = new THREE.MeshLambertMaterial({ color: WOOD.post }), o = new THREE.InstancedMesh(g, m, posts.length), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(); posts.forEach(([x, y, z, i], k) => o.setMatrixAt(k, M.compose(new THREE.Vector3(x, y + .1, z), Q.setFromEuler(E.set(.05 * Math.sin(i * 3), i, .05 * Math.cos(i * 5))), new THREE.Vector3(1, 1 + .06 * Math.sin(i), 1)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'nv:hoistPosts'; root.add(o);
    const list = rails.flatMap(([a, b]) => [.96, .56].map(y => ropeGeo([a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]], .12, .026, 5))); add(mergeGeometries(list), new THREE.MeshLambertMaterial({ color: WOOD.rope }), 'nv:hoistRails'); }
  return { stone, pave };
}
// a rope that hangs through a little
export function ropeGeo(a, b, sag = .2, thick = .03, seg = 8, sides = 5) { const pts = []; for (let i = 0; i <= seg; i++) { const t = i / seg; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, thick, sides); }
export const boxed = boxGeo;
