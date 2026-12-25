// node tools/land/blocked.mjs [land=bloomland] [--zoom 1]
// Where does the land itself get between the game's camera and the hero? For every spot one can walk to: is the camera inside a hill, is the hero
// hidden, how much of the ground right around him is hidden. Prints how many square meters and where. Same camera as js/game/view.js.
import { LANDS } from '../../js/data/land/index.js';
import { bakeHeights } from '../../js/land/heights.js';
const args = process.argv.slice(2), zoom = +(args[args.indexOf('--zoom') + 1] || 1) || 1, land = LANDS[args[0] && !args[0].startsWith('--') ? args[0] : 'bloomland'], H = bakeHeights(land), S = H.step;
const seen = new Uint8Array(H.nx * H.nz), I = x => Math.round((x - H.x0) / S), J = z => Math.round((z - H.z0) / S), Q = [[I(land.start[0]), J(land.start[1])]]; seen[J(land.start[1]) * H.nx + I(land.start[0])] = 1;
for (let q = 0; q < Q.length; q++) { const [i, j] = Q[q]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = i + a, m = j + b, k = m * H.nx + n; if (n < 0 || m < 0 || n >= H.nx || m >= H.nz || seen[k]) continue; const at = { x: H.x0 + i * S, z: H.z0 + j * S }, me = H.follow(); me.to(at.x, at.z); if (H.walk(H.x0 + n * S, H.z0 + m * S, me, at)) { seen[k] = 1; Q.push([n, m]); } } }
const over = (cx, cy, cz, x, y, z) => { for (let n = 1; n < 40; n++) { const t = n / 40, px = cx + (x - cx) * t, pz = cz + (z - cz) * t; if (H.groundAt(px, pz) > cy + (y - cy) * t + .02) return true; } return false; };
const tally = { inside: new Map(), hero: new Map(), around: new Map() }, sum = { inside: 0, hero: 0, around: 0 }, put = (k, x, z) => { sum[k]++; const key = `${Math.round(x / 12) * 12},${Math.round(z / 12) * 12}`; tally[k].set(key, (tally[k].get(key) || 0) + 1); };
let all = 0; for (const [i, j] of Q) { if ((i | j) & 1) continue; all++; const x = H.x0 + i * S, z = H.z0 + j * S, y = H.groundAt(x, z), cx = x, cy = y + 12.5 * zoom, cz = z + 9.5 * zoom;
  if (H.groundAt(cx, cz) > cy) put('inside', x, z); if (over(cx, cy, cz, x, y + 1.1, z)) put('hero', x, z);
  let hid = 0; for (let a = 0; a < 12; a++) for (const r of [2.5, 5]) { const u = x + Math.sin(a * .5236) * r, w = z + Math.cos(a * .5236) * r, g = H.groundAt(u, w); if (Math.abs(g - y) < 2 && over(cx, cy, cz, u, g + .3, w)) hid++; } if (hid >= 5) put('around', x, z); }
const say = { inside: 'camera inside a hill', hero: 'hero hidden by the land', around: 'a fifth or more of the ground around him hidden' }; console.log(`${land.name}, zoom ${zoom}: ${all} square meters to walk on`);
for (const k in say) console.log(`${say[k]}: ${sum[k]} sq m (${(sum[k] / all * 100).toFixed(1)}%)  `, [...tally[k]].sort((a, b) => b[1] - a[1]).slice(0, 16).map(([q, n]) => `${q} (${n})`).join('  '));
