// What grows in the Dandledown and where: striped flower fields (painted far away, real flowers near you), dandelion trees, giant poppies,
// flower cushions, rocks. Pure data and dice, no three.js: the ground painter's worker reads it too. Looks: js/land/bloom/flora.js, cover.js.
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
// ---------- the ribbons ----------
export const RIBBON = ['#ff4438', '#fff6ea', '#ff9326', '#4a7dff', '#ffe03c', '#ff4a9c'];       // poppies, daisies, tulips, cornflowers, buttercups, cosmos
export const RIBBON_DARK = ['#6a9a3c', '#86c060', '#86a83c', '#4c9a68', '#96b840', '#7a9a58'], RIBBON_FAR = ['#d8583c', '#dce8d0', '#dc983c', '#5c88dc', '#e0d048', '#dc6ca0'], RIBBON_SOIL = ['#a87a3c', '#b4d490', '#b89a44', '#5c94a0', '#c4c848', '#a87c70'];      // the ground under the flowers: leaves in their shade, with a breath of their color. Never the color itself, or it lies there like spilled paint
export const KIND_OF = ['poppy', 'daisy', 'tulip', 'corn', 'cup', 'cosmos'];                    // which small flower (SMALL in bloomColors.js) grows in which ribbon
// The clock face on the lion's knoll, planted: twelve hours of daisies (three, six, nine and twelve are golden and longer) inside a thin wreath of blue. Returns a flower or null
export function faceAt(land, x, z) {
  const [a, b] = land.bosses[0].at, u = x - a, v = z - b, d = Math.hypot(u, v); if (d < 12 || d > 22) return null; if (d > 20.3 && d < 21.5) return { id: 'bell', k: 1 };
  const h = Math.round(Math.atan2(u, -v) / 6.28318 * 12), q = h / 12 * 6.28318, off = Math.abs(u * Math.cos(q) + v * Math.sin(q)), big = ((h % 3) + 3) % 3 === 0; return d < 19.4 && d > (big ? 13.2 : 15.4) + .5 * Math.sin(u * 2.1 + v * 1.7) && off < (big ? 1.5 : 1.0) * Math.min(1, (19.9 - d) / 1.6) ? { id: big ? 'cup' : 'daisy', k: 1 } : null;
}
// Between the ribbons there is calm grass, and here and there one large drift of one kind of flower. { id, k = how thick it grows here, 0..1 } or null
const DRIFTS = { ribbon: ['daisy', 0, 0, 'cup', 0, 0, 0], puff: ['bell', 0, 'daisy', 0, 'clover', 'cup', 0], shelf: ['ember2', 0, 'cup', 0, 0], hill: ['corn', 0, 0, 'cup', 0, 0], brink: ['cosmos', 0, 'lavender', 'daisy', 0] };
export function driftAt(area, x, z, least = 0) {
  const D = DRIFTS[area]; if (!D) return null; const c = 15, u = x + 3 * Math.sin(z * .21) + 1.1 * Math.sin(z * .9 + x * .3), v = z + 3 * Math.sin(x * .19 + 1); let m = 1e9, w = 0;
  for (let a = Math.floor(u / c) - 1, n = 0; n < 3; n++) for (let b = Math.floor(v / c) - 1, q = 0; q < 3; q++) { const p = a + n, r = b + q, d = Math.hypot(u - (p + dice(p, r, 31)) * c, (v - (r + dice(p, r, 32)) * c) * 1.25); if (d < m) { m = d; w = dice(p, r, 33); } }
  const id = D[(w * D.length) | 0], k = Math.min(1, Math.max(0, (5.6 - m) / 2.6)); return id && k > least ? { id, k } : null;
}
// Which ribbon lies at (x, z): -1 = none. edge = 0 in the middle of a stripe, 1 at its rim.
const CHORDS = [[0, 5, 1], [3, 1, 4], [2, 4, 1], [5, 1, 3]];
export function ribbonAt(land, x, z) {
  const M = land.mill.at, dx = x - M[0], dz = z - M[1], d = Math.hypot(dx, dz);
  let u, w, first; const K = land.bosses?.[0]?.at; if (K) { const a = Math.atan2(x - K[0], z - K[1]), q = Math.hypot(x - K[0], z - K[1]) + 1.2 * Math.sin(a * 5) + .7 * Math.sin(a * 11 + 1), f = (q - 23.6) / 1.9; if (Math.abs(f) < 1) return { i: 4, edge: Math.abs(f) }; if (q < 23) return null; }          // a crown of buttercups round the lion's knoll
  if (d < 47 && d > 17.5) { const a = Math.atan2(dx, dz); u = d + 2.2 * Math.sin(a * 3 + d * .05) + a * 5.2 / 6.2832 * 2; w = 5.2; first = 1; }        // rings that climb the hill in a slow spiral
  else if (z > 7 && z < 93 && x > -74 && x < 74) { u = z + 9 * Math.sin(x * .047 + .6) + 3.6 * Math.sin(x * .12 + 2); w = 5.6; first = 0; const field = Math.sin(x * .058 + 1.2) + Math.sin(z * .05 + x * .02 + .4); if (field < -.72) return null; }
  else if (z < -112 && z > -186 && x < 66) { u = x * .5 + z + 7 * Math.sin(x * .05); w = 7.2; first = 4; if (Math.sin(x * .045 + 2) + Math.sin(z * .07 + x * .03) < .35) return null; }
  else return null;
  const n = Math.floor(u / w), f = u / w - n, k = n + first, m = ((k % 5) + 5) % 5; if (m > 2) return null;                                    // three stripes that go well together, then a wide calm band of grass
  const e = Math.abs(f - .5) * 2; if (e > .9) return null;
  return { i: CHORDS[((Math.floor(k / 5) % 4) + 4) % 4][m], edge: e };
}
// The painter's brush: called once for each square of ground, after the paths (js/land/paint.js).
export function brushRibbons(land, { cells, oval, roll, g, fine, free }) {
  const s = fine ? .46 : 1.5;
  cells(s, (i, j, a, b) => {
    const x = a + roll(i, j, 51) * s, z = b + roll(i, j, 52) * s, r = ribbonAt(land, x, z); if (!r || roll(i, j, 53) < r.edge ** 3 * .8 || !free(x, z)) return;
    const t = roll(i, j, 54); g.globalAlpha = fine ? .34 : .62; oval(x, z, s * (.55 + .5 * t), s * (.4 + .3 * t), t < (fine ? .55 : .3) ? RIBBON_DARK[r.i] : fine ? RIBBON_SOIL[r.i] : RIBBON_FAR[r.i], roll(i, j, 55) * 3);
  });
  g.globalAlpha = 1;
}
// Paths: grass reaches in from both sides in tongues, the middle is worn pale. The stones on it are drawn sharp by ground.js
export function brushPaths(land, { cells, oval, roll, g, fine, near }) {
  const segs = []; for (const r of land.roads) for (let i = 1; i < r.pts.length; i++) { const [a, b] = r.pts[i - 1], [c, d] = r.pts[i]; if (near([Math.min(a, c) - r.w, Math.min(b, d) - r.w, Math.max(a, c) + r.w, Math.max(b, d) + r.w])) segs.push([a, b, c, d, (c - a) ** 2 + (d - b) ** 2 || 1, r.w / 2, Math.min(a, c) - r.w / 2 - .95, Math.min(b, d) - r.w / 2 - .95, Math.max(a, c) + r.w / 2 + .95, Math.max(b, d) + r.w / 2 + .95]); } if (!segs.length) return; const P = land.paints, s = fine ? .30 : 1.1;
  cells(s, (i, j, a, b) => { const x = a + roll(i, j, 101) * s, z = b + roll(i, j, 102) * s; let m = 9; for (const q of segs) { if (x < q[6] || x > q[8] || z < q[7] || z > q[9]) continue; /* farther than .95 m from its rim: it can't count */ const t = Math.min(1, Math.max(0, ((x - q[0]) * (q[2] - q[0]) + (z - q[1]) * (q[3] - q[1])) / q[4])), d = Math.hypot(x - q[0] - (q[2] - q[0]) * t, z - q[1] - (q[3] - q[1]) * t) - q[5]; if (d < m) m = d; } if (m > .9 || m < -2.6) return;
    const t = roll(i, j, 103), edge = m + .42 * Math.sin(x * 1.3 + Math.sin(z * .9) * 1.4) * Math.sin(z * 1.1 + x * .4) + .5 * (t - .5), K = P[land.paintAt(x, z)] || P.ribbon;
    if (edge > -.28) { if (m < .55) { g.globalAlpha = .82; oval(x, z, s * (.45 + .3 * t), s * (.7 + .4 * t), K[t < .35 ? 1 : t < .75 ? 0 : 3], (roll(i, j, 104) - .5) * 1.1); } } else if (edge > -.50) { g.globalAlpha = .22; oval(x, z, s * .8, s * .6, '#c88a50', t * 3); } else if (m < -.9 && t > .6) { g.globalAlpha = .22; oval(x, z, s * 1.8, s * .9, '#ffe9bc', roll(i, j, 105) * 3); }
  });
  g.globalAlpha = 1;
}
// Paint for single places: sandy banks along the water, the clock face mown into the lion's knoll, the roots under the bare hill.
export function brushPlaces(land, { cells, oval, roll, g, fine, near }) {
  const box = (x, z, r) => near([x - r, z - r, x + r, z + r]), L = land.lake, seg = (x, z, P) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } return m; };
  const s = fine ? .5 : 1.4, bank = (x, z) => Math.min(Math.hypot(x - L.at[0], (z - L.at[1]) * 1.12) - L.r - .4, Math.hypot(x - 65.4, z + 26) - 5.6, seg(x, z, land.brook) - 1.7);
  if (box(L.at[0], L.at[1], L.r + 5) || box(65, -26, 11) || land.brook.some(([a, b]) => box(a, b, 16))) cells(s, (i, j, a, b) => { const x = a + roll(i, j, 61) * s, z = b + roll(i, j, 62) * s, d = bank(x, z) + .5 * (roll(i, j, 63) - .5) + .35 * Math.sin(x * .9 + z * .7); if (d > 1.7 || d < -3) return; const t = roll(i, j, 64); g.globalAlpha = .85; oval(x, z, s * (.6 + .4 * t), s * (.4 + .3 * t), d < -.5 ? ['#e0c890', '#c8d0a0'][t < .5 ? 0 : 1] : d < 1.0 ? ['#ffe4ac', '#fff0cc', '#f0cc90'][t * 3 | 0] : ['#b4d870', '#dce890'][t < .6 ? 0 : 1], t * 3); if (fine && t > .80 && d > -1 && d < 1.2) { g.globalAlpha = .9; const q = .07 + .13 * roll(i, j, 65); oval(x + .03, z + .06, q, q * .8, '#8a6a60', t * 9); oval(x, z, q, q * .75, ['#e8c4b0', '#c8a49c', '#fff0e0', '#d8b48c'][t * 97 % 4 | 0], t * 9); } });
  const arc = (x, z, r, a, b, w, c, k) => { g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, z, r, a, b); g.stroke(); };
  const [K, B] = land.bosses.map(b => b.at);
  // the lion's knoll is a clock face: rings of grass mown one way and the other, and a worn golden middle. The hours are flowers (faceAt)
  if (box(...K, 25)) { for (const [r0, r1, c, k] of [[0, 3.4, '#d8a860', .34], [8.4, 12.4, '#3f9a4c', .16], [12.4, 20.6, '#4aa44c', .18]]) arc(...K, (r0 + r1) / 2, 0, 7, r1 - r0, c, k);
    cells(fine ? .34 : 1.1, (i, j, a, b) => { const x = a + roll(i, j, 71) * .4, z = b + roll(i, j, 72) * .4, d = Math.hypot(x - K[0], z - K[1]); if (d > 20.8) return; const w = Math.floor((d + .4) / 4), t = roll(i, j, 73); g.globalAlpha = .26; oval(x, z, .07, .34, (w % 2 ? ['#d8f488', '#b8e468'] : ['#4ca048', '#74c050'])[t * 2 | 0], Math.atan2(x - K[0], z - K[1]) * -1 + (w % 2 ? 1.57 : 0)); }); }
  // the bare hill: ash in soft stains, darker toward the flower, and a ring of dry straw where the living grass gives up. Roots and cracks are not painted (js/land/bloom/bareHill.js, ground.js)
  if (box(...B, 40)) { const e = fine ? 1.1 : 2.4; cells(e, (i, j, a, b) => { const x = a + roll(i, j, 74) * e, z = b + roll(i, j, 75) * e, d = Math.hypot(x - B[0], z - B[1]) + 2.4 * Math.sin(x * .31 + z * .22) + 1.4 * Math.sin(z * .7 - x * .2), t = roll(i, j, 76); if (d > 39) return;
    if (d < 25) { g.globalAlpha = .20; oval(x, z, e * (.8 + t), e * (.4 + .6 * t), d < 9 + 6 * t ? '#2c1826' : t < .5 ? '#6a4a58' : '#44303e', t * 3); } else if (t < 1 - (d - 25) / 14) { g.globalAlpha = .26; oval(x, z, e * (.9 + t), e * (.6 + .5 * t), t < .5 ? '#7c6a48' : '#5c4844', t * 3); g.globalAlpha = .20; for (let q = 0; q < (fine ? 5 : 3); q++) oval(x + (roll(i + q * 31, j, 77) - .5) * e * 1.5, z + (roll(i, j + q * 17, 78) - .5) * e * 1.5, e * (fine ? .05 : .12), e * (.16 + .16 * t), ['#c4a05c', '#94744a', '#6e5046', '#d8bc70', '#a8a048'][(q + t * 97 | 0) % 5], (roll(i + q, j, 79) - .5) * 1.4); } }); }
  g.globalAlpha = 1;
}
// ---------- everything that stands: { kind, x, z, s = size, a = turn, v = variant } ----------
// clock = a white dandelion (v 0, 1 full, 2 half blown away), gold = a yellow one. They have h = how high the middle of the head is, R = its radius, bx, bz = how far the stalk bends.
// poppy = giant poppy (0 red, 1 orange, 2 magenta, 3 white), cushion, rock
const CAM = [12.5, 9.5];          // the game camera stands this high above the hero and this far south of him (js/game/view.js)
export function grow({ land, ground, inland, near, paths = [], open = [] }) {
  const list = [], solids = [];
  const taken = (x, z, r) => { for (const p of list) { const a = p.x - x, b = p.z - z, m = r + (p.r || 0); if (a < m && a > -m && b < m && b > -m && a * a + b * b < m * m) return true; } return false; };
  const flat = (x, z, r, most) => { const h = ground(x, z); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < most); };
  function put(kind, x, z, s, v, r, solid) { list.push({ kind, x: +x.toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), a: +(dice(x, z, 9) * 6.28).toFixed(2), v, r }); if (solid) solids.push({ kind, x: +x.toFixed(2), z: +z.toFixed(2), r: solid }); }
  const M = land.mill.at, area = (x, z) => x < -62 && z > -46 ? 'puff' : x > 76 && z > -92 && z < 96 ? 'shelf' : z < -102 ? 'brink' : z > 96 ? 'wall' : Math.hypot(x - M[0], z - M[1]) < 53 ? 'mill' : z < -14 ? 'hill' : 'ribbon';
  const herd = (x, z) => { const v = Math.sin(x * .071 + 1.7 * Math.sin(z * .043)) * Math.sin(z * .083 + 1.4 * Math.sin(x * .039) + 2); return Math.min(1, Math.max(0, (v - .10) / .22)); };          // where the tall flowers of the open meadows stand together. Between them it is calm
  const wave = (x, z) => .5 + .5 * Math.sin(x * .083 + 1) * Math.sin(z * .071 + 2);
  // ---- the dandelions ----
  // A head hides the hero when it hangs on the line from the camera to him. Paths, camps and everything worth standing at are asked, every 2 m
  const feet = []; for (const P of paths) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], l = Math.hypot(c - a, d - b), n = Math.max(1, Math.ceil(l / 2)); for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, z = b + (d - b) * k / n; feet.push([x, z, ground(x, z), .8]); } } for (const [x, z, r] of open) feet.push([x, z, ground(x, z), r]);
  const near8 = new Map(); for (const f of feet) { const n = Math.ceil((f[3] + 11) / 8); for (let a = -n; a <= n; a++) for (let b = -n; b <= n + 1; b++) { const k = (Math.floor(f[0] / 8) + a) * 1000 + Math.floor(f[1] / 8) + b; if (!near8.has(k)) near8.set(k, []); near8.get(k).push(f); } }
  const hides = (x, z, y, R, solid) => (near8.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) || []).some(([a, b, g, r]) => { const up = y - g; if (!solid && up < CAM[0] + 1.5 && Math.hypot(up - CAM[0], a - x, b + CAM[1] - z) < 7.6 + R) return true; /* right in front of the lens */ if (up < -1 || up > CAM[0] + R * .9 || Math.abs(b - z) > 24) return false; const t = Math.min(1, Math.max(0, up) / CAM[0]); return Math.hypot(a - x, b + CAM[1] * t - z) < R * .82 + r * (1 - t * .6); });
  const heads = []; function flower(x, z, h, R, v, gold, room, solid) {
    const q = dice(x, z, 31), a = dice(x, z, 32) * 6.283, lean = h * (.05 + .07 * dice(x, z, 33)), bx = Math.cos(a) * lean, bz = Math.sin(a) * lean, y = ground(x, z); if (hides(x + bx, z + bz, y + h, R, gold)) return false;
    for (const o of heads) if (Math.hypot(o.x + o.bx - x - bx, o.z + o.bz - z - bz, o.top - y - h) < (o.R + R) * .80) return false;
    const p = { kind: gold ? 'gold' : 'clock', x: +x.toFixed(2), z: +z.toFixed(2), s: 1, a: 0, v, r: room, h: +h.toFixed(2), R: +R.toFixed(2), bx: +bx.toFixed(2), bz: +bz.toFixed(2), k: q }; heads.push({ ...p, top: y + h }); list.push(p); if (solid) solids.push({ kind: 'clock', x: p.x, z: p.z, r: solid }); return true;
  }
  const kind = q => q < .48 ? 0 : q < .92 ? 1 : 2;
  const TALL = { puff: .80, shelf: 0, brink: .10, wall: .16, mill: 0, hill: 0, ribbon: 0 };          // giants: one try in every square of 11 m. The middle of the head is far above the game camera, only the stalk stands in the picture
  for (let j = -20; j < 14; j++) for (let i = -18; i < 16; i++) { const x = (i + .15 + .7 * dice(i, j, 41)) * 11, z = (j + .15 + .7 * dice(i, j, 42)) * 11, k = area(x, z), deep = Math.min(1, Math.max(0, (-66 - x) / 60)); if (dice(i, j, 43) > TALL[k] * (k === 'puff' ? .45 + .7 * deep : 1) || inland(x, z) < 3.5 || near(x, z, 'stalk') || !flat(x, z, .8, k === 'wall' ? 2 : .9)) continue; const u = dice(i, j, 44), h = 17 + 9 * u * (.5 + .8 * deep) + 3 * deep; flower(x, z, h, 3.6 + .13 * h * (.75 + .5 * dice(i, j, 45)), kind(dice(i, j, 46) * .86), false, 2.2, .62); }
  // a crown of tall flowers behind the lion's knoll, so whoever climbs up sees him in front of it
  { const [a, b] = land.lion; [-1.45, -1.0, -.62, -.22, .20, .60, 1.02, 1.5].forEach((q, i) => { const r = 24.5 + 1.6 * dice(i, 7, 1), h = 5.4 + 3.6 * dice(i, 7, 2), yellow = i % 3 === 1; flower(a + Math.sin(q) * r, b - Math.cos(q) * r, h, yellow ? 1.0 + .13 * h : 1.2 + .2 * h, i % 2, yellow, 1.7, .30); }); }
  // and giants on the side of the sun, whose long shadows lie across his clock face like hands
  { const [a, b] = land.lion; [[-1.62, 27, 25], [-1.16, 29, 28], [-.82, 28, 26]].forEach(([q, r, h], i) => flower(a + Math.sin(q) * r, b + Math.cos(q) * r, h, 4.3 + .06 * h, i % 2, false, 2.2, .6)); }
  // flowers that frame the wide views: beside the balcony of the first look, and at the end of the world. [x, z, height, radius, picture, 0 white, 1 yellow, 2.. a poppy (its color + 2)]
  [[-17.6, 98.8, 5.4, 2.3, 0, 4], [-20.5, 100.4, 3.6, 1.0, 0, 0], [-15.2, 99.4, 2.5, .8, 0, 0], [4.6, 98.4, 4.6, 1.5, 0, 0], [7.2, 99.6, 6.6, 2.0, 1, 0], [2.6, 99.6, 2.3, .7, 0, 1], [6.0, 98.0, 2.2, .75, 0, 0],
    [1.2, -194.6, 8.8, 2.6, 0, 0], [-1.6, -192.4, 5.6, 1.8, 1, 0], [4.4, -196.2, 4.4, 1.4, 0, 0], [2.8, -192.6, 2.4, .8, 0, 1], [22.6, -186.4, 4.6, 1.9, 0, 3], [21.0, -188.6, 6.2, 1.7, 0, 0], [24.4, -187.4, 3.0, 1.0, 1, 0]]
    .forEach(([x, z, h, R, v, c]) => { const p = { kind: c > 1 ? 'poppy' : c ? 'gold' : 'clock', x, z, s: 1, a: 0, v: c > 1 ? c - 2 : v, r: 1, h, R, bx: +(.05 * h * (dice(x, z, 3) - .5)).toFixed(2), bz: 0, k: dice(x, z, 4) }; heads.push({ ...p, top: ground(x, z) + h }); list.push(p); if (h > 5) solids.push({ kind: 'clock', x, z, r: .3 }); });
  // twelve stones round the lion's clock, one for every hour, four of them tall
  { const [a, b] = land.lion; for (let h = 0; h < 12; h++) { const q = h / 12 * 6.28318, r = 22.6 + .5 * dice(h, 3, 71), x = a + Math.sin(q) * r, z = b - Math.cos(q) * r, s = h % 3 ? .75 + .25 * dice(h, 4, 71) : 1.35; if (inland(x, z) < 2 || feet.some(f => f[3] < 2 && Math.hypot(f[0] - x, f[1] - z) < 2.8) || !flat(x, z, .8, 1.2)) continue; put('rock', x, z, s, h % 3 ? 2 : 1, 1.2 * s, .8 * s); } }
  const MID = { puff: .52, shelf: .05, brink: .26, wall: .30, mill: 0, hill: .13, ribbon: .05 };       // as tall as a tree
  for (let j = -30; j < 24; j++) for (let i = -28; i < 28; i++) { const x = (i + .12 + .76 * dice(i, j, 1)) * 6.8, z = (j + .12 + .76 * dice(i, j, 2)) * 6.8, k = area(x, z); if (dice(i, j, 3) > MID[k] * (k === 'ribbon' || k === 'hill' ? .1 + 2.6 * herd(x, z) : .35 + 1.3 * wave(x, z)) || inland(x, z) < 5 || near(x, z, 'tree') || taken(x, z, 1.5) || !flat(x, z, 1.2, k === 'wall' ? 3 : 1.1)) continue; const h = 3.8 + 4.6 * dice(i, j, 4) ** 1.3, yellow = dice(i, j, 6) < .26; flower(x, z, yellow ? h * .8 : h, yellow ? .9 + .12 * h : 1.05 + .19 * h, kind(dice(i, j, 5)), yellow, 1.7, .30); }
  // little ones: a family round every tall one, and families of their own
  const family = (x, z, n, wide, id) => { for (let q = 0; q < n; q++) { const a = dice(id, q, 51) * 6.283, d = wide * (.35 + .65 * dice(id, q, 52)), u = x + Math.cos(a) * d, v = z + Math.sin(a) * d * .9, s = dice(id, q, 53); if (inland(u, v) < 3 || near(u, v, 'low') || taken(u, v, .35) || !flat(u, v, 1.4, 1.3)) continue; const yellow = dice(id, q, 54) < .30, h = .9 + 2.3 * s * s; flower(u, v, yellow ? h * .75 : h, yellow ? .30 + .16 * h : .36 + .20 * h, kind(dice(id, q, 55)), yellow, .3, 0); } };
  heads.slice().forEach((p, n) => { const k = area(p.x, p.z); family(p.x, p.z, k === 'puff' ? 8 : k === 'ribbon' || k === 'hill' ? 5 : 3, 3.4 + p.R * .35, n + 1); });
  for (let j = -14; j < 11; j++) for (let i = -13; i < 13; i++) { const x = (i + .1 + .8 * dice(i, j, 56)) * 14, z = (j + .1 + .8 * dice(i, j, 57)) * 14, k = area(x, z); if (k === 'mill' || dice(i, j, 58) > (k === 'puff' ? .8 : .02 + .55 * herd(x, z))) continue; family(x, z, 4 + 4 * dice(i, j, 59) | 0, 2.6, 900 + i * 31 + j * 977); }
  // the wood goes on where nobody can walk: giants rooted down in the clouds west of the edge, their heads as high as the others
  for (let j = -8; j < 14; j++) for (let i = 0; i < 6; i++) { const x = -168 - i * 13 - 9 * dice(i, j, 61), z = (j + dice(i, j, 62)) * 12.5 - 6, d = inland(x, z); if (d > -7 || d < -62) continue; const up = 17 + 20 * dice(i, j, 63) + i * 2.2, R = 5.4 + 3.6 * dice(i, j, 64), a = dice(i, j, 65) * 6.283; list.push({ kind: 'clock', x, z, s: 1, a: 0, v: kind(dice(i, j, 66) * .9), r: 0, y: -34, h: 34 + up, R, bx: Math.cos(a) * 3, bz: Math.sin(a) * 3, k: dice(i, j, 67) }); }
  // ---- giant poppies ----
  const POP = { puff: 0, shelf: .34, brink: .07, wall: 0, mill: 0, hill: .10, ribbon: .09 };
  for (let j = -30; j < 24; j++) for (let i = -28; i < 28; i++) { const x = (i + .15 + .7 * dice(i, j, 1)) * 6.6, z = (j + .15 + .7 * dice(i, j, 2)) * 6.6, k = area(x, z), q = dice(i, j, 5); if (dice(i, j, 8) > POP[k] * (k === 'ribbon' || k === 'hill' ? .1 + 2.8 * herd(x, z) : .35 + 1.5 * wave(z, x)) || inland(x, z) < 6 || near(x, z, 'tree') || taken(x, z, 2) || !flat(x, z, 1.5, 1.1)) continue; { const s = .85 + .55 * dice(i, j, 4), a = dice(i, j, 7) * 6.283; if (hides(x, z, ground(x, z) + 3.6 * s, 1.5 * s, true)) continue; list.push({ kind: 'poppy', x: +x.toFixed(2), z: +z.toFixed(2), s: 1, a: 0, v: k === 'shelf' ? (q < .5 ? 1 : 3) : (q < .5 ? 0 : 2), r: 2, h: +(3.6 * s).toFixed(2), R: +(1.5 * s).toFixed(2), bx: +(Math.cos(a) * .5).toFixed(2), bz: +(Math.sin(a) * .5).toFixed(2), k: dice(i, j, 9) }); solids.push({ kind: 'poppy', x: +x.toFixed(2), z: +z.toFixed(2), r: .3 }); } }
  for (let j = -44; j < 36; j++) for (let i = -42; i < 42; i++) {           // rocks: one try every 4.4 m
    const x = (i + dice(i, j, 11)) * 4.4, z = (j + dice(i, j, 12)) * 4.4, k = area(x, z), q = dice(i, j, 13); if (k === 'mill' || inland(x, z) < 4 || near(x, z, 'low') || taken(x, z, 1.4)) continue;
    const rocky = k === 'shelf' ? .16 : k === 'brink' ? .07 : k === 'wall' ? .16 : .035;
    if (q < rocky && flat(x, z, 1, .8)) { const s = .7 + 1.1 * dice(i, j, 14) ** 2; put('rock', x, z, s, dice(i, j, 15) * 3 | 0, 1.2 * s, s > .95 ? .95 * s : 0); }
  }
  return { plants: list, solids };
}
