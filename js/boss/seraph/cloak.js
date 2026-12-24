// HER CLOAK: twelve torn strips that hang from her back and her belt and always come a moment late. Pure math at the top (no drawing), the mesh below.
// Points remember where they were (Verlet), lengths are put right a few times per step, small fixed steps: a slow computer gets the same cloth.
import * as T from 'three';
const STEP = 1 / 120, ROWS = 12;
export class Cloth {
  constructor(list) {      // list: [{ wide: [top, bottom], long, group, joined }]
    this.list = list; const R = (ROWS + 1) * 3, n = this.n = list.length * R; this.p = new Float64Array(n * 3); this.q = new Float64Array(n * 3); this.top = new Float64Array(list.length * 9); this.out = new Float64Array(list.length * 3); this.fresh = true; const L = [];
    this.id = (s, r, c) => (s * (ROWS + 1) + r) * 3 + c;
    list.forEach((o, s) => { const dy = o.long / ROWS; for (let r = 0; r <= ROWS; r++) { const w = o.wide[0] + (o.wide[1] - o.wide[0]) * r / ROWS; for (let c = 0; c < 3; c++) { if (c < 2) L.push(this.id(s, r, c), this.id(s, r, c + 1), w / 2, 1); if (r < ROWS) L.push(this.id(s, r, c), this.id(s, r + 1, c), dy, 1); if (r < ROWS - 1) L.push(this.id(s, r, c), this.id(s, r + 2, c), dy * 2, .16); if (r < ROWS && c < 2) { const g = Math.hypot(dy, w / 2); L.push(this.id(s, r, c), this.id(s, r + 1, c + 1), g, .5, this.id(s, r, c + 1), this.id(s, r + 1, c), g, .5); } }
      const b = list[s + 1]; if (b && b.group === o.group && r && r <= o.joined) L.push(this.id(s, r, 2), this.id(s + 1, r, 0), 0, .5); } }); this.links = L; this.w = new Float64Array(n).fill(1); list.forEach((_, s) => { for (let c = 0; c < 3; c++) this.w[this.id(s, 0, c)] = 0; }); this.owed = 0; this.t = 0;
  }
  update(dt, wind, bars, floor = .03) { this.owed = Math.min(this.owed + Math.min(dt, .25), 12 * STEP); while (this.owed >= STEP - 1e-9) { this.owed -= STEP; this.step(STEP, wind, bars, floor); } }
  step(h, wind, bars, floor) {
    const { p, q, w, list, top, out, links } = this, g = 11 * h * h, keep = Math.exp(-1.9 * h), most = 40 * h, t = this.t += h;
    list.forEach((o, s) => { for (let r = 0; r <= ROWS; r++) for (let c = 0; c < 3; c++) { const k = this.id(s, r, c) * 3, a = (s * 3 + c) * 3;
      if (this.fresh) { p[k] = q[k] = top[a] + out[s * 3] * o.long * r / ROWS * .4; p[k + 1] = q[k + 1] = Math.max(floor, top[a + 1] - o.long * r / ROWS * .9); p[k + 2] = q[k + 2] = top[a + 2] + out[s * 3 + 2] * o.long * r / ROWS * .4; }
      if (!r) { q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] = top[a]; p[k + 1] = top[a + 1]; p[k + 2] = top[a + 2]; continue; }
      let x = (p[k] - q[k]) * keep, y = (p[k + 1] - q[k + 1]) * keep, z = (p[k + 2] - q[k + 2]) * keep; const v = Math.hypot(x, y, z); if (v > most) { const m = most / v; x *= m; y *= m; z *= m; }
      const n = Math.sin(t * 2.3 + s * 1.7 - r * .55) + .6 * Math.sin(t * 4.1 + s * .9 - r * .8 + c * .5), f = h * h * (.35 + r / ROWS), e = o.lift * h * h * (1 - .5 * r / ROWS); q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2];
      p[k] += x + (wind[0] * (1 + .5 * n) + out[s * 3] * 1.4 * n) * f + out[s * 3] * e; p[k + 1] += y - g + (wind[1] + .5 * n) * f; p[k + 2] += z + (wind[2] * (1 + .5 * n) + out[s * 3 + 2] * 1.4 * n) * f + out[s * 3 + 2] * e; } }); this.fresh = false;
    for (let a = 0; a < 7; a++) {
      for (let i = 0; i < links.length; i += 4) { const A = links[i], B = links[i + 1], wa = w[A], wb = w[B], W = wa + wb; if (!W) continue; const u = A * 3, v = B * 3, x = p[v] - p[u], y = p[v + 1] - p[u + 1], z = p[v + 2] - p[u + 2], d = Math.hypot(x, y, z) || 1e-6, k = (d - links[i + 2]) / d / W * links[i + 3]; p[u] += x * k * wa; p[u + 1] += y * k * wa; p[u + 2] += z * k * wa; p[v] -= x * k * wb; p[v + 1] -= y * k * wb; p[v + 2] -= z * k * wb; }
      if (a % 3 === 2 || a === 6) for (let i = 0; i < this.n; i++) { if (!w[i]) continue; const k = i * 3; for (const b of bars) push(p, k, b); if (p[k + 1] < floor) { p[k + 1] = floor; q[k] += (p[k] - q[k]) * .3; q[k + 2] += (p[k + 2] - q[k + 2]) * .3; } }
    }
  }
}
function push(p, k, [ax, ay, az, bx, by, bz, R]) { const dx = bx - ax, dy = by - ay, dz = bz - az, t = Math.max(0, Math.min(1, ((p[k] - ax) * dx + (p[k + 1] - ay) * dy + (p[k + 2] - az) * dz) / (dx * dx + dy * dy + dz * dz || 1))), x = p[k] - ax - dx * t, y = p[k + 1] - ay - dy * t, z = p[k + 2] - az - dz * t, d = Math.hypot(x, y, z); if (d < R && d > 1e-6) { const c = R / d - 1; p[k] += x * c; p[k + 1] += y * c; p[k + 2] += z * c; } }

// ---- where the strips hang: which bone, from where to where (metres, her own space: x = her left, y up, z = where she looks), and which part of the picture
const around = (a, rx = .34, rz = .27) => [Math.sin(a) * rx, 0, -Math.cos(a) * rz - .02], belt = [];
{ const n = 8, a0 = 2.02; for (let i = 0; i < n; i++) { const a = -a0 + i / n * a0 * 2, b = -a0 + (i + 1) / n * a0 * 2, mid = Math.abs((a + b) / 2) / a0, A = around(a), B = around(b); belt.push({ bone: 'hips', a: [A[0], 2.86 - .06 * mid, A[2]], b: [B[0], 2.86 - .06 * mid, B[2]], wide: [Math.hypot(A[0] - B[0], A[2] - B[2]) * 1.06, .52 - .10 * mid], long: 2.55 - .95 * mid * mid, group: 2, joined: i === 3 ? 2 : 4, lift: 1.5, uv: [i / n, (i + 1) / n] }); } }
const back = [-.30, -.15, 0, .15].map((x, i) => ({ bone: 'chest', a: [x, 3.30 - Math.abs(x + .075) * .2, -.33], b: [x + .15, 3.30 - Math.abs(x + .075) * .2, -.33], wide: [.16, .50], long: 3.05 - Math.abs(i - 1.5) * .28, group: 1, joined: i === 1 ? 4 : 6, lift: 1.2, uv: [.22 + i * .14, .36 + i * .14] }));
export const STRIPS = [...back, ...belt];
export function cloakMesh(material, size = 1) {   // size: how big she is, 1 = 4.3 m
  const cloth = new Cloth(STRIPS.map(o => ({ ...o, long: o.long * size, wide: o.wide.map(w => w * size) }))), AC = 5, NS = STRIPS.length, g = new T.BufferGeometry(), pos = new Float32Array(NS * (ROWS + 1) * AC * 3), uv = [], ix = []; STRIPS.forEach((o, s) => { for (let r = 0; r <= ROWS; r++) for (let k = 0; k < AC; k++) { uv.push(o.uv[0] + (o.uv[1] - o.uv[0]) * (.02 + .96 * k / (AC - 1)), r / ROWS); if (r < ROWS && k < AC - 1) { const i = (s * (ROWS + 1) + r) * AC + k; ix.push(i, i + AC, i + 1, i + 1, i + AC, i + AC + 1); } } });
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const mesh = new T.Mesh(g, material); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  return { cloth, mesh, draw() { const { p } = cloth; let o = 0; for (let s = 0; s < NS; s++) for (let r = 0; r <= ROWS; r++) { const i = cloth.id(s, r, 0) * 3; for (let k = 0; k < AC; k++) { const t = k / (AC - 1), a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t; for (let x = 0; x < 3; x++) { const mid = p[i + 3 + x] * 2 - (p[i + x] + p[i + 6 + x]) / 2; pos[o++] = p[i + x] * a + mid * b + p[i + 6 + x] * c; } } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }, dispose() { mesh.removeFromParent(); g.dispose(); } };
}
