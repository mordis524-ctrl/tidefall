// ROPE THAT MOVES, for the Hitch (js/boss/hitch.js). Drawing only.
//   ropePaint   the red rope material: three twisted strands painted in the shader, same reds as the rope on the Lantern Steps and up to the moon
//   Rope        a tube along any line of points, open or closed, built again every frame
//   KNOTS       the shapes he ties himself into: each one says what comes next
//   Cord        a thin line with real rope physics: it sags, drags over the stones, snaps tight, falls when it is cut
// Points are meters from the middle of the fight, and the mesh sits there, so a land with real heights lifts it in one piece.
import * as T from 'three';
import { OUTLINE_COL, toonRamp } from '../core.js';

export const REDS = { deep: '#4a0a26', red: '#d8283c', lit: '#ff8a64' }, OLD = { deep: '#2c0820', red: '#a8183a', lit: '#f0604e' }, GOLD = { deep: '#a8380e', red: '#f59a14', lit: '#ffdc5e' };
export function ropePaint(look = REDS, { glow = .32, strands = 3 } = {}) {
  const u = { rDeep: { value: new T.Color(look.deep) }, rRed: { value: new T.Color(look.red) }, rLit: { value: new T.Color(look.lit) }, rHot: { value: 0 }, rGlow: { value: glow }, rHotColor: { value: new T.Color('#fff4dc') } };
  const m = new T.MeshToonMaterial({ gradientMap: toonRamp }); m.userData.u = u;
  m.customProgramCacheKey = () => 'hitchRope' + strands;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u); sh.vertexShader = 'attribute vec2 twist;attribute vec4 twine;varying vec2 vTw;varying vec4 vTwine;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTw=twist;vTwine=twine;');
    sh.fragmentShader = 'varying vec2 vTw;varying vec4 vTwine;uniform vec3 rDeep,rRed,rLit,rHotColor;uniform float rHot,rGlow;vec3 rPaint;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `
        float rp=vTw.y*${strands.toFixed(1)}-vTw.x,rf=fract(rp),rt=1.-abs(rf-.5)*2.,cut=1.-smoothstep(.0,.30,rt);          // rt: 1 on the back of a strand, 0 in the groove
        float fib=.5+.5*sin((rf*7.+vTw.x*9.)*6.2832),worn=.5+.5*sin(vTw.x*1.7+sin(vTw.x*.63)*2.4);
        rPaint=mix(rRed,rLit,smoothstep(.45,1.,rt)*(.35+.4*fib)*(.55+.45*worn));rPaint=mix(rPaint,rDeep,max(cut*.92,(1.-worn)*.22));
        float rw=step(.5,vTwine.a);                                                                               // whipping: thin twine wound round (color x how much, how much)
        float tw=abs(fract(vTw.x*7.)-.5)*2.;rPaint=mix(rPaint,vTwine.rgb/max(vTwine.a,.01)*(.45+.6*smoothstep(.0,.6,tw)),rw);
        diffuseColor.rgb=rPaint;`)
      .replace('#include <opaque_fragment>', `
        float wet=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);outgoingLight+=rPaint*rGlow+rLit*wet*.22;outgoingLight=mix(outgoingLight,rHotColor*(.8+.35*rt),rHot);
        #include <opaque_fragment>`);
  };
  return m;
}
// The dark ink line round everything thick (an inside-out copy, pushed out along its normals). A plain material, so giantSkin can open a window in it too.
export function ink(mesh, th) {
  const m = new T.MeshBasicMaterial({ color: OUTLINE_COL, side: T.BackSide }); m.customProgramCacheKey = () => 'hitchInk' + th; m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed=position+normal*${th.toFixed(3)};`).replace('#include <common>', '#include <common>\n#ifndef USE_ENVMAP\n#define HITCH_INK\n#endif'); };
  const o = new T.Mesh(mesh.geometry, m); o.userData.ol = true; o.userData.painted = true; o.frustumCulled = false; o.raycast = () => {}; mesh.add(o); return o;
}
export class Rope {
  constructor(n, sides, { closed = false, turns = 20, bump = .11, strands = 3, material, shadow = true } = {}) {
    Object.assign(this, { n, sides, closed, turns, bump, strands }); this.P = new Float32Array(n * 3); this.R = new Float32Array(n).fill(.1);
    const rings = this.rings = closed ? n + 1 : n, W = this.W = sides + 1, V = rings * W, ix = [], tw = new Float32Array(V * 2), g = this.g = new T.BufferGeometry();
    for (let i = 0; i < rings; i++) for (let k = 0; k < W; k++) { const v = i * W + k; tw[v * 2] = i / (closed ? n : n - 1) * turns; tw[v * 2 + 1] = k / sides; if (i < rings - 1 && k < sides) ix.push(v, v + 1, v + W, v + 1, v + W + 1, v + W); }
    const dyn = s => new T.BufferAttribute(new Float32Array(V * s), s).setUsage(T.DynamicDrawUsage); g.setAttribute('position', this.pos = dyn(3)); g.setAttribute('normal', this.nor = dyn(3)); g.setAttribute('twine', this.col = new T.BufferAttribute(new Float32Array(V * 4), 4)); g.setAttribute('twist', new T.BufferAttribute(tw, 2)); g.setIndex(ix);
    this.mesh = new T.Mesh(g, material || ropePaint()); this.mesh.frustumCulled = false; this.mesh.castShadow = shadow; this.mesh.receiveShadow = shadow; this.mesh.userData.painted = true; this.N = new Float32Array(rings * 3); this.cos = Array.from({ length: W }, (_, k) => [Math.cos(k / sides * 6.28319), Math.sin(k / sides * 6.28319)]);
  }
  band(from, to, color) { const c = new T.Color(color); for (let i = Math.max(0, from | 0); i <= Math.min(this.rings - 1, to | 0); i++) for (let k = 0; k < this.W; k++) this.col.setXYZW(i * this.W + k, c.r, c.g, c.b, 1); this.col.needsUpdate = true; return this; }
  build() {
    const { P, R, n, rings, W, closed, N } = this, at = (i, c) => P[(closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))) * 3 + c], F = this.F ??= new Float32Array(rings * 3); let nx = 0, ny = 1, nz = 0;
    for (let i = 0; i < rings; i++) {
      let tx = at(i + 1, 0) - at(i - 1, 0), ty = at(i + 1, 1) - at(i - 1, 1), tz = at(i + 1, 2) - at(i - 1, 2), l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; F[i * 3] = tx; F[i * 3 + 1] = ty; F[i * 3 + 2] = tz;
      if (!i) { if (Math.abs(ty) > .9) { nx = 1; ny = 0; } } const d = nx * tx + ny * ty + nz * tz; nx -= tx * d; ny -= ty * d; nz -= tz * d; l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; N[i * 3] = nx; N[i * 3 + 1] = ny; N[i * 3 + 2] = nz;
    }
    let fix = 0; if (closed) { const e = n * 3, tx = F[0], ty = F[1], tz = F[2], ax = N[0], ay = N[1], az = N[2], bx = N[e], by = N[e + 1], bz = N[e + 2]; fix = -Math.atan2((ay * bz - az * by) * tx + (az * bx - ax * bz) * ty + (ax * by - ay * bx) * tz, ax * bx + ay * by + az * bz); }
    const pa = this.pos.array, na = this.nor.array; let v = 0;
    for (let i = 0; i < rings; i++) {
      const j = i * 3, tx = F[j], ty = F[j + 1], tz = F[j + 2], ax = N[j], ay = N[j + 1], az = N[j + 2], bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax, r = R[closed ? i % n : i], w = fix * i / n, cw = Math.cos(w), sw = Math.sin(w), ph = i / (closed ? n : n - 1) * this.turns * 6.28319, x = at(i, 0), y = at(i, 1), z = at(i, 2);
      for (let k = 0; k < W; k++, v += 3) { const c0 = this.cos[k][0], s0 = this.cos[k][1], c = c0 * cw - s0 * sw, s = s0 * cw + c0 * sw, ox = ax * c + bx * s, oy = ay * c + by * s, oz = az * c + bz * s, q = r * (1 - this.bump * Math.cos(k / this.sides * this.strands * 6.28319 - ph)); pa[v] = x + ox * q; pa[v + 1] = y + oy * q; pa[v + 2] = z + oz * q; na[v] = ox; na[v + 1] = oy; na[v + 2] = oz; }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}

// ---- the knots. t runs 0..1 round the whole rope. Heights from the ground, meters. loop = [height, size] of the shining loop
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const shape = (f, loop) => ({ f, loop });
const RAW = {
  rest: shape(t => { const a = t * TAU, r = 1.62 + .78 * cos(3 * a); return [r * cos(2 * a), 1.75 + .72 * sin(3 * a), r * sin(2 * a)]; }, [2.95, 1]),                                   // a trefoil: three broad leaves, everything in hand
  slip: shape(t => { if (t < .5) { const a = t * 2 * TAU - Math.PI / 2; return [1.95 * cos(a), 2.55 + 1.05 * sin(a), -.35 - 1.1 * sin(a)]; } const u = (t - .5) * 2, a = u * TAU * 3 + Math.PI / 2; return [1.12 * cos(a) * (.65 + .6 * sin(Math.PI * u)), .5 + .95 * u * (u < .9 ? 1 : 1), .7 + .85 * sin(a) * (.65 + .6 * sin(Math.PI * u)) - .3]; }, [1.7, .85]),   // one open noose over a coil
  hitches: shape(t => { const a = t * 2 * TAU, k = cos(t * TAU); return [2.35 * sin(a), 1.35 + .5 * cos(a) * k + .42 * k, 1.25 * sin(2 * a) + .5 * k]; }, [2.75, .95]),                  // two loops side by side: two things, tied to each other
  cinch: shape(t => { const lat = 1.15 * sin(5 * t * TAU), lon = 4 * t * TAU; return [1.28 * cos(lat) * cos(lon), 1.62 + 1.2 * sin(lat), 1.28 * cos(lat) * sin(lon)]; }, [3.05, .8]),       // pulled into a fist
  crown: shape(t => { const a = t * 2 * TAU, up = t < .5 ? 1 : 0, s = .5 - .5 * cos(t * TAU * 2), r = 1.95 - .2 * up * s; return [r * cos(a), .75 + up * s * (1.35 + 1.15 * cos(6 * a)), r * sin(a)]; }, [2.1, 1]),   // spikes to the sky
  tower: shape(t => { const u = t < .8 ? t / .8 : 1 - (t - .8) / .2, a = u * TAU * 4.2; if (t < .8) { const r = 1.75 - .8 * u; return [r * cos(a), .5 + 3.5 * u, r * sin(a)]; } return [.25 * cos(a * .2), .5 + 3.5 * u, .25 * sin(a * .2)]; }, [4.75, .7]),   // wound up round himself, out of reach
  flat: shape(t => { const a = t * TAU, r = 2.45 + .95 * cos(3 * a); return [r * cos(2 * a), .50 + .40 * (1 + sin(3 * a)), r * sin(2 * a)]; }, [1.0, 1.5]),                               // dragged down flat, the middle wide open
  bow: shape(t => { const a = t * TAU, r = 2.3 + .8 * cos(3 * a); return [r * cos(2 * a) * 1.1, .42 + .26 * (1 + sin(3 * a)), r * sin(2 * a)]; }, [.85, 1.25]),
  undone: shape(t => { const a = t * TAU; return [7.4 * cos(a), .36 + .12 * (1 + sin(a * 3)), .48 * sin(a) + 1.15 * sin(4.6 * cos(a))]; }, [.4, .01]),   // only rope
};
export const M = 208;
export const KNOTS = Object.fromEntries(Object.entries(RAW).map(([k, { f, loop }]) => {   // the same number of points on every shape, evenly along the rope
  const fine = Array.from({ length: 1201 }, (_, i) => f(i / 1200 % 1)), L = [0]; for (let i = 1; i <= 1200; i++) L.push(L[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1], fine[i][2] - fine[i - 1][2]));
  const P = new Float32Array(M * 3); let j = 0; for (let i = 0; i < M; i++) { const s = i / M * L[1200]; while (L[j + 1] < s) j++; const u = (s - L[j]) / (L[j + 1] - L[j] || 1); for (let c = 0; c < 3; c++) P[i * 3 + c] = fine[j][c] + (fine[j + 1][c] - fine[j][c]) * u; } return [k, { P, loop, long: L[1200] }];
}));

// ---- a thin line with rope physics
export class Cord {
  constructor(root, { nodes = 13, r = .075, look = REDS, glow = .5, slack = 1.12 } = {}) {
    this.rope = new Rope(nodes * 2 - 1, 6, { turns: nodes * 3, material: ropePaint(look, { glow }) }); root.add(this.rope.mesh); Object.assign(this, { nodes, r, slack, X: new Float32Array(nodes * 3), O: new Float32Array(nodes * 3), a: null, b: null, len: 5, cut: false, age: 0, hum: 0, first: true }); this.u = this.rope.mesh.material.userData.u;
  }
  pluck(v = 1) { this.hum = v; }                                                       // it shivers, like a string
  release() { this.a = this.b = null; this.cut = true; this.age = 0; this.O.set(this.X); for (let i = 0; i < this.nodes; i++) { this.O[i * 3] -= (Math.random() - .5) * .10; this.O[i * 3 + 1] -= Math.random() * .10; this.O[i * 3 + 2] -= (Math.random() - .5) * .10; } }
  middle() { const k = (this.nodes >> 1) * 3; return [this.X[k], this.X[k + 1], this.X[k + 2]]; }
  update(dt) {
    const { X, O, nodes: n } = this; dt = Math.min(dt, .034); this.age += dt; const a = this.a?.(), b = this.b?.();
    if (this.first && a && b) { this.first = false; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) X[i * 3 + c] = O[i * 3 + c] = a[c] + (b[c] - a[c]) * i / (n - 1); }
    const damp = this.cut ? .90 : .965; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const k = i * 3 + c, v = (X[k] - O[k]) * damp; O[k] = X[k]; X[k] += v + (c === 1 ? -14 * dt * dt : 0); }
    const span = a && b ? Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) : 0, seg = (a && b ? Math.max(span * 1.004, Math.min(this.len, span * this.slack + .25)) : this.len * .8) / (n - 1);
    for (let it = 0; it < 7; it++) { if (a) for (let c = 0; c < 3; c++) X[c] = a[c]; if (b) for (let c = 0; c < 3; c++) X[(n - 1) * 3 + c] = b[c];
      for (let i = 0; i < n - 1; i++) { const p = i * 3, q = p + 3, dx = X[q] - X[p], dy = X[q + 1] - X[p + 1], dz = X[q + 2] - X[p + 2], d = Math.hypot(dx, dy, dz) || 1e-4, f = (d - seg) / d * .5; if (this.cut && d < seg) continue; X[p] += dx * f; X[p + 1] += dy * f; X[p + 2] += dz * f; X[q] -= dx * f; X[q + 1] -= dy * f; X[q + 2] -= dz * f; }
      for (let i = 0; i < n; i++) { const k = i * 3 + 1; if (X[k] < this.r) { X[k] = this.r; if (this.cut || i && i < n - 1) { O[k - 1] += (X[k - 1] - O[k - 1]) * .2; O[k + 1] += (X[k + 1] - O[k + 1]) * .2; } } } }
    this.hum = Math.max(0, this.hum - dt * 2.6); const P = this.rope.P, m = n * 2 - 1, t = this.age * 46;
    for (let i = 0; i < m; i++) { const k = i >> 1, odd = i & 1, w = this.hum * .16 * Math.sin(Math.PI * i / (m - 1)) * Math.sin(t + i); for (let c = 0; c < 3; c++) { const g = (j, e) => X[Math.max(0, Math.min(n - 1, j)) * 3 + e]; P[i * 3 + c] = odd ? (-g(k - 1, c) + 9 * g(k, c) + 9 * g(k + 1, c) - g(k + 2, c)) / 16 : X[k * 3 + c]; } P[i * 3] += w; P[i * 3 + 1] = Math.max(this.r * .8, P[i * 3 + 1] + w * .5); this.rope.R[i] = this.r; }
    this.rope.build();
  }
  get hot() { return this.u.rHot.value; } set hot(v) { this.u.rHot.value = v; }
  dispose() { this.rope.dispose(); }
}
