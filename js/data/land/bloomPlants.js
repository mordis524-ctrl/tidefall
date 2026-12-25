// What grows in the Dandledown and where: striped flower fields (painted far away, real flowers near you), dandelion trees, giant poppies,
// flower cushions, rocks. Pure data and dice, no three.js: the ground painter's worker reads it too. Looks: js/land/bloom/flora.js, cover.js.
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
// ---------- the ribbons ----------
export const RIBBON = ['#ff4438', '#fff6ea', '#ff9326', '#4a7dff', '#ffe03c', '#ff4a9c'];       // poppies, daisies, tulips, cornflowers, buttercups, cosmos
export const RIBBON_DARK = ['#c8402c', '#cfd8b0', '#d8902c', '#3c78a0', '#d8c02c', '#c84a80'];
export const KIND_OF = [2, 4, 3, 5, 7, 6];                                                      // which tuft of cover.js grows in which ribbon
// Which ribbon lies at (x, z): -1 = none. edge = 0 in the middle of a stripe, 1 at its rim.
export function ribbonAt(land, x, z) {
  const M = land.mill.at, dx = x - M[0], dz = z - M[1], d = Math.hypot(dx, dz);
  let u, w, first; const K = land.bosses?.[0]?.at; if (K) { const a = Math.atan2(x - K[0], z - K[1]), q = Math.hypot(x - K[0], z - K[1]) + 1.2 * Math.sin(a * 5) + .7 * Math.sin(a * 11 + 1), f = (q - 23.6) / 3; if (Math.abs(f) < 1) return { i: 4, edge: Math.abs(f) }; if (q < 23) return null; }          // a crown of buttercups round the lion's knoll
  if (d < 47 && d > 17.5) { const a = Math.atan2(dx, dz); u = d + 2.2 * Math.sin(a * 3 + d * .05) + a * 5.2 / 6.2832 * 2; w = 5.2; first = 1; }        // rings that climb the hill in a slow spiral
  else if (z > 7 && z < 93 && x > -74 && x < 74) { u = z + 9 * Math.sin(x * .047 + .6) + 3.6 * Math.sin(x * .12 + 2); w = 5.6; first = 0; const field = Math.sin(x * .058 + 1.2) + Math.sin(z * .05 + x * .02 + .4); if (field < -.72) return null; }
  else if (z < -112 && z > -186 && x < 66) { u = x * .5 + z + 7 * Math.sin(x * .05); w = 7.2; first = 4; if (Math.sin(x * .045 + 2) + Math.sin(z * .07 + x * .03) < .35) return null; }
  else return null;
  const n = Math.floor(u / w), f = u / w - n, k = n + first; if (((k % 4) + 4) % 4 === 3) return null;                                    // every fourth stripe is grass
  const e = Math.abs(f - .5) * 2; if (e > .9) return null;
  return { i: (((k * 5 + Math.floor(k / 4)) % 6) + 6) % 6, edge: e };
}
// The painter's brush: called once for each square of ground, after the paths (js/land/paint.js).
export function brushRibbons(land, { cells, oval, roll, g, fine, free }) {
  const s = fine ? .46 : 1.5;
  cells(s, (i, j, a, b) => {
    const x = a + roll(i, j, 51) * s, z = b + roll(i, j, 52) * s, r = ribbonAt(land, x, z); if (!r || roll(i, j, 53) < r.edge ** 3 * .8 || !free(x, z)) return;
    const t = roll(i, j, 54); g.globalAlpha = fine ? .5 : .75; oval(x, z, s * (.55 + .5 * t), s * (.4 + .3 * t), t < .34 ? RIBBON_DARK[r.i] : RIBBON[r.i], roll(i, j, 55) * 3);
  });
  g.globalAlpha = 1;
}
// Paint for single places: sandy banks along the water, the clock face mown into the lion's knoll, the roots under the bare hill.
export function brushPlaces(land, { cells, oval, roll, g, fine, near }) {
  const box = (x, z, r) => near([x - r, z - r, x + r, z + r]), L = land.lake, seg = (x, z, P) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], t = Math.min(1, Math.max(0, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t)); } return m; };
  const s = fine ? .5 : 1.4, bank = (x, z) => Math.min(Math.hypot(x - L.at[0], (z - L.at[1]) * 1.12) - L.r - .4, Math.hypot(x - 65.4, z + 26) - 5.6, seg(x, z, land.brook) - 1.7);
  if (box(L.at[0], L.at[1], L.r + 5) || box(65, -26, 11) || land.brook.some(([a, b]) => box(a, b, 16))) cells(s, (i, j, a, b) => { const x = a + roll(i, j, 61) * s, z = b + roll(i, j, 62) * s, d = bank(x, z) + .5 * (roll(i, j, 63) - .5) + .35 * Math.sin(x * .9 + z * .7); if (d > 1.3 || d < -3) return; const t = roll(i, j, 64); g.globalAlpha = .85; oval(x, z, s * (.6 + .4 * t), s * (.4 + .3 * t), d < .1 ? ['#c89858', '#b88850'][t < .5 ? 0 : 1] : d < .8 ? ['#f4d08c', '#ffe0a4', '#e8bc74'][t * 3 | 0] : ['#a8c860', '#d8d880'][t < .6 ? 0 : 1], t * 3); });
  const arc = (x, z, r, a, b, w, c, k) => { g.globalAlpha = k; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, z, r, a, b); g.stroke(); };
  const [K, B] = land.bosses.map(b => b.at);
  if (box(...K, 24)) { arc(...K, 19.4, 0, 7, 1.1, '#e6ee7c', .55); arc(...K, 13.2, 0, 7, .45, '#eef28c', .5); arc(...K, 4.6, 0, 7, .4, '#eef28c', .5); for (let h = 0; h < 12; h++) { const a = h / 12 * 6.2832, big = h % 3 === 0; g.globalAlpha = .6; g.strokeStyle = big ? '#fff2a0' : '#e6ee7c'; g.lineWidth = big ? 1.3 : .7; g.beginPath(); g.moveTo(K[0] + Math.sin(a) * (big ? 14.6 : 16), K[1] - Math.cos(a) * (big ? 14.6 : 16)); g.lineTo(K[0] + Math.sin(a) * 18.4, K[1] - Math.cos(a) * 18.4); g.stroke(); }
    if (fine) for (let i = 0; i < 420; i++) { const a = roll(i, 1, 71) * 6.2832, r = 21 * Math.sqrt(roll(i, 2, 72)); g.globalAlpha = .9; oval(K[0] + Math.sin(a) * r, K[1] + Math.cos(a) * r, .17, .07, i % 3 ? '#ffd23c' : '#ffb01c', roll(i, 3, 73) * 6); } }
  if (box(...B, 34)) { g.lineCap = 'round'; for (let q = 0; q < 15; q++) { let x = B[0], z = B[1], a = q / 15 * 6.2832 + .3 * roll(q, 1, 74); for (let k = 0; k < 19; k++) { a += (roll(q, k, 75) - .5) * .75; const l = 1.5, u = x + Math.sin(a) * l, v = z + Math.cos(a) * l, w = 1.15 * (1 - k / 20); for (const [m, c, o] of [[1.9, '#2a1a24', .28], [1, '#3a1626', .75], [.35, '#8a2438', .55]]) { g.globalAlpha = o; g.strokeStyle = c; g.lineWidth = Math.max(.06, w * m); g.beginPath(); g.moveTo(x, z); g.lineTo(u, v); g.stroke(); } if (k % 4 === 2) { const e = a + (roll(q, k, 76) < .5 ? 1 : -1) * .9; g.globalAlpha = .6; g.strokeStyle = '#3a1626'; g.lineWidth = w * .5; g.beginPath(); g.moveTo(u, v); g.lineTo(u + Math.sin(e) * 2.2, v + Math.cos(e) * 2.2); g.lineTo(u + Math.sin(e + .4) * 3.6, v + Math.cos(e + .4) * 3.6); g.stroke(); } x = u; z = v; } } }
  g.globalAlpha = 1;
}
// ---------- everything that stands: [kind, x, z, size, turn, variant] ----------
// puff = dandelion tree (variant 0 white clock, 1 golden flower, 2 half blown away), poppy = giant poppy (0 red, 1 orange, 2 magenta, 3 white), cushion, rock
export function grow({ land, ground, inland, near }) {
  const list = [], solids = [];
  const taken = (x, z, r) => list.some(p => Math.hypot(p.x - x, p.z - z) < r + (p.r || 0));
  const flat = (x, z, r, most) => { const h = ground(x, z); return [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => Math.abs(ground(x + a, z + b) - h) < most); };
  function put(kind, x, z, s, v, r, solid) { list.push({ kind, x: +x.toFixed(2), z: +z.toFixed(2), s: +s.toFixed(2), a: +(dice(x, z, 9) * 6.28).toFixed(2), v, r }); if (solid) solids.push({ kind, x: +x.toFixed(2), z: +z.toFixed(2), r: solid }); }
  const M = land.mill.at, area = (x, z) => x < -62 && z > -46 ? 'puff' : x > 76 && z > -92 && z < 96 ? 'shelf' : z < -102 ? 'brink' : z > 96 ? 'wall' : Math.hypot(x - M[0], z - M[1]) < 53 ? 'mill' : z < -14 ? 'hill' : 'ribbon';
  const CH = { puff: .50, shelf: .20, brink: .20, wall: .5, mill: 0, hill: .14, ribbon: .10 };
  for (let j = -30; j < 24; j++) for (let i = -28; i < 28; i++) {           // trees: one try in every square of 6.6 m
    const x = (i + .15 + .7 * dice(i, j, 1)) * 6.6, z = (j + .15 + .7 * dice(i, j, 2)) * 6.6, k = area(x, z), clump = .5 + .5 * Math.sin(x * .083 + 1) * Math.sin(z * .071 + 2);
    if (dice(i, j, 3) > CH[k] * (.35 + 1.5 * clump) || inland(x, z) < 6 || near(x, z, 'tree') || !flat(x, z, 1.5, k === 'wall' ? 3 : 1.1)) continue;
    const s = .82 + .5 * dice(i, j, 4), q = dice(i, j, 5);
    if (k === 'shelf' || ((k === 'ribbon' || k === 'hill') && q < .55)) put('poppy', x, z, .85 + .45 * dice(i, j, 4), k === 'shelf' ? (q < .5 ? 1 : 3) : (q < .3 ? 0 : 2), 2.4, .34);
    else put('puff', x, z, s, q < .62 ? 0 : q < .86 ? 1 : 2, 3.2, .55);
  }
  for (let j = -44; j < 36; j++) for (let i = -42; i < 42; i++) {           // cushions and rocks: every 4.4 m
    const x = (i + dice(i, j, 11)) * 4.4, z = (j + dice(i, j, 12)) * 4.4, k = area(x, z), q = dice(i, j, 13); if (k === 'mill' || inland(x, z) < 4 || near(x, z, 'low') || taken(x, z, 1.4)) continue;
    const rocky = k === 'shelf' ? .10 : k === 'brink' ? .07 : k === 'wall' ? .16 : .035, green = k === 'ribbon' ? .05 : k === 'puff' ? .16 : .11;
    if (q < rocky && flat(x, z, 1, .8)) { const s = .7 + 1.1 * dice(i, j, 14) ** 2; put('rock', x, z, s, dice(i, j, 15) * 3 | 0, 1.2 * s, s > .95 ? .95 * s : 0); }
    else if (q > 1 - green && flat(x, z, 1, 1)) put('cushion', x, z, .8 + .55 * dice(i, j, 14), dice(i, j, 15) * 4 | 0, 1.1, 0);
  }
  return { plants: list, solids };
}
