// THE NEW DROWNED KEEP: what a hero can't walk through in its halls (never in the shaft). [{ x, z, r, y: floor, tall }]. Pure.
// The big things that belong to the fights and riddles stand here, everything small comes from things.json, written with the stones (tools/atelier/newkeep/halls.py, k.block).
export function solids(L, things) {
  const out = [], M = L.map, by = L.by, put = (r, x, z, rad, tall) => out.push({ x, z, r: rad, y: r.y, tall });
  const at = (r, o, s) => { const a = r.def.turn * Math.PI / 180; return [r.c[0] + Math.sin(a) * o + Math.cos(a) * s, r.c[1] - Math.cos(a) * o + Math.sin(a) * s]; };          // o = away from the shaft, s = to the side
  for (const s of [-6, 6]) put(by.toll, ...at(by.toll, 3, s), .95, 4.2);                                   // the posts of the barrier
  for (let i = -3; i <= 3; i++) { const a = by.lock.def.turn * Math.PI / 180, [x, z] = M.wheel.at; put(by.lock, x + Math.cos(a) * i, z + Math.sin(a) * i, .7, 7); }          // the great wheel
  for (const [x, z] of [[-14.6, 11.6], [14.6, 11.6], [-6, 14.8], [6, 14.8]]) put(by.table, x, z, 1.15, 16);          // the Captain's pillars
  for (const s of [-5.4, 5.4]) for (const o of [-6, -3, 0, 3]) for (const k of [-2, 0, 2]) put(by.chapel, ...at(by.chapel, o, s + k), .75);          // benches
  for (const s of [-2.6, 2.6]) for (let k = 0; k < 9; k++) put(by.cells, ...at(by.cells, -4.6 + k * 1.15, s), .5);          // bars
  for (const [, x, z, r, y, tall] of things.solid) out.push({ x, z, r, y, tall }); return out;
}
// Big things the camera may not look through: [x, z, half length, half depth, turn, top]. The great wheel, the toll house
export function blocks(L) {
  const { lock, toll } = L.by, a = lock.def.turn * Math.PI / 180, b = toll.def.turn * Math.PI / 180, B = [[...L.map.wheel.at, 3.8, .8, a, lock.y + 7.8], [toll.c[0] + Math.sin(b) * 3.2 + Math.cos(b) * 12.4, toll.c[1] - Math.cos(b) * 3.2 + Math.sin(b) * 12.4, 2.1, 3.1, b, toll.y + 4.6]];
  return (x, z, y) => { for (const [cx, cz, u, v, t, top] of B) { const dx = x - cx, dz = z - cz; if (dx * dx + dz * dz > 25 || y > top || y < top - 9) continue; const s = Math.cos(t), k = Math.sin(t); if (Math.abs(dx * s + dz * k) < u && Math.abs(dx * k - dz * s) < v) return top; } return -99; };
}
