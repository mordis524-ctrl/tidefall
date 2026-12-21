// RUNS: lays a run's rooms out along a path (pure geometry, no three.js, so the zone file and the director share it).
// The path is built backwards from the boss arena's door: each room sits `swing` degrees off straight-toward-camera
// from the room after it, a corridor apart. Returns floor polygons ([x, z] lists), rooms (centre, polygon, entry
// point, spawn points), gates (one per corridor) and kit pieces (the floor piece + each room's decor).
const SHAPES = {               // x and z stretch of each floor shape
  round: [1, 1], small: [1, 1], wide: [1.25, .82], long: [.8, 1.25],
  hall: [.62, 1.5],            // Dec 20: a long narrow hall (enemies come at you down its length)
  broad: [1.45, .72],          // Dec 21: a wide, shallow gallery (you cross its short side, the fight spreads sideways)
};
function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// distance from the centre of an (rx, rz) ellipse to its edge along unit direction (ux, uz)
const reach = (rx, rz, ux, uz) => 1 / Math.hypot(ux / rx, uz / rz);

export function inPoly(x, z, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
export function polyEdgeDist(x, z, P) {
  let m = Infinity;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const ax = P[j][0], az = P[j][1], dx = P[i][0] - ax, dz = P[i][1] - az, l = dx * dx + dz * dz;
    let t = l ? ((x - ax) * dx + (z - az) * dz) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return m;
}

export function layoutRun(run) {
  const rooms = run.rooms, bossRoom = rooms[rooms.length - 1], door = bossRoom.door || [0, 15];
  const L = run.corridor?.length ?? 5, W = run.corridor?.width ?? 4.6;
  const out = rooms.map((def, i) => ({ i, def, type: def.type }));
  // ---- place rooms, boss end first ----
  let next = { c: door, rx: 0, rz: 0 };
  for (let i = rooms.length - 2; i >= 0; i--) {
    const def = rooms[i], [sx, sz] = SHAPES[def.layout] || SHAPES.round, r = def.radius || 8;
    const a = (def.swing || 0) * Math.PI / 180, ux = Math.sin(a), uz = Math.cos(a);
    const rx = r * sx, rz = r * sz;
    const d = (next.rx ? reach(next.rx, next.rz, ux, uz) : 0) + L + reach(rx, rz, ux, uz);
    const c = [next.c[0] + ux * d, next.c[1] + uz * d];
    // floor: a soft, lumpy oval (22 corners). SHUFFLE (Dec 21): the lumps follow the run's seed (js/runs/runPicker.js),
    // so a room looks a little different each run; no seed = the classic lumps. def.rough (default 1) = lumpier edge.
    const rr = rand((run.seed ?? 0) * 7919 + 1000 + i * 77), poly = [], p1 = rr() * 6.3, p2 = rr() * 6.3, g = def.rough ?? 1;
    for (let k = 0; k < 22; k++) { const t = k / 22 * Math.PI * 2, j = .95 + g * (.07 * Math.sin(2 * t + p1) + .05 * Math.sin(3 * t + p2) + (rr() - .5) * .06); poly.push([+(c[0] + Math.sin(t) * rx * j).toFixed(2), +(c[1] + Math.cos(t) * rz * j).toFixed(2)]); }
    Object.assign(out[i], { c, rx, rz, poly, toNext: [-ux, -uz] });
    next = out[i];
  }
  out[rooms.length - 1].c = door; out[rooms.length - 1].door = door;
  // ---- corridors and gates (gate k sits between room k and room k + 1) ----
  const corridors = [], gates = [];
  for (let k = 0; k < rooms.length - 1; k++) {
    const A = out[k], B = out[k + 1], [ux, uz] = A.toNext, nx = -uz, nz = ux;
    const ea = reach(A.rx, A.rz, ux, uz), eb = B.rx ? reach(B.rx, B.rz, -ux, -uz) : 0;
    // LEVEL WALLS (Dec 21): the corridor reaches well inside each room. A room's edge is lumpy (up to ~17% in), and a fixed
    // 1.4 m overlap left a notch of non-floor right at the mouth of long rooms (Ember's Long Hall); now the floor is walkable
    // (js/world.js), so the overlap grows with the room's reach.
    const ia = Math.max(1.4, ea * .3), ib = Math.max(1.4, eb * .3);
    const a0 = [A.c[0] + ux * (ea - ia), A.c[1] + uz * (ea - ia)];                   // starts inside room A
    const b0 = B.rx ? [B.c[0] - ux * (eb - ib), B.c[1] - uz * (eb - ib)] : [B.c[0] + ux * .6, B.c[1] + uz * .6];   // ends inside room B (or inside the arena door)
    const sa = [A.c[0] + ux * ea, A.c[1] + uz * ea], sb = B.rx ? [B.c[0] - ux * eb, B.c[1] - uz * eb] : B.c;   // the open span between the two floors
    const mid = [(sa[0] + sb[0]) / 2, (sa[1] + sb[1]) / 2], hw = W / 2, fa = hw + .9, fb = B.rx ? hw + .9 : hw - .1;
    const P = (p, s) => [+(p[0] + nx * s).toFixed(2), +(p[1] + nz * s).toFixed(2)];
    corridors.push([P(a0, fa), P(mid, hw), P(b0, fb), P(b0, -fb), P(mid, -hw), P(a0, -fa)]);
    gates.push({ k, x: mid[0], z: mid[1], ux, uz, nx, nz, w: W, boss: !B.rx });
  }
  // ---- per room: entry point, spawn points ----
  for (const R of out) {
    if (!R.rx) continue;
    const back = R.i > 0 ? out[R.i - 1].toNext : [0, -1];    // direction the hero walks in (from the previous room)
    R.entry = R.i === 0 ? [R.c[0], R.c[1] + R.rz * .55] : [R.c[0] - back[0] * (reach(R.rx, R.rz, back[0], back[1]) - 2), R.c[1] - back[1] * (reach(R.rx, R.rz, back[0], back[1]) - 2)];
    R.spawns = [];
    for (let k = 0; k < 10; k++) { const t = k / 10 * Math.PI * 2 + .3; R.spawns.push([+(R.c[0] + Math.sin(t) * R.rx * .62).toFixed(2), +(R.c[1] + Math.cos(t) * R.rz * .62).toFixed(2)]); }
    R.spawns.push([R.c[0], R.c[1] - R.rz * .2]);
  }
  // ---- kit pieces: the run floor (all rooms + corridors in one piece) + each room's decor and lava falls ----
  const walks = [...out.filter(R => R.poly).map(R => R.poly), ...corridors];
  // the floor piece comes from the run (Ember: runFloor; the keep's causeway and the ice canyon have their own, js/kit/runFloors.js)
  // LEVEL WALLS: run.floorLook = the floor piece's color settings (edge ledges etc.), so a run can repaint its floor
  const pieces = [{ type: run.floor || 'runFloor', ...(run.floorLook ? { look: run.floorLook } : {}), polys: walks, rooms: out.filter(R => R.poly).map(R => ({ c: R.c, rx: R.rx, rz: R.rz, type: R.type })), gates: gates.map(g => ({ x: g.x, z: g.z })) }];
  for (const R of out) for (const d of R.def.decor || []) pieces.push({ ...d, x: +(R.c[0] + d.x).toFixed(2), z: +(R.c[1] + d.z).toFixed(2) });
  // a molten fall out in the lava beside each room, on the side away from the path onward (skipped if it would crowd a floor);
  // only runs that ask for it (run.sideFall: Ember Depths)
  const clear = (x, z, m) => walks.every(P => !inPoly(x, z, P) && polyEdgeDist(x, z, P) > m);
  for (const R of run.sideFall ? out : []) {
    if (!R.poly || R.type === 'treasure') continue;
    const side = R.toNext[0] > 0 ? -1 : 1, x = +(R.c[0] + side * (R.rx + 5.5)).toFixed(2), z = +(R.c[1] - R.rz * .3).toFixed(2);
    if (clear(x, z, 4) && clear(x, z - 2, 4)) pieces.push({ type: 'lavaFall', x, z, width: 3.6, height: 6.5, rot: side > 0 ? -90 : 90 });
  }
  return { rooms: out, corridors, gates, walks, pieces };
}
