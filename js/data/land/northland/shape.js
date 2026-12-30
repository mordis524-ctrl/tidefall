// THE HOME ISLAND (switch `homeIsland`, off; docs/NORTHLAND.md): the shape. Pure, no three.js, runs in node. Meters, x = east, z = south.
// Three levels: the beach all around (1 to 4), the grass in the middle (6.5), the hill with the lighthouse (13). A long tongue of sand runs out to sea from the hill, between two rows of old rock.
// Whatever is told by `out(s, o)` lies along that tongue: s meters out from the lighthouse, o meters to its right. Why it all lies in one line: the story document, "The North Land Lighthouse". Nobody in the game says it.
export const LIGHT = [0, -10], HILL = 13, GRASS = 6.5;          // the lighthouse stands at LIGHT, its door looks south (+z)
const WAY = 18 * Math.PI / 180, wx = Math.cos(WAY), wz = Math.sin(WAY); export const TURN = -WAY;          // yaw of a thing whose right side (+x) points out along the tongue
export const out = (s, o = 0) => [LIGHT[0] + wx * s - wz * o, LIGHT[1] + wz * s + wx * o];
export const along = (x, z) => { const a = x - LIGHT[0], b = z - LIGHT[1]; return [a * wx + b * wz, -a * wz + b * wx]; };

export const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
export const dice = (a, b = 0, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = dice(i, j), b = dice(i + 1, j), c = dice(i, j + 1), d = dice(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
// a rounded line through a few points
export function curve(pts, closed = true, steps = 6) { const n = pts.length, L = [], at = i => closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]; for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < steps; k++) { const t = k / steps, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; L.push([0, 1].map(m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); } if (!closed) L.push(pts[n - 1]); return L; }
const inside = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [u, v] = P[j]; if ((b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a) c = !c; } return c; };
const near = (x, z, P, closed = true) => { let m = 1e9; for (let i = closed ? 0 : 1, j = closed ? P.length - 1 : 0; i < P.length; j = i++) { const ax = P[j][0], az = P[j][1], dx = P[i][0] - ax, dz = P[i][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), u = x - ax - dx * t, v = z - az - dz * t; m = Math.min(m, u * u + v * v); } return Math.sqrt(m); };
const deep = (x, z, P) => near(x, z, P) * (inside(x, z, P) ? 1 : -1);          // meters inside an outline, below 0 = outside

// ---------- the outlines ----------
const BODY = curve([[-63, -34], [-58, -46], [-46, -53], [-26, -55], [-4, -51], [10, -50], [20, -58], [36, -63], [50, -50], [58, -28], [64, -4], [62, 18], [54, 38], [36, 52], [12, 60], [-12, 61], [-34, 54], [-52, 40], [-66, 26], [-78, 14], [-76, 4], [-64, -2], [-60, -14], [-64, -24]]);
export const TONGUE = { from: 40, to: 146, half: [15, 10.5] };
export const MEADOW = curve([[-40, 18], [-22, 27], [2, 29], [24, 25], [38, 14], [45, -2], [44, -18], [34, -30], [22, -36], [0, -44], [-24, -50], [-46, -48], [-56, -38], [-52, -30], [-36, -26], [-30, -14], [-34, 2]]);
export const TOP = curve([[-18, 6], [-6, 13], [10, 12], [22, 4], [26, -12], [23, -25], [15, -36], [0, -43], [-24, -48.6], [-44, -47], [-53, -39], [-49, -31.5], [-32, -26], [-24, -14]]);
// the finger of rock between the big beach and the crab's cove, open under the arch
export const FINGER = [[-33, 8], [-46, 10.5], [-58, 11.5], [-72, 9]], ARCH = { at: [-52, 11], yaw: .06, half: 3.1, size: 1.12 };
export const COVE = { at: [-50, -9], r: 12.5 };          // where the big rock crab lives one day: free ground, nothing stands here
export const POOL = { at: [52, 33], r: 3.4 };

// ---------- ways up. Points: x, z, height. soft = meters until the land beside it is itself again. The rest of the land bends to them ----------
export const RAMPS = [
  { id: 'beachWay', w: 5, pts: [[10, 47, 2.9], [8, 38, 4.4], [4, 29, 6.4], [3, 24, 6.5]] },
  { id: 'hillWay', w: 4.6, soft: 6, pts: [[3, 24, 6.5], [12, 20.5, 8], [17, 14, 10.1], [13, 7, 12.2], [6, 3, 13]] },
  { id: 'raftWay', w: 4.2, pts: [[37, -19, 6.5], [39.5, -30, 5.4], [37, -41, 3.5], [33, -48, 2.7]] },
  { id: 'tongueWay', w: 5.2, pts: [[36, 2, 6.5], [44, 4.4, 5.7], [54, 7.6, 3.5], [62, 10.2, 2.8]] },
  { id: 'steps', w: 3.3, soft: 1.1, pts: [[-25.6, 32.6, 4.3], [-24.4, 28.7, 6.35], [-23.6, 25.4, 6.5]] },          // ChatGPT's driftwood steps lie on the first stretch
];
export const DUNE = { at: [-27, 38], r: 9, h: 4.3 };          // the sand has blown up high in front of the steps
export function toPath(P, x, z) { let best = [1e9, 0]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best[0]) best = [d, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * t]; } return best; }
const BOXES = RAMPS.map(r => [Math.min(...r.pts.map(p => p[0])) - 9, Math.min(...r.pts.map(p => p[1])) - 9, Math.max(...r.pts.map(p => p[0])) + 9, Math.max(...r.pts.map(p => p[1])) + 9]);

const wob = (x, z) => 1.5 * Math.sin(x * .13 + z * .09) + 1.1 * Math.sin(z * .21 - x * .12 + 1.3) + .5 * Math.sin(x * .5 + z * .37);
export function shore(x, z) {          // meters inland, below 0 = in the sea
  const [s, o] = along(x, z), T = TONGUE, k = ease(T.from, T.to, s), half = mix(T.half[0], T.half[1], k) + .6 * Math.sin(s * .11 + 1) + (s > T.to - 26 ? 3.4 * ease(T.to - 26, T.to - 14, s) : 0), end = s > T.to - half ? half - Math.hypot(s - (T.to - half), o) : half - Math.abs(o), sand = s > T.from - 10 ? Math.min(end, s - T.from + 14) : -99;
  const body = deep(x, z, BODY) + .55 * wob(x, z), a = body, b = sand + .25 * wob(x, z), r = 9, h = Math.max(0, r - Math.abs(a - b)) / r; return Math.max(a, b) + h * h * r * .25;
}
export function ground(x, z) {
  const c = shore(x, z), n = noise(x / 11, z / 11) - .5, m = noise(x / 4.2 + 9, z / 4.2) - .5;
  let h = c < 0 ? Math.max(-6, .25 + c * .16 - Math.max(0, -c - 7) * .28) : .25 + 2.75 * (1 - Math.exp(-c / 8.5)) + (.55 * n + .16 * m) * ease(2, 9, c);
  { const [s, o] = along(x, z), k = ease(56, 70, s) * (1 - ease(TONGUE.to - 12, TONGUE.to, s)); h += k * ease(1, 7, c) * (.55 * (1 - Math.min(1, Math.abs(o) / 7)) + .3 * n); }          // a low back along the tongue
  { const d = Math.hypot(x - DUNE.at[0], z - DUNE.at[1]); h = mix(h, DUNE.h + .3 * m, 1 - ease(3.5, DUNE.r + 3, d)); }
  // the finger of rock
  { const [d] = toPath(FINGER, x, z), w = 3.7 + 1.1 * n, k = 1 - ease(w - .4, w + 1.9, d), gate = ease(ARCH.half, ARCH.half + 1.5, Math.abs((x - ARCH.at[0]) * Math.cos(ARCH.yaw) - (z - ARCH.at[1]) * Math.sin(ARCH.yaw))), tall = mix(8.6, 5.2, ease(-50, -74, x)) + 1.6 * n; if (k * gate > 0) h = mix(h, Math.max(h, tall), k * gate); }
  // grass and hill
  const e = .55 * wob(x * 1.3, z * 1.3), g = deep(x, z, MEADOW) + e; if (g > -2) h = mix(h, GRASS + .5 * n + .22 * m, ease(-1.3, 1.1, g));
  const t = deep(x, z, TOP) + e * .7; if (t > -2.5) { const flat = 1 - ease(9, 19, Math.hypot(x - LIGHT[0], z - LIGHT[1])), top = HILL + (.7 * n + .2 * m) * (1 - flat) + 1.6 * ease(-26, -40, x); h = mix(h, top, ease(-1.6, 1.3, t)); }
  { const d = Math.hypot(x - COVE.at[0], z - COVE.at[1]); if (d < COVE.r + 7 && c > 4) h = Math.min(h, mix(1.9 + .2 * m, 99, ease(COVE.r + .5, COVE.r + 7, d) ** 2)); }          // room for a fight
  for (let i = 0; i < RAMPS.length; i++) { const b = BOXES[i]; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; const r = RAMPS[i], [d, y] = toPath(r.pts, x, z), k = 1 - ease(r.w / 2, r.w / 2 + (r.soft || 3.6), d); if (k > 0) h = mix(h, y, k); }
  return h;
}
// the line around the land for the map window
export const COAST = (() => { const L = []; for (let i = 0; i < 150; i++) { const a = i / 150 * 6.2832, u = Math.sin(a), v = Math.cos(a); let r = 175; while (r > 20 && shore(-4 + u * r, -4 + v * r) < 0) r -= .8; L.push([-4 + u * r, -4 + v * r]); } return L; })();
