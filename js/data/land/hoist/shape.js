// HOIST, the fishing village of Halfstorm (switch `hoist`, off; docs/HOIST.md). The shape: a harbor like half a bowl, with three wide steps around it.
// The village hauls its only street up on ropes every night, because the drowned come ashore looking for dinner guests, and they can't climb.
// Pure, no three.js. Everything here is told in circles: `at(angle, r)` = that many degrees to the right of north, that many meters from the middle of the harbor.
export const MID = [0, 40], DEG = Math.PI / 180;
export const at = (deg, r) => [+(MID[0] + Math.sin(deg * DEG) * r).toFixed(3), +(MID[1] - Math.cos(deg * DEG) * r).toFixed(3)];
export const polar = (x, z) => [Math.atan2(x - MID[0], MID[1] - z) / DEG, Math.hypot(x - MID[0], z - MID[1])];
// somebody or something at (deg, r) that looks at the harbor (front = +z, radians)
export const facing = deg => -deg * DEG;
export const WATER = .0, SEAFLOOR = -4;
// the steps: from and to (degrees), from and to (meters from the middle), height
export const STEPS = {
  quay:   { from: -101, to: 97, r0: 16, r1: 32.2, h: 1.6 },
  market: { from: -91, to: 87, r0: 32, r1: 52.2, h: 5.1 },
  upper:  { from: -72, to: 60, r0: 52, r1: 67, h: 8.6 },
};
// stairs up from a step: middle (degrees), meters where they begin and end, heights, width. They stand in front of the wall
export const STAIRS = [
  { id: 'west', deg: -33, r: [24.2, 32.6], h: [1.6, 5.1], w: 4.4 }, { id: 'east', deg: 33, r: [24.2, 32.6], h: [1.6, 5.1], w: 4.4 },
  { id: 'middle', deg: 3, r: [44.2, 52.6], h: [5.1, 8.6], w: 4.4 }, { id: 'back', deg: -52, r: [44.2, 52.6], h: [5.1, 8.6], w: 3.6 },
];
// THE STREET that is hauled up: it lies over a gap in the rock in the east, from the market step out to the tunnel
export const STREET = { deg: 73, r0: 51.2, r1: 64.5, w: 6, h: 5.1, notch: 4.3, tunnel: 78, exit: 61.5 };
const cos = Math.cos(STREET.deg * DEG), sin = Math.sin(STREET.deg * DEG);
export const alongStreet = (x, z) => { const dx = x - MID[0], dz = z - MID[1]; return [dx * sin - dz * cos, dx * cos + dz * sin]; };          // meters out, meters aside
// THE HOLLOW (the owner, Dec 29: "something that's secret for people who explore"): behind the last house of the upper street a cleft leads into the hill, and at its end stands a chest. mouth -> heart, meters around each
export const HOLLOW = { mouth: [-58.9, 18.6], heart: [-59.7, 27], cleft: 2.2, r: 5, h: 8.5 };
const hollowAt = (x, z) => { const [a, b] = HOLLOW.mouth, [c, d] = HOLLOW.heart, l = (c - a) ** 2 + (d - b) ** 2, t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / l)); return Math.min(Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) - HOLLOW.cleft, Math.hypot(x - c, z - d) - HOLLOW.r); };          // meters to its floor, under 0 = on it
// jetties out into the harbor: where they begin (degrees, meters), how long, how wide
export const JETTIES = [{ id: 'long', deg: -8, r: 17.5, long: 13, w: 3 }, { id: 'short', deg: 46, r: 17.5, long: 7.5, w: 2.6 }];
export const deckH = 1.35;

const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const dice = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = dice(i, j), b = dice(i + 1, j), c = dice(i, j + 1), d = dice(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
// how far out the built steps go in this direction
export function edgeOf(deg) { const S = STEPS; if (deg > S.upper.from && deg < S.upper.to) return S.upper.r1; if (deg > S.market.from && deg < S.market.to) return S.market.r1; if (deg > S.quay.from && deg < S.quay.to) return S.quay.r1; return 0; }
// the rock around the village and the bottom of the harbor. The steps are laid over it afterwards
export function wild(x, z) {
  const [deg, r] = polar(x, z), side = Math.abs(deg), n = noise(x / 9, z / 9) - .5, m = noise(x / 3.4 + 7, z / 3.4) - .5;
  // open sea in the south; two arms of rock run out into it and get lower
  const arm = ease(98, 108, side) * (1 - ease(128, 150, side + 12 * n)), inner = 19 + 5 * ease(98, 125, side), far = 1 - ease(52, 74, r + 10 * n);
  const land = side < 100 ? 1 : arm * far * ease(inner, inner + 6, r + 3 * n);
  const step = side < 100 ? Math.max(edgeOf(deg), 31) : inner, up = ease(step - .3, step + 6 + 4 * n, r), top = side < 100 ? 19 + 8 * ease(2, 30, r - step) + 7 * n + 2.4 * m : 5.5 + 9 * (1 - ease(100, 128, side)) + 4 * n + 1.4 * m;
  let h = SEAFLOOR + (top - SEAFLOOR) * up * land;
  if (r > 90) h -= 0;
  // the gap the street spans, and the tunnel behind it
  const [out, off] = alongStreet(x, z); if (out > STREET.r0 - 1 && out < STREET.tunnel + 4) { const o = Math.abs(off) / STREET.notch, floor = out < STREET.r1 + .5 ? -2.4 : STREET.h; h += (floor - h) * (1 - ease(.86, 1.24, o + .1 * m)); }
  if (Math.hypot(x - HOLLOW.heart[0], z - HOLLOW.heart[1]) < 14) h = HOLLOW.h + (h - HOLLOW.h) * ease(0, 1.8, hollowAt(x, z));
  return h;
}
const arc = (s, n = 72) => { const out = []; for (let i = 0; i <= n; i++) out.push(at(s.from + (s.to - s.from) * i / n, s.r1)); for (let i = n; i >= 0; i--) out.push(at(s.from + (s.to - s.from) * i / n, s.r0)); return out; };
export const TERRACES = Object.entries(STEPS).map(([id, s]) => ({ id, h: s.h, poly: arc(s) }));
export const WAYS = STAIRS.map(s => ({ id: s.id, w: s.w, pts: [[...at(s.deg, s.r[0]), s.h[0]], [...at(s.deg, s.r[1]), s.h[1]]] }));
export const SPANS = [
  { id: 'street', a: at(STREET.deg, STREET.r0 + .2), b: at(STREET.deg, STREET.r1 + .9), w: STREET.w, ha: STREET.h, hb: STREET.h },
  ...JETTIES.map(j => ({ id: 'jetty:' + j.id, a: at(j.deg, j.r), b: at(j.deg, j.r - j.long), w: j.w, ha: STEPS.quay.h, hb: deckH, dock: true })),
];
