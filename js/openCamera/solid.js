// OPEN CAMERA, what the camera must not go through: the ground, and on it the rocks, the windmill and the arch. Thin things (stalks, posts) are left
// out on purpose: a camera that dodges every stalk pumps in and out. Pure.
export function createSolid({ land, H, mill = false }) {
  const CELL = 4, cells = new Map(), key = (i, j) => i * 4096 + j, near = [];
  const add = (x, z, r, top, round) => { const o = { x, z, r, top, round }; near.push(o); for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) { const k = key(i, j); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o); } };
  for (const p of land.plants) if (p.kind === 'rock' && p.s > .8) add(p.x, p.z, 1.12 * p.s, H.groundAt(p.x, p.z) + 1.45 * p.s, true);
  for (const s of land.solids) if (s.kind === 'mill') add(s.x, s.z, mill ? s.r + .1 : 4, H.groundAt(s.x, s.z) + 30, false);
  // under = the hero walks below the arch: then its deck is a ceiling nobody asks about here (js/openCamera/index.js keeps the camera low)
  return function height(x, z, under = false) {
    let h = H.heightAt(x, z, under); const L = cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (L) for (const o of L) { const d = Math.hypot(x - o.x, z - o.z) / o.r; if (d < 1) h = Math.max(h, o.round ? h + (o.top - h) * Math.sqrt(1 - d * d * .8) : o.top); }
    return h;
  };
}
