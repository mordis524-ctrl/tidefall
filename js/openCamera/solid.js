// OPEN CAMERA, what the camera must not go through: the ground, and on it the rocks, the windmill and the arch. Thin things (stalks, posts) are left
// out on purpose: a camera that dodges every stalk pumps in and out. Pure.
export function createSolid({ land, H, mill = false }) {
  const CELL = 4, cells = new Map(), key = (i, j) => i * 4096 + j, near = [];
  const add = (x, z, r, top, round) => { const o = { x, z, r, top, round }; near.push(o); for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); } };
  for (const p of land.plants) if (p.kind === 'rock' && p.s > .8) add(p.x, p.z, 1.12 * p.s, H.groundAt(p.x, p.z) + 1.45 * p.s, true);
  for (const s of land.solids) if (s.kind === 'mill') add(s.x, s.z, mill ? s.r + .1 : 4, H.groundAt(s.x, s.z) + 30, false);
  // The sculpted cliffs stand out in front of the slope behind them, and turf hangs over them. `learn` draws their triangles from above into a fine grid:
  // the lowest and the highest rock over every spot. Only who asks with a height y (the camera) is told: below the turf there is room, inside the rock there is none
  const FINE = .4, low = new Map(), BLOCK = 32, blockOf = (i, j) => (i >> 5) * 4096 + (j >> 5), slot = (i, j) => ((i & 31) * BLOCK + (j & 31)) * 2;
  function note(x, z, y) { const i = Math.floor(x / FINE) + 65536, j = Math.floor(z / FINE) + 65536, k = blockOf(i, j); let b = low.get(k); if (!b) { b = new Float32Array(BLOCK * BLOCK * 2); for (let n = 0; n < b.length; n += 2) { b[n] = 1e9; b[n + 1] = -1e9; } low.set(k, b); } const s = slot(i, j); if (y < b[s]) b[s] = y; if (y > b[s + 1]) b[s + 1] = y; }
  // pos, index = the shape; M = its 16 numbers in the land
  function learn(pos, index, M) {
    const n = pos.length / 3, W = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; W[i * 3] = M[0] * x + M[4] * y + M[8] * z + M[12]; W[i * 3 + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; W[i * 3 + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; }
    for (let t = 0; t < index.length; t += 3) { const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3, long = Math.max(Math.hypot(W[a] - W[b], W[a + 2] - W[b + 2]), Math.hypot(W[a] - W[c], W[a + 2] - W[c + 2]), Math.hypot(W[c] - W[b], W[c + 2] - W[b + 2])), N = Math.max(1, Math.ceil(long / (FINE * .8)));
      for (let u = 0; u <= N; u++) for (let v = 0; v <= N - u; v++) { const p = u / N, q = v / N, r = 1 - p - q; note(W[a] * p + W[b] * q + W[c] * r, W[a + 2] * p + W[b + 2] * q + W[c + 2] * r, W[a + 1] * p + W[b + 1] * q + W[c + 1] * r); } }
  }
  // under = the hero walks below the arch: then its deck is a ceiling nobody asks about here (js/openCamera/index.js keeps the camera low)
  function height(x, z, under = false, y = null) {
    let h = H.heightAt(x, z, under); const L = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (L) for (const o of L) { const d = Math.hypot(x - o.x, z - o.z) / o.r; if (d < 1) h = Math.max(h, o.round ? h + (o.top - h) * Math.sqrt(1 - d * d * .8) : o.top); }
    if (y !== null) { const i = Math.floor(x / FINE) + 65536, j = Math.floor(z / FINE) + 65536, b = low.get(blockOf(i, j)); if (b) { const s = slot(i, j); if (b[s + 1] > h && y > b[s] - .35) h = b[s + 1]; } }
    return h;
  }
  height.learn = learn; return height;
}
