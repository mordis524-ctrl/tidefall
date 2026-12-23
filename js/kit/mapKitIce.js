// THE ICE CAVERNS IN GRAY: the big plain shapes that say what each room is (?map=new). Still parts, built once with the zone into the shared
// batches of js/kit/pieces.js. Floors, walls and lamps: `mapFloor` in js/kit/mapKit.js. What moves: js/runs/iceLooks.js.
import { part } from './pieces.js';
import { MAP_LOOKS } from '../data/mapLooks.js';
const C = MAP_LOOKS.ice;

export const ICE_MAP_KIT = {
  iceMapProps(ctx, { layout: L }) {
    const at = (id, x, z) => { const r = L.by[id]; return [r.c[0] + x, r.c[1] + z]; }, y = (x, z) => ctx.heightAt(x, z), M = L.map;
    const box = (name, color, x, h, z, a, b, c, yaw = 0, finish = 'stone', lean = 0) => part(ctx, name, 'block', color, x, h, z, a, b, c, finish, yaw, lean);
    const solid = (x, z, a, b) => ctx.boxes.push({ x0: x - a / 2, x1: x + a / 2, z0: z - b / 2, z1: z + b / 2 }), round = (x, z, r) => ctx.circles.push({ x, z, r });
    // the landmark: one long dark shape far down in the water, lying a little differently every time
    const below = (x, z, k, turn, curl) => { const c = Math.cos(turn), s = Math.sin(turn), blob = (a, b, rx, rz, yaw = 0) => part(ctx, 'below', 'ball', C.shape, x + (a * c + b * s) * k, -6.2, z + (b * c - a * s) * k, rx * k, .35, rz * k, 'stone', turn + yaw);
      blob(0, 0, 4.2, 1.7); blob(-4.6, .5 * curl, 2.2, 1.35, .3 * curl); blob(-7.2, 1.6 * curl, 1.5, 1.3); blob(4.2, .9 * curl, 3, 1, -.4 * curl); blob(7.4, 2.6 * curl, 2.6, .7, -.8 * curl); blob(1.4, -2.4, 2.6, .55, .7); blob(-2, 2.6, 2.4, .5, -.8);
      part(ctx, 'glow', 'halo', '#1c5a9a', x, -5.7, z, 26 * k, 14 * k, 1, 'halo', 0, 0, -Math.PI / 2); };
    below(-87, 72, .8, 1.35, 1); below(-2, 76, 1.15, .35, -1); below(20, 20, .9, -.7, 1); below(-78, 4, .8, 1.7, -1); below(56, -20, 1, 1.4, 1); below(16, -24.5, .7, .1, -1);
    // the look-out stones
    for (const r of L.rooms) if (r.def.look && !r.def.look.bare) { const [x, z] = at(r.id, ...r.def.look.at), h = y(x, z), [a, b] = r.def.look.to, yaw = Math.atan2(a, b); part(ctx, 'stone', 'disc', C.slab, x, h + .04, z, 1.15, .08, 1.15, 'stone'); part(ctx, 'mark', 'ring', C.look, x, h + .08, z, .82, .82, .3, 'light', 0, 0, -Math.PI / 2); part(ctx, 'mark', 'point', C.look, x + Math.sin(yaw) * .1, h + .09, z + Math.cos(yaw) * .1, .2, .02, .42, 'light', yaw); }
    const spike = (x, z, k, h = y(x, z), c = C.ice) => part(ctx, 'ice', 'shard', c, x, h - .1, z, .5 * k, 1.9 * k, .5 * k, 'edged', x * 3 + z, ((x * 7 + z * 3) % 5 - 2) * .05);
    // 1 three sleds, all of them pointing out. Nobody on them
    const sled = (x, z, yaw, load) => { const h = y(x, z), s = Math.sin(yaw), c = Math.cos(yaw), b = (col, a, u, d, w, t, l) => box('wood', col, x + a * c + d * s, h + u, z - a * s + d * c, w, t, l, yaw, 'edged'); b(C.dark, -.7, .12, 0, .14, .2, 2.7); b(C.dark, .7, .12, 0, .14, .2, 2.7); b(C.wood, 0, .34, 0, 1.8, .16, 2.3); if (load) { b(C.prop, 0, .7, -.5, 1.2, .6, .9); b(C.cloth, 0, .55, .6, 1.1, .3, .8); } round(x, z, 1); };
    sled(...at('mouth', -4.4, 5), -Math.PI / 2 + .1, true); sled(...at('mouth', -.6, 5.6), -Math.PI / 2 - .12, false); sled(...at('mouth', 3.4, 4.8), -Math.PI / 2 + .05, true);
    for (const [a, b, k] of [[7.6, -4.6, 1.5], [-7.4, -4.6, 1.2], [4.6, -7, 1.1]]) spike(...at('mouth', a, b), k);
    // 2 pillars in the hall, out of his way
    for (const [a, b] of [[-9.6, 5.4], [9.4, 5.6]]) { const [x, z] = at('knocking', a, b), h = y(x, z); part(ctx, 'stone', 'pillar', C.wall, x, h + .8, z, .8, 1.6, .8, 'edged'); round(x, z, .85); }
    // 4 the camp: a fire, a kettle that still steams, three beds and one of them unmade
    { const [x, z] = L.by.kettle.c, h = L.by.kettle.y; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; box('stone', C.kerb, x + Math.sin(a) * 1.1, h + .14, z + Math.cos(a) * 1.1, .55, .3, .4, a, 'edged'); } part(ctx, 'fire', 'cone', '#ffb040', x, h + .45, z, .4, .7, .4, 'light'); part(ctx, 'fire', 'cone', '#fff0b0', x, h + .35, z, .2, .4, .2, 'light'); for (const e of [-.9, .9]) box('wood', C.wood, x + e, h + .8, z, .1, 1.6, .1); box('wood', C.wood, x, h + 1.58, z, 2, .09, .09); part(ctx, 'iron', 'ball', C.dark, x, h + 1.08, z, .42, .36, .42, 'edged'); part(ctx, 'glow', 'halo', '#cfe0ff', x, h + 1.9, z + .1, 1.5, 2.2, 1, 'halo'); part(ctx, 'glow', 'halo', '#9a5a1c', x, h + .07, z, 11, 11, 1, 'halo', 0, 0, -Math.PI / 2); round(x, z, 1.3);
      for (const [a, b, r, made] of [[-5.4, -4.2, .6, 1], [-.4, -6.4, 0, 1], [4.6, -5, -.5, 0]]) { box('wood', C.wood, x + a, h + .2, z + b, 1.2, .4, 2.3, r, 'edged'); box('cloth', made ? '#7a90c0' : '#c08a6a', x + a + (made ? 0 : .5), h + (made ? .46 : .3), z + b + .3, made ? 1.15 : 1.2, .14, made ? 1.6 : 1.1, r + (made ? 0 : .7), 'edged'); box('cloth', '#e8eefa', x + a, h + .48, z + b - .85, .8, .16, .4, r); round(x + a, z + b, .95); } }
    // 5 the Narrow: spikes along the walls and one small light in every gap
    { const r = L.by.narrow, H = r.hall; for (const b of r.def.bays) { const p = H.at(b.s), nx = -p.uz * b.side, nz = p.ux * b.side, d = r.def.half + b.d - .5; part(ctx, 'glow', 'halo', '#2f6fc4', p.x + nx * d, r.y + .06, p.z + nz * d, 4, 4, 1, 'halo', 0, 0, -Math.PI / 2); part(ctx, 'lamp', 'point', C.look, p.x + nx * (d + .1), r.y + .5, p.z + nz * (d + .1), .16, .34, .16, 'light'); } for (let s = 3; s < H.length - 2; s += 4.4) for (const e of [-1, 1]) { if (r.def.bays.some(b => b.side === e && Math.abs(b.s - s) < 2.8)) continue; const p = H.at(s); spike(p.x - p.uz * e * (r.def.half + .1), p.z + p.ux * e * (r.def.half + .1), .75, r.y); } }
    // 6 ice animals, each cut in two with one stroke. One stand is empty
    { const [cx, cz] = L.by.cuts.c, h = L.by.cuts.y, stand = (dx, dz) => { const x = cx + dx, z = cz + dz; part(ctx, 'stone', 'disc', C.kerb, x, h + .16, z, 1.35, .32, 1.35, 'edged'); part(ctx, 'stone', 'disc', C.wallTop, x, h + .33, z, 1.15, .04, 1.15, 'stone'); return [x, z]; };
      // low = what still stands, high = what slid off along one straight line and lies beside it
      const beast = (dx, dz, k, legs, up, name) => { const [x, z] = stand(dx, dz), b = h + .35; round(x, z, 1.3); if (legs === 4) for (const a of [-.5, .5]) for (const c of [-.25, .25]) box('ice', C.ice, x + a * k, b + .3 * k, z + c * k, .2 * k, .6 * k, .2 * k, 0, 'edged'); else for (const a of [-.3, .3]) box('ice', C.ice, x + a * k, b + .5 * k, z, .36 * k, 1 * k, .4 * k, 0, 'edged');
        const top = legs === 4 ? .75 : 1.25; box('ice', C.ice, x, b + top * k, z, (legs === 4 ? 1.5 : 1.05) * k, .4 * k, .65 * k, 0, 'edged'); box('cut', '#a9d4f0', x, b + (top + .22) * k, z, (legs === 4 ? 1.5 : 1.05) * k, .03, .65 * k, 0, 'light'); const fx = x + 1.5 * k, fz = z + .7 * k; round(fx, fz, .7 * k); box('ice', C.glass, fx, b - .05, fz, (legs === 4 ? 1.45 : 1) * k, .42 * k, .62 * k, .5, 'edged', .5); part(ctx, 'ice', 'ball', C.glass, fx + .7 * k, b + .05, fz + .1, .36 * k, .34 * k, .36 * k, 'edged'); for (const a of up) box('ice', C.glass, fx + .7 * k + a * .2, b + .45 * k, fz + .1, .09 * k, (name === 'elk' ? .9 : .32) * k, .09 * k, 0, 'edged', a * .5); };
      beast(-6, -1.6, 1.15, 4, [-.8, .8], 'bear'); beast(-2.6, -5.4, .9, 4, [-1, 1], 'wolf'); beast(3.2, -5.6, 1.1, 4, [-1.4, -.6, .6, 1.4], 'elk'); beast(5.6, .6, 1.5, 2, [], 'giant'); stand(...M.stand.at); part(ctx, 'glow', 'halo', '#2a68b8', cx + M.stand.at[0], h + .4, cz + M.stand.at[1], 4.4, 4.4, 1, 'halo', 0, 0, -Math.PI / 2); }
    // 7 the slope: stripes that run down it, one lane for every sled
    { const r = L.by.slope, [x, z] = r.c; for (const d of M.sleds.x) for (const e of [-1, 1]) box('line', C.slab, x + d + e * M.sleds.half, r.y + .035, z + 1.6, .1, .02, r.rz * 2 - 5); for (let i = 0; i < 7; i++) spike(x - 10.6 + i * 3.5, z - r.rz + .5, .8 + (i % 3) * .25, r.y); }
    // 8 the lake he fights on: lanterns at the rim, a cracked ring
    { for (const [a, b] of [[-14, -14], [14, -14], [-14, 14], [14, 14]]) { part(ctx, 'stone', 'pillar', C.wall, a, 1, b, .8, 2, .8, 'edged'); part(ctx, 'lamp', 'point', C.look, a, 2.5, b, .3, .5, .3, 'light'); part(ctx, 'glow', 'halo', '#2f7fd0', a, .08, b, 8, 8, 1, 'halo', 0, 0, -Math.PI / 2); round(a, b, .85); } part(ctx, 'mark', 'ring', C.slab, 0, .05, 0, 5, 5, .02, 'stone', 0, 0, -Math.PI / 2); }
    // 9 the stair: broad steps painted on, low pillars
    { const r = L.by.stair, [x, z] = r.c; for (let i = 0; i < 11; i++) box('line', i % 2 ? C.slab : C.kerb, x, r.y + .03, z + r.rz - 1.6 - i * 2, r.rx * 2 - 1.2, .02, .16); for (const [dx, dz] of [[-4.4, 5.4], [4.4, 1.6], [-4.4, -2.2], [4.4, -6]]) { part(ctx, 'stone', 'pillar', C.wall, x + dx, r.y + 1, z + dz, .75, 2, .75, 'edged'); round(x + dx, z + dz, .8); } }
    // 10 spears on the wall, sorted by size, all clean. One hook is empty
    { const r = L.by.rack, [x, z] = r.c, h = r.y; for (let i = 0; i < 9; i++) { const dx = -5.2 + i * 1.3, wz = z - Math.sqrt(Math.max(0, 1 - (dx / r.rx) ** 2)) * r.rz + .55, len = 2.6 - i * .17; box('wood', C.dark, x + dx, h + 1.5, wz - .06, .3, .12, .14); if (i === 5) continue; box('wood', C.wood, x + dx, h + .3 + len / 2, wz, .09, len, .09); part(ctx, 'ice', 'point', '#eafaff', x + dx, h + .5 + len, wz, .13, .36, .06, 'light'); } }
    // 11 only a dark shape, until somebody lives there
    { const r = L.by.end; for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 6.283; part(ctx, 'stone', 'pillar', C.kerb, r.c[0] + Math.sin(a) * 13.7, r.y + 2, r.c[1] + Math.cos(a) * 13.7, .8, 4, .8, 'edged'); } part(ctx, 'stone', 'disc', C.slab, r.c[0], r.y + .04, r.c[1], 3.4, .05, 3.4, 'stone'); }
    // the den and the room behind the wall
    for (const [a, b, k] of [[-3, -2, 1], [3, -2.2, 1.2], [3.2, 1.6, .8]]) spike(...at('den', a, b), k); for (const [a, b, k] of [[-2.4, -2.6, .9], [3, 2, .8]]) spike(...at('cache', a, b), k);
  },
};
