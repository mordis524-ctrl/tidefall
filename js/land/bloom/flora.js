// Everything tall that grows in the Dandledown: dandelion trees, giant poppies, flower cushions, rocks with grass hats. Where: land.plants
// (js/data/land/bloomPlants.js). Made in code like the pink blossom tree (docs/LOOK_STANDARD.md): a crown of many painted cards, turned
// outward, colored by their place from a deep belly to a white top. One draw per kind and square; far squares wear a lighter crown.
import * as THREE from 'three';
import { breeze } from '../../graphics/materials.js';
import { leafEdge } from '../../graphics/leafEdge.js';
import { seen } from '../looks.js';
import { FLORA as F } from '../../data/land/bloomColors.js';

const SQUARE = 48, NEAR = 58, TAU = Math.PI * 2;
export const stream = n => () => ((n = Math.imul(1664525, n) + 1013904223 | 0) >>> 0) / 4294967296;
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color(), D = new THREE.Color();
export function ramp(pal, v) { const t = Math.min(.999, Math.max(0, v)) * (pal.length - 1), i = t | 0, k = t - i; return C.set(pal[i]).lerp(D.set(pal[i + 1]), k * k * (3 - 2 * k)); }
// ---------- a pile of corners ----------
export function pot() {
  const pos = [], col = [], uv = [], nor = [], idx = [], mid = [], Q = new THREE.Quaternion(), T = new THREE.Quaternion(), UP = V(0, 1, 0), p = V(), n = V();
  return {
    pos, col, idx, mid, get n() { return pos.length / 3; },
    v(x, y, z, c, nx = 0, ny = 1, nz = 0, u = 0, w = 0) { pos.push(x, y, z); col.push(c.r, c.g, c.b); nor.push(nx, ny, nz); uv.push(u, w); mid.push(x, y, z); return pos.length / 3 - 1; },
    card(x, y, z, size, nx, ny, nz, turn, c, cell = 0) {              // a flat picture that looks along n. cell = which of four pictures
      Q.setFromUnitVectors(UP, n.set(nx, ny, nz).normalize()).multiply(T.setFromAxisAngle(UP, turn)); const b = this.n;
      for (let i = 0; i < 4; i++) { const a = i % 2, k = i >> 1; p.set((a - .5) * size, 0, (k - .5) * size).applyQuaternion(Q); this.v(x + p.x, y + p.y, z + p.z, c, n.x, n.y, n.z, (a + cell % 2) / 2, (k + (cell >> 1)) / 2); mid.splice(-3, 3, x, y, z); }
      idx.push(b, b + 2, b + 1, b + 2, b + 3, b + 1);
    },
    tube(path, r0, r1, rings, sides, paint, rib = 0) {                // paint(t, a) = color
      const c = new THREE.CatmullRomCurve3(path.map(q => V(...q))), f = c.computeFrenetFrames(rings), b = this.n, m = V();
      for (let i = 0; i <= rings; i++) { const t = i / rings, o = c.getPoint(t), r = r0 + (r1 - r0) * t; for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, k = r * (1 + rib * Math.cos(a * 5)); m.copy(f.normals[i]).multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a)); const q = paint(t, a, m); this.v(o.x + m.x * k, o.y + m.y * k, o.z + m.z * k, q, m.x, m.y, m.z); } }
      for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const k = b + i * (sides + 1) + j; idx.push(k, k + 1, k + sides + 1, k + 1, k + sides + 2, k + sides + 1); }
    },
    done() { const g = new THREE.BufferGeometry(); g.setIndex(idx); for (const [n, a, k] of [['position', pos, 3], ['color', col, 3], ['uv', uv, 2], ['normal', nor, 3], ['mid', mid, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.computeBoundingSphere(); return g; },
  };
}
// ---------- the painted cards: [seed star, half-open star / ray petals, round flower] ----------
function art() {
  const S = 512, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'); g.lineCap = 'round'; const r = stream(77);
  const cell = (n, draw) => { g.save(); g.beginPath(); g.rect((n % 2) * H, (1 - (n >> 1)) * H, H, H); g.clip(); g.translate((n % 2) * H + H / 2, (1 - (n >> 1)) * H + H / 2); draw(); g.restore(); };
  const star = (n, rays, long) => cell(n, () => {                      // a seed's parachute: thick soft rays with a fluffy end
    const f = g.createRadialGradient(0, 0, 4, 0, 0, 118); f.addColorStop(0, '#ffe6b0'); f.addColorStop(.25, '#fbf0ea'); f.addColorStop(.7, '#ffffff'); f.addColorStop(1, '#ffffff'); g.strokeStyle = g.fillStyle = f;
    for (let i = 0; i < rays; i++) { const a = i / rays * TAU + r() * .16, l = long * (.84 + .2 * r()), x = Math.cos(a), y = Math.sin(a); g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(x * l * .8, y * l * .8); g.stroke();
      for (const [s, k] of [[-.30, .94], [0, 1.04], [.30, .94]]) { g.lineWidth = 7.5; g.beginPath(); g.moveTo(x * l * .52, y * l * .52); g.lineTo(Math.cos(a + s * .72) * l * k, Math.sin(a + s * .72) * l * k); g.stroke(); } }
    g.fillStyle = '#ffce62'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill();
  });
  star(0, 13, 108); star(1, 10, 100);
  cell(2, () => { for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 17 - ring * 3; i++) { const a = i / (17 - ring * 3) * TAU + ring * .2, l = 118 - ring * 30; g.save(); g.rotate(a); const f = g.createLinearGradient(0, 0, l, 0); f.addColorStop(0, ['#a8a8a8', '#c0c0c0', '#d8d8d8'][ring]); f.addColorStop(1, ['#e8e8e8', '#f6f6f6', '#ffffff'][ring]); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .4, -17, l * .9, -17, l, -6); g.lineTo(l * .94, 0); g.lineTo(l, 6); g.bezierCurveTo(l * .9, 17, l * .4, 17, 0, 0); g.fill(); g.restore(); } });
  cell(3, () => { for (const [x, y, q, t] of [[-52, -46, 58, .2], [50, -54, 56, .9], [-46, 54, 56, 1.4], [56, 46, 60, .5], [0, 0, 64, 0]]) { g.save(); g.translate(x, y); g.rotate(t); for (let i = 0; i < 7; i++) { g.rotate(TAU / 7); const f = g.createLinearGradient(0, 0, 0, -q); f.addColorStop(0, '#8c8c8c'); f.addColorStop(.5, '#dcdcdc'); f.addColorStop(1, '#ffffff'); g.fillStyle = f; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-q * .5, -q * .5, -q * .36, -q, 0, -q); g.bezierCurveTo(q * .36, -q, q * .5, -q * .5, 0, 0); g.fill(); } g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(0, 0, q * .24, 0, 7); g.fill(); g.restore(); } });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// everything leans in the wind, the more the higher it is
function sway(m, how) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.customProgramCacheKey = () => key + '-gust' + how;
  m.onBeforeCompile = (sh, r) => { prior.call(m, sh, r); sh.uniforms.gustT = breeze; sh.vertexShader = 'uniform float gustT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
    { vec3 at=instanceMatrix[3].xyz; float w=sin(gustT*.9-at.x*.10+at.z*.05)*.6+sin(gustT*2.1+at.x*.3+at.z*.2)*.25+.35,h=max(0.,position.y); transformed.x+=${how}*w*h*h*.011; transformed.z+=${how}*.4*w*h*h*.006; transformed.y+=${how}*.012*sin(gustT*3.+position.x*2.+position.z*2.)*min(1.,h); }
    #endif`); };
  return m;
}
// Nothing between the camera and the hero is ever dotted. A bush opens petal by petal (mid = the middle of each card). A giant flower ducks as a whole and stands up
// again behind him (`ducks`: mid = the middle of its crown, 1000 higher as a mark, and in z how wide the crown is)
function opens(m, wide) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + '-opens' + wide;
  m.onBeforeCompile = (sh, r) => { prior.call(m, sh, r); sh.uniforms.tfSeen = seen; sh.vertexShader = 'attribute vec3 mid; uniform vec3 tfSeen;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec4 c=vec4(mid,1.);
    #ifdef USE_INSTANCING
      c=instanceMatrix*c;
    #endif
      c=modelViewMatrix*c; vec3 h=(viewMatrix*vec4(tfSeen+vec3(0.,.95,0.),1.)).xyz; float ahead=smoothstep(.6,2.2,c.z-h.z), off=length(c.xy*h.z/min(-.01,c.z)-h.xy);
      float k=1.-ahead*(1.-smoothstep(${wide.toFixed(1)},${(wide + 1.1).toFixed(1)},off)); k*=smoothstep(5.,8.5,-c.z); if(mid.y<500.) transformed=mid+(transformed-mid)*k;
      else { vec3 top=vec3(mid.x,mid.y-1000.,0.); float kk=1.; for(int i=1;i<5;i++){ float u=float(i)*.25; vec4 q=vec4(top*u,1.);
        #ifdef USE_INSTANCING
          q=instanceMatrix*q;
        #endif
        q=modelViewMatrix*q; float wide=u>.9?mid.z:.8; kk=min(kk,1.-smoothstep(.6,2.2,q.z-h.z)*(1.-smoothstep(wide,wide+1.1,length(q.xy*h.z/min(-.01,q.z)-h.xy)))); if(i==4) kk*=smoothstep(5.,9.,-q.z); }
        transformed*=mix(vec3(.42,.2,.42),vec3(1.),kk); } }`); };
  return m;
}
const ducks = (b, x, y, wide) => { for (let i = 0; i < b.mid.length; i += 3) { b.mid[i] = x; b.mid[i + 1] = y + 1000; b.mid[i + 2] = wide; } };
export function materials() {
  const map = art();
  const cards = opens(sway(leafEdge(new THREE.MeshBasicMaterial({ map, alphaTest: .44, side: THREE.DoubleSide, vertexColors: true, toneMapped: false })), '1.'), 2.3), solid = opens(sway(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), '1.'), 2.6), petal = opens(sway(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), '1.'), 2.6), stone = new THREE.MeshLambertMaterial({ vertexColors: true }), flat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false });
  return { map, cards, solid, petal, stone, flat };
}
// ---------- the shapes: each returns [[material name, geometry], ...] ----------
const SHAPES = {
  puff(v, near) {
    const r = stream(9 + v * 31), a = pot(), b = pot(), top = 6.1, bend = [.5, -.35, .7][v], R = v === 1 ? 2.35 : 2.75, P = v === 1 ? F.gold : F.white;
    a.tube([[0, -.5, 0], [bend * .3, 1.6, .1], [bend * 1.05, 3.8, -.08], [bend, top, 0]], .40, .25, near ? 14 : 6, near ? 10 : 6, (t, q) => ramp(F.stalk, .12 + t * .8 + .13 * Math.cos(q * 5) + .1 * Math.cos(q + 2)), .10);
    for (let i = 0; i < 9; i++) {                                     // a rosette of toothed leaves round its foot
      const q = i / 9 * TAU + r() * .4, L = 1.7 + r() * .9, n = near ? 9 : 4, base = a.n, c = Math.cos(q), s = Math.sin(q);
      for (let k = 0; k <= n; k++) { const t = k / n, d = .25 + t * L, y = .10 + Math.sin(t * 2.5) * .62 - t * .18, w = (.12 + .36 * Math.sin(Math.min(1, t * 1.15) * 2.7)) * (k % 2 ? .62 : 1.12) * (1 - t * .55); for (const e of [-1, 0, 1]) a.v(c * d - s * w * e, y + (e ? .05 : -.04), s * d + c * w * e, ramp(F.leaf, .15 + t * .6 + (e ? .12 : -.05) + .1 * r()), 0, 1, 0); }
      for (let k = 0; k < n; k++) for (let e = 0; e < 2; e++) { const o = base + k * 3 + e; a.idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); }
    }
    const heart = new THREE.IcosahedronGeometry(v === 1 ? .9 : .72, 1).attributes.position, hb = a.n; for (let i = 0; i < heart.count; i++) { const y = heart.getY(i); a.v(bend + heart.getX(i), top + .1 + y, heart.getZ(i), ramp(F.heart, .5 + y * .6), heart.getX(i), y, heart.getZ(i)); a.idx.push(hb + i); }
    const n = near ? (v === 1 ? 190 : 230) : 62, size = near ? 1 : 1.75;
    for (let i = 0; i < n; i++) {                                      // the crown
      const y = 1 - (i + .5) / n * 2, q = i * 2.39996, u = Math.sqrt(1 - y * y), nx = u * Math.cos(q), nz = u * Math.sin(q); if (v === 2 && nx * .8 + y * .45 + .25 * Math.sin(q * 3) > .42 && r() < .93) continue;
      const inner = i % 4 === 0, k = R * (inner ? .64 : .93 + r() * .12), sun = .47 + .42 * y + .12 * (nz - nx * .7) + (r() - .5) * .10 - (inner ? .2 : 0);
      const flat = v === 1 ? .62 : 1; b.card(bend + nx * k, top + .1 + y * k * flat + (v === 1 ? .25 : 0), nz * k, (v === 1 ? 1.5 : 1.42) * size * (.86 + r() * .3), nx + (r() - .5) * .3, y + (v === 1 ? .55 : .12), nz + (r() - .5) * .3, r() * TAU, inner && v !== 1 ? ramp(F.glow, sun + .35) : ramp(P, sun), v === 1 ? 2 : i % 3 ? 0 : 1);
    }
    ducks(a, bend, top, R); ducks(b, bend, top, R);
    return [['solid', a.done()], ['cards', b.done()]];
  },
  poppy(v, near) {
    const r = stream(40 + v * 13), a = pot(), b = pot(), P = F.poppies[v], top = 3.5, bend = [.35, -.3, .5, -.45][v];
    a.tube([[0, -.4, 0], [bend * .1, 1.2, 0], [bend * 1.2, 2.6, .1], [bend, top, .16]], .17, .10, near ? 10 : 5, 6, (t, q) => ramp(F.stalk, .1 + t * .5 + .14 * Math.cos(q * 3)), .12);
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + r(), L = 1.0 + r() * .5, base = a.n, c = Math.cos(q), s = Math.sin(q); for (let k = 0; k <= 5; k++) { const t = k / 5, w = .22 * Math.sin(Math.min(1, t * 1.2) * 2.8) * (k % 2 ? .7 : 1.15) + .02; for (const e of [-1, 1]) a.v(c * (t * L + .1) - s * w * e, .1 + Math.sin(t * 2.7) * .55, s * (t * L + .1) + c * w * e, ramp(F.leaf, .2 + t * .6 + e * .08), 0, 1, 0); } for (let k = 0; k < 5; k++) { const o = base + k * 2; a.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const N = near ? 9 : 4, W = near ? 8 : 4;                          // two rings of wide, ruffled petals, open to the sky
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 4; i++) {
      const q0 = i / 4 * TAU + ring * .79 + .2, base = b.n, L = ring ? 1.18 : 1.5, up = ring ? .95 : .52;
      for (let k = 0; k <= N; k++) for (let w = 0; w <= W; w++) { const t = k / N, e = w / W * 2 - 1, q = q0 + e * .92 * Math.sin(Math.min(1, t * 1.25 + .1) * 1.62), edge = 1 - .13 * e * e, d = Math.sin(t * 1.5) * L * edge, y = top + .1 + (t ** 1.7) * up * L + .10 * Math.sin(e * 7 + i * 2 + ring) * t * t; b.v(bend + Math.cos(q) * d, y, .16 + Math.sin(q) * d, ramp(P, .06 + t * .9 + .07 * Math.sin(e * 16) * t + (ring ? .05 : 0) - .10 * Math.sin(q))); }
      for (let k = 0; k < N; k++) for (let w = 0; w < W; w++) { const o = base + k * (W + 1) + w; b.idx.push(o, o + 1, o + W + 1, o + 1, o + W + 2, o + W + 1); }
    }
    const h = new THREE.IcosahedronGeometry(.30, 1).attributes.position, hb = b.n; for (let i = 0; i < h.count; i++) { const y = h.getY(i); b.v(bend + h.getX(i), top + .3 + y * .8, .16 + h.getZ(i), ramp(F.pod, .5 + y * 1.5)); b.idx.push(hb + i); }
    for (let i = 0; i < (near ? 22 : 0); i++) { const q = i / 22 * TAU, d = .46 + .12 * (i % 3), y = top + .42 + .1 * (i % 2); for (const [u, w] of [[-.045, 0], [.045, 0], [0, .1]]) b.v(bend + Math.cos(q) * d - Math.sin(q) * u, y + w, .16 + Math.sin(q) * d + Math.cos(q) * u, C.set(i % 2 ? '#ffd84a' : '#4a1838')); const o = b.n - 3; b.idx.push(o, o + 1, o + 2); }
    ducks(a, bend, top, 1.5); ducks(b, bend, top, 1.5);
    return [['solid', a.done()], ['petal', b.done()]];
  },
  cushion(v, near) {
    const r = stream(60 + v * 17), b = pot(), P = F.cushions[v], n = near ? 74 : 22;
    for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 1.05, q = i * 2.39996, u = Math.sqrt(Math.max(0, 1 - y * y)), k = .92 + r() * .16, green = i % 4 === 3; const x = u * Math.cos(q) * 1.18 * k, z = u * Math.sin(q) * k; b.card(x, .05 + y * .74 * k, z, (green ? .85 : .62) * (near ? 1 : 1.6) * (.85 + r() * .35), x + (r() - .5) * .4, y + .35, z + (r() - .5) * .4, r() * TAU, ramp(green ? F.leaf : P, .08 + .78 * y + .10 * (z - x) + (r() - .5) * .16), 3); }
    return [['cards', b.done()]];
  },
  rock(v) {
    const a = pot(), g = new THREE.IcosahedronGeometry(1, 4), P = g.attributes.position, n = V(), k = v * 7.7 + 1, sum = new Map(), key = p => p.map(q => Math.round(q * 200)).join();
    const f = (x, y, z) => { const flat = [.86, 1.3, .62][v], m = .80 + .17 * Math.sin(x * 2.3 + k) * Math.sin(z * 2.1 + k * 2) + .11 * Math.sin(y * 4.1 + x * 3 + k) + .05 * Math.sin(z * 7 + k), ledge = 1 + .07 * Math.sign(Math.sin(y * 7.5 + k + .6 * Math.sin(x * 2))); return [x * m * ledge * 1.05, Math.max(-.35, Math.min(.86, y * 1.06) * m * flat) + .2, z * m * ledge * .95]; }, T = [];
    for (let i = 0; i < P.count; i++) T.push(f(P.getX(i), P.getY(i), P.getZ(i)));
    for (let i = 0; i < T.length; i += 3) { const A = V(...T[i + 1]).sub(V(...T[i])), B = V(...T[i + 2]).sub(V(...T[i])); n.crossVectors(A, B); for (let q = 0; q < 3; q++) { const o = key(T[i + q]); sum.set(o, (sum.get(o) || V(0, 0, 0)).add(n)); } }
    for (const t of T) { n.copy(sum.get(key(t))).normalize(); const y = t[1] * 3.4 + .5 * Math.sin(t[0] * 2 + k) + v, hat = n.y > .62 + .12 * Math.sin(t[0] * 11 + t[2] * 7) && t[1] > .3, c = hat ? ramp(F.hat, .1 + .5 * n.y + .1 * Math.sin(t[0] * 9 + t[2] * 5)) : ramp(F.rock, .46 + .44 * Math.sin(y * 1.9) + .14 * n.y - .25 * Math.max(0, .35 - t[1])); a.idx.push(a.v(...t, c.multiplyScalar(hat ? .85 : .8), n.x, n.y, n.z)); }
    return [['stone', a.done()]];
  },
};
export function createFlora({ land, H, root }) {
  const M = materials(), kinds = new Map(), squares = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0);
  for (const p of land.plants) { const k = Math.floor(p.x / SQUARE) + ',' + Math.floor(p.z / SQUARE); if (!squares.has(k)) squares.set(k, { x: (Math.floor(p.x / SQUARE) + .5) * SQUARE, z: (Math.floor(p.z / SQUARE) + .5) * SQUARE, list: new Map() }); const s = squares.get(k), id = p.kind + p.v; if (!s.list.has(id)) s.list.set(id, []); s.list.get(id).push(p); }
  const shape = (kind, v, near) => { const id = kind + v + near; if (!kinds.has(id)) kinds.set(id, SHAPES[kind](v, near)); return kinds.get(id); };
  for (const s of squares.values()) {
    s.near = new THREE.Group(); s.far = new THREE.Group();
    for (const [, list] of s.list) for (const [g, near] of [[s.near, true], [s.far, false]]) for (const [mat, geo] of shape(list[0].kind, list[0].v, near)) {
      if (!near && (list[0].kind === 'cushion' && list[0].v % 2)) continue;
      const o = new THREE.InstancedMesh(geo, M[mat], list.length); list.forEach((p, i) => o.setMatrixAt(i, m.compose(V(p.x, H.groundAt(p.x, p.z) - .05, p.z), q.setFromAxisAngle(up, p.a), V(p.s, p.s, p.s))));
      o.computeBoundingSphere(); o.boundingSphere.radius += 1; o.castShadow = near && mat !== 'petal'; o.receiveShadow = near && mat !== 'cards' && mat !== 'petal'; o.userData.painted = true; o.matrixAutoUpdate = false; g.add(o);
    }
    s.near.visible = false; root.add(s.near, s.far);
  }
  const warm = () => [['puff', 0], ['poppy', 0], ['rock', 0]].flatMap(([k, v]) => shape(k, v, true).map(([mat, geo]) => { const o = new THREE.InstancedMesh(geo, M[mat], 1); o.setMatrixAt(0, m.identity()); o.castShadow = mat !== 'petal'; o.receiveShadow = mat !== 'cards' && mat !== 'petal'; return o; }));
  return { M, shape, squares, warm, update(dt, t, p) { for (const s of squares.values()) { const n = Math.hypot(s.x - p.x, s.z - p.z + 6) < NEAR; if (n !== s.near.visible) { s.near.visible = n; s.far.visible = !n; } } } };
}
