// DUNGEON MAPS: turns a map file (js/data/dungeons/*.js: places and paths) into floors, gates and heights. Pure geometry, no three.js:
// the zone file, the director (js/runs/mapDirector.js) and tools/check-map.mjs share it. The old shuffled runs use runLayout.js instead.
//   place  { id, name, type, at: [x, z], shape: 'round' | 'box' | 'hall' (js/data/dungeons/iceCaverns.js) | 'poly' (poly: [[dx, dz], ...] seen from `at`), r: [half width, half depth], y: floor height, secret, closed,
//            steps: [{ at: [dx, dz], r: [half width, half depth], y: how much higher, round, rim: slope width }] }
//   path   { id, from, to, pts: [[x, z], ...] (the first point lies inside `from`, the last inside `to`), w, gate: 0..1 along it, opens, secret }
import { inPoly, polyEdgeDist } from './runLayout.js';

const ring = (x, z, rx, rz, n, lump = 0, seed = 0) => Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2, j = 1 - lump * (.5 + .5 * Math.sin(3 * t + seed * 2.1) * Math.cos(2 * t + seed)); return [+(x + Math.sin(t) * rx * j).toFixed(2), +(z + Math.cos(t) * rz * j).toFixed(2)]; });
const box = (x, z, a, b, c = 1.4) => [[x - a + c, z + b], [x + a - c, z + b], [x + a, z + b - c], [x + a, z - b + c], [x + a - c, z - b], [x - a + c, z - b], [x - a, z - b + c], [x - a, z + b - c]];
// a long bending room: its middle line, half its width, and gaps to hide in. Returns the outline and the line itself with lengths
function hall({ line, half, bays = [] }, x0, z0) {
  const P = line.map(([x, z]) => [x + x0, z + z0]), seg = []; let L = 0; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dz); seg.push({ x: P[i - 1][0], z: P[i - 1][1], ux: dx / l, uz: dz / l, l, s: L }); L += l; }
  const side = e => { const out = []; seg.forEach((q, i) => {
    const nx = -q.uz * e, nz = q.ux * e, prev = seg[i - 1], pt = (s, d) => [q.x + q.ux * s + nx * d, q.z + q.uz * s + nz * d];
    if (!prev) out.push(pt(0, half)); else { const bx = nx - prev.uz * e, bz = nz + prev.ux * e, k = half * 2 / (bx * bx + bz * bz); out.push([q.x + bx * k, q.z + bz * k]); }
    for (const b of bays) if (b.side === e && b.s >= q.s && b.s < q.s + q.l) { const s = b.s - q.s; out.push(pt(s - b.w / 2, half), pt(s - b.w / 2 + .3, half + b.d), pt(s + b.w / 2 - .3, half + b.d), pt(s + b.w / 2, half)); }
    if (i === seg.length - 1) out.push(pt(q.l, half)); }); return out; };
  const at = s => { const q = seg.findLast(q => q.s <= s) || seg[0], d = Math.max(0, Math.min(q.l, s - q.s)); return { x: q.x + q.ux * d, z: q.z + q.uz * d, ux: q.ux, uz: q.uz }; };
  // where a point lies: s = how far along, off = how far from the middle
  const along = (x, z) => { let best = { s: 0, off: 1e9 }; for (const q of seg) { const d = Math.max(0, Math.min(q.l, (x - q.x) * q.ux + (z - q.z) * q.uz)), o = Math.hypot(x - q.x - q.ux * d, z - q.z - q.uz * d); if (o < best.off) best = { s: q.s + d, off: o }; } return best; };
  return { poly: [...side(1), ...side(-1).reverse()].map(p => p.map(v => +v.toFixed(2))), length: L, at, along };
}
const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export function layoutMap(map) {
  const rooms = map.places.map((def, i) => {
    const [x, z] = def.at, [rx, rz] = def.r;
    const H = def.shape === 'hall' ? hall(def, x, z) : null;
    return { i, id: def.id, def, hall: H, type: def.type, c: [x, z], rx, rz, y: def.y || 0, poly: H ? H.poly : def.shape === 'poly' ? def.poly.map(([a, b]) => [x + a, z + b]) : def.shape === 'box' ? box(x, z, rx, rz, def.corner) : ring(x, z, rx, rz, 28, def.lump ?? .05, i + 1), secret: !!def.secret, closed: !!def.closed };
  });
  const by = Object.fromEntries(rooms.map(r => [r.id, r]));
  const paths = map.paths.map(def => {
    const A = by[def.from], B = by[def.to], pts = def.pts, w = def.w || map.pathWidth || 4.8, seg = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], l = Math.hypot(x1 - x0, z1 - z0); seg.push({ x0, z0, ux: (x1 - x0) / l, uz: (z1 - z0) / l, l, s: L }); L += l; }
    const at = s => { const q = seg.findLast(q => q.s <= s) || seg[0], d = Math.max(0, Math.min(q.l, s - q.s)); return { x: q.x0 + q.ux * d, z: q.z0 + q.uz * d, ux: q.ux, uz: q.uz }; };
    // the floor changes height only between the two rooms, never inside one
    let sa = 0, sb = L; for (let s = 0; s <= L; s += .1) { const p = at(s); if (inPoly(p.x, p.z, A.poly)) sa = s; else break; } for (let s = L; s >= 0; s -= .1) { const p = at(s); if (inPoly(p.x, p.z, B.poly)) sb = s; else break; }
    const polys = seg.map(q => { const nx = -q.uz * w / 2, nz = q.ux * w / 2, x1 = q.x0 + q.ux * q.l, z1 = q.z0 + q.uz * q.l; return [[q.x0 + nx, q.z0 + nz], [x1 + nx, z1 + nz], [x1 - nx, z1 - nz], [q.x0 - nx, q.z0 - nz]].map(p => p.map(v => +v.toFixed(2))); });
    for (let i = 1; i < pts.length - 1; i++) polys.push(ring(pts[i][0], pts[i][1], w / 2, w / 2, 16));
    // slope = [where it starts, where it ends] along the path (0..1), else all the way between the rooms
    const [ha, hb] = def.slope ? def.slope.map(k => sa + (sb - sa) * k) : [sa + .5, sb - .5];
    const heightAt = s => A.y + (B.y - A.y) * smooth((s - ha) / Math.max(.1, hb - ha));
    const along = (x, z) => { let best = null, bd = Infinity; for (const q of seg) { const d = Math.max(0, Math.min(q.l, (x - q.x0) * q.ux + (z - q.z0) * q.uz)), e = Math.hypot(x - q.x0 - q.ux * d, z - q.z0 - q.uz * d); if (e < bd - 1e-6) { bd = e; best = q.s + d; } } return best; };
    const gs = def.gate == null ? null : sa + (sb - sa) * def.gate;
    return { id: def.id, def, from: A.i, to: B.i, w, seg, length: L, at, polys, heightAt, along, sa, sb, gs, secret: !!def.secret };
  });
  const gates = [];
  for (const p of paths) if (p.gs != null) { const g = p.at(p.gs), k = gates.length; p.gate = k; gates.push({ k, path: p, x: g.x, z: g.z, ux: g.ux, uz: g.uz, nx: -g.uz, nz: g.ux, w: p.w, y: p.heightAt(p.gs) }); }

  // ---------- questions about a point ----------
  const boxOf = P => { const xs = P.map(p => p[0]), zs = P.map(p => p[1]); return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)]; };
  for (const r of rooms) r.box = boxOf(r.poly); for (const p of paths) p.boxes = p.polys.map(boxOf);
  const inBox = (x, z, b) => x >= b[0] && z >= b[1] && x <= b[2] && z <= b[3];
  const roomAt = (x, z) => rooms.find(r => inBox(x, z, r.box) && inPoly(x, z, r.poly)) || null;
  const pathAt = (x, z) => paths.find(p => p.polys.some((P, i) => inBox(x, z, p.boxes[i]) && inPoly(x, z, P))) || null;
  // raised ground inside a room: flat on top, a slope around it
  function step(r, x, z) {
    let y = 0; for (const q of r.def.steps || []) {
      const dx = Math.abs(x - r.c[0] - q.at[0]), dz = Math.abs(z - r.c[1] - q.at[1]), rim = q.rim ?? .8;
      const d = q.round ? (1 - Math.hypot(dx / q.r[0], dz / q.r[1])) * Math.min(...q.r) : Math.min(q.r[0] - dx, q.r[1] - dz);   // how far in from its foot
      if (d > 0) y = Math.max(y, q.y * smooth(d / rim));
    } return y;
  }
  // broken columns out at sea with a gunner on top: no floor to walk on, but something to stand on
  const perches = rooms.flatMap(r => (r.def.groups || []).flat().filter(g => g.job === 'perch').flatMap(g => g.spots.map(([dx, dz]) => ({ x: r.c[0] + dx, z: r.c[1] + dz, y: .8 }))));
  const floorAt = (x, z) => { for (const q of perches) if (Math.abs(x - q.x) < .6 && Math.abs(z - q.z) < .6) return q.y; const r = roomAt(x, z); if (r) return r.y + step(r, x, z); const p = pathAt(x, z); return p ? p.heightAt(p.along(x, z)) : -2.6; };
  const stand = (x, z) => { const r = roomAt(x, z); if (r) return !r.closed; return !!pathAt(x, z); };
  // Which room a point belongs to. On a path: the room on this side of its gate (without a gate: the nearer end).
  function sideOf(x, z) { const r = roomAt(x, z); if (r) return r.i; const p = pathAt(x, z); if (!p) return -1; const s = p.along(x, z); return s < (p.gs ?? p.length / 2) ? p.from : p.to; }
  // The rooms you can get to from room i through paths for which open(path) is true.
  function reach(i, open) { const seen = new Set([i]), todo = [i]; while (todo.length) { const a = todo.pop(); for (const p of paths) if ((p.from === a || p.to === a) && open(p)) { const b = p.from === a ? p.to : p.from; if (!seen.has(b)) { seen.add(b); todo.push(b); } } } return seen; }
  // The rooms to pass on the shortest way from a to b (both included), or null.
  function route(a, b, open) { const from = new Map([[a, null]]), todo = [a]; while (todo.length) { const c = todo.shift(); if (c === b) { const out = []; for (let k = b; k !== null; k = from.get(k)?.room ?? null) out.unshift({ room: k, path: from.get(k)?.path ?? null }); return out; } for (const p of paths) if ((p.from === c || p.to === c) && open(p)) { const d = p.from === c ? p.to : p.from; if (!from.has(d)) { from.set(d, { room: c, path: p }); todo.push(d); } } } return null; }
  // Where a hero stands when he comes to room i: before its gate on the way that leads there (or a step inside).
  function entry(i) {
    const r = rooms[i], p = paths.find(p => p.to === i && !p.def.opens) || paths.find(p => p.to === i);
    if (r.def.start || !p) { const [dx, dz] = r.def.start || [0, 0]; return { x: r.c[0] + dx, z: r.c[1] + dz, yaw: r.def.yaw ?? Math.PI }; }
    const q = p.at(p.gs == null ? p.sb + 1.5 : Math.max(p.sa, p.gs - 2.6)); return { x: q.x, z: q.z, yaw: Math.atan2(q.ux, q.uz) };
  }
  for (const r of rooms) { r.spawns = []; for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2 + .3, x = r.c[0] + Math.sin(t) * r.rx * .74, z = r.c[1] + Math.cos(t) * r.rz * .74; if (inPoly(x, z, r.poly) && polyEdgeDist(x, z, r.poly) > 1 && !(r.def.top && z > r.c[1] - r.rz * .3)) r.spawns.push([+x.toFixed(2), +z.toFixed(2)]); } }
  const shown = rooms.filter(r => !r.secret);
  return { map, perches, rooms, by, paths, gates, final: gates.find(g => g.path.def.opens === 'final') || null, corridors: paths.filter(p => !p.secret).flatMap(p => p.polys), shown, roomAt, pathAt, floorAt, stand, sideOf, reach, route, entry, inPoly, polyEdgeDist };
}
