// DUNGEON MAPS IN GRAY: the still parts, built once with the zone. `mapFloor` = floors, steps, ways, kerbs, walls and lamps of any map
// (js/runs/mapLayout.js). `keepMapProps` = the big plain shapes that say what each room of the Drowned Keep is. Colors: js/data/mapLooks.js.
// Everything goes into the shared batches of js/kit/pieces.js, so a whole dungeon is a handful of draws.
import * as T from 'three';
import { part } from './pieces.js';
import { bankPieces } from './runKit.js';
import { keepPaving } from './keepPaving.js';
import { hemi, sun, toonOf, toonRamp } from '../core.js';
import { emberLight } from './emberLook.js';
import { coldAtmosphere } from './iceKit.js';
import { MAP_GRAY as C, MAP_LOOKS } from '../data/mapLooks.js';
import { near, nearLamp } from './keepNear.js';   // OPENCAM IN A DUNGEON

const mix = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k);
const toneOf = C => y => y < 0 ? mix(C.low, C.deep, Math.min(1, -y / 1.4)) : mix(C.low, C.high, Math.min(1, y / .7));
export function lamp(ctx, x, z, y, tall = 1.7, C = MAP_LOOKS.gray) {
  if (near && C === MAP_LOOKS.gray) return nearLamp(ctx, x, z, y, tall + .35, C);
  part(ctx, 'post', 'block', C.kerb, x, y + .12, z, .5, .24, .5, 'stone', .4); part(ctx, 'post', 'block', C.dark, x, y + tall / 2, z, .13, tall, .13, 'stone');
  part(ctx, 'lamp', 'block', C.lampCore, x, y + tall + .12, z, .26, .32, .26, 'light', .4); part(ctx, 'glow', 'halo', C.lamp, x, y + tall + .1, z + .2, 1.7, 1.7, 1, 'halo'); part(ctx, 'glow', 'halo', '#8a5a20', x, y + .06, z, 4.6, 4.6, 1, 'halo', 0, 0, -Math.PI / 2);
}
export const MAP_KIT = {
  // the light a zone's own ground used to bring along (a map leaves that ground out)
  mapLight(ctx, { kind }) {
    if (kind === 'ember') { emberLight(ctx.scene); hemi.intensity = 1.6; sun.intensity = 2.8; }
    if (kind === 'ice') { coldAtmosphere(ctx); hemi.color.set('#b4c6ff'); hemi.groundColor.set('#4a4f96'); hemi.intensity = 1.7; sun.color.set('#e6ecff'); sun.intensity = 2.3; }   // plain blocks need a little more than painted snow
  },
  mapFloor(ctx, { layout: L, skip = [], look = 'gray', art = null }) {   // art = who paints walls and kerbs instead of plain blocks (js/kit/keepArt.js)
    const C = MAP_LOOKS[look], tone = toneOf(C);   // look = the dungeon's own colors
    const pos = [], col = [], uv = [], idx = [], c = new T.Color(), rep = 1 / 13.8, v = (x, y, z, k = 1) => { c.copy(tone(y)).multiplyScalar(k); pos.push(x, y, z); col.push(c.r, c.g, c.b); uv.push(x * rep, -z * rep); return pos.length / 3 - 1; };
    // ---- rooms: a fan from the middle, cut fine enough for the steps to show ----
    for (const r of L.rooms) {
      if (skip.includes(r.id) || r.def.sand || r.def.glass) continue; const y = r.y + .02;
      const shape = new T.Shape(r.poly.map(([x, z]) => new T.Vector2(x, -z))), g = new T.ShapeGeometry(shape), p = g.attributes.position, base = pos.length / 3;
      for (let i = 0; i < p.count; i++) v(p.getX(i), y, -p.getY(i)); for (const i of g.index.array) idx.push(base + i);
    }
    // ---- raised ground: a flat top and a slope all around ----
    for (const r of L.rooms) for (const s of r.def.steps || []) {
      const cx = r.c[0] + s.at[0], cz = r.c[1] + s.at[1], rim = s.rim ?? .8, N = 28;
      const out = k => { const a = (k + .5) / N * 6.2832; if (s.round) return [Math.sin(a), Math.cos(a)]; const x = Math.sin(a), z = Math.cos(a), m = Math.max(Math.abs(x) / s.r[0], Math.abs(z) / s.r[1]); return [x / m / s.r[0], z / m / s.r[1]]; };
      let prev = null; const y = r.y + s.y + .03, rings = [[0, y - s.y], [.5, y - s.y / 2], [1, y]];
      const corner = s.round ? null : [[1, 1], [1, -1], [-1, -1], [-1, 1]];
      const line = f => { const a = s.r[0] - rim * f, b = s.r[1] - rim * f; return corner ? corner.map(([x, z]) => [cx + x * a, cz + z * b]) : Array.from({ length: N }, (_, k) => { const [x, z] = out(k); return [cx + x * a, cz + z * b]; }); };
      for (const [f, h] of rings) { const now = line(f).map(([x, z]) => v(x, h, z, f === .5 ? .82 : 1)); if (prev) now.forEach((q, k) => { const n = (k + 1) % now.length; idx.push(prev[k], prev[n], q, q, prev[n], now[n]); }); prev = now; }
      const m = v(cx, y, cz); prev.forEach((q, k) => idx.push(q, prev[(k + 1) % prev.length], m));
      const top = line(1); top.forEach(([x, z], k) => { const [a, b] = top[(k + 1) % top.length], l = Math.hypot(a - x, b - z); part(ctx, 'edge', 'block', C.edge, (x + a) / 2, y + .015, (z + b) / 2, l + .05, .03, .1, 'stone', Math.atan2(z - b, a - x)); });   // a light line around the top: this stays dry
    }
    // ---- ways: ribbons that follow the slope ----
    const clear = L.rooms.filter(r => r.def.glass), under = (x, z) => clear.some(r => L.inPoly(x, z, r.poly) && L.polyEdgeDist(x, z, r.poly) > .5);   // a way ends where clear ice begins
    for (const p of L.paths) {
      let prev = null; for (let s = 0; s <= p.length + .01; s += .5) {
        const q = p.at(Math.min(s, p.length)); if (clear.length && under(q.x, q.z)) { prev = null; continue; } const n = p.at(Math.min(s + .25, p.length)), b = p.at(Math.max(0, s - .25)), dx = n.x - b.x, dz = n.z - b.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l * p.w / 2, nz = dx / l * p.w / 2, y = p.heightAt(Math.min(s, p.length)) + .008;
        const a = v(q.x - nx, y, q.z - nz), c2 = v(q.x + nx, y, q.z + nz); if (prev) idx.push(prev[0], prev[1], a, a, prev[1], c2); prev = [a, c2];
      }
      p.polys.slice(p.seg.length).forEach((P, i) => { const e = p.seg[i + 1], y = p.heightAt(e.s) + .004, m = v(e.x0, y, e.z0), o = P.map(([x, z]) => v(x, p.heightAt(p.along(x, z)) + .004, z)); o.forEach((q, k) => idx.push(m, q, o[(k + 1) % o.length])); });
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const nor = new Float32Array(pos.length); { g.computeVertexNormals(); const a = g.attributes.normal; for (let i = 0; i < a.count; i++) { const s = a.getY(i) < 0 ? -1 : 1; nor.set([a.getX(i) * s, a.getY(i) * s, a.getZ(i) * s], i * 3); } } g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    const map = keepPaving().tex.clone(); map.needsUpdate = true;
    const m = new T.Mesh(g, new T.MeshToonMaterial({ map, vertexColors: true, gradientMap: toonRamp, side: T.DoubleSide })); m.receiveShadow = true; m.userData.part = 'floor'; ctx.scene.add(m);
    for (const r of L.rooms) if (r.def.sand) { const s = new T.Mesh(new T.ShapeGeometry(new T.Shape(r.poly.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2), toonOf(new T.MeshStandardMaterial({ color: C.sand }))); s.position.y = r.y + .02; s.receiveShadow = true; s.userData.part = 'floor'; ctx.scene.add(s); }
    // clear ice: a thin sheet you can look through
    for (const r of L.rooms) if (r.def.glass) { const s = new T.Mesh(new T.ShapeGeometry(new T.Shape(r.poly.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: C.glass, transparent: true, opacity: .5, depthWrite: false })); s.position.y = r.y + .02; s.renderOrder = -1; s.userData.part = 'floor'; s.userData.painted = true; ctx.scene.add(s); }
    // ---- edges: a kerb everywhere, a wall behind the rooms that have a roof in the story ----
    const polys = [...L.rooms.map(r => r.poly), ...L.paths.flatMap(p => p.polys)], straight = [...L.rooms.map(() => true), ...L.paths.flatMap(p => p.polys.map((_, i) => i < p.seg.length))];
    // the round joint of a bend only shows on its outer side: where it runs along a straight piece it would stick out of the kerb
    const bank = bankPieces(polys).filter(b => !polys.some((P, i) => i !== b.poly && L.inPoly(b.mx, b.mz, P) && L.polyEdgeDist(b.mx, b.mz, P) > .12)).filter(b => straight[b.poly] || !polys.some((P, i) => i !== b.poly && L.inPoly(b.mx - b.nx * .14, b.mz - b.nz * .14, P)));
    if (art) art(ctx, L, bank, skip); else bank.forEach((b, i) => {
      const r = L.rooms[b.poly], yaw = Math.atan2(b.z0 - b.z1, b.x1 - b.x0), y = ctx.heightAt(b.mx - b.nx * .4, b.mz - b.nz * .4); if (r && skip.includes(r.id)) return;
      part(ctx, 'side', 'block', C.side, b.mx + b.nx * .12, y - 1.55, b.mz + b.nz * .12, b.len + .3, 3.1, .5, 'stone', yaw);
      const walled = r?.def.walls || 0, far = b.nz < -.35, near = b.nz > .35, h = walled ? far ? walled : near ? .35 : r.def.sides || walled * .5 : .2;
      part(ctx, 'kerb', 'block', i % 2 ? C.kerb : C.wall, b.mx + b.nx * .22, y + h / 2 - .03, b.mz + b.nz * .22, b.len + .16, h, .44, walled && !near ? 'edged' : 'stone', yaw);
      if (walled && !near) part(ctx, 'kerb', 'block', C.wallTop, b.mx + b.nx * .22, y + h, b.mz + b.nz * .22, b.len + .2, .14, .6, 'stone', yaw);
    });
    // ---- lamps where the way goes on: both sides of every gate and every bend ----
    for (const p of L.paths) { if (p.secret) continue; const spots = [p.sa + .9, ...(p.gs != null ? [] : [p.sb - .9])]; for (let s = p.sa + 9; s < p.sb - 5; s += 9) if (p.seg.every(q => q.s < 1 || Math.abs(q.s - s) > 3)) spots.push(s);   // never in the crook of a bend
      for (const s of spots) { const q = p.at(s); for (const k of [-1, 1]) lamp(ctx, q.x - q.uz * k * (p.w / 2 + .2), q.z + q.ux * k * (p.w / 2 + .2), p.heightAt(s), 1.7, C); } }
  },

  keepMapProps(ctx, { layout: L, art = false }) {   // art = js/kit/keepArt.js brings its own bells, hands, coats, benches and windows
    const at = (id, x, z) => { const r = L.by[id]; return [r.c[0] + x, r.c[1] + z]; }, y = (x, z) => ctx.heightAt(x, z), M = L.map;
    const box = (name, color, x, h, z, a, b, c, yaw = 0, finish = 'stone', lean = 0) => part(ctx, name, 'block', color, x, h, z, a, b, c, finish, yaw, lean);
    const solid = (x, z, a, b) => ctx.boxes.push({ x0: x - a / 2, x1: x + a / 2, z0: z - b / 2, z1: z + b / 2 });
    // 1 dozens of small bells in the sand, tilted, all shapes the same
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (!art) for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()), [x, z] = at('beach', Math.sin(a) * d * 9, Math.cos(a) * d * 7), k = .14 + rnd() * .17; if (Math.hypot(x + 88.5, z - 95.5) < 2) continue; part(ctx, 'bells', 'cone', C.bell, x, k * .8, z, k, k * 1.9, k, 'edged', rnd() * 6, (rnd() - .5) * 1.1); part(ctx, 'bells', 'ball', C.kerb, x, k * .3, z, k * .5, k * .4, k * .5, 'stone'); }
    // the look-out stones
    for (const r of L.rooms) if (r.def.look && !r.def.look.bare) { const [x, z] = at(r.id, ...r.def.look.at), h = y(x, z); part(ctx, 'stone', 'disc', C.slab, x, h + .04, z, 1.15, .08, 1.15, 'stone'); part(ctx, 'mark', 'ring', C.look, x, h + .08, z, .82, .82, .3, 'light', 0, 0, -Math.PI / 2); part(ctx, 'mark', 'point', C.look, x, h + .09, z - .1, .2, .02, .42, 'light'); }
    // 2 a stone hand held out, palm up
    const palm = (x, z, k) => { const h = y(x, z); box('hand', C.prop, x, h + .5 * k, z + .1, .8 * k, 1 * k, .8 * k); box('hand', C.wallTop, x, h + 1.08 * k, z, 1.5 * k, .3 * k, 1.3 * k, 0, 'edged'); for (let i = 0; i < 4; i++) box('hand', C.wallTop, x + (i - 1.5) * .36 * k, h + 1.3 * k, z - .82 * k, .28 * k, .3 * k, .75 * k, 0, 'edged'); box('hand', C.wallTop, x + .92 * k, h + 1.26 * k, z + .1, .4 * k, .3 * k, .6 * k, .5, 'edged'); ctx.circles.push({ x, z, r: .75 * k }); };
    if (!art) palm(...at('toll', 9.2, -4.4), 1.5); if (!art) palm(...at('unpaid', ...M.coin.at.map((v, i) => v + (i ? 0 : 1.1))), .85);
    // 3 columns out at sea for the gunners, and stumps
    for (const q of L.perches) { part(ctx, 'stone', 'pillar', C.wall, q.x, q.y - 1.6, q.z, .72, 3.2, .72, 'edged'); part(ctx, 'stone', 'disc', art ? C.wallTop : C.step, q.x, q.y - .02, q.z, .85, .16, .85, 'stone'); if (art) { part(ctx, 'trim', 'disc', C.gold, q.x, q.y - .2, q.z, .8, .07, .8, 'stone'); for (let i = 0; i < 7; i++) part(ctx, 'moss', 'lump', i % 2 ? '#2f8f72' : '#74c583', q.x + Math.sin(i * .9 + q.x) * .78, q.y + .02, q.z + Math.cos(i * .9 + q.x) * .78, .24, .13, .2, 'stone', i); } }
    // the drowned chapel under clear water: its roof beside the beach, its lit windows beside the Causeway
    const chapel = (x, z, k, lit) => { const b = -2.6 * k - 1.5; box('ruin', C.wall, x, b, z, 5 * k, 3 * k, 8 * k); for (const e of [-1, 1]) box('ruin', e < 0 ? C.roof : C.wall, x + e * 1.35 * k, b + 2.1 * k, z, 3.5 * k, .3 * k, 8.4 * k, 0, 'stone', -e * .62); box('ruin', C.wall, x, b + 1.8 * k, z - 5 * k, 2.4 * k, 6 * k, 2.4 * k); part(ctx, 'ruin', 'cone', C.roof, x, b + 5.2 * k, z - 5 * k, 1.9 * k, 1.7 * k, 1.9 * k, 'stone', .78);
      for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { box('window', C.window, x + e * 2.52 * k, b + .3 * k, z + (i - 1.5) * 1.8 * k, .08, 1.5 * k, .7 * k, 0, 'light'); part(ctx, 'glow', 'halo', lit, x + e * 3.1 * k, b + 1.6 * k, z + (i - 1.5) * 1.8 * k, 3 * k, 3 * k, 1, 'halo', 0, 0, -Math.PI / 2); } };
    chapel(...at('beach', 1, -16.4), 1, '#e08a34'); chapel(...at('causeway', -11.5, -6), .8, '#e08a34'); chapel(...at('chapel', -19, 2), .55, '#a8621f');
    // the stair at the Causeway: treads, so low water shows a way down and not a slope
    { const p = L.paths.find(p => p.id === 'stair'); for (let s = p.sa + .5; s < p.sb - .3; s += .62) { const q = p.at(s), h = p.heightAt(s); box('tread', C.slab, q.x, h + .02, q.z, .16, .1, p.w - .5, Math.atan2(-q.uz, q.ux)); } }
    // 4 the Cross: a ring of stones, a fire, benches
    { const [x, z] = L.by.cross.c, h = y(x, z); if (!art) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; box('stone', C.kerb, x + Math.sin(a) * 1.15, h + .14, z + Math.cos(a) * 1.15, .55, .3, .4, a, 'edged'); } for (let i = 0; i < 3; i++) box('wood', C.wood, x, h + .2, z, 1.4, .18, .22, i * 1.05); part(ctx, 'fire', 'cone', '#ffb040', x, h + .6, z, .34, .9, .34, 'light'); part(ctx, 'fire', 'cone', '#fff0b0', x, h + .45, z, .18, .5, .18, 'light'); } part(ctx, 'glow', 'halo', C.lamp, x, h + .8, z + .4, 3.4, 3.4, 1, 'halo'); part(ctx, 'glow', 'halo', art ? '#5c3310' : '#9a5a1c', x, h + .07, z, 11, 11, 1, 'halo', 0, 0, -Math.PI / 2); ctx.circles.push({ x, z, r: 1.35 });
      for (const [a, b, r] of [[-3.6, 1.6, 1.2], [3.6, 1.6, -1.2]]) { if (!art) box('wood', C.wood, x + a, h + .32, z + b, 2, .16, .55, r, 'edged'); ctx.circles.push({ x: x + a, z: z + b, r: .6 }); }
      // a paved line to each door
      if (!art) for (const id of ['hall', 'final', 'barred', 'ladder', 'road', 'steps']) { const p = L.paths.find(p => p.id === id), a = p.from === L.by.cross.i ? p.at(p.sa) : p.at(p.sb), dx = a.x - x, dz = a.z - z, l = Math.hypot(dx, dz); box('line', id === 'final' ? C.dark : C.slab, x + dx / l * (l + 2.4) / 2, h + .012, z + dz / l * (l + 2.4) / 2, .5, .02, l - 2.8, Math.atan2(dx, dz)); } }
    // 5 a hundred coats on lines, a hundred pairs of boots, one small tag on each
    if (!art) { const c = L.by.drying.c, h = L.by.drying.y; for (let row = 0; row < 5; row++) { const z = c[1] - 5.2 + row * 2.6; for (const x of [-11.4, 11.4]) box('wood', C.dark, c[0] + x, h + .95, z, .12, 1.9, .12); box('wood', C.dark, c[0], h + 1.86, z, 22.8, .05, .05);
      for (let i = 0; i < 20; i++) { const x = c[0] - 10.6 + i * 1.115, cx = Math.abs(x - c[0]), tilt = ((i * 7 + row * 5) % 5 - 2) * .03; if (cx < 1.1 || (row === 4 && x < c[0] - 9.5)) continue; const k = .92 + (i * 13 + row * 7) % 5 * .04; box('coats', (i + row) % 3 ? C.cloth : C.wall, x, h + 1.28 * k, z, .62, 1.05 * k, .2, tilt, 'edged'); box('coats', C.dark, x, h + 1.28 * k, z + .11, .05, .9 * k, .02, tilt); box('tag', C.tag, x + .16, h + 1.5 * k, z + .12, .1, .13, .02, tilt, 'light'); for (const e of [-.13, .13]) box('boots', C.dark, x + e, h + .1, z + .3, .16, .2, .34, tilt); } } }
    // 6 the Lock: the two basins
    { const c = L.by.lock.c; for (const e of [-1, 1]) for (const z of [-5.5, 5.5]) { part(ctx, 'stone', 'pillar', C.wall, c[0] + e * 10, .8, c[1] + z, .5, 1.7, .5, 'edged'); ctx.circles.push({ x: c[0] + e * 10, z: c[1] + z, r: .55 }); } }
    // 7 the long table, laid for his whole crew. You can walk on it: it is the high ground
    { const z0 = -8, h = .78; box('wood', C.wood, 0, h - .02, z0, 12, .14, 2.5, 0, 'edged'); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const x = -5 + i * 1.25; part(ctx, 'plate', 'disc', C.prop, x, h + .07, z0 + e * .8, .24, .03, .24, 'stone'); part(ctx, 'plate', 'pillar', C.lamp, x + .36, h + .13, z0 + e * .74, .06, .16, .06, 'stone'); box('wood', C.kerb, x, .28, z0 + e * 2.35, .5, .5, .45, .1 * ((i * 3) % 3 - 1)); } box('wood', C.wood, 0, .5, z0 - 4.1, 1.5, .18, 1.1, 0, 'edged'); box('wood', C.wood, 0, 1.15, z0 - 4.65, 1.5, 1.5, .18, 0, 'edged'); for (const e of [-.66, .66]) { box('wood', C.dark, e, 1.05, z0 - 4.65, .2, 2.1, .24, 0, 'edged'); box('wood', C.dark, e, .28, z0 - 3.62, .16, .56, .16); } }
    // 8 the Chapel: benches, all facing one rope; tall windows with the sea behind them; the altar
    { const c = L.by.chapel.c, h = L.by.chapel.y; for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { const x = c[0] + e * 5, z = c[1] - .6 + i * 2.1; if (art) { solid(x, z + .1, 4.4, .7); continue; } box('wood', C.wood, x, h + .3, z, 4.4, .14, .55, 0, 'edged'); box('wood', C.wood, x, h + .55, z + .3, 4.4, .5, .1); solid(x, z + .1, 4.4, .7); }
      if (!art) for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const x = c[0] + e * 10.1, z = c[1] - 7 + i * 3.6; box('window', '#3fb8c8', x - e * .06, h + 1.55, z, .1, 2.1, 1.5, 0, 'light'); for (const f of [-.85, .85]) box('stone', C.kerb, x - e * .05, h + 1.55, z + f, .2, 2.4, .2); box('stone', C.wallTop, x - e * .05, h + 2.72, z, .24, .2, 1.95); part(ctx, 'glow', 'halo', '#1f7f94', x - e * 1.6, h + .06, z, 4.2, 4.2, 1, 'halo', 0, 0, -Math.PI / 2); } }
    // 10 each pile of coins on its own tile
    if (!art) for (const p of M.piles) { const [x, z] = at('unpaid', ...p), h = y(x, z); box('tile', C.dark, x, h + .015, z, 1.3, .03, 1.3); box('tile', C.slab, x, h + .03, z, 1.1, .03, 1.1); }
    // 11 the room behind the great door: only a dark shape, until somebody lives there
    { const r = L.by.end, [x, z] = r.c, a = r.rx - .9; for (const [dx, dz] of [[-a, -a], [-a / 3, -a], [a / 3, -a], [a, -a], [-a, -a / 3], [a, -a / 3], [-a, a / 3], [a, a / 3]]) { part(ctx, 'stone', 'pillar', C.kerb, x + dx, r.y + 2, z + dz, .8, 4, .8, 'edged'); ctx.circles.push({ x: x + dx, z: z + dz, r: .85 }); } if (!art) part(ctx, 'stone', 'disc', C.slab, x, r.y + .04, z, 3.4, .05, 3.4, 'stone'); if (!M.last?.boss) part(ctx, 'mark', 'ring', C.look, x, r.y + .08, z, 3, 3, .3, 'light', 0, 0, -Math.PI / 2); }
    // the crypt and the air pocket
    { const c = L.by.crypt.c, h = L.by.crypt.y; for (const [a, b] of [[-5.6, -2], [5.6, -2], [-5.6, 2.6], [5.6, 2.6]]) { if (!art) box('stone', C.wall, c[0] + a, h + .4, c[1] + b, 1.5, .8, 2.4, 0, 'edged'); solid(c[0] + a, c[1] + b, 1.5, 2.4); } }
    { const c = L.by.pocket.c, h = L.by.pocket.y; box('window', C.window, c[0] + .6, h + 1.7, c[1] - 4.7, 1.6, 2.4, .1, 0, 'light'); part(ctx, 'glow', 'halo', '#c97a2c', c[0] + .6, h + .08, c[1] - 2.6, 7, 7, 1, 'halo', 0, 0, -Math.PI / 2); }
  },
};
