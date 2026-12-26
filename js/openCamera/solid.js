// OPEN CAMERA, what the camera must not go through: the ground, and on it the rocks, the windmill and the arch. Thin things (stalks, posts) are left
// out on purpose: a camera that dodges every stalk pumps in and out. Pure.
export function createSolid({ land, H, mill = false }) {
  const CELL = 4, cells = new Map(), key = (i, j) => i * 4096 + j, near = [];
  const add = (x, z, r, top, round) => { const o = { x, z, r, top, round }; near.push(o); for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); } };
  for (const p of land.plants) if (p.kind === 'rock' && p.s > .8) add(p.x, p.z, 1.12 * p.s, H.groundAt(p.x, p.z) + 1.45 * p.s, true);
  for (const s of land.solids) if (s.kind === 'mill') add(s.x, s.z, mill ? s.r + .1 : 4, H.groundAt(s.x, s.z) + 30, false);
  // The sculpted rock stands out in front of the slopes behind it, hangs over paths and makes gates. `learn` draws its triangles into small boxes (.4 m wide,
  // .5 m high): full = there is stone here. Only who asks with a height y (the camera) is told. Below an overhang there is room, through a wall there is no way
  const FINE = .4, HIGH = .5, full = new Map(), place = (i, j, k) => ((i >> 5) + 512) * 4194304 + ((j >> 5) + 512) * 2048 + (k >> 5) + 64;
  function note(x, z, y) { const i = Math.floor(x / FINE), j = Math.floor(z / FINE); for (const q of [y - .2, y + .2]) { const k = Math.floor(q / HIGH), at = place(i, j, k); let b = full.get(at); if (!b) full.set(at, b = new Uint32Array(1024)); b[(i & 31) * 32 + (j & 31)] |= 1 << (k & 31); } }
  function stone(x, z, y) { const i = Math.floor(x / FINE), j = Math.floor(z / FINE), k = Math.floor(y / HIGH), b = full.get(place(i, j, k)); return !!b && (b[(i & 31) * 32 + (j & 31)] >>> (k & 31) & 1) === 1; }
  // W = corners in the land (x, y, z, ...), index = three per triangle, from and to in it
  function learn(W, index, from = 0, to = index.length) {
    for (let t = from; t < to; t += 3) { const a = index[t] * 3, b = index[t + 1] * 3, c = index[t + 2] * 3, d = (p, q) => Math.hypot(W[p] - W[q], W[p + 1] - W[q + 1], W[p + 2] - W[q + 2]), N = Math.min(60, Math.max(1, Math.ceil(Math.max(d(a, b), d(b, c), d(c, a)) / (FINE * .8))));
      for (let u = 0; u <= N; u++) for (let v = 0; v <= N - u; v++) { const p = u / N, q = v / N, r = 1 - p - q; note(W[a] * p + W[b] * q + W[c] * r, W[a + 2] * p + W[b + 2] * q + W[c + 2] * r, W[a + 1] * p + W[b + 1] * q + W[c + 1] * r); } }
  }
  // under = the hero walks below the arch: then its deck is a ceiling nobody asks about here (js/openCamera/index.js keeps the camera low)
  function height(x, z, under = false, y = null) {
    let h = H.heightAt(x, z, under); const L = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (L) for (const o of L) { const d = Math.hypot(x - o.x, z - o.z) / o.r; if (d < 1) h = Math.max(h, o.round ? h + (o.top - h) * Math.sqrt(1 - d * d * .8) : o.top); }
    if (y !== null && h < y + 1 && stone(x, z, y)) h = y + 1;
    return h;
  }
  height.learn = learn; height.stone = stone; return height;
}
