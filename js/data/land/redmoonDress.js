// WHAT STANDS WHERE on the Redmoon Coast: every house, stall, lamp, boat and flower pot, as data. No three.js here.
// put(id, x, z, {yaw, s, y, up, c}) places a piece of the kit (js/data/land/redmoonPieces.js). s = size (a number or [x, y, z]),
// y = true height (left out: the ground there), up = meters above that, c = colors by palette name, ghost = nobody bumps into it.
import { PIECES } from './redmoonMade.js';
import { fill } from './redmoonFill.js';

const roll = (a, b, n = 0) => { const s = Math.sin(a * 91.7 + b * 47.3 + n * 131.9) * 24634.6345; return s - Math.floor(s); };
const oneOf = (list, r) => list[Math.min(list.length - 1, (r * list.length) | 0)];
export const colors = (x, z) => ({
  roof: oneOf(['terracotta', 'terracotta', 'rosewine', 'terracotta', 'honey', 'rosewine'], roll(x, z, 1)), shutter: oneOf(['teal', 'plum', 'moss'], roll(x, z, 2)), stone: oneOf(['honey', 'honey', 'rose', 'cream'], roll(x, z, 3)),
  flower: oneOf(['magenta', 'magenta', 'magenta', 'coral', 'lilac'], roll(x, z, 4)), cloth: oneOf(['wine', 'wine', 'wine', 'saffron', 'bay'], roll(x, z, 5)),
});
// A row of houses along a wall: pieces side by side until the stretch is full, the rest shared out as size and small gaps.
export function houseRow(id, wall, [x0, x1], gaps, kinds) {
  const out = [], spans = [[x0, x0], ...gaps, [x1, x1]].sort((a, b) => a[0] - b[0]); let n = 0;
  for (let s = 1; s < spans.length; s++) {
    const from = spans[s - 1][1], room = spans[s][0] - from, pick = []; let sum = 0;
    for (let guard = 0; guard < 12; guard++) { const k = kinds[(n + (roll(id, s, guard) * 2 | 0)) % kinds.length], w = PIECES[k].size[0] * .97; if (sum + w > room * 1.06) { const small = kinds.find(q => sum + PIECES[q].size[0] * .97 <= room * 1.06); if (!small || pick.at(-1) === small && kinds.length > 2 && room - sum < 4) break; pick.push(small); sum += PIECES[small].size[0] * .97; } else { pick.push(k); sum += w; } n++; }
    if (!pick.length) continue; const size = Math.min(1.12, Math.max(.94, room / sum)), gap = Math.max(0, room - sum * size) / pick.length; let x = from + gap / 2;
    for (const k of pick) { const w = PIECES[k].size[0] * .97 * size, d = PIECES[k].size[2] * size, z = wall + .35 + d / 2 + roll(id, x, 7) * .5; out.push({ id: `${id}.${out.length + 1}`, kind: 'house', piece: k, x: +(x + w / 2).toFixed(2), z: +z.toFixed(2), yaw: 0, w: +w.toFixed(2), d: +d.toFixed(2), s: +size.toFixed(3), h: +(PIECES[k].size[1] * size).toFixed(2), back: { x: +(x + w / 2).toFixed(2), z: +(wall + d * .28).toFixed(2), w: +(w + gap + .1).toFixed(2), d: +(d * .62).toFixed(2), yaw: 0 } }); x += w + gap; }
  }
  return out;
}
// the blocks of a placed piece, in the world
export function blocksOf(p) {
  const info = PIECES[p.piece || p.id]; if (!info?.blocks || p.ghost) return []; const s = Array.isArray(p.s) ? p.s : [p.s || 1, 1, p.s || 1], c = Math.cos(p.yaw || 0), n = Math.sin(p.yaw || 0);
  return info.blocks.map(([x, z, w, d]) => ({ x: p.x + x * s[0] * c + z * s[2] * n, z: p.z - x * s[0] * n + z * s[2] * c, w: w * s[0], d: d * s[2], yaw: p.yaw || 0 }));
}
export function lightsOf(p) {
  if (p.lamp) return [];                                     // lamp boats have their own light (js/land/extras.js)
  const s = Array.isArray(p.s) ? p.s : [p.s || 1, p.s || 1, p.s || 1], c = Math.cos(p.yaw || 0), n = Math.sin(p.yaw || 0);
  return (PIECES[p.piece || p.id]?.lights || []).map(([x, y, z, col, r]) => ({ x: p.x + x * s[0] * c + z * s[2] * n, y: y * s[1], z: p.z - x * s[0] * n + z * s[2] * c, color: col, r: p.glow || r, of: p }));
}

// THE RED ROPE along the west side of the Lantern Steps: a post every few meters. On the stairs it hangs at hip height. On the level
// streets two stretches of three lie slack on the stones, so people can cross. [{x, z, low}], low = the stretch after this post lies down.
export function redRope(street, side = 4.05) {
  const out = []; let n = 0;
  for (let i = 1; i < street.length; i++) {
    const [a, b, h] = street[i - 1], [c, d, g] = street[i], l = Math.hypot(c - a, d - b), climbs = Math.abs(g - h) > .5, k = Math.max(1, Math.round(l / 3)), nx = (d - b) / l, nz = -(c - a) / l;
    for (let q = i === 1 ? 0 : 1; q <= k; q++) {
      const t = q / k; let x = a + (c - a) * t + nx * side, z = b + (d - b) * t + nz * side;
      if (q === k && i < street.length - 1) { const [e, f] = street[i + 1], m = Math.hypot(e - c, f - d); x = c + (nx + (f - d) / m) / 2 * side; z = d + (nz - (e - c) / m) / 2 * side; }
      if (out.length && Math.hypot(out.at(-1).x - x, out.at(-1).z - z) < 1.4) continue;
      out.push({ x: +x.toFixed(2), z: +z.toFixed(2), low: !climbs && ++n % 3 !== 1 });
    }
  }
  return out;
}
export function dress(L) {
  const all = [], put = (id, x, z, o = {}) => { all.push({ id, x, z, yaw: 0, s: 1, c: colors(x, z), ...o }); return all.at(-1); };
  const at = (p, x, z) => { const s = Array.isArray(p.s) ? p.s[0] : p.s || 1, c = Math.cos(p.yaw || 0), n = Math.sin(p.yaw || 0); return [p.x + (x * c + z * n) * s, p.z + (z * c - x * n) * s]; };
  const GOODS = ['goods_books', 'goods_bottles', 'goods_bread', 'goods_cloth', 'goods_fish', 'goods_fruit', 'goods_lanterns', 'goods_shells'];

  // ---------- houses, and what lies on the shop counters ----------
  for (const p of L.plots) if (p.piece) {
    const h = put(p.piece, p.x, p.z, { yaw: p.yaw, s: p.s || 1, plot: p.id, ...(p.c ? { c: { ...colors(p.x, p.z), ...p.c } } : {}), ghost: true });      // walking: the plot itself knows its blocks
    const slots = PIECES[p.piece].slots, first = roll(p.x, p.z, 9) * GOODS.length | 0;
    slots?.forEach(([x, y, z], i) => { const [u, v] = at(h, x, z); put(GOODS[(first + (i >> 1)) % GOODS.length], u, v, { yaw: h.yaw + roll(i, p.x) * .6 - .3, up: y * h.s, s: .95, ghost: true, c: { cloth: oneOf(['wine', 'bay', 'saffron'], roll(i, p.x, 3)) } }); });
  }

  // ---------- the Lantern Steps and the alleys: real steps, cut to the length and rise of every flight ----------
  for (const w of L.stairs) { if (w.kind === 'ramp' || w.id === 'palaceSteps') continue; let n = 0;
    for (let i = 1; i < w.pts.length; i++) {
      const [a, b, h] = w.pts[i - 1], [c, d, g] = w.pts[i], rise = Math.abs(g - h), long = Math.hypot(c - a, d - b); if (rise < 1) continue;
      const k = Math.max(1, Math.round(rise / 1.5)), up = g > h ? 1 : -1, yaw = Math.atan2(-(c - a) * up, -(d - b) * up), wide = w.w > 6;
      for (let q = 0; q < k; q++) { const t = (q + .5) / k; put(wide ? (n++ % 2 ? 'stair_run_b' : 'stair_run') : 'stair_side', a + (c - a) * t, b + (d - b) * t, { yaw, y: Math.min(h, g) + rise * (up > 0 ? q : k - 1 - q) / k, s: [w.w / (wide ? 9 : 3), rise / k / 1.5, long / k / 6 * 1.004], ghost: true, c: { flower: 'magenta' }, base: true }); }
    }
  }
  put('brass_line', -1, 69.35, { y: 7.02, s: 1.02, ghost: true });
  put('long_table', -1, 69.35, { y: 7, late: true });            // supper, main 6: across the line, half of it down the steps. late = only there once the story says so (redmoonChanges.js)

  L.rope.forEach((p, i) => { const q = L.rope[Math.min(L.rope.length - 1, i + 1)], o = L.rope[Math.max(0, i - 1)]; put('rope_post', p.x, p.z, { yaw: Math.atan2(-(q.z - o.z), q.x - o.x), ghost: true }); });
  // the lamps of the dead: small boats, all pointing out to sea
  for (let i = 0; i < 460; i++) {
    const t = roll(i, 2), x = -150 + 330 * roll(i, 1) + 14 * Math.sin(i), z = 108 + 250 * t * t + 9 * Math.sin(x * .05);
    if ((x > 13 && x < 28 && z < 124) || (x > -34 && x < -16 && z < 113) || (x > 48 && x < 68 && z < 126) || Math.hypot(x - 90, z - 118) < 21) continue;
    put('lamp_boat', +x.toFixed(1), +z.toFixed(1), { y: -.03, yaw: -Math.PI / 2 + (roll(i, 3) - .5) * .5, s: 1.25 + .5 * roll(i, 4), ghost: true, lamp: true });
  }

  // ---------- Harbor Row ----------
  for (let x = -57.5; x < 60; x += 6) if (!(x > -46 && x < -32) && !(x > -33 && x < -17) && !(x > 14 && x < 27)) put('quay_wall', x, 97, { y: 1.03, ghost: true });
  for (const x of [-48, -30.2]) put('quay_wall', x, 97, { y: 1.03, s: [.72, 1, 1], ghost: true });
  put('city_gate', 1.2, 88.4, { y: 1, c: { cloth: 'wine' }, soft: 'gate' });
  put('monster_door', -39, 87.2, { y: -1.25 });
  put('harbor_crane', 38, 92.5, { yaw: -.5 }); put('net_pile', 28.5, 92.8, { yaw: .3 }); put('crates_and_fish', 35.6, 87.2, { yaw: .4 }); put('crates_and_fish', -20.5, 92.5, { yaw: -.3 }); put('net_pile', -51, 93, { yaw: -.4 }); put('crates_and_fish', 13.4, 91.5, { yaw: .1 });
  for (const [x, z] of [[17.6, 101], [17.6, 109], [17.6, 117.4], [23.4, 103], [23.4, 119.2], [-29.4, 101], [-29.4, 107.6], [-20.6, 101], [-20.6, 107.6]]) put('pier_post', x, z, { y: 1, yaw: x === 17.6 || x === -29.4 ? Math.PI : 0, ghost: true });
  for (const [x, z, a] of [[27.6, 112, 1.45], [13.6, 104.5, -1.75], [-34, 104.6, 1.7], [-16.4, 103, -1.4], [40, 103.4, .2], [48.4, 111, 1.9], [-54, 102.6, -.15], [7, 101.2, .1]]) put('fishing_boat', x, z, { yaw: a, y: 0, ghost: true, moves: true });
  put('tall_ship', -66, 131, { yaw: .35, y: 0, s: 1.1, ghost: true, moves: true }); put('tall_ship', 108, 139, { yaw: -2.7, y: 0, s: 1, ghost: true, moves: true, c: { cloth: 'bay' } });
  // the Tower Nobody Finished on its island, and Mrs. Sill's hut at its door
  put('tower_unfinished', 92, 118, { y: 1.05, ghost: true, moves: true }); put('underhill_hut', 86.4, 129.1, { yaw: .3, y: 1.06, moves: true });
  for (const [x, z] of [[66.6, 111.2], [74.4, 113.2], [71, 118.2]]) put('pier_post', x, z, { y: 1, yaw: z > 116 ? 1.7 : -1.4, ghost: true });
  put('breakwater_end', 60.4, 119, { y: 1, s: 1.05, yaw: -Math.PI / 2 });
  put('street_lamp', -8.6, 91); put('street_lamp', 11.6, 91, { yaw: Math.PI }); put('street_lamp', -56, 88); put('street_lamp', 54.6, 90, { yaw: Math.PI }); put('street_lamp', 33, 81.6); put('street_lamp', -22.6, 83); put('street_lamp', 18.2, 97.6, { yaw: Math.PI }); put('street_lamp', 18.1, 113, { ghost: true }); put('street_lamp', -29.2, 96.8);
  for (const [x, z, a] of [[24, 86, .2], [-15, 86, -.1], [52, 84, .4]]) put('bench', x, z, { yaw: a }); for (const x of [-10.4, 13]) put('planter', x, 84.4);

  // ---------- Awning Market ----------
  const market = [[9, 62.5, 'fruit'], [15.2, 63.4, 'fish'], [21.6, 62.6, 'fruit'], [28, 63.6, 'fruit'], [48.4, 60.6, 'fish'], [-28, 62.4, 'fruit'], [-34.6, 63.2, 'fish'], [-50, 61.6, 'fruit']];
  for (const [x, z, k] of market) put('market_stall_' + k, x, z, { yaw: (roll(x, z) - .5) * .24 });
  put('market_stall_fish', -50, 88.6, { yaw: .1 }); put('market_stall_fish', 30.6, 89.2, { yaw: -.12 });
  put('fountain', 2, 54, { s: 1.45, c: { shutter: 'teal', flower: 'magenta' } });
  for (const [x, z, t] of [[-6.4, 68, 0], [6.4, 67.6, Math.PI], [-21.6, 57.4, 0], [-8.6, 57.6, Math.PI], [32, 57, 0], [55, 63.4, Math.PI], [-56, 57.6, 0], [18.4, 55, 0], [-43.6, 65, 0]]) put('street_lamp', x, z, { yaw: t });
  for (const [x, z, a] of [[14, 56.2, .1], [26, 57, -.2], [-30, 55.6, 0], [41, 65, .2]]) put('bench', x, z, { yaw: a }); for (const [x, z] of [[-23.6, 55.6], [-7.4, 54.6], [20, 66.4], [-25, 66.4], [52, 67.2], [-54, 67.4]]) put('planter', x, z);
  put('crates_and_fish', 11.8, 65.6, { yaw: .5 }); put('crates_and_fish', 45, 62.4, { yaw: -.4 });

  put('forty_cups', 5.6, 48.4, { late: true });                // after main 5: the first Bellwarden's forty cups, and people use them
  // ---------- Upper Row ----------
  put('frayed_rope', 10.1, 32.3, { late: true, yaw: -.05 });      // main 6: one strand of three is cut
  for (const [x, z, t] of [[8, 31.4, 0], [19.4, 31.6, Math.PI], [-10, 37.4, Math.PI], [-20.6, 37.2, 0], [30, 36.4, 0], [-46, 35.6, 0], [54, 36.8, Math.PI], [8.4, 14.8, 0], [19.4, 14.8, Math.PI], [-12, 19.4, 0], [30.6, 18.6, 0], [-38, 19, Math.PI], [52, 18.8, Math.PI], [-54, 18.6, 0]]) put('street_lamp', x, z, { yaw: t });
  for (const [x, z, a] of [[-27, 37.4, .1], [24, 36.8, -.1], [42, 36.4, .15], [-5, 19.8, 0], [24, 18.6, .1], [-26, 20, 0]]) put('bench', x, z, { yaw: a }); for (const [x, z] of [[-50, 37], [-32.8, 37.6], [0, 37.8], [36, 37], [48.4, 36.6], [-46, 19.6], [1, 20], [41, 19], [26.6, 18.4]]) put('planter', x, z);

  // ---------- the Hanging Gardens ----------
  put('fountain', 24, -12, { s: 1.7, c: { shutter: 'teal', flower: 'lilac' } }); put('fountain', -24, -7.4, { s: 1.35, c: { shutter: 'plum', flower: 'coral' } });
  for (const [x, z, a, f] of [[24, -3.6, 0, 'magenta'], [16, -12, Math.PI / 2, 'coral'], [32.4, -12, Math.PI / 2, 'lilac'], [-24, .6, 0, 'magenta'], [-46, .8, 0, 'coral'], [37, 2, 0, 'magenta'], [55.6, -12, Math.PI / 2, 'magenta'], [-54, -14, Math.PI / 2, 'magenta'], [-52, -18.4, 0, 'lilac'], [54, -18.4, 0, 'lilac']]) put('flower_arch', x, z, { yaw: a, s: x === 55.6 || x === -54 ? 1.3 : 1, c: { flower: f, stone: 'cream' } });
  for (const [x, z, t] of [[-6.4, -7, 0], [6.4, -7, Math.PI], [6, 1.6, 0], [18, .4, 0], [34, -18.4, 0], [-18, -14.6, 0], [-40, -4, 0], [47, -13.4, 0], [-37, -17.2, 0]]) put('street_lamp', x, z, { yaw: t });
  for (const [x, z, a] of [[18.4, -17.4, .6], [29.6, -17.2, -.6], [-29.6, -4, 1.2], [-18.6, -4.2, -1.2], [44, -3, .1], [-45.6, -10, 0]]) put('bench', x, z, { yaw: a }); for (const [x, z] of [[-7, -12.6], [7, -12.6], [12, -5.4], [36.4, -8.4], [-13, 1.6], [-32, .6], [49, -4.6], [-49, -5.4]]) put('planter', x, z);

  // ---------- Bell Court ----------
  put('carving', 23, -53.4, { c: { stone: 'honey' } }); put('old_well', -14.4, -44.2, { yaw: -.75, c: { stone: 'honey' } });      // the night of the flood in stone; the well the moon's rope goes down into
  for (const id of ['palace_center', 'palace_west', 'palace_east', 'palace_steps']) put(id, 0, -80, { y: 30, ghost: true, c: { roof: 'terracotta', cloth: 'wine', stone: 'honey' }, moves: id === 'palace_center' });
  put('bell_tower', 0, -58, { y: 30, ghost: true, moves: true, c: { roof: 'terracotta', cloth: 'wine', stone: 'honey' } });
  for (const [x, z, t] of [[-6.6, -31.6, 0], [6.6, -31.6, Math.PI], [-12, -47.6, 0], [12, -47.6, Math.PI], [-30, -36, 0], [-31, -56, 0], [-13.4, -70, 0], [13.4, -70, Math.PI], [-31, -84, 0], [31, -84, Math.PI]]) put('street_lamp', x, z, { yaw: t });
  for (const [x, z, a] of [[-14.6, -34, 0], [15, -33.6, 0], [-27, -48, 1.57], [-20, -72, .4], [21, -72, -.4]]) put('bench', x, z, { yaw: a }); for (const [x, z] of [[-10, -32], [10, -32], [-18, -54], [-22, -64], [22, -64], [-34, -78], [34, -78]]) put('planter', x, z);

  // ---------- trees, stones: the round things of the land ----------
  for (const o of L.solids) {
    const t = roll(o.x, o.z, 11) * 6.28, s = .9 + .35 * roll(o.x, o.z, 12);
    if (o.kind === 'tree') { put('lemon_tree', o.x, o.z, { yaw: t, s: s * 1.05, ghost: true, up: .1 }); const a = .9 * Math.sin(t), b = 1.15; put('goods_lanterns', o.x + a, o.z + b, { yaw: t, s: 1.05, ghost: true, glow: 3.4 }); }
    else if (o.kind === 'pine') put('windbent_tree', o.x, o.z, { yaw: roll(o.x, o.z, 13) * .5 - .25, s: s * 1.05, ghost: true, up: .1 });
    else if (o.kind === 'rock') put(oneOf(['rock_a', 'rock_b', 'rock_c'], roll(o.x, o.z, 14)), o.x, o.z, { yaw: roll(o.x, o.z, 15) * 6.28, s: o.r * (.7 + .3 * roll(o.x, o.z, 16)), ghost: true });
    else if (o.kind === 'stone') put(roll(o.x, o.z, 14) < .5 ? 'moor_stone_a' : 'moor_stone_b', o.x, o.z, { yaw: roll(o.x, o.z, 15) * 1.2 - .6, s: .85 + .3 * roll(o.x, o.z, 16), ghost: true });
  }
  // ---------- the vineyards: rows you walk between ----------
  const near = (P, x, z, r) => P.some(p => Math.hypot(p[0] - x, p[1] - z) < r);
  for (const t of L.terraces) if (L.skins[t.skin]?.style === 'vines') {
    const xs = t.poly.map(p => p[0]), zs = t.poly.map(p => p[1]), gap = L.skins[t.skin].gap; let r = 0;
    for (let z = Math.ceil((Math.min(...zs) + 3) / gap) * gap; z < Math.max(...zs) - 4; z += gap, r++) for (let x = Math.min(...xs) + 4 + (r % 2) * 7, n = 0; x < Math.max(...xs) - 4; x += 4.05, n++) {
      if (n % 6 === 5 || near(L.camps.map(c => c.at), x, z, 7.5) || near(L.spots.map(c => c.at), x, z, 4.4) || near((L.secrets || []).map(c => c.at), x, z, 3.6) || near(L.stairs.flatMap(w => w.pts), x, z, 6) || near(L.stairs.flatMap(w => w.pts.slice(1).map((p, i) => [(p[0] + w.pts[i][0]) / 2, (p[1] + w.pts[i][1]) / 2])), x, z, 6) || L.plots.some(p => Math.abs(p.x - x) < p.w / 2 + 3.4 && Math.abs(p.z - z) < p.d / 2 + 2.6)) continue;
      put('vineyard_row', x, z, { s: 1.02 });
    }
  }
  // ---------- along the wild roads ----------
  for (const [x, z, a] of [[-28.6, -117, .3], [149.6, -80, -.4], [-116.4, 91.4, .2], [130.4, 57, -.2], [-131, -74, .4], [88, -101.4, .1]]) put('wayshrine', x, z, { yaw: a });
  for (const [x, z, a, s] of [[-8, -158, .5, 1.1], [160, -26, -.4, 1], [-150, -112, .2, 1.05], [112, -172, -.3, 1.1]]) put('ruined_arch', x, z, { yaw: a, s });
  put('aqueduct_broken', 97.4, 67, { yaw: .12, up: -.2 });
  // main 5: Jo Tarrow's forge in the dry riverbed, and the first Bellwarden's house, as the flood put it down. main 3: Marl's yard
  put('forge', 83, 85, { c: { roof: 'terracotta', cloth: 'wine', stone: 'honey' } }); put('house_on_its_side', 89, 75.3, { c: { roof: 'rosewine', cloth: 'wine', stone: 'cream' } }); put('marls_yard', -82, -17.1, { c: { roof: 'terracotta', cloth: 'wine', stone: 'honey' } });
  // ---------- the aqueduct you walk on ----------
  const B = L.bridges.find(b => b.id === 'aqueduct'), n = 6, W = (B.b[0] - B.a[0]) / n;
  for (let i = 0; i < n; i++) put('aqueduct_span', B.a[0] + W * (i + .5), B.a[1] - .435, { y: B.ha - 16, s: [W / 12, 1, 1], ghost: true, soft: 'aqueduct', c: { stone: 'honey' } });
  // ---------- guild signs: beside the door, at the halls of the stories ----------
  for (const [id, plot, dx] of [['fighters', 'fighters', 3], ['mages', '4.3', 2.2], ['thieves', '2.4', 2], ['dark', 'keeper', 1.8], ['keepers', 'teahouse', 2.4]]) { const p = L.plots.find(q => q.id === plot); if (!p) continue; const b = PIECES[p.piece].blocks, front = Math.max(...b.map(q => q[1] + q[3] / 2)) * (p.s || 1); put('sign_' + id, p.x + dx, p.z + Math.min(front, p.d / 2), { up: 3.3, ghost: true, moves: true }); }
  put('sign_monsters', -34.6, 87, { y: 4.3, ghost: true, moves: true });
  // ---------- washing over the alleys, cats asleep on warm stones ----------
  for (const [x, z, y, a] of [[-46, 77, 1.6, 0], [45, 77, 1.6, 0], [-40.4, 47.5, 7.8, 0], [35.6, 47.5, 7.8, 0], [-32, 26.6, 14.6, 0], [47, 26.6, 14.6, 0], [-46, 9, 18.2, 0], [37, 9.4, 18.2, 0]]) put('laundry_line', x, z, { y, yaw: a, ghost: true, c: { cloth: oneOf(['wine', 'bay', 'saffron'], roll(x, z, 6)) } });
  for (const [x, z, up, a] of [[-9.4, 85, 0, .6], [6.2, 57.4, 0, 2], [-27.2, 36.6, .52, .3], [24, -8.6, .8, 1], [-4.9, 47, 0, 2.2], [19.6, 13.4, 0, .2], [-14.4, -34.4, .5, 0], [-88, 73.8, 0, 1], [50.6, 85, 0, 2.6]]) put('cat', x, z, { up, yaw: a, ghost: true, moves: true });
  fill(put, L, all, blocksOf);              // rows of stalls, garden rooms, castle walls, trees, small scenes
  return all;
}
