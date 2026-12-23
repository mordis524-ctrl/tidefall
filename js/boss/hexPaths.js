// WAYS BETWEEN SIX-SIDED TILES (pure numbers, no drawing): the fire of The Unfinished's Quench runs along the seams of his floor.
//   hexAt(o, s, x, z)                       the middle of the tile under a spot. o = { x, z } the middle of tile 0, s = one side of a tile
//   seamPath(o, s, x, z, ang, metres)       corners [[x, z], ...] from a spot along the seams, as straight as they go in that direction
//   along(pts)                              { length, at(metres) -> [x, z], near(x, z) -> [metres along, distance] }
const Q = Math.sqrt(3) / 2;
export function hexAt(o, s, x, z) {
  const b = (z - o.z) / (1.5 * s), a = (x - o.x) / (2 * Q * s) - b / 2; let i = Math.round(a), j = Math.round(b), best = 1e9, out = [0, 0];
  for (const di of [-1, 0, 1]) for (const dj of [-1, 0, 1]) { const u = i + di, v = j + dj, cx = o.x + (u + v / 2) * 2 * Q * s, cz = o.z + v * 1.5 * s, d = Math.hypot(cx - x, cz - z); if (d < best) { best = d; out = [cx, cz, u, v]; } }
  return out;
}
export function seamPath(o, s, x, z, ang, metres) {
  // every corner of the net is the top (+z) or the bottom (-z) of a tile: a top has its three neighbors at UP, a bottom at the opposite ones
  const UP = [[0, 1], [Q, -.5], [-Q, -.5]], ux = Math.sin(ang), uz = Math.cos(ang); let px, pz, top, best = 1e9; const [cx, cz] = hexAt(o, s, x, z);
  for (const k of [1, -1]) for (const di of [-1, 0, 1]) for (const dj of [-1, 0, 1]) { const ax = cx + (di + dj / 2) * 2 * Q * s, az = cz + dj * 1.5 * s + k * s, d = Math.hypot(ax - x - ux * .5, az - z - uz * .5); if (d < best) { best = d; px = ax; pz = az; top = k > 0; } }
  const pts = [[x, z], [px, pz]]; let lx = 0, lz = 0, run = Math.hypot(px - x, pz - z);
  while (run < metres) {
    let score = -1e9, next = null; for (const [dx, dz] of UP) { const k = top ? 1 : -1, ex = dx * k, ez = dz * k; if (ex * lx + ez * lz < -.9) continue; const nx = px + ex * s, nz = pz + ez * s, on = (nx - x) * ux + (nz - z) * uz, off = Math.abs((nx - x) * uz - (nz - z) * ux), v = (ex * ux + ez * uz) * .55 * s - off + on * 0; if (v > score) { score = v; next = [nx, nz, ex, ez]; } }
    [px, pz, lx, lz] = next; top = !top; pts.push([px, pz]); run += s;
  }
  return pts;
}
export function along(pts) {
  const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = at.at(-1);
  return {
    pts, length,
    at(m) { m = Math.max(0, Math.min(length, m)); let i = 1; while (i < at.length - 1 && at[i] < m) i++; const u = (m - at[i - 1]) / (at[i] - at[i - 1] || 1), a = pts[i - 1], b = pts[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; },
    near(x, z) { let best = [0, 1e9]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2)), d = Math.hypot(x - a[0] - vx * u, z - a[1] - vz * u); if (d < best[1]) best = [at[i - 1] + u * Math.sqrt(l2), d]; } return best; },
  };
}
// the way his shoulder plate flies: straight out, and back on a curve that swings aside (bulge metres; 0 = the same way back)
export function throwPath(x, z, ang, len, bulge) {
  const ux = Math.sin(ang), uz = Math.cos(ang), n = 22, out = [], back = []; for (let i = 0; i <= n; i++) { const u = i / n, side = bulge * .42 * Math.sin(u * Math.PI); out.push([x + ux * len * u - uz * side, z + uz * len * u + ux * side]); const w = 1 - u, s2 = -bulge * .58 * Math.sin(u * Math.PI); back.push([x + ux * len * w - uz * s2, z + uz * len * w + ux * s2]); } return { out, back };
}
