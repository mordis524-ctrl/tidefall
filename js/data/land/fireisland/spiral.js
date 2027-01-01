// A WAY THAT WINDS, down the inside of a hole (the reverse volcano) or up the outside of a pillar (the hike). Pure, no three.js, runs in node.
// One wall all around, told as heights: for every direction `a` (radians, 0 = south, a quarter turn = east) a list of corners [meters from the middle, height] from the outside to the inside.
// Between two rounds of the way stands rock. `goats` are steep steps cut into that rock the other way round: the quick way down for whoever dares.
const TAU = Math.PI * 2, mod = a => ((a % TAU) + TAU) % TAU;
export const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// from, to = [radius, height] of the way's middle at its two ends, `turns` rounds, `a0` where it begins, dir 1 = toward the east first. out = [radius, height] of the outer edge, inn = of the inner one
export function createSpiral({ at, out, inn, from, to, turns, a0, dir = 1, w = 7, lead = .1, goats = [], wide = [] }) {
  const all = turns * TAU, half = w / 2;
  const way = f => { const s = f / all, k = Math.max(0, s); let y = from[1] + (to[1] - from[1]) * k; return [f < 0 ? mix(from[0], out[0] + half * (to[0] < from[0] ? 1 : -1), Math.min(1, -f / lead)) : mix(from[0], to[0], s), y]; };
  const angle = f => a0 + dir * f, down = to[0] < from[0];          // inward = the hole
  const passes = a => { const f0 = mod(dir * (a - a0)), L = []; if (f0 > TAU - lead) { const f = f0 - TAU; L.push([...way(f), f]); } for (let f = f0; f <= all + 1e-9; f += TAU) L.push([...way(f), f]); return L; };
  const extra = f => { let m = 0; for (const q of wide) m = Math.max(m, q.more * (1 - ease(q.long * .55, q.long, Math.abs(f - q.f)))); return m; };          // a place to stop at: the way is wider on the side of the drop
  // the steps: they start at the way at `f`, and run against it until they meet the next round
  const G = goats.map(g => { const n = g.n, [r0, y0] = way(g.f), L = []; return { ...g, r0, y0, at(a) { const d = mod(-dir * (a - angle(g.f))); if (d > g.long) return null; const k = d / g.long, i = Math.min(n - 1, Math.floor(k * n)), f1 = g.f + TAU - d, [r1, y1] = way(f1), r = mix(r0 - (down ? 1 : -1) * (half - .4), r1 + (down ? 1 : -1) * (half + 1.8), ease(0, 1, k) * .5 + k * .5), end = way(g.f + TAU - g.long)[1]; return [r, mix(y0, end, (i + 1) / n), ease(0, .05, k) * ease(1, .95, k)]; } }; });
  // corners from the outside in. The hole: heights fall. The pillar: heights rise
  function corners(a) {
    const P = passes(a), L = [[out[0], out[1]]];
    const list = P.map(([r, y, f]) => [r, y, half, f > 0 ? extra(f) : 0]); for (const g of G) { const q = g.at(a); if (q) list.push([q[0], q[1], g.w / 2 * (.35 + .65 * q[2]), 0]); } list.sort((p, q) => q[0] - p[0]);
    for (const [r, y, h, m] of list) { const e = Math.min(r + h + (down ? 0 : m), L[L.length - 1][0] - .05), i = r - h - (down ? m : 0); if (i > e - .6) continue; L.push([e, y]); L.push([i, y]); }
    const q = L[L.length - 1]; if (inn[0] < q[0] - .05) L.push([inn[0], inn[1]]); else if (Math.abs(q[1] - inn[1]) > .01) { q[1] = inn[1]; } L.push([0, inn[1]]); return L;
  }
  const memo = new Map(), N = 2400; const ring = i => { i = ((i % N) + N) % N; let L = memo.get(i); if (!L) memo.set(i, L = corners(i / N * TAU)); return L; };
  const read = (L, r) => { for (let i = 1; i < L.length; i++) if (r >= L[i][0]) { const [r0, y0] = L[i - 1], [r1, y1] = L[i], t = r0 === r1 ? 0 : (r0 - r) / (r0 - r1); return y0 + (y1 - y0) * Math.min(1, Math.max(0, t)); } return inn[1]; };
  function height(x, z) { const dx = x - at[0], dz = z - at[1], r = Math.hypot(dx, dz), u = mod(Math.atan2(dx, dz)) / TAU * N, i = Math.floor(u), f = u - i, a = read(ring(i), r), b = read(ring(i + 1), r); return Math.abs(a - b) > 2.5 ? (f < .5 ? a : b) : a + (b - a) * f; }
  const spot = (f, o = 0) => { const [r] = way(f), a = angle(f); return [at[0] + Math.sin(a) * (r + o), at[1] + Math.cos(a) * (r + o)]; };
  // the middle of the way, [x, z, height], a point every `step` radians
  const line = (f0 = 0, f1 = all, step = .05) => { const L = []; for (let f = f0; f < f1; f += step) L.push([...spot(f), way(f)[1]]); L.push([...spot(f1), way(f1)[1]]); return L; };
  return { at, out, inn, all, w, down, dir, a0, way, angle, passes, corners, height, spot, line, goats: G, N, ring };
}
