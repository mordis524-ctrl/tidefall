// THE HOME ISLAND, the broken lighthouse as something to stand on: the stair around its outside (one turn, from the door up to the lamp) and the platform on top. Pure.
// The land itself only knows one height for every spot. The stair makes no second turn, so it fits: it goes into the finished grid, nothing of it is drawn as earth (the way of js/data/land/newvale/boat.js).
import { LIGHT } from './shape.js';
export const UP = { from: -16, to: -270, y: .1, top: 14, wall: 4.76, wallTop: 3.95, rail: 6.17 };          // degrees to the right of its front, meters over its foot, from its middle
export const PLATFORM = { x: -.49, r: 4.2, lamp: 2.05, gate: [58, 92], out: 6.17, split: 4.3, rail: [3.5, 1.3, .36], margin: .3 };          // the lamp stands a little beside the middle; the landing reaches out to the stair, and its rail runs from (3.5, 1.3) outward, .36 to the side for each meter: behind it is only air (the owner stood there, Dec 29). split = nearer than this one is on top, farther out on the stair: in the west the platform hangs over it
const deg = (u, v) => Math.atan2(u, v) * 180 / Math.PI;
// how high one stands over its foot, and how much room there is to the next wall or rail. null = not on the tower
export function towerAt(u, v) {
  const r = Math.hypot(u, v); if (r > UP.rail + .75) return null; const a = deg(u, v), p = Math.hypot(u - PLATFORM.x, v), [ru, rv, rk] = PLATFORM.rail, side = (rv + rk * (u - ru) - v) / Math.hypot(1, rk), gate = a > PLATFORM.gate[0] && a < PLATFORM.gate[1] && (r < PLATFORM.split || side > -.8), turn = a > UP.from ? a - 360 : a;          // turn: -16 .. -376
  if (r < PLATFORM.split || gate) { const top = Math.min(PLATFORM.r - .2 - p, PLATFORM.split - .25 - r, p - PLATFORM.lamp - .2); return { y: UP.top, room: gate ? Math.max(top, Math.min(PLATFORM.out - .2 - r, side - PLATFORM.margin, u - 2.6, u < 4.4 ? v - .1 : 9)) : top }; }
  if (turn < UP.to || turn > UP.from) return null;
  const y = UP.y + (UP.top - UP.y) * (UP.from - turn) / (UP.from - UP.to), wall = Math.max(PLATFORM.split + .1, UP.wall + (UP.wallTop - UP.wall) * y / UP.top); return { y, room: Math.min(UP.rail - .2 - r, r - wall - .15) };
}
export function towerGround(H) {
  const { step, x0, z0, nx } = H, plain = H.groundAt, foot = plain(...LIGHT), ground = H.ground.slice(), R = 8; H.foot = foot;
  const own = { x0, z0, nx, step, ground }; H.bed = (x, z) => { const u = (x - x0) / step, v = (z - z0) / step, i = Math.max(0, Math.min(nx - 2, u | 0)), j = Math.max(0, Math.min(H.nz - 2, v | 0)), f = Math.min(1, Math.max(0, u - i)), g = Math.min(1, Math.max(0, v - j)), k = j * nx + i, A = own.ground; return (A[k] * (1 - f) + A[k + 1] * f) * (1 - g) + (A[k + nx] * (1 - f) + A[k + nx + 1] * f) * g; };          // the earth without the tower
  H.railed = (x, z) => { const t = towerAt(x - LIGHT[0], z - LIGHT[1]); return !!t && t.y > .8; };
  for (let j = Math.floor((LIGHT[1] - R - z0) / step); j <= (LIGHT[1] + R - z0) / step; j++) for (let i = Math.floor((LIGHT[0] - R - x0) / step); i <= (LIGHT[0] + R - x0) / step; i++) {
    const u = x0 + i * step - LIGHT[0], v = z0 + j * step - LIGHT[1], k = j * nx + i, r = Math.hypot(u, v), t = towerAt(u, v), a = deg(u, v);
    if (t) { H.ground[k] = foot + t.y; H.clear[k] = a < UP.from && a > UP.from - 7 ? Math.max(t.room, r > UP.wall + .3 && r < UP.rail ? .3 : t.room) : t.room; continue; }
    if (r < UP.wall + 1.2 && a >= UP.from && a <= PLATFORM.gate[0]) H.clear[k] = Math.min(H.clear[k], r - UP.wall - .25);          // the wall beside the door
    else if (a < UP.from - 14 || a > PLATFORM.gate[0] - 6) H.clear[k] = Math.min(H.clear[k], r - UP.rail - .95);          // from outside: nobody walks into the stair from below
  }
  // Stair and platform lie closer together than the grid is fine: around the tower every question is answered from the numbers above
  const R2 = (UP.rail + .75) ** 2, here = (x, z) => { const u = x - LIGHT[0], v = z - LIGHT[1]; return u * u + v * v < R2 ? towerAt(u, v) : null; }, close = (x, z) => (x - LIGHT[0]) ** 2 + (z - LIGHT[1]) ** 2 < 81, old = { ground: H.groundAt, clear: H.clearAt, height: H.heightAt, walk: H.walk, push: H.push, follow: H.follow };
  const groundAt = (x, z) => { if (!close(x, z)) return old.ground(x, z); const t = here(x, z); return t ? foot + t.y : H.bed(x, z); }, door = (u, v) => { const a = deg(u, v), r = Math.hypot(u, v); return a < UP.from && a > UP.from - 7 && r > UP.wall + .2 && r < UP.rail - .2; };
  const clearAt = (x, z) => { const c = old.clear(x, z); if (!close(x, z)) return c; const t = here(x, z); return t ? door(x - LIGHT[0], z - LIGHT[1]) ? Math.max(t.room, .3) : t.room : c; };
  Object.assign(H, { groundAt, clearAt, heightAt: groundAt,
    walk(x, z, who, from, foe) { if (!close(x, z) && !(from && close(from.x, from.z))) return old.walk(x, z, who, from, foe); if (clearAt(x, z) < 0) return false; return !from || Math.abs(groundAt(x, z) - groundAt(from.x, from.z)) <= .55 + 1.1 * Math.hypot(x - from.x, z - from.z); },
    push(p, r, who) { if (!close(p.x, p.z)) return old.push(p, r, who); const want = Math.max(.02, r - .43), e = .12; for (let n = 0; n < 2; n++) { const c = clearAt(p.x, p.z); if (c >= want) return; const gx = clearAt(p.x + e, p.z) - clearAt(p.x - e, p.z), gz = clearAt(p.x, p.z + e) - clearAt(p.x, p.z - e), l = Math.hypot(gx, gz); if (l < 1e-4) return; const m = Math.min(want - c, .3); p.x += gx / l * m; p.z += gz / l * m; } },
    follow() { const me = old.follow(), to = me.to; me.to = (x, z, hint) => { to(x, z, hint); if (close(x, z)) me.h = groundAt(x, z); return me; }; return me; } });
}
