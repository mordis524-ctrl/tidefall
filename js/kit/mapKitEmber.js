// THE EMBER DEPTHS IN GRAY: the big plain shapes that say what each room is (?map=new). Still parts, built once with the zone into the shared
// batches of js/kit/pieces.js. Floors, walls and lamps: `mapFloor` in js/kit/mapKit.js. What moves: js/runs/emberLooks.js.
import { part } from './pieces.js';
import { MAP_LOOKS } from '../data/mapLooks.js';
const C = MAP_LOOKS.ember;

// a suit of armor on a stand. n = how many of its parts are there (1 legs ... 6 all of it), k = size, lit = its edges glow
function armor(ctx, x, y, z, k, n, lit, yaw = 0, color = C.armor, rough = 0) {
  const s = Math.sin(yaw), c = Math.cos(yaw), box = (name, col, dx, dy, dz, a, b, d, fin = 'edged', lean = 0) => part(ctx, name, 'block', col, x + (dx * c + dz * s) * k, y + dy * k, z + (dz * c - dx * s) * k, a * k, b * k, d * k, fin, yaw, lean);
  box('wood', C.wood, 0, .12, 0, 1.7, .24, 1.1); box('wood', C.wood, 0, 1.2, -.1, .16, 2.4, .16);
  const edge = (dx, dy, dz, a, b) => lit && box('rim', lit, dx, dy, dz, a, b, .05, 'light');
  if (n > 0) for (const e of [-1, 1]) { box('armor', color, e * .3, .75, 0, .42, 1.15, .5, 'edged', rough * e * .1); edge(e * .3, .28, .27, .42, .06); }
  if (n > 1) { box('armor', color, 0, 1.9, 0, 1.25, 1.2, .7, 'edged', rough * .12); edge(0, 1.9, .37, .08, .9); edge(0, 2.46, .37, 1.1, .06); }
  if (n > 2) for (const e of [-1, 1]) box('armor', color, e * .85, 1.75, 0, .36, 1.2, .42, 'edged', rough * -e * .16);
  if (n > 3) for (const e of [-1, 1]) { box('armor', color, e * .92, 2.5, 0, .75, .45, .8, 'edged', -e * .25); edge(e * .92, 2.62, .42, .7, .05); }
  if (n > 4) { box('armor', color, 0, 2.9, 0, .55, .6, .6, 'edged', rough * .2); edge(0, 2.92, .32, .4, .07); }
}

export const EMBER_MAP_KIT = {
  emberMapProps(ctx, { layout: L }) {
    const at = (id, x, z) => { const r = L.by[id]; return [r.c[0] + x, r.c[1] + z]; }, y = (x, z) => ctx.heightAt(x, z), M = L.map;
    const box = (name, color, x, h, z, a, b, c, yaw = 0, finish = 'stone', lean = 0) => part(ctx, name, 'block', color, x, h, z, a, b, c, finish, yaw, lean);
    const solid = (x, z, a, b) => ctx.boxes.push({ x0: x - a / 2, x1: x + a / 2, z0: z - b / 2, z1: z + b / 2 }), round = (x, z, r) => ctx.circles.push({ x, z, r });
    const anvil = (x, z, k = 1) => { const h = y(x, z); box('iron', C.iron, x, h + .3 * k, z, .7 * k, .6 * k, .6 * k, 0, 'edged'); box('iron', C.prop, x, h + .75 * k, z, 1.5 * k, .35 * k, .7 * k, 0, 'edged'); part(ctx, 'iron', 'cone', C.prop, x - 1 * k, h + .75 * k, z, .26 * k, .8 * k, .26 * k, 'stone', 0, Math.PI / 2); round(x, z, .75 * k); };
    // the landmark: black armor on a stand, far below, seen past the edge of the floor. One more part every time
    const below = (id, dx, dz, n) => { const [x, z] = at(id, dx, dz); part(ctx, 'stone', 'disc', C.side, x, -5.3, z, 3.4, .5, 3.4, 'stone'); part(ctx, 'glow', 'halo', '#c8480f', x, -4.9, z, 13, 13, 1, 'halo', 0, 0, -Math.PI / 2); armor(ctx, x, -5, z, 1.7, n, C.rim, .1); };
    below('stove', -15.5, .5, 1); below('yard', 17.2, 4.5, 3); below('drop', 20, 5.5, 4); below('quench', 17.5, 3, 5);
    // the look-out stones
    for (const r of L.rooms) if (r.def.look && !r.def.look.bare) { const [x, z] = at(r.id, ...r.def.look.at), h = y(x, z); part(ctx, 'stone', 'disc', C.slab, x, h + .04, z, 1.15, .08, 1.15, 'stone'); part(ctx, 'mark', 'ring', C.look, x, h + .08, z, .82, .82, .3, 'light', 0, 0, -Math.PI / 2); part(ctx, 'mark', 'point', C.look, x - .1, h + .09, z, .42, .02, .2, 'light'); }
    // 1 the top forge: a cold hearth, tools on the wall, one hook empty, ash on the floor
    { const [x, z] = at('stove', -1.6, -6.6), h = L.by.stove.y; box('stone', C.kerb, x, h + .9, z, 3.6, 1.8, 1.8, 0, 'edged'); box('stone', C.dark, x, h + .75, z + .95, 2, 1.1, .1); box('stone', C.wallTop, x, h + 1.9, z, 4, .25, 2.1, 0, 'edged'); box('stone', C.wall, x, h + 3, z - .3, 1.6, 2.2, 1.2, 0, 'edged'); solid(x, z, 3.6, 2.2);
      const wall = L.by.stove.c[1] - L.by.stove.rz + .9; for (const [i, dx] of [[0, 2.2], [1, 2.8], [2, 4], [3, 4.6]]) { const [tx] = at('stove', dx, 0); box('wood', C.wood, tx, h + 1.4, wall, .09, .9 - i * .06, .08); box('iron', C.prop, tx, h + 1.85, wall, i % 2 ? .34 : .2, .2, .16); } const [hx] = at('stove', M.hook.at[0], 0); box('iron', C.brass, hx, h + 1.95, wall, .1, .1, .3); box('stone', C.dark, hx, h + 1.45, wall - .06, .5, 1.2, .03);
      let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()), [ax, az] = at('stove', Math.sin(a) * d * 8, Math.cos(a) * d * 6.4), k = .3 + rnd() * .6; part(ctx, 'ash', 'disc', i % 3 ? '#5c5260' : '#6a606c', ax, h + .03 + i * .0025, az, k * 1.5, .02, k, 'stone', a); } anvil(...at('stove', -6, -2.8), .9); }
    // 2 coal beside the bellows
    { for (const [dx, dz, k] of [[4.6, -5.4, 1], [3.6, -6.1, .8], [5.4, -6.2, .7]]) { const [x, z] = at('bellows', dx, dz), h = y(x, z); part(ctx, 'rocks', 'lump', C.dark, x, h + .3 * k, z, .8 * k, .6 * k, .7 * k, 'edged', dx); round(x, z, .6 * k); } const [x, z] = at('bellows', M.bellows.at[0], M.bellows.at[1] - 1.7); solid(x, z, 2.8, 1.8); }
    // 3 the rail on its posts
    { const r = L.by.ladle, h = r.y, z = r.c[1] + M.rail.z; for (const e of [-1, 1]) { const x = r.c[0] + e * (r.rx + .2); box('iron', C.dark, x, h + 3.2, z, .5, 6.4, .5, 0, 'edged'); } box('iron', C.brass, r.c[0], h + 6.3, z, r.rx * 2 + 1, .22, .3); }
    // 4 the yard: a round pool of blue water you can walk around, benches, a paved line to every door
    { const [x, z] = L.by.yard.c, h = L.by.yard.y; part(ctx, 'stone', 'disc', C.kerb, x, h + .1, z, 2.7, .3, 2.7, 'edged'); part(ctx, 'pool', 'disc', C.pool, x, h + .22, z, 2.35, .1, 2.35, 'light'); part(ctx, 'glow', 'halo', '#1f7fa8', x, h + .32, z, 10, 10, 1, 'halo', 0, 0, -Math.PI / 2); round(x, z, 2.8); for (const [a, b, r] of [[-5.4, -3.4, .8], [5.2, 3.2, .8], [5.4, -3.6, -.8]]) { box('wood', C.wood, x + a, h + .32, z + b, 2, .16, .55, r, 'edged'); round(x + a, z + b, .6); }
      for (const id of ['spill', 'hall', 'lift', 'barred']) { const p = L.paths.find(p => p.id === id), a = p.from === L.by.yard.i ? p.at(p.sa) : p.at(p.sb), dx = a.x - x, dz = a.z - z, l = Math.hypot(dx, dz); box('line', C.slab, x + dx / l * (l + 3.4) / 2, h + .012, z + dz / l * (l + 3.4) / 2, .5, .02, l - 3.8, Math.atan2(dx, dz)); }
      // the lift's frame at its head
      const g = L.gates.find(g => g.path.id === 'lift'); for (const e of [-1, 1]) box('iron', C.brass, g.x + g.nx * e * 3.1, h + 1.9, g.z + g.nz * e * 3.1, .3, 3.8, .3, 0, 'edged'); }
    // 5 rows of armor, each a little better than the last. The final stand is empty
    { const c = L.by.rejects.c, h = L.by.rejects.y, hung = L.by.rejects.def.groups[0].spots; for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) { const dx = 10 - i * 4, dz = -5.2 + row * 2.6 + (row > 1 ? .8 : 0) + (row > 0 ? .1 : 0), n = row * 6 + i; if (row === 3 && i === 5) { box('wood', C.wood, c[0] + dx, h + .12, c[1] + dz, 1.7, .24, 1.1, 0, 'edged'); box('wood', C.wood, c[0] + dx, h + 1.2, c[1] + dz - .1, .16, 2.4, .16); part(ctx, 'glow', 'halo', '#b8601c', c[0] + dx, h + .3, c[1] + dz, 4, 4, 1, 'halo', 0, 0, -Math.PI / 2); continue; } if (hung.some(([a, b]) => Math.hypot(a - dx, b - dz) < 1.4)) continue; const good = n / 23; armor(ctx, c[0] + dx, h, c[1] + dz, .62 + .16 * good, 2 + Math.round(good * 3), null, (1 - good) * Math.sin(n * 7) * .5, n % 2 ? C.iron : C.prop, (1 - good) * (n % 2 ? 1 : -1.4)); round(c[0] + dx, c[1] + dz, .5); } }
    // 6 the channel between two lanes, and a mold in each
    { const r = L.by.molds, [x, z] = r.c, h = r.y, w = M.flow.half; box('stone', '#3b2a3c', x, h + .028, z, w * 2, .02, r.rz * 2 - .4); for (const e of [-1, 1]) box('edge', C.edge, x + e * (w + .08), h + .04, z, .16, .06, r.rz * 2 - .4); for (const e of [-1, 1]) { const mx = x + e * 6.6, mz = z + e * -.5; box('stone', C.kerb, mx, h + .3, mz, 2.6, .6, 3.4, 0, 'edged'); box('stone', C.dark, mx, h + .62, mz, 1.9, .04, 2.7); solid(mx, mz, 2.6, 3.4); } part(ctx, 'glow', 'halo', '#d84a10', x, h + .8, z - r.rz + .2, 5, 5, 1, 'halo'); }
    // 7 a small bed, a cold lamp, drawings on the wall
    { const r = L.by.bed, [x, z] = r.c, h = r.y; box('wood', C.wood, x - 2.7, h + .28, z - 2.6, 1.5, .5, 2, 0, 'edged'); box('cloth', '#7d93b8', x - 2.7, h + .56, z - 2.3, 1.4, .14, 1.3, 0, 'edged'); box('cloth', '#d8cdb8', x - 2.7, h + .6, z - 3.3, .9, .18, .5, 0, 'edged'); solid(x - 2.7, z - 2.6, 1.5, 2); M.drawings.spots.forEach(([dx], i) => { const wz = z - r.rz + .3; box('paper', '#e8dcc0', x + dx, h + 1.45, wz, .95, .75, .04, 0, 'edged', [.05, -.07, .22][i]); box('ink', C.dark, x + dx, h + 1.42, wz + .03, .3, .36, .02); box('ink', '#d97a34', x + dx, h + 1.5, wz + .045, .18, .04, .02); }); box('iron', C.iron, x - 1.4, h + .5, z - 3.6, .3, 1, .3, 0, 'edged'); }
    // 8 the anvil he works at
    { box('stone', C.kerb, 0, .6, -15.4, 7, 1.2, 2.6, 0, 'edged'); part(ctx, 'glow', 'halo', '#ff6a1c', 0, 1.8, -13.9, 6, 4, 1, 'halo'); box('fire', C.hot, 0, 1, -14.05, 3, .7, .1, 0, 'light'); solid(0, -15.4, 7, 2.6); anvil(-6.5, -13.5, 1.5); for (const [x, z] of [[-14.8, -13.6], [13, 11], [-12, 13], [15.6, -10]]) { part(ctx, 'stone', 'pillar', C.wall, x, 1.5, z, .9, 3, .9, 'edged'); round(x, z, .95); } part(ctx, 'mark', 'ring', C.slab, 0, .05, -2, 4.4, 4.4, .02, 'stone', 0, 0, -Math.PI / 2); }
    // 9 chains at the corners of the lift
    { const r = L.by.drop, [x, z] = r.c; for (const a of [-1, 1]) for (const b of [-1, 1]) { const h = b > 0 ? 2.4 : 7; for (let i = 0; i < h * 2; i++) box('iron', i % 2 ? C.brass : C.dark, x + a * (r.rx + .5), i * .5, z + b * (r.rz + .5), i % 2 ? .3 : .12, .46, i % 2 ? .12 : .3); } }
    // 10 black footprints, out of the water and to the door
    { const p = at('quench', ...M.pool.at), g = L.gates.find(g => g.path.id === 'final'), dx = g.x - p[0], dz = g.z - p[1], l = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz); for (let i = 0; i < 9; i++) { const d = M.pool.r - .9 + i * 1.05; if (d > l - 1) break; const e = i % 2 ? .34 : -.34, x = p[0] + dx / l * d - dz / l * e, z = p[1] + dz / l * d + dx / l * e; box('soot', '#15101a', x, y(x, z) + .07, z, .42, .02, .8, yaw); } part(ctx, 'stone', 'ring', C.kerb, p[0], y(...p) + .06, p[1], M.pool.r, M.pool.r, 1.4, 'stone', 0, 0, -Math.PI / 2); }
    // 11 only a dark shape, until somebody lives there
    { const r = L.by.end; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283; part(ctx, 'stone', 'pillar', C.kerb, r.c[0] + Math.sin(a) * 13.7, r.y + 2, r.c[1] + Math.cos(a) * 13.7, .8, 4, .8, 'edged'); } armor(ctx, r.c[0] - 5, r.y, r.c[1] - 8, 1.6, 6, C.rim, .3); }
    // the key room
    { const [x, z] = L.by.vault.c, h = L.by.vault.y; for (let i = 0; i < 5; i++) box('iron', i % 2 ? C.brass : C.prop, x - 3 + i * 1.1, h + .25 + (i % 2) * .1, z - 3, .7, .5 + (i % 2) * .2, .5, i * .4, 'edged'); }
  },
};
