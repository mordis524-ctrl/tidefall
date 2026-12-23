// WHAT FILLS THE REDMOON COAST: rows of stalls, garden rooms, castle walls and towers, trees and rocks, and the small odd scenes.
// Everything here asks first: a piece that would stand on a road, a stair, a story spot or another piece is left out (`left`, see check.mjs).
import { PIECES } from './redmoonMade.js';
import { KEEP } from './redmoonKeep.js';

const roll = (a, b, n = 0) => { const s = Math.sin(a * 63.17 + b * 91.31 + n * 17.77) * 35791.379; return s - Math.floor(s); };
const oneOf = (list, r) => list[Math.min(list.length - 1, (r * list.length) | 0)], H = Math.PI / 2;
export const left = [];

// ways that stay open: [half width, points]
const LANES = [
  [1.9, [[-58, 57.5], [-48, 59.6], [-20, 59.8], [20, 59.6], [58, 59.6]]], [1.4, [[-59, 50], [-20, 50.4], [20, 50.4], [59, 50]]], [1.7, [[-46, 70], [-46, 59]]], [1.7, [[45, 69], [45, 59]]], [1.6, [[-41, 56], [-41, 60]]], [1.6, [[35, 55], [35, 60]]], [1.3, [[-10, 66.6], [-46, 66.2]]], [1.3, [[8, 66.2], [45, 66]]],
  [1.4, [[-59, 34.4], [59, 34.4]]], [1.3, [[-58, 16.6], [59, 16.6]]],
  [1.8, [[0, -8], [-26, -11.8], [-50, -12.4], [-58, -14]]], [1.8, [[4, -5], [16, -5.6], [40, -5.4], [57, -12]]], [1.5, [[-46, 3], [-44, -11]]], [1.5, [[37, 4], [38, -6]]], [1.5, [[-6, -12], [-30, -17.6]]], [1.5, [[4, -12], [14, -18.6], [30, -19]]], [1.5, [[-52, -13], [-52, -21]]], [1.5, [[54, -10], [54, -21]]],
  [1.9, [[-9.6, -47], [-11, -58], [-9, -70], [9, -70], [11, -58], [9.6, -47]]], [1.7, [[-11, -52], [-31, -56], [-32, -76], [-34, -97]]], [1.7, [[11, -56], [31, -57], [32, -76], [34, -97]]], [1.6, [[-46, -47], [-11, -47]]], [1.6, [[46, -47], [30, -47], [11, -46]]], [1.6, [[-20, -33], [0, -33], [20, -33]]],
  [1.4, [[50, -47], [53.5, -56]]], [1.4, [[-52, -46], [-52.5, -56]]], [1.4, [[-52, -31], [-52, -44], [-57, -47]]], [1.4, [[54, -31], [50, -40], [50, -47], [58, -47]]],
];
const ROUND = [[0, -41, 9.4], [1, 91.6, 4.4], [2, 54, 5.4], [20.5, 116, 4]];       // circles that stay empty: the ring in Bell Court, the first lamp, the well in the market, the boat

export function fill(put, L, all, blocksOf) {
  left.length = 0;
  const cell = 6, grid = new Map(), lines = [...L.stairs.map(s => [s.w / 2 + .25, s.pts]), ...(L.roads || []).map(r => [r.w / 2 + .2, r.pts]), ...L.bridges.map(b => [b.w / 2 + 1, [b.a, b.b]]), ...(L.brooks || []).map(b => [b.w / 2 + .1, b.pts])], ways = [...lines, ...LANES];
  const note = b => { const r = Math.hypot(b.w, b.d) / 2; for (let i = Math.floor((b.x - r - 2) / cell); i <= Math.floor((b.x + r + 2) / cell); i++) for (let j = Math.floor((b.z - r - 2) / cell); j <= Math.floor((b.z + r + 2) / cell); j++) { const k = i * 1000 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push({ ...b, c: Math.cos(b.yaw || 0), n: Math.sin(b.yaw || 0) }); } };
  for (const p of all) if (!p.ghost) blocksOf(p).forEach(note); for (const p of L.plots) for (const b of p.blocks || [{ x: p.x, z: p.z, w: p.w, d: p.d, yaw: p.yaw || 0 }]) note({ yaw: p.yaw || 0, ...b }); for (const s of L.solids) if (s.r) note({ x: s.x, z: s.z, w: s.r * 1.8, d: s.r * 1.8, yaw: 0 }); else note(s);
  const gap = (x, z) => { let m = 9; for (const b of grid.get(Math.floor(x / cell) * 1000 + Math.floor(z / cell)) || []) { const u = x - b.x, v = z - b.z, a = Math.abs(u * b.c - v * b.n) - b.w / 2, e = Math.abs(u * b.n + v * b.c) - b.d / 2; m = Math.min(m, a > 0 && e > 0 ? Math.hypot(a, e) : Math.max(a, e)); } return m; };
  const off = (x, z, P) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); m = Math.min(m, (x - a - (c - a) * t) ** 2 + (z - b - (d - b) * t) ** 2); } return Math.sqrt(m); };
  const doors = L.plots.filter(p => p.kind === 'house').map(p => { const q = p.d / 2 + 1.1; return [p.x + Math.sin(p.yaw || 0) * q, p.z + Math.cos(p.yaw || 0) * q]; });
  const spots = [...KEEP, ...doors, ...L.spots.map(s => s.at), ...(L.secrets || []).map(s => s.at)], wide = [...ROUND, ...L.camps.map(c => [...c.at, 8]), ...(L.bosses || []).map(b => [...b.at, b.r + 2.4]), ...(L.overlooks || []).map(o => [...o.at, o.r + .6]), [104, -118, 14]];
  // why a spot is taken: '' = free. room = how much air it needs; loose = also refuse gaps too narrow to walk through
  function taken(x, z, room = 0, loose = false, roads = ways, body = .95) {
    if (spots.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < (body + room) ** 2)) return 'story'; if (wide.some(([a, b, r]) => (a - x) ** 2 + (b - z) ** 2 < (r + room) ** 2)) return 'open ground';
    for (const [w, P] of roads) if (off(x, z, P) < w + room) return 'way'; const g = gap(x, z); return g < room + .02 || loose && g > .35 && g < 1.5 ? 'piece' : '';
  }
  // put it there if it fits, or up to `o.near` meters beside it. free = only real roads and stairs count, over = it may touch other pieces
  function set(id, x, z, o = {}) {
    if (o.ghost) return put(id, x, z, o);
    const { near = 1.8, ...rest } = o; for (let r = 0; r <= (o.quiet || o.over ? 0 : near); r += .6) for (let i = 0; i < (r ? 8 : 1); i++) { const a = i * .785, q = tryAt(id, x + Math.sin(a) * r, z + Math.cos(a) * r, rest); if (q) return q; }
    if (!o.quiet) left.push(`${id} ${x.toFixed(1)},${z.toFixed(1)} ${why}`); return null;
  }
  let why = '';
  function tryAt(id, x, z, o) {
    const p = { id, x, z, yaw: o.yaw || 0, s: o.s || 1 }, B = blocksOf(p);
    for (const b of B.length ? B : [{ x, z, w: .4, d: .4, yaw: 0 }]) { const c = Math.cos(b.yaw), n = Math.sin(b.yaw), I = Math.max(1, Math.ceil(b.w / .8)), J = Math.max(1, Math.ceil(b.d / .8)); for (let i = 0; i <= I; i++) for (let j = 0; j <= J; j++) { const u = (i / I - .5) * b.w, v = (j / J - .5) * b.d, no = taken(b.x + u * c + v * n, b.z - u * n + v * c, 0, o.loose, o.free ? lines : ways, o.slim ? .62 : .95); if (no && !(o.over && no === 'piece')) { why = no; return null; } } }
    const { loose, quiet, free, over, slim, ...rest } = o, q = put(id, +x.toFixed(2), +z.toFixed(2), rest); if (!q.ghost) B.forEach(note); return q;
  }
  const turned = (x, z, yaw, [u, v]) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)];

  // ---------- castle walls around the city ----------
  const stoneOf = { c: { stone: 'honey', cloth: 'wine', roof: 'terracotta' } };
  const wall = (x, z0, z1, floor) => { const n = Math.max(1, Math.round(Math.abs(z1 - z0) / 12)), l = (z1 - z0) / n; for (let i = 0; i < n; i++) set('wall_long', x, z0 + l * (i + .5), { yaw: x < 0 ? -H : H, y: floor - 3.4, s: [Math.abs(l) / 12, 1, 1], free: true, over: true, ...stoneOf }); };
  const tower = (x, z, floor, s = 1) => set('tower_round', x, z, { y: floor - 4, s, free: true, over: true, yaw: x < 0 ? .25 : -.25, ...stoneOf });
  for (const [x, runs, towers] of [
    [-63.3, [[88, 74, 3], [72, 62.6, 7], [49.4, 40, 7.6], [26.6, 14, 16], [14, -7.4, 19.6], [-20.6, -44, 21.6], [-44, -66, 25]], [[86, 3.4, .7], [73, 7, .85], [61.4, 7.4, .62], [50.6, 7.4, .62], [39.8, 13.4, .7], [27.4, 13.6, .62], [6, 19.5, .8], [-8.6, 21, .62], [-20.6, 21, .62], [-44, 24, .85], [-67, 26, 1]]],
    [64.6, [[84, 74, 3], [72, 58, 7], [46, 40, 8], [36, 14, 15.6], [14, -7, 19.6], [-17.6, -44, 21.6], [-44, -66, 25]], [[81.4, 4, .75], [71.6, 7, .85], [57.4, 7.4, .62], [46.6, 7.4, .62], [37.6, 13.4, .8], [12, 18.6, .8], [-5.4, 21, .62], [-18.6, 21, .62], [-44, 24, .85], [-67, 26, 1]]],
  ]) { for (const [z, f, s] of towers) tower(x + (x < 0 ? -.6 : .6) * s, z, f, s); for (const [a, b, f] of runs) wall(x, a, b, f); }
  for (const s of [-1, 1]) { tower(s * 47.4, -98.4, 34, .85); tower(s * 25.4, -99.4, 33.6, .85); const g = s * 33.8; set('gate_arch', g, -98.8, { y: 30, s: [1.02, 1, 1], free: true, over: true, ...stoneOf }); set('wall_long', s * 42.2, -98.8, { y: 28.6, s: [.62, 1, 1], free: true, over: true, ...stoneOf }); set('wall_long', s * 49, -82, { yaw: s * H, y: 28.6, s: [2.1, 1, 1], free: true, over: true, ...stoneOf }); set('wall_long', s * 55.6, -68.4, { y: 25, s: [1, 1, 1], free: true, over: true, ...stoneOf }); set('wall_long', s * 17.6, -98.8, { y: 28.6, free: true, over: true, ...stoneOf }); set('wall_long', s * 6, -98.8, { y: 28.6, free: true, over: true, ...stoneOf }); }
  // more houses where the hill was bare
  for (const [id, x, z, yaw, s] of [['house_low', -55.4, -38, H, 1], ['house_a', 45, -57.4, 0, 1], ['house_low', 45, -36.4, H, .95], ['house_low', 72.6, 57.6, -.3, 1.05], ['house_a', 77, 44.6, 0, .95], ['house_low', -39, -91, 0, 1], ['house_low', 40, -91.4, 0, 1]]) set(id, x, z, { yaw, s, c: undefined });

  for (const [x, z, yaw, s] of [[-158, -40, .3, 1.15], [-76.6, 27, .25, .95], [163, 46, -.35, 1.1], [120, -66, -.2, 1], [-160, 74, .3, 1], [-116, -84, .25, 1.05]]) set('mill', x, z, { yaw, s, moves: true });
  // ---------- Awning Market: rows of stalls with lanes between, awnings overhead ----------
  const CLOTH = ['wine', 'saffron', 'bay', 'wine'], stall = (kind, x, z, i) => { const yaw = (roll(x, z) - .5) * .1, c = { cloth: CLOTH[i % 4] }; if (/fruit|fish/.test(kind)) return set('market_stall_' + kind, x, z, { yaw, c }); const q = set(kind, x, z + .1, { yaw, c: { cloth: CLOTH[(i + 1) % 4] } }); if (q) set('awning', q.x, q.z - .2, { over: true, free: true, slim: true, near: 1, yaw, c, s: [.96, 1, 1.1] }); };
  [[-51.6, 'spices'], [-46, 'potter'], [-35, 'rugs'], [-26.6, 'spices'], [12.6, 'rugs'], [21.4, 'spices'], [29.6, 'potter'], [41, 'spices'], [47.2, 'rugs'], [53, 'potter']].forEach(([x, k], i) => stall(k, x, 54.6, i));
  [[34.6, 'fruit'], [40.2, 'spices'], [54.8, 'rugs'], [-21.4, 'spices'], [-40.8, 'potter'], [-56, 'fish']].forEach(([x, k], i) => stall(k, x, 63, i + 1));
  for (const [id, x, z, a] of [['parasol', -7.4, 53.4], ['tables', -5.6, 49.2], ['notice', -23, 67.6, .3], ['well', 50.4, 65.4], ['parasol', -52.6, 65.6], ['parasol', 57, 66], ['tables', 57, 54], ['banner_pole', -9.4, 51.6], ['banner_pole', 9.2, 48.6], ['banner_pole', 12, 67.8], ['banner_pole', 31.4, 57], ['banner_pole', -38, 57], ['brazier', -19.8, 53], ['brazier', 38.6, 57]]) set(id, x, z, { yaw: a || 0 });
  for (let i = 0; i < 26; i++) { const x = -57 + i * 4.55 + roll(i, 1); set(oneOf(['barrels', 'crates', 'sacks', 'baskets', 'cart', 'flower_tub', 'crates', 'baskets'], roll(i, 2)), x, 68 + roll(i, 3) * .4, { yaw: (roll(i, 4) - .5) * .7, quiet: true }); }
  for (let i = 0; i < 190; i++) set(oneOf(['baskets', 'sacks', 'crates', 'barrels', 'baskets', 'flower_tub'], roll(i, 5)), -58 + 116 * roll(i, 6), oneOf([52.4, 56.8, 64.6, 48.6, 62], roll(i, 7)) + roll(i, 8), { yaw: roll(i, 9) * 1.4 - .7, s: .9, quiet: true, loose: true });

  for (const [x, z, a, s] of [[-51.6, 57.6, 0, 1], [-35, 57.2, .05, 1.1], [-26.4, 57.2, -.05, 1], [12.4, 56.6, .06, 1], [21.4, 57.4, 0, 1.1], [29.8, 57, -.04, 1], [41, 57.4, 0, 1.1], [47.4, 57.2, .05, 1], [9.2, 60, .04, 1], [15.4, 60.6, 0, 1.1], [28, 60.8, .05, 1.1], [34.6, 60.4, 0, 1], [54.4, 61.2, 0, 1], [-34.6, 60.6, 0, 1.1], [-47, 61.8, .1, 1], [-7.4, 56, .3, 1], [40, 51, 0, 1.2], [-30, 51, 0, 1.2], [22, 51, 0, 1.2], [-52, 51, 0, 1.2]]) put('rug', x, z, { yaw: a, s, ghost: true, base: true, c: { cloth: oneOf(['wine', 'bay', 'saffron', 'wine'], roll(x, z, 41)) } });
  for (const [x, z, a] of [[-31, 58.6, .5], [-47, 57.4, -.4], [17, 58.4, -.45], [31.4, 62.6, .5], [44, 58.6, .4], [-24.4, 64.6, -.4], [8, 65.6, .2], [57, 50.4, .5]]) set('bunting', x, z, { yaw: a, free: true, slim: true, near: 2.4, over: true });

  // Upper Row: small tables, flags across the street
  for (const [x, z, a] of [[-26, 31, .2], [-4, 36.6, -.1], [24, 32, .3], [40, 35, -.2], [-46, 34, .15], [-30, 16, -.2], [-6, 14.6, .2], [26, 15.6, -.15], [44, 17, .2], [-50, 14.6, -.1]]) set('bunting', x, z, { yaw: a, free: true, slim: true, near: 2.4 });
  for (const [id, x, z] of [['parasol', -30, 37], ['parasol', -39, 36.8], ['parasol', 2, 37.6], ['tables', 27, 36.8], ['parasol', 44.6, 36.6], ['parasol', -24, 19], ['tables', -34, 18.8], ['parasol', 4, 18.8], ['parasol', 34, 19], ['tables', 56, 18]]) { const q = set(id, x, z, { near: 2.4 }); if (q) put('rug', q.x, q.z, { ghost: true, base: true, yaw: roll(x, z) * .4 - .2, c: { cloth: oneOf(['bay', 'wine', 'saffron'], roll(x, z, 2)) } }); }

  // ---------- a garden room: low walls with a way in on every side, green corners, something in the middle ----------
  function room(x, z, w, d, middle, { south = 'flower_wall', side = 'low_wall', corner = 'topiary', gap = 2.8 } = {}) {
    if (middle) set(middle, x, z);
    for (const s of [-1, 1]) { set(corner, x - w / 2, z + s * d / 2); set(corner, x + w / 2, z + s * d / 2);
      const l = (w - gap - 1.2) / 2, m = (d - gap - 1.2) / 2; for (const e of [-1, 1]) { set(s > 0 ? south : 'lamp_wall', x + e * (gap / 2 + l / 2), z + s * d / 2, { s: [l / 4.4, 1, 1] }); set(side, x + s * w / 2, z + e * (gap / 2 + m / 2), { yaw: H * s, s: [m / 4.4, 1, 1] }); } }
  }
  // ---------- Bell Court ----------
  room(-31, -38.6, 14, 10, 'statue_rope'); 
  room(-22, -65.4, 9.4, 9, 'statue_bell'); room(22, -66, 9.4, 9, 'statue_lamp'); room(-40, -78.4, 8.6, 9, 'well'); room(40, -78.4, 8.6, 9, 'statue_bell');
  for (const s of [-1, 1]) { for (const [x, z] of [[14.4, -51], [14, -62], [12, -73], [7.2, -30.4], [12.6, -36.4]]) set('banner_pole', s * x, z); set('brazier', s * 7.4, -75.4); set('brazier', s * 11.6, -39); set('flower_tub', s * 15, -75.2, { s: 1.2 }); set('topiary', s * 18.4, -75.4, { s: 1.15 }); set('tower_round', s * 25.6, -89, { s: 1.2, y: 30, c: { roof: 'terracotta', cloth: 'wine', stone: 'honey' } }); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .22, r = 11.4; set(i % 2 ? 'flower_wall' : 'lamp_wall', Math.sin(a) * r, -41 + Math.cos(a) * r, { yaw: a, s: [.82, 1, 1], quiet: true }); }
  for (const s of [-1, 1]) for (const [id, x, z] of [['bed', 15.4, -36.8], ['bed', 38.6, -43], ['pool', 22, -60.6], ['bed', 15.6, -69.6], ['bed_round', 41, -52.6], ['bed_round', 27.4, -71.6], ['bed', 26.8, -83.4], ['bed', 26.6, -34], ['bed_round', 24, -43.4], ['bed_round', 42.6, -36]]) set(id, s * x, z, { near: 2.4 });
  for (const [x0, z0, x1, z1] of [[-10.6, -46.8, -44, -46.8], [10.6, -46.6, 44, -46.8], [-10.4, -53, -31, -57], [10.8, -56.4, 31, -57], [-31.4, -60, -33.6, -95], [31.4, -60, 33.6, -95], [0, -66.6, 0, -71.4]]) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 6)), a = Math.atan2(x1 - x0, z1 - z0); for (let i = 0; i < n; i++) put('runner', x0 + (x1 - x0) * (i + .5) / n, z0 + (z1 - z0) * (i + .5) / n, { yaw: a, s: [1, 1, l / n / 6], ghost: true, base: true, c: { cloth: 'wine' } }); }
  for (const s of [-1, 1]) for (const [x, z, a] of [[14.6, -32.6, .3], [24, -49.6, 0], [19.4, -71.6, .2], [40, -70.6, -.3], [31, -91, 0]]) if (s < 0 || z !== -49.6) set('bunting', s * x, z, { yaw: s * a, free: true, slim: true, near: 2.4 });
  // the corners: a moon somebody clipped out of a hedge and tied down, seven bells for practice, a sundial that has only ever told the time by candle
  set('moon_topiary', -20.6, -50.3, { near: 3 }); set('bell_rack', -37.4, -54.4, { near: 3 }); set('moon_dial', 36, -51.4, { near: 3 }); set('moon_topiary', 28.2, -62.4, { near: 4, s: .82 }); set('bell_rack', 37.4, -86.4, { near: 4, s: .9 }); set('moon_dial', -27, -71.6, { near: 5, s: .85 });
  // ---------- the Hanging Gardens ----------
  for (const [w, P] of LANES.filter(([, P]) => P.every(([x, z]) => Math.abs(x) < 59 && z < 5 && (z > -34 && z > -31 || Math.abs(x) > 49)))) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(l / 3.1)); for (let q = 0; q < n; q++) { const x = a + (c - a) * (q + .5) / n, z = b + (d - b) * (q + .5) / n; if (off(x, z, L.stairs[0].pts) > 5.4 && L.inlays.every(e => Math.hypot(e.x - x, e.z - z) > e.r + .8) && lines.every(([e, P]) => off(x, z, P) > e + .4)) put('stepstones', x, z, { yaw: Math.atan2(c - a, d - b), s: [.92, 1, l / n / 3.3], ghost: true, base: true }); } }
  for (const [x, z, a] of [[-15.6, -16, .2], [17, -4.4, .2], [40, -12.8, -.2], [-40, -8, .3], [-24, -13.4, 0], [30.4, -15.6, .1]]) set('bunting', x, z, { yaw: a, slim: true, near: 2.4 });

  for (const [id, x, z] of [['bed', -8.6, .6], ['bed', 9.2, 2], ['pool', 25, -1.6], ['bed_round', 14.4, -9.4], ['bed', -17, 1.4], ['bed_round', -31, -8.6], ['pool', -45.4, -1.2], ['bed', -30, 1.6], ['bed', 43.4, 1.4], ['bed_round', 52.4, -4], ['bed', 16.4, -22.6], ['bed_round', 8.4, -21.6], ['bed_round', -8, -21.6], ['bed', -44.4, -20.4], ['bed', -47, -26.4], ['bed_round', 35.6, -20], ['bed_round', 49, -16.4], ['bed', -45.4, -37], ['bed', -45.4, -42.6], ['pool', 45, -50.6], ['bed', 46, -40.6], ['bed_round', -54, -55.6], ['bed_round', 55, -54]]) set(id, x, z, { near: 2.4 });

  room(45.6, -9.8, 8, 4.6, 'statue_lamp', { gap: 2.4 }); room(-36, -2.2, 9, 5.4, 'statue_bell', { gap: 2.4 }); room(-13.6, -4, 8, 6, 'well', { gap: 2.4 }); set('statue_bell', 10.4, -9.6);
  // ---------- the aqueduct: inlaid stars, tubs along the south wall, paper boats on the water, an arch at each end, somebody's fishing rod ----------
  { const b = L.bridges.find(q => q.id === 'aqueduct'), n = 6, w = (b.b[0] - b.a[0]) / n, y = b.ha + .02, up = { ghost: true, soft: 'aqueduct' };
    for (let i = 1; i < n; i++) put('deck_star', b.a[0] + w * i, b.a[1], { y, s: 1.12, yaw: i * .2, ...up });
    for (let i = 0; i < n; i++) for (const e of [.27, .73]) { const x = b.a[0] + w * (i + e); if (Math.abs(x - 101.6) < 3) continue; put('flower_tub', x, b.a[1] + 2.05, { y, s: .62, c: { flower: oneOf(['magenta', 'coral', 'lilac'], roll(x, 1)) }, ...up }); }
    for (let i = 0; i < 9; i++) put('paper_boat', b.a[0] + 5 + i * 7.3 + roll(i, 3) * 3, b.a[1] - 2.36, { y: b.ha + .16, s: 1, yaw: H + (roll(i, 4) - .5) * .7, ...up });
    for (const x of [b.a[0] + 1.6, b.b[0] - 1.4]) put('gate_arch', x, b.a[1] - .1, { y: b.ha, yaw: H, s: [.66, .66, .8], ...up, c: { stone: 'honey' } });
    put('fishing_perch', 101.6, b.a[1] + 1.95, { y, yaw: Math.PI, ...up }); put('cat', 103.1, b.a[1] + 1.9, { y, yaw: 2.6, moves: true, ghost: true }); }
  // ---------- the east rim: the dyers hang out their week, beehives, field walls along the road ----------
  set('dye_lines', 147.6, 26.4, { yaw: -.12, near: 3 }); set('dye_lines', 158.4, 62.6, { yaw: -.35, near: 4 }); set('dye_lines', 163.4, -4, { yaw: -.5, near: 4 }); set('bee_row', 133.2, 26.4, { yaw: .2, near: 3 }); set('bee_row', 146, 69, { yaw: -.2, near: 4 }); set('bee_row', 162, 9.4, { yaw: -.4, near: 4 }); set('wayshrine', 146.8, 15.6, { yaw: -.3, near: 3 });
  const fieldWall = (P, side, seed) => { let k = 0; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), nx = (d - b) / l * side, nz = -(c - a) / l * side; for (let t = 2.2; t < l - 1; t += 4.15, k++) { if (roll(k, seed) < .34) continue; const e = 3.7 + .35 * Math.sin(k * .9 + seed); set('dry_wall', a + (c - a) * t / l + nx * e, b + (d - b) * t / l + nz * e, { yaw: Math.atan2(-(d - b), c - a) + (roll(k, seed, 2) - .5) * .12, quiet: true }); } } };
  fieldWall([[134, 60], [136, 47], [142, 20], [139, 8]], 1, 1); fieldWall([[142, 14], [156, 4], [156, -22], [152, -36]], -1, 2); fieldWall([[-128, -92], [-90, -104], [-34, -108]], -1, 3); fieldWall([[34, -108], [92, -98]], 1, 4); fieldWall([[132, -92], [142, -130], [126, -168]], -1, 5);
  // ---------- small odd scenes, for whoever looks ----------
  const scene = (x, z, list) => { for (const [id, u, v, o = {}] of list) set(id, x + u, z + v, { free: true, ...o }); };
  scene(9.4, 80.6, [['barrels', 0, 0], ['cat', 0, -.1, { up: 1.86, ghost: true, moves: true, yaw: .4 }]]);                       // a cat on the top barrel
  scene(-25.6, -47.9, [['chess', 0, -2.4, { yaw: .2, near: 5 }]]); scene(78.6, -151, [['king', 0, 0, { ghost: true, s: .6 }]]);                 // a game with one piece missing, and where the piece went
  scene(-84, 55.4, [['lemon_tree', 0, 0, { s: 1.5 }], ['fishing_boat', .2, -.3, { up: 4.7, yaw: .5, s: .85, ghost: true }]]);      // a boat in a tree
  scene(108, 40, [['bathtub', 0, 0, { yaw: .4 }]]);                                                                           // somebody bathes in the gorge
  scene(27.6, -140.6, [['tea_ghosts', 0, 0]]);                                                                                 // tea for four, laid among the stones
  scene(24.7, 111.4, [['shoes', -1.6, 0, { yaw: -H, ghost: true }]]);                                                          // six shoes at the end of the pier
  scene(88, -14.7, [['kite', 0, 0, { y: 23.4, s: 1.2, ghost: true }]]);                                                         // a kite caught on the aqueduct
  scene(-163.6, -4.6, [['ladder_books', 0, 0, { yaw: .3 }], ['cat', 1.7, .5, { yaw: 2, ghost: true, moves: true }]]);              // a tower of books in the last row of vines
  scene(-96, 57, [['scarecrow', 0, 0]]); scene(-141, 58, [['scarecrow', 0, 0, { yaw: .3 }]]);
  scene(-26.6, -30.6, [['telescope', 0, 0, { near: 3 }]]); scene(-153, 92.6, [['umbrella_stand', 0, 0], ['parasol', -2.6, .4]]);     // umbrellas for a beach where it never rains
  scene(55.6, 31.4, [['instruments', 0, 0, { yaw: -.2 }], ['tables', -2.6, .6]]); scene(140, 10.6, [['snow_globe', -4.4, 0, { ghost: true, s: .8 }]]);
  scene(-24, -178, [['bathtub', 9, 4, { yaw: 1 }]]); scene(-52, 90.4, [['chess', 0, 0]]);
  scene(118.6, 57, [['notice', 0, 0, { yaw: -.3 }], ['shoes', 1.8, .4, { ghost: true }]]); scene(-126, -100, [['instruments', 0, 0], ['ladder_books', 2.6, -.4]]);

  // ---------- quiet corners all over the city: every few steps something small ----------
  const THINGS = {
    court: ['flower_tub', 'flower_wall', 'topiary', 'lamp_wall', 'brazier', 'topiary', 'flower_tub', 'bush'], garden: ['flower_tub', 'bush', 'topiary', 'bush_big', 'flower_wall', 'parasol', 'tables', 'bush', 'cypress'], street: ['barrels', 'crates', 'flower_tub', 'baskets', 'topiary', 'tables', 'sacks', 'flower_wall', 'cart'], quay: ['barrels', 'crates', 'sacks', 'barrels', 'baskets', 'cart', 'brazier'],
  };
  const scatter = (kind, x0, z0, x1, z1, step, room = 0) => { for (let x = x0; x <= x1; x += step) for (let z = z0; z <= z1; z += step) { const a = x + (roll(x, z, 1) - .5) * step * .8, b = z + (roll(x, z, 2) - .5) * step * .8; if (room && taken(a, b, room, true)) continue; const id = oneOf(THINGS[kind], roll(x, z, 3)); set(id, a, b, { yaw: /wall|tub|topi|cyp/.test(id) ? 0 : (roll(x, z, 4) - .5) * .9, s: .92 + .2 * roll(x, z, 5), quiet: true, loose: true }); } };
  scatter('court', -44, -95, 44, -31, 3.3); scatter('garden', -56, -34, 58, 3, 3.3); scatter('garden', -57, -65, -42, -33, 4); scatter('garden', 42, -65, 59, -33, 4); scatter('street', -57, 29, 58, 38, 3.4); scatter('street', -56, 13, 58, 20.6, 3.4); scatter('quay', -56, 78, 58, 95, 4.6);

  // ---------- the big walls of the hill: buttresses, niches with a lamp, ivy, drains, cellar doors ----------
  for (const [x0, x1, z, h, ghost] of [[-23, 23, -26.6, 21], [-45, -25, -29.4, 21], [25, 45, -29.4, 21], [-57.5, -41, -29.2, 21], [41, 59.5, -29.2, 21]]) for (let x = x0, i = 0; x <= x1; x += 3.3, i++) { const id = ['buttress', 'niche', 'buttress', 'drain', 'buttress', 'cellar_door', 'ivy'][(i + (x0 & 3)) % 7]; set(id, x, z + (id === 'ivy' ? -.6 : id === 'niche' ? -.3 : 0), { y: h, s: id === 'buttress' ? [1, h === 21 && z > -28 ? 1.35 : 1, 1] : 1, quiet: true }); }

  // ---------- lanterns along the country roads, left and right in turn, and farms with a light in the window ----------
  let side = 1; for (const r of L.roads || []) { if (r.patch) continue; let run = 6; for (let i = 1; i < r.pts.length; i++) { const [a, b] = r.pts[i - 1], [c, d] = r.pts[i], l = Math.hypot(c - a, d - b), nx = (d - b) / l, nz = -(c - a) / l; for (; run < l; run += 15) { const w = (r.w / 2 + .9) * side, x = a + (c - a) * run / l + nx * w, z = b + (d - b) * run / l + nz * w; if (L.bridges.some(e => off(x, z, [e.a, e.b]) < e.w / 2 + 2)) continue; if (set('road_lamp', x, z, { yaw: Math.atan2(nz * side, -nx * side), quiet: true, free: true })) side = -side; } run -= l; } }
  for (const [id, x, z, yaw, s] of [['house_low', -60, -118, .2, 1.15], ['house_a', 52, -122, -.2, .95], ['house_low', -14, -138, .3, 1.1], ['house_low', 100, -172, -.2, 1.2], ['house_b', -104, -96, .15, .95], ['house_low', -20, -112, -.2, 1], ['house_low', 124, -78, .2, 1.1], ['house_a', -158, 34.5, .1, 1], ['house_low', -76, -32, -.2, 1.1], ['house_low', 166, 16, -.4, 1.1], ['house_a', 130, 34, .2, .9]]) { if (set(id, x, z, { yaw, s, near: 5, c: undefined })) { set('cypress', x - 6, z + 1, { s: 1.1 }); set('hay', x + 6.4, z + 1.6, { quiet: true }); set('fence', x - 2.4, z + 6.4, { quiet: true }); set('fence', x + 3.6, z + 6.2, { quiet: true, yaw: .1 }); } }
  // ---------- the country around: cypresses, bushes, rocks, hay, fences ----------
  const wildAt = (x, z) => Math.abs(x) < 67 && z > -103;
  for (let x = -178; x <= 180; x += 9.5) for (let z = -200; z <= 88; z += 9.5) {
    const a = x + (roll(x, z, 21) - .5) * 8, b = z + (roll(x, z, 22) - .5) * 8; if (wildAt(a, b) || taken(a, b, 1.9)) continue; const q = roll(x, z, 23), moor = b < -62, west = a < 0, gorge = !moor && a > 66 && a < 124, s = .85 + .45 * roll(x, z, 24), yaw = roll(x, z, 25) * 6.28;
    const id = moor ? oneOf(['rock_a', 'rock_b', 'rock_c', 'bush', 'cypress', 'cypress', 'column_fallen', 'bush_big', 'rock_a', 'cypress'], q) : gorge ? oneOf(['rock_a', 'rock_c', 'bush', 'rock_b', 'bush_big', 'column_fallen', 'rock_a'], q) : west ? oneOf(['cypress', 'cypress', 'hay', 'bush', 'fence', 'bush_big', 'cypress', 'rock_a'], q) : oneOf(['cypress', 'bush_big', 'rock_c', 'cypress', 'bush', 'hay', 'rock_a', 'fence'], q);
    const flat = /cypress|bush|fence|hay/.test(id); if (!set(id, a, b, { yaw: flat ? (yaw - 3.14) * .12 : yaw, s, quiet: true })) continue; if (id === 'cypress') for (let i = 0, n = roll(x, z, 26) * 3 | 0; i < n; i++) set('cypress', a + 1.9 * (i + 1) * (roll(x, z, 27) > .5 ? 1 : -1), b + (roll(x, i, 28) - .5) * 1.6, { s: s * (.7 + .5 * roll(x, i, 29)), quiet: true });
  }
  const gx = z => 96 + 10 * Math.sin(z * .035 + .6), gw = z => 12.5 + 1.6 * Math.sin(z * .11) + 7.5 * Math.exp(-(((z - 18) / 15) ** 2));
  for (let z = -86; z < 86; z += 4.6) for (let u = -12.4; u <= 12.5; u += 4.9) { const x = gx(z) + u + (roll(z, u, 61) - .5) * 3, b = z + (roll(z, u, 62) - .5) * 3; if (taken(x, b, .9)) continue; const id = oneOf(['bush', 'rock_a', 'bush_big', 'column_fallen', 'rock_b', 'bush', 'rock_c', 'crates', 'bush', 'cypress'], roll(z, u, 63)); set(id, x, b, { yaw: (roll(z, u, 64) - .5) * 1.4, s: .6 + .4 * roll(z, u, 65), quiet: true, loose: true }); }
  for (let z = 82; z > -88; z -= 5.2) for (const s of [-1, 1]) { const w = gw(z) + 2.6 + roll(z, s, 66); if (roll(z, s, 67) < .72) put('ivy', +(gx(z) + s * w).toFixed(2), z, { yaw: -s * H + (roll(z, s, 68) - .5) * .5, s: [1.2, .9, 1], ghost: true, up: -.6 }); }
  // stones and ferns along the running water
  for (const b of L.brooks || []) for (let i = 1; i < b.pts.length; i++) for (const s of [-1, 1]) { const [a, c] = b.pts[i - 1], [d, e] = b.pts[i], l = Math.hypot(d - a, e - c), q = roll(a, c, s + 40); if (q > .72) continue; const w = b.w / 2 + .8 + .7 * roll(c, a, s), x = a + (d - a) * q + (e - c) / l * s * w, z = c + (e - c) * q - (d - a) / l * s * w; set(oneOf(['rock_a', 'bush', 'rock_b', 'rock_a', 'bush', 'rock_c'], roll(a, c, s + 50)), x, z, { yaw: roll(x, z, 5) * 1.6 - .8, s: .34 + .4 * roll(x, z, 6), quiet: true }); }
  // what the thieves and the bones sit around: a fire, a cart, crates, at the edge of every camp
  for (const [n, c] of L.camps.entries()) { const a = roll(n, 3) * 6.28, at = (u, r) => [c.at[0] + Math.sin(a + u) * r, c.at[1] + Math.cos(a + u) * r]; for (const [id, u, r, o] of [['brazier', 0, 8.6], ['cart', .55, 9.6], ['crates', 1, 8.9], ['barrels', 2.6, 9], ['sacks', 3, 9.2], ['banner_pole', 4.2, 9.4], ['column_fallen', 5, 10], ['hay', 3.7, 10]]) { const [x, z] = at(u, r); set(id, x, z, { yaw: roll(n, u) - .5, near: 1.2, quiet: true }); } }
  // the gorge: stepped cliffs along both sides
  for (let z = 82; z > -92; z -= 7.4) for (const s of [-1, 1]) { const w = gw(z) + 1.4, q = roll(z, s, 31); set('cliff', gx(z) + s * w, z, { yaw: s * -.55 + (q - .5) * .5, s: [.9 + .3 * q, .75 + .75 * roll(z, s, 32), 1], up: -.5, quiet: true }); }

}
