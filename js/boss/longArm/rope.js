// MOVING IRON AND CLOTH for the Long Arm: a heavy chain with a weight at its end, short chains, and strips of cloak. Pure math, no drawing
// (tools/longarm/check.mjs runs it without a browser). Points remember where they were (Verlet), lengths are put right a few times per step.
// Everything runs in fixed little steps, so a slow computer gets the same chain, never an exploding one.
export const STEP = 1 / 120;
// calls step(STEP) as often as this frame needs, at most `most` times; what a very slow frame still owes is dropped
export function fixed(most = 14) { let owed = 0; return (dt, step) => { owed = Math.min(owed + Math.min(dt, .25), most * STEP); let n = 0; while (owed >= STEP - 1e-9) { owed -= STEP; step(STEP, n++); } return n; }; }

export class Rope {
  // stiffAt, stiff: one piece may have a length of its own (the fist)
  // n pieces of length len. weight[i] = how heavy point i is (0 = something else holds it)
  constructor(n, len, { radius = .1, drag = .4, grip = 7, rounds = 14, gravity = 22 } = {}) {
    Object.assign(this, { n, len, radius, drag, grip, rounds, gravity, stretch: 1 }); const m = n + 1;
    this.p = new Float64Array(m * 3); this.q = new Float64Array(m * 3); this.w = new Float64Array(m).fill(1); this.r = new Float64Array(m).fill(radius); this.touch = new Uint8Array(m);
  }
  put(i, x, y, z, still = true) { const { p, q } = this, k = i * 3; p[k] = x; p[k + 1] = y; p[k + 2] = z; if (still) { q[k] = x; q[k + 1] = y; q[k + 2] = z; } }
  hold(i, x, y, z) { const { p, q } = this, k = i * 3; q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] = x; p[k + 1] = y; p[k + 2] = z; this.w[i] = 0; }   // moves with a hand: keeps its speed, so letting go throws it
  free(i, w = 1) { this.w[i] = w; }
  push(i, x, y, z) { const { q } = this, k = i * 3; q[k] -= x; q[k + 1] -= y; q[k + 2] -= z; }
  speed(i) { const { p, q } = this, k = i * 3; return Math.hypot(p[k] - q[k], p[k + 1] - q[k + 1], p[k + 2] - q[k + 2]) / STEP; }
  step(h) {
    const { p, q, w, r, n } = this, keep = Math.exp(-this.drag * h), g = this.gravity * h * h, L = this.len * this.stretch;
    for (let i = 0; i <= n; i++) { if (!w[i]) continue; const k = i * 3; let vx = (p[k] - q[k]) * keep, vy = (p[k + 1] - q[k + 1]) * keep, vz = (p[k + 2] - q[k + 2]) * keep; const v = Math.hypot(vx, vy, vz), most = 60 * h; if (v > most) { const c = most / v; vx *= c; vy *= c; vz *= c; } q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] += vx; p[k + 1] += vy - g; p[k + 2] += vz; }
    for (let a = 0; a < this.rounds; a++) {
      for (let j = 0; j < n; j++) { const i = a & 1 ? n - 1 - j : j; this.pull(i, i + 1, i === this.stiffAt ? this.stiff : L); }
    }
    const hold = Math.exp(-this.grip * h);
    for (let i = 0; i <= n; i++) { const k = i * 3, low = r[i]; this.touch[i] = 0; if (!w[i]) continue; if (p[k + 1] < low) { const vy = p[k + 1] - q[k + 1]; p[k + 1] = low; q[k + 1] = low + vy * .12; q[k] = p[k] - (p[k] - q[k]) * hold; q[k + 2] = p[k + 2] - (p[k + 2] - q[k + 2]) * hold; this.touch[i] = 1; } }
  }
  pull(a, b, L, soft = 1) { const { p, w } = this, W = w[a] + w[b]; if (!W) return; const i = a * 3, j = b * 3, x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2], d = Math.hypot(x, y, z) || 1e-6, k = (d - L) / d / W * soft; p[i] += x * k * w[a]; p[i + 1] += y * k * w[a]; p[i + 2] += z * k * w[a]; p[j] -= x * k * w[b]; p[j + 1] -= y * k * w[b]; p[j + 2] -= z * k * w[b]; }
  // keep out of a round bar between two points
  avoid(ax, ay, az, bx, by, bz, R, from = 0) { const { p, w, r, n } = this; for (let i = from; i <= n; i++) if (w[i]) out(p, i * 3, ax, ay, az, bx, by, bz, R + r[i]); }
}
function out(p, k, ax, ay, az, bx, by, bz, R) {
  const dx = bx - ax, dy = by - ay, dz = bz - az, t = Math.max(0, Math.min(1, ((p[k] - ax) * dx + (p[k + 1] - ay) * dy + (p[k + 2] - az) * dz) / (dx * dx + dy * dy + dz * dz || 1))), x = p[k] - ax - dx * t, y = p[k + 1] - ay - dy * t, z = p[k + 2] - az - dz * t, d = Math.hypot(x, y, z);
  if (d < R && d > 1e-6) { const c = R / d - 1; p[k] += x * c; p[k + 1] += y * c; p[k + 2] += z * c; }
}
// A torn cloak: strips of three points across and `rows` down. Neighbours of one group hang together in the upper part.
export class Strips {
  constructor(list, rows = 11) {     // list: [{ width, long, group, joined (rows that hang together with the next one) }]
    this.list = list; this.rows = rows; const m = list.length * 3 * (rows + 1); this.p = new Float64Array(m * 3); this.q = new Float64Array(m * 3); this.top = new Float64Array(list.length * 9); this.fresh = true; const C = this.links = [];
    const id = this.id = (s, r, c) => (s * (rows + 1) + r) * 3 + c;
    list.forEach((o, s) => { const dy = o.long / rows; for (let r = 0; r <= rows; r++) { const wide = o.width * (1 - .18 * r / rows); for (let c = 0; c < 3; c++) { if (c < 2) C.push([id(s, r, c), id(s, r, c + 1), wide / 2, 1]); if (r < rows) C.push([id(s, r, c), id(s, r + 1, c), dy, 1]); if (r < rows - 1) C.push([id(s, r, c), id(s, r + 2, c), dy * 2, .12]); if (r < rows && c < 2) { const g = Math.hypot(dy, wide / 2); C.push([id(s, r, c), id(s, r + 1, c + 1), g, .5], [id(s, r, c + 1), id(s, r + 1, c), g, .5]); } }
      const next = list[s + 1]; if (next && next.group === o.group && r > 0 && r <= (o.joined ?? 3)) C.push([id(s, r, 2), id(s + 1, r, 0), .05, .3]); } });
  }
  step(h, wind, bars, t) {
    const { p, q, list, rows, links, top } = this, g = 15 * h * h, keep = Math.exp(-1.5 * h), most = 34 * h;
    list.forEach((o, s) => { for (let r = 0; r <= rows; r++) for (let c = 0; c < 3; c++) { const k = this.id(s, r, c) * 3; if (!r) { const a = (s * 3 + c) * 3; if (this.fresh) { p[k] = top[a]; p[k + 1] = top[a + 1]; p[k + 2] = top[a + 2]; } q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] = top[a]; p[k + 1] = top[a + 1]; p[k + 2] = top[a + 2]; continue; }
      if (this.fresh) { const a = (s * 3 + c) * 3; p[k] = q[k] = top[a]; p[k + 1] = q[k + 1] = Math.max(.05, top[a + 1] - o.long * r / rows); p[k + 2] = q[k + 2] = top[a + 2]; }
      let vx = (p[k] - q[k]) * keep, vy = (p[k + 1] - q[k + 1]) * keep, vz = (p[k + 2] - q[k + 2]) * keep; const v = Math.hypot(vx, vy, vz); if (v > most) { const m = most / v; vx *= m; vy *= m; vz *= m; }
      const n = Math.sin(t * 2.1 + s * 1.9 + r * .45) + .6 * Math.sin(t * 3.7 + s * .8 - r * .7 + c), f = h * h * (.3 + r / rows); q[k] = p[k]; q[k + 1] = p[k + 1]; q[k + 2] = p[k + 2]; p[k] += vx + (wind[0] * (1 + .6 * n) + .9 * n) * f; p[k + 1] += vy - g + wind[1] * f; p[k + 2] += vz + (wind[2] * (1 + .5 * n) + .5 * n) * f; } }); this.fresh = false;
    const R = (rows + 1) * 3, fixedPoint = i => i % R < 3;
    for (let a = 0; a < 7; a++) { for (const [i, j, L, soft] of links) { const wi = fixedPoint(i) ? 0 : 1, wj = fixedPoint(j) ? 0 : 1, W = wi + wj; if (!W) continue; const u = i * 3, v = j * 3, x = p[v] - p[u], y = p[v + 1] - p[u + 1], z = p[v + 2] - p[u + 2], d = Math.hypot(x, y, z) || 1e-6; if (soft < .4 && L < .1 && d < L) continue; const k = (d - L) / d / W * soft; p[u] += x * k * wi; p[u + 1] += y * k * wi; p[u + 2] += z * k * wi; p[v] -= x * k * wj; p[v + 1] -= y * k * wj; p[v + 2] -= z * k * wj; }
      if (a % 3 === 2 || a === 6) for (let i = 0; i < p.length / 3; i++) { if (fixedPoint(i)) continue; const k = i * 3; for (const b of bars) out(p, k, b[0], b[1], b[2], b[3], b[4], b[5], b[6]); if (p[k + 1] < .03) { p[k + 1] = .03; q[k] += (p[k] - q[k]) * .35; q[k + 2] += (p[k + 2] - q[k + 2]) * .35; } } }
  }
}
