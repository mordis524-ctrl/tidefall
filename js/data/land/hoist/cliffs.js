// HOIST, where every piece of its cliffs stands. Pure data for the picture (js/land/hoist/rock.js) and for what stops hero and camera (js/zones/hoist.js), so the two can't drift apart.
// A piece [x, top, z, foot x, foot y, foot z, turned, high, wide], as in js/data/land/newvale/rocks.js
import { at, STEPS, STREET, DEG, HOLLOW } from './shape.js';
import { BACK } from './cliffsBack.js';
const dice = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const kindOf = (c, i) => { const h = c[7]; return h > 14 ? ['hugeA', 'hugeB', 'hugeC'][i * 7 % 3] : h > 9 ? ['tallA', 'tallB', 'tallC'][i * 5 % 3] : ['cliffA', 'cliffB', 'cliffC'][i * 7 % 3]; };
// pieces shoulder to shoulder, a second row higher and farther back. back = meters each piece was moved out so no house stands in it (tools/open/hoistRock.mjs works them out)
export function build(back = BACK) {
  const L = []; let n = 0; const put = (deg, r, lo, hi, wide, deep) => { r += back[L.length] || 0; const [x, z] = at(deg, r + deep), [fx, fz] = at(deg, r); L.push([x, hi, z, fx, lo, fz, -deg * DEG + .22 * (dice(n, 1) - .5), hi - lo, wide]); n++; };
  const row = (from, to, r, lo, hi, w, deep, skip) => { for (let deg = from; deg < to;) { const wide = w * (.86 + .34 * dice(n, 2)), step = wide * .74 / r / DEG, d = deg + step / 2; if (!skip || !skip(d, r)) put(d, r + 1.2 * (dice(n, 3) - .5), lo - 1.2, hi + 3.6 * (dice(n, 4) - .4), wide, deep); else n++; deg += step; } };
  const gap = (d, r) => Math.abs(d - STREET.deg) * DEG * r < STREET.notch + 2.6, U = STEPS.upper, M = STEPS.market;
  row(U.from - 4, U.to + 2, 67.2, U.h, 18.5, 9.5, 2.4, gap); row(U.from - 6, U.to + 6, 72, 13, 29, 13, 4, gap); row(U.to + 1, 100, 53.4, M.h - 1, 17, 9, 2.4, gap); row(U.to + 4, 104, 60, 12, 26, 12, 4, gap); row(-104, U.from + 1, 53.6, M.h - 1, 17.5, 9, 2.4, gap); row(-108, U.from - 2, 60, 12, 27, 12, 4, gap);
  for (const e of [-1, 1]) { const c = Math.cos(STREET.deg * DEG), s = Math.sin(STREET.deg * DEG); for (let i = 0; i < 4; i++) { const out = STREET.r0 + 2.4 + i * 5.2, [x, z] = at(STREET.deg, out), o = e * (STREET.notch + .5), hi = 17 + 3 * dice(i, 40 + e); L.push([x + c * (o + e * 2), hi, z + s * (o + e * 2), x + c * o, -3.4, z + s * o, Math.atan2(-e * c, -e * s), hi + 3.4, 7.4]); } }          // the two sides of the gap
  L.push((() => { const [x, z] = at(STREET.deg, STREET.tunnel - 2.6), [a, b] = at(STREET.deg, STREET.tunnel + 2); return [a, 21, b, x, 3.6, z, -STREET.deg * DEG, 17, 13]; })());
  row(98, 132, 25, -4, 8.5, 8, 3); row(-132, -100, 25, -4, 9, 8, 3); row(100, 136, 40, 3, 15, 11, 4); row(-136, -100, 40, 3, 16, 11, 4);
  // the hollow behind the last house: its own walls, looking inward. The big ones that hung over it make room (same place in the list, so cliffsBack.js stays right)
  { const [cx, cz] = HOLLOW.heart, wall = (x, z, look, wide, hi, lo = HOLLOW.h - 1.6) => { const w = look * DEG, s = Math.sin(w), c = Math.cos(w); return [x - s * 1.4, hi, z - c * 1.4, x, lo, z, w, hi - lo, wide]; }, around = (a, r, wide, hi) => wall(cx + Math.sin(a * DEG) * r, cz + Math.cos(a * DEG) * r, a + 180, wide, hi);
    // OPENHOLLOW (the owner, Jan 1: "you can't walk to it"): the newer cliffs (softCliffs) are fuller and had shut the way. Everything stands farther back, wide enough to walk in and turn the camera. Check: node tools/open/hoistHollow.mjs
    const N = [around(0, 7.6, 9.4, 25), around(60, 7.5, 9.6, 21), around(-60, 7.5, 9.6, 23), around(112, 7.2, 7.8, 18), around(-116, 7.2, 8, 19), wall(-64, 23, 180, 5.4, 18), wall(-53, 23.8, 180, 4.6, 17), wall(-64.1, 21.9, 90, 6, 18), wall(-53.6, 23, -90, 4.8, 17)];
    L.forEach((q, i) => { if (q[4] > U.h + 1 && Math.hypot(q[3] - cx, q[5] - cz) < 7) L[i] = N.shift(); }); L.push(...N); }
  return L;
}
export const CLIFFS = build();
