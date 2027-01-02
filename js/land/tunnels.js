// REAL HEIGHTS, a floor under the ground: caves one walks through while the hill above stays walkable too. Pure: no three.js, no page.
// withTunnels(H, tunnels) takes what bakeHeights (heights.js) made and answers the same questions, with two layers where a tunnel runs:
//   under = true means "on the tunnel's floor". Nobody passes it by hand: a follower remembers how each walker got there, like below a bridge.
// A tunnel is a line of points [x, z, floor, half its width, height of its roof]. Its ends stand where the floor meets the ground outside.
// `cap: true` = its last end is a dead end inside the hill, rounded: a hollow, a cavern.
// A land with tunnels has no real bridges yet (both would fight over `under`): brooks are crossed on raised ground.
export const SIDE = .55;          // nobody's middle comes closer to a wall
const PORCH = .95;                // floor and ground closer than this = still outside, both are the same place

// the line with many small steps, softly bent (Catmull-Rom), so floor, walls and picture agree
export function smoothLine(P, step = 1) {
  const out = []; for (let i = 0; i < P.length - 1; i++) {
    const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)], n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n; out.push(b.map((v, q) => q < 2 ? .5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t * t + (3 * v - a[q] - 3 * c[q] + d[q]) * t * t * t) : v + (c[q] - v) * (t * t * (3 - 2 * t)))); }
  } out.push([...P.at(-1)]); return out;
}
// more(x, z, q) = a room of any other shape under the ground: fills q like a cave does and gives it back, or null. more.box = [x0, z0, x1, z1] around it (js/data/land/northland/room.js)
export function withTunnels(H, tunnels, more = null) {
  const { step, x0, z0, nx, nz } = H, caves = tunnels.map(T => {
    const L = smoothLine(T.pts), pad = 4, w = Math.max(...L.map(p => p[3])) + pad, X = L.map(p => p[0]), Z = L.map(p => p[1]);
    const i0 = Math.max(0, Math.floor((Math.min(...X) - w - x0) / step)), j0 = Math.max(0, Math.floor((Math.min(...Z) - w - z0) / step)), ni = Math.min(nx - i0, Math.ceil((Math.max(...X) - Math.min(...X) + 2 * w) / step) + 1), nj = Math.min(nz - j0, Math.ceil((Math.max(...Z) - Math.min(...Z) + 2 * w) / step) + 1);
    const room = new Float32Array(ni * nj).fill(-99), floor = new Float32Array(ni * nj), roof = new Float32Array(ni * nj), half = new Float32Array(ni * nj);
    for (let q = 1; q < L.length; q++) { const a = L[q - 1], b = L[q], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-9, r = Math.max(a[3], b[3]) + pad;
      const I0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - r - x0) / step) - i0), I1 = Math.min(ni - 1, Math.ceil((Math.max(a[0], b[0]) + r - x0) / step) - i0), J0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - r - z0) / step) - j0), J1 = Math.min(nj - 1, Math.ceil((Math.max(a[1], b[1]) + r - z0) / step) - j0);
      for (let j = J0; j <= J1; j++) for (let i = I0; i <= I1; i++) { const x = x0 + (i + i0) * step, z = z0 + (j + j0) * step, raw = ((x - a[0]) * dx + (z - a[1]) * dz) / l2; if ((q === 1 && raw < 0) || (q === L.length - 1 && raw > 1 && !T.cap)) continue; const t = raw < 0 ? 0 : raw > 1 ? 1 : raw, d = a[3] + (b[3] - a[3]) * t - Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), k = j * ni + i;
        if (d > room[k]) { room[k] = d; floor[k] = a[2] + (b[2] - a[2]) * t; roof[k] = floor[k] + a[4] + (b[4] - a[4]) * t; half[k] = a[3] + (b[3] - a[3]) * t; } } }
    return { ...T, line: L, i0, j0, ni, nj, room, floor, roof, half };
  });
  const q = { room: 0, floor: 0, roof: 0, half: 0, cave: null };          // one answer, used again and again: read it before asking the next
  function at(x, z) {
    for (let m = 0; m < caves.length; m++) { const c = caves[m], u = (x - x0) / step - c.i0, v = (z - z0) / step - c.j0; if (u < 0 || v < 0 || u >= c.ni - 1 || v >= c.nj - 1) continue;
      const i = u | 0, j = v | 0, k = j * c.ni + i, f = u - i, g = v - j, A = c.room; if (A[k] < -90 || A[k + 1] < -90 || A[k + c.ni] < -90 || A[k + c.ni + 1] < -90) continue;
      const n = c.ni, a = (1 - f) * (1 - g), b = f * (1 - g), d = (1 - f) * g, e = f * g, room = A[k] * a + A[k + 1] * b + A[k + n] * d + A[k + n + 1] * e; if (room < -1.2) continue; const F = c.floor, R = c.roof, W = c.half;          // SPEED: asked hundreds of times a picture, so nothing is made here
      q.room = room; q.floor = F[k] * a + F[k + 1] * b + F[k + n] * d + F[k + n + 1] * e; q.roof = R[k] * a + R[k + 1] * b + R[k + n] * d + R[k + n + 1] * e; q.half = W[k] * a + W[k + 1] * b + W[k + n] * d + W[k + n + 1] * e; q.cave = c; return q; }
    return more ? more(x, z, q) : null;
  }
  // the ground's grid with the floors in it: what somebody `under` stands on (js/land/lift.js draws with it)
  const low = Float32Array.from(H.ground); for (const c of caves) for (let j = 0; j < c.nj; j++) for (let i = 0; i < c.ni; i++) { const k = j * c.ni + i; if (c.room[k] > -.8) low[(j + c.j0) * nx + i + c.i0] = c.floor[k]; }
  if (more) for (let j = Math.floor((more.box[1] - z0) / step); j <= (more.box[3] - z0) / step; j++) for (let i = Math.floor((more.box[0] - x0) / step); i <= (more.box[2] - x0) / step; i++) { const p = more(x0 + i * step, z0 + j * step, q); if (p && p.room > -.8) low[j * nx + i] = p.floor; }
  const groundAt = H.groundAt, clearAt = H.clearAt;
  const heightAt = (x, z, under = false) => { if (under) { const p = at(x, z); if (p && p.room > -.6) return p.floor; } return groundAt(x, z); };
  function follow() {
    const me = { x: 0, z: 0, h: null, under: false, bridge: null };
    me.to = (x, z, hint) => { const p = at(x, z), g = groundAt(x, z); me.x = x; me.z = z;
      if (me.under && me.h !== null && (!p || p.room < 0) && g - me.h > 2) return me;          // a slide or a push through a corner of the wall: he is still in the cave
      if (!p || p.room < 0 || g - p.floor < PORCH) { me.under = !!p && p.room >= 0 && g > p.floor; me.h = me.under ? p.floor : g; return me; }
      me.under = me.h === null ? !!hint : me.under || Math.abs(me.h - p.floor) < Math.abs(me.h - g) ? Math.abs(me.h - p.floor) <= Math.abs(me.h - g) : false; me.h = me.under ? p.floor : g; return me; };
    return me;
  }
  const inside = (p, g, who, foe) => { if (!p || p.room < 0) return false; if (g - p.floor < PORCH) return p.room >= SIDE; return !foe && !!who && who.h !== null && Math.abs(who.h - p.floor) < Math.abs(who.h - g); };
  function walk(x, z, who, from, foe) {
    const p = at(x, z), g = groundAt(x, z); if (!inside(p, g, who, foe)) { if (who?.under && who.h !== null && Math.hypot(x - who.x, z - who.z) < 3 && Math.abs(g - who.h) > .55 + 1.1 * (from ? Math.hypot(x - from.x, z - from.z) : .5)) return false; /* from the cave nobody steps up into the hill */ return H.walk(x, z, who && { ...who, bridge: null }, from, foe); }
    if (p.room < SIDE) return false; const h = p.floor; if (!from) return true; const here = who?.h ?? groundAt(from.x, from.z); return Math.abs(h - here) <= .55 + 1.1 * Math.hypot(x - from.x, z - from.z);
  }
  function push(p, r, who) {
    const a = at(p.x, p.z); if (!inside(a, groundAt(p.x, p.z), who)) return H.push(p, r, who); const want = Math.max(SIDE + .02, r + .12);
    for (let n = 0; n < 2; n++) { const c = at(p.x, p.z)?.room ?? 0; if (c >= want) return; const e = step, R = (x, z) => at(x, z)?.room ?? -2, gx = R(p.x + e, p.z) - R(p.x - e, p.z), gz = R(p.x, p.z + e) - R(p.x, p.z - e), l = Math.hypot(gx, gz); if (l < 1e-4) return; const m = Math.min(want - c, .6); p.x += gx / l * m; p.z += gz / l * m; }
  }
  const tunnels_ = { caves, at }, view = lift => ({ ...me, groundAt: (x, z) => { if (lift.hero.under) { const p = at(x, z); return p && p.room > -.6 ? p.floor : Math.min(groundAt(x, z), lift.hero.h ?? 1e9); } return groundAt(x, z); }, heightAt: (x, z, u = lift.hero.under) => heightAt(x, z, u), clearAt: (x, z) => { if (!lift.hero.under) { const p = at(x, z); if (p && p.room > 0 && groundAt(x, z) - p.floor < PORCH) return Math.max(clearAt(x, z), p.room - SIDE); return clearAt(x, z); } const p = at(x, z); return p ? p.room - SIDE : groundAt(x, z) - (lift.hero.h ?? 0) > 2 ? -1 : clearAt(x, z); } });
  const me = { ...H, low, heightAt, follow, walk, push, tunnels: tunnels_, forHero: view };          // forHero(lift) = the same questions, always about the layer the hero is on (the jump of the open camera)
  return me;
}
