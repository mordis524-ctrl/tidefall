// REAL HEIGHTS, the rules side. Pure: no three.js, no DOM, runs in node (tools/land/check.mjs).
// A land is data (js/data/land/*.js). bakeHeights(land) turns it into one grid that everybody asks:
//   ground(x,z)      height of the ground in meters
//   deck(x,z)        height of a bridge's deck over (x,z), or null
//   clear(x,z)       meters to the nearest thing you can't stand on (cliff edge, wall, house, water, edge of the land); below 0 = blocked
//   walk(x,z,from,foe)  may somebody stand there (from = {x,z} for a step on foot: a step never climbs or drops a wall)
// Two layers exist only inside a bridge's FOOTPRINT (the deck plus a margin on both sides). `under` says which one somebody is on.
// Nobody passes `under` by hand: a follower (follow()) remembers how each walker got there.

export const MARGIN = 1.6;        // meters beside a deck that still belong to its footprint
const STEEP = .92;                // rise per meter that stops being a slope and becomes a wall
const BAND = .8;                  // nobody's middle gets closer than this to the line of a cliff
const FAR = 1e6;

export function inPoly(x, z, P) {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i], [u, v] = P[j];
    if ((b > z) !== (v > z) && x < (u - a) * (z - b) / (v - b) + a) c = !c;
  }
  return c;
}
export function polyDist(x, z, P, closed = true) {
  let m = Infinity;
  for (let i = closed ? 0 : 1, j = closed ? P.length - 1 : 0; i < P.length; j = i++) m = Math.min(m, segment(x, z, P[j], P[i]).d);
  return m;
}
export function segment(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9;
  const raw = ((x - a[0]) * dx + (z - a[1]) * dz) / l, t = Math.min(1, Math.max(0, raw));
  return { t, raw, d: Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), side: dx * (z - a[1]) - dz * (x - a[0]) };
}
// Where a point falls on a way (street, stair, path): null when it is off it. pts = [[x, z, height?], ...]
export function onWay(way, x, z, half = way.w / 2) {
  const P = way.pts; let best = null;
  for (let i = 1; i < P.length; i++) {
    const s = segment(x, z, P[i - 1], P[i]);
    if (s.d > half || (i === 1 && s.raw < 0) || (i === P.length - 1 && s.raw > 1)) continue;
    if (!best || s.d < best.d) best = { ...s, i };
  }
  if (best && P[0].length > 2) best.h = P[best.i - 1][2] + (P[best.i][2] - P[best.i - 1][2]) * best.t;
  return best;
}
// Distance from the middle of a turned box, measured to its walls (below 0 = inside). yaw as in three.js (front = +z).
export function boxDist(x, z, b) {
  const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), dx = x - b.x, dz = z - b.z;
  const u = Math.abs(dx * c - dz * s) - b.w / 2, v = Math.abs(dx * s + dz * c) - b.d / 2;
  return Math.min(Math.max(u, v), 0) + Math.hypot(Math.max(u, 0), Math.max(v, 0));
}
const boxOf = (P, r = 0) => [Math.min(...P.map(p => p[0])) - r, Math.min(...P.map(p => p[1])) - r, Math.max(...P.map(p => p[0])) + r, Math.max(...P.map(p => p[1])) + r];
const hits = (b, x, z) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3];

export function createFootprints(bridges = []) {
  return bridges.map(b => {
    const dx = b.b[0] - b.a[0], dz = b.b[1] - b.a[1], long = Math.hypot(dx, dz), ux = dx / long, uz = dz / long;
    // along = meters from end a, off = meters from the middle line
    const at = (x, z) => ({ along: (x - b.a[0]) * ux + (z - b.a[1]) * uz, off: -(x - b.a[0]) * uz + (z - b.a[1]) * ux });
    return {
      ...b, long, ux, uz, at, box: boxOf([b.a, b.b], b.w / 2 + MARGIN),
      has(x, z) { const p = at(x, z); return p.along >= 0 && p.along <= long && Math.abs(p.off) <= b.w / 2 + MARGIN; },
      strip(x, z, r = .55) { const p = at(x, z); return p.along >= 0 && p.along <= long && Math.abs(p.off) <= b.w / 2 - r; },
      height(x, z) { const t = Math.min(1, Math.max(0, at(x, z).along / long)); return b.ha + (b.hb - b.ha) * t + (b.arch || 0) * 4 * t * (1 - t); },
    };
  });
}

export function bakeHeights(land) {
  const step = land.step || .5, [x0, z0, x1, z1] = land.bounds;
  const nx = Math.round((x1 - x0) / step) + 1, nz = Math.round((z1 - z0) / step) + 1, N = nx * nz;
  const ground = new Float32Array(N), owner = new Int16Array(N).fill(-1);
  const bridges = createFootprints(land.bridges);

  // ---- 1. the ground: wild hills first, then everything built, in the order it is listed ----
  const wild = land.wild ? lattice(land.wild, land.lattice || 1.5, x0, z0) : () => 0;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) ground[k] = wild(x0 + i * step, z0 + j * step);
  const built = [...(land.terraces || []).map(t => ({ ...t, box: boxOf(t.poly) })), ...(land.stairs || []).map(s => ({ ...s, box: boxOf(s.pts, s.w / 2) }))];
  built.forEach((p, n) => each(p.box, (x, z, k) => {
    if (p.pts) { const o = onWay(p, x, z); if (o) { ground[k] = o.h; owner[k] = n; } }
    else if (inPoly(x, z, p.poly)) { ground[k] = p.h; owner[k] = n; }
  }));
  function each([a, b, c, d], fn) {
    const i0 = Math.max(0, Math.ceil((a - x0) / step)), i1 = Math.min(nx - 1, Math.floor((c - x0) / step));
    const j0 = Math.max(0, Math.ceil((b - z0) / step)), j1 = Math.min(nz - 1, Math.floor((d - z0) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(x0 + i * step, z0 + j * step, j * nx + i);
  }

  // ---- 2. cliffs: wherever two neighbors differ too much ----
  const wall = new Uint8Array(N), limit = step * STEEP;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    if (i + 1 < nx && Math.abs(ground[k] - ground[k + 1]) > limit) wall[k] = wall[k + 1] = 1;
    if (j + 1 < nz && Math.abs(ground[k] - ground[k + nx]) > limit) wall[k] = wall[k + nx] = 1;
  }
  const d2 = distances(wall, nx, nz);
  const clear = new Float32Array(N);
  for (let k = 0; k < N; k++) clear[k] = Math.sqrt(d2[k]) * step - (BAND - step / 2);
  // inside the band: how deep, so a push always points out the short way
  // ---- 3. everything else nobody walks through: houses, posts, water, the edge of the land ----
  const lower = (k, v) => { if (v < clear[k]) clear[k] = v; };
  for (const p of [...(land.plots || []), ...(land.solids || [])]) {
    if (p.open) continue;                                   // a plot you can walk under or over (stalls on posts, arcades)
    const r = 3, half = p.r || Math.hypot(p.w, p.d) / 2;
    each([p.x - half - r, p.z - half - r, p.x + half + r, p.z + half + r], (x, z, k) => lower(k, (p.r ? Math.hypot(x - p.x, z - p.z) - p.r : boxDist(x, z, p)) - .1));
  }
  for (const P of land.forbidden || []) each(boxOf(P, 3), (x, z, k) => { const d = polyDist(x, z, P); lower(k, inPoly(x, z, P) ? -d : d); });
  const edge = land.outline, water = land.water ?? -FAR;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    if (ground[k] < water) lower(k, -1);
    if (!edge) continue;
    const x = x0 + i * step, z = z0 + j * step;
    if (!inPoly(x, z, edge)) lower(k, -Math.min(4, polyDist(x, z, edge)));
    else if (clear[k] > 0) lower(k, polyDist(x, z, edge));
  }

  // ---- asking ----
  function sample(A, x, z) {
    let u = (x - x0) / step, v = (z - z0) / step;
    u = u < 0 ? 0 : u > nx - 1.001 ? nx - 1.001 : u; v = v < 0 ? 0 : v > nz - 1.001 ? nz - 1.001 : v;
    const i = u | 0, j = v | 0, f = u - i, g = v - j, k = j * nx + i;
    return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + nx] * (1 - f) + A[k + nx + 1] * f) * g;
  }
  const groundAt = (x, z) => sample(ground, x, z), clearAt = (x, z) => sample(clear, x, z);
  const bridgeAt = (x, z) => { for (const b of bridges) if (hits(b.box, x, z) && b.has(x, z)) return b; return null; };
  const deckAt = (x, z) => { const b = bridgeAt(x, z); return b && Math.abs(b.at(x, z).off) <= b.w / 2 + .2 ? b.height(x, z) : null; };
  const heightAt = (x, z, under = false) => under ? groundAt(x, z) : deckAt(x, z) ?? groundAt(x, z);

  // Follows one walker: what height they are at and whether they are under a deck.
  function follow() {
    const me = { x: 0, z: 0, h: null, under: false, bridge: null };
    me.to = (x, z, hint) => {
      const b = bridgeAt(x, z); me.x = x; me.z = z;
      if (!b) { me.under = false; me.bridge = null; me.h = groundAt(x, z); return me; }
      const g = groundAt(x, z), d = b.height(x, z);
      if (Math.abs(d - g) < .7) me.under = !b.strip(x, z, 0);           // at the ends deck and ground meet: whoever is on the planks is on the deck
      else if (me.bridge !== b) me.under = me.h === null ? !!hint : Math.abs(me.h - g) < Math.abs(me.h - d);
      me.bridge = b; me.h = me.under ? g : d;
      return me;
    };
    return me;
  }
  // who = the follower of the one who asks (the hero's own). from = where the step starts. foe = enemies stay out of footprints.
  function walk(x, z, who, from, foe) {
    const b = bridgeAt(x, z);
    if (b && foe) return false;
    let h;
    if (!b) { if (clearAt(x, z) < 0) return false; h = groundAt(x, z); }
    else {
      const g = groundAt(x, z), d = b.height(x, z), strip = b.strip(x, z);
      if (Math.abs(d - g) < .7) { if (!strip && clearAt(x, z) < 0) return false; h = strip ? d : g; }
      else {
        const near = !who || who.h === null ? true : who.bridge === b ? !who.under : Math.abs(who.h - d) <= Math.abs(who.h - g);
        if (near ? !strip : clearAt(x, z) < 0) return false;
        h = near ? d : g;
      }
    }
    if (from) {
      const here = who && who.h !== null && Math.hypot(who.x - from.x, who.z - from.z) < 2.5 && (who.bridge || bridgeAt(from.x, from.z)) ? who.h : groundAt(from.x, from.z);
      if (Math.abs(h - here) > .55 + 1.1 * Math.hypot(x - from.x, z - from.z)) return false;
    }
    return true;
  }
  // Pushes a round body out of walls and houses, straight away from them, so everybody slides along them.
  function push(p, r, who) {
    const b = bridgeAt(p.x, p.z);
    if (b) {
      const g = groundAt(p.x, p.z), d = b.height(p.x, p.z), on = who && who.bridge === b ? !who.under : who?.h == null || Math.abs(who.h - d) <= Math.abs(who.h - g);
      if (on || Math.abs(d - g) < .7) {                      // rails
        const { off } = b.at(p.x, p.z), most = Math.max(.2, b.w / 2 - .56), over = Math.abs(off) - most;
        if (over > 0 && over < 1 && on) { p.x += Math.sign(off) * over * b.uz; p.z -= Math.sign(off) * over * b.ux; }
        if (on) return;
      }
    }
    const want = Math.max(.02, r - .43);
    for (let n = 0; n < 2; n++) {
      const c = clearAt(p.x, p.z); if (c >= want) return;
      const e = step, gx = clearAt(p.x + e, p.z) - clearAt(p.x - e, p.z), gz = clearAt(p.x, p.z + e) - clearAt(p.x, p.z - e), l = Math.hypot(gx, gz);
      if (l < 1e-4) return;
      const m = Math.min(want - c, .6); p.x += gx / l * m; p.z += gz / l * m;
    }
  }
  return { land, step, x0, z0, nx, nz, ground, clear, owner, built, bridges, wild, groundAt, clearAt, deckAt, heightAt, bridgeAt, follow, walk, push };
}

// Wild ground is a mesh of triangles with a corner every `s` meters. The rules read the same triangles that are drawn.
function lattice(fn, s, x0, z0) {
  const memo = new Map();
  const at = (i, j) => { const k = i * 65536 + j; let v = memo.get(k); if (v === undefined) memo.set(k, v = fn(x0 + i * s, z0 + j * s)); return v; };
  const read = (x, z) => {
    const u = (x - x0) / s, v = (z - z0) / s, i = Math.floor(u + 1e-6), j = Math.floor(v + 1e-6), f = Math.max(0, u - i), g = Math.max(0, v - j);
    if (f < 1e-5 && g < 1e-5) return at(i, j);
    const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
    return f + g <= 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g);
  };
  read.size = s; read.at = at;
  return read;
}

// Squared distance (in cells) from every cell to the nearest marked one. Felzenszwalb and Huttenlocher, two passes.
function distances(mark, nx, nz) {
  const D = new Float32Array(nx * nz), n = Math.max(nx, nz), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), out = new Float32Array(n);
  for (let k = 0; k < D.length; k++) D[k] = mark[k] ? 0 : FAR;
  const line = len => {
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < len; q++) {
      let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; out[q] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) f[j] = D[j * nx + i]; line(nz); for (let j = 0; j < nz; j++) D[j * nx + i] = out[j]; }
  for (let j = 0; j < nz; j++) { for (let i = 0; i < nx; i++) f[i] = D[j * nx + i]; line(nx); for (let i = 0; i < nx; i++) D[j * nx + i] = out[i]; }
  return D;
}
