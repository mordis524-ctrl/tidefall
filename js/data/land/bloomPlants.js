// What grows in the Dandledown and where: striped flower fields (painted far away, real flowers near you), dandelion trees, giant poppies,
// flower cushions, rocks. Pure data and dice, no three.js: the ground painter's worker reads it too. Looks: js/land/bloom/flora.js, cover.js.
const dice = (a, b, n = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
// ---------- the ribbons ----------
export const RIBBON = ['#ff4438', '#fff6ea', '#ff9326', '#4a7dff', '#ffe03c', '#ff4a9c'];       // poppies, daisies, tulips, cornflowers, buttercups, cosmos
export const RIBBON_DARK = ['#b81c3c', '#c9b6dc', '#d2501c', '#3040b4', '#e08a18', '#b41c78'];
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
    const t = roll(i, j, 54); g.globalAlpha = fine ? .8 : .85; oval(x, z, s * (.55 + .5 * t), s * (.4 + .3 * t), t < .34 ? RIBBON_DARK[r.i] : RIBBON[r.i], roll(i, j, 55) * 3);
  });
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
