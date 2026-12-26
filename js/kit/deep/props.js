// THE NEW DROWNED KEEP, step 1: plain stand-ins that say what each hall will be (coats, wheel, altar, cells, fire). Gray blocks, nothing moves but the altar's slab.
// props(build) adds to the parts of js/kit/deep/gray.js and returns what a hero can't walk through: [{ x, z, r }] (halls only, never in the shaft).

export function props({ part, tone, L }) {
  const solid = [], M = L.map, by = L.by, RAD = Math.PI / 180;
  // a spot in a turned hall, and the turn of a block that looks along it
  const at = (r, out, side) => { const a = r.def.turn * RAD; return [r.c[0] + Math.sin(a) * out + Math.cos(a) * side, r.c[1] - Math.cos(a) * out + Math.sin(a) * side]; }, yaw = r => -r.def.turn * RAD;
  const block = (id, x, y, z, w, h, d, col, turn = 0) => part(id).box(x, y, z, w, h, d, tone[col], turn);
  // the Toll Gate: a stone table across the way, two broken posts
  { const r = by.toll; for (const s of [-6, 6]) { const [x, z] = at(r, 3, s); block('toll', x, r.y + 2, z, 1.3, 4, 1.3, 'prop', yaw(r)); solid.push({ x, z, r: .95, y: r.y, tall: 4.2 }); } }
  // the Drying Room: three lines with coats
  { const r = by.drying; for (const s of r.def.lines) { const [x, z] = at(r, 0, s); block('drying', x, r.y + 3.1, z, .06, .06, 24, 'rope', yaw(r)); for (let k = -4; k <= 4; k++) { if ((k * 7 + s + 30) % 5 === 0) continue; const [u, v] = at(r, k * 2.5, s); block('drying', u, r.y + 2.2, v, .24, 1.7, .95, k % 2 ? 'dark' : 'prop', yaw(r)); } } }
  // the Lock: the great wheel on its axle, two channels
  { const r = by.lock, [x, z] = M.wheel.at, R = M.wheel.r, y = r.y + R + .5, a = r.def.turn * RAD, tx = Math.cos(a), tz = Math.sin(a); for (let k = 0; k < 40; k++) { const q = (k + .5) / 40 * 6.2832, s = Math.sin(q) * R; part('lock').box(x + tx * s, y + Math.cos(q) * R, z + tz * s, .62, .62, .5, tone.wood, -a); } for (let k = 0; k < 6; k++) { const q = k / 6 * 6.2832; for (let i = 1; i < 6; i++) { const s = Math.sin(q) * R * i / 6; part('lock').box(x + tx * s, y + Math.cos(q) * R * i / 6, z + tz * s, .3, .62, .3, tone.wood, -a); } } block('lock', x, r.y + (R + .5) / 2, z, .8, R + .5, 1.2, 'prop', -a); for (let i = -3; i <= 3; i++) solid.push({ x: x + tx * i, z: z + tz * i, r: .7, y: r.y, tall: 7 }); }
  // the Captain's Table: four thick pillars far out, so the middle stays free
  { const r = by.table; for (const [x, z] of [[-14.6, 11.6], [14.6, 11.6], [-6, 14.8], [6, 14.8]]) { block('table', x, r.y + 8, z, 1.7, 16, 1.7, 'prop'); solid.push({ x, z, r: 1.15, y: r.y, tall: 16 }); } }
  // the chapel: two rows of benches, the altar at its end
  { const r = by.chapel; for (const s of [-5.4, 5.4]) for (const o of [-6, -3, 0, 3]) { const [x, z] = at(r, o, s); block('chapel', x, r.y + .45, z, 5.4, .5, .8, 'wood', yaw(r)); block('chapel', ...(q => [q[0], r.y + 1, q[1]])(at(r, o + .5, s)), 5.4, .9, .18, 'wood', yaw(r)); for (const k of [-2, 0, 2]) { const [u, v] = at(r, o, s + k); solid.push({ x: u, z: v, r: .75, y: r.y }); } } }
  // the cells: bars on both sides
  { const r = by.cells; for (const s of [-2.6, 2.6]) for (let k = 0; k < 9; k++) { const [x, z] = at(r, -4.6 + k * 1.15, s); block('cells', x, r.y + 1.7, z, .12, 3.4, .12, 'dark'); solid.push({ x, z, r: .5, y: r.y }); } }
  // the Landing: a fire
  { const y = by.landing.y, [x, z] = M.fire; for (let k = 0; k < 8; k++) { const q = k / 8 * 6.2832; part('shaft:mid').box(x + Math.sin(q) * .8, y + .14, z + Math.cos(q) * .8, .5, .28, .4, tone.prop, q); } }
  return { solid, altarAt: M.altar.at, turn: by.chapel.def.turn, fire: [...M.fire, by.landing.y] };
}
