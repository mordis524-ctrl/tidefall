// node tools/land/check.mjs [land=redmoon] [--walkers 60] [--steps 5000]
// Can every named place, plot door, camp, secret, overlook and boss ground be reached on foot from the start, on the right layer?
// Can anybody leave the land, climb a wall or get stuck? Same rules as the game: js/land/heights.js, and stepHero's steps.
import { LANDS } from '../../js/data/land/index.js';
import { bakeHeights } from '../../js/land/heights.js';

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : +args[i + 1]; };
const land = LANDS[args[0] && !args[0].startsWith('--') ? args[0] : 'redmoon']; let bad = 0; const fail = t => { bad++; console.log('  NO  ' + t); };
let t = performance.now(); const H = bakeHeights(land); console.log(`${land.name}: ${land.plots.length} plots, ${land.terraces.length} terraces, ${land.stairs.length} stairs, baked in ${(performance.now() - t) | 0} ms`);

// ---------- flood fill over (cell, layer) ----------
const S = H.step, seen = new Uint8Array(H.nx * H.nz * 2), at = (i, j, u) => (j * H.nx + i) * 2 + u;
const who = (x, z, under) => { const b = H.bridgeAt(x, z); return { x, z, under, bridge: b, h: b && !under ? b.height(x, z) : H.groundAt(x, z) }; };
const next = H.follow();
function arrive(me, x, z) { next.h = me.h; next.under = me.under; next.bridge = me.bridge; return next.to(x, z).under ? 1 : 0; }
const I = x => Math.round((x - H.x0) / S), J = z => Math.round((z - H.z0) / S);
const queue = [[I(land.start[0]), J(land.start[1]), 0]]; seen[at(...queue[0])] = 1; let count = 0;
for (let q = 0; q < queue.length; q++) {
  const [i, j, u] = queue[q], me = who(H.x0 + i * S, H.z0 + j * S, !!u); queue[q] = null; count++;
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = i + a, m = j + b; if (n < 0 || m < 0 || n >= H.nx || m >= H.nz) continue;
    const x = H.x0 + n * S, z = H.z0 + m * S; if (!H.walk(x, z, me, me)) continue;
    const v = arrive(me, x, z), k = at(n, m, v); if (!seen[k]) { seen[k] = 1; queue.push([n, m, v]); }
  }
}
console.log(`reached ${(count * S * S) | 0} square meters on foot`);
const reach = (x, z, r, under) => { for (let j = J(z - r); j <= J(z + r); j++) for (let i = I(x - r); i <= I(x + r); i++) for (const u of under === undefined ? [0, 1] : [under ? 1 : 0]) if (seen[at(i, j, u)] && Math.hypot(H.x0 + i * S - x, H.z0 + j * S - z) <= r) return true; return false; };
const want = (what, x, z, r, under) => { if (!reach(x, z, r, under)) fail(`${what} at ${x.toFixed(1)}, ${z.toFixed(1)} (ground ${H.groundAt(x, z).toFixed(1)}, clear ${H.clearAt(x, z).toFixed(1)})`); };
for (const s of land.spots) want('spot ' + s.id, ...s.at, .75, H.bridgeAt(...s.at) ? !!s.under : undefined);
for (const s of land.secrets || []) want('secret ' + s.id, ...s.at, .75);
for (const o of land.overlooks || []) want('overlook ' + o.id, ...o.at, .75);
for (const p of land.plots) { if (p.kind === 'stall') continue; const r = p.d / 2 + 1.1; want('door of ' + p.id, p.x + Math.sin(p.yaw) * r, p.z + Math.cos(p.yaw) * r, 1.3); }
for (const f of land.finds || []) want('find ' + f.id, ...f.at, 1.6);   // BLOOM:
for (const c of land.camps) { want('camp ' + c.id, ...c.at, .75); for (const b of H.bridges) if (Math.hypot(...['x', 'z'].map((_, k) => c.at[k] - (b.a[k] + b.b[k]) / 2)) < 14) fail(`camp ${c.id} is too close to ${b.id}`); const city = land.regions.find(r => r.city && inside(c.at, r.poly)); if (city) fail(`camp ${c.id} is inside the city (${city.name})`); }
for (const b of land.bosses || []) { want('boss ground ' + b.id, ...b.at, 1); let blocked = 0, all = 0; for (let a = 0; a < 6.28; a += .2) for (let r = 2; r < b.r; r += 1.5) { all++; if (H.clearAt(b.at[0] + Math.sin(a) * r, b.at[1] + Math.cos(a) * r) < 0) blocked++; } if (blocked / all > .04) fail(`boss ground ${b.id}: ${(blocked / all * 100) | 0}% of it can't be stood on`); }
if (land.id === 'redmoon') {   // everybody the stories put somewhere (js/data/people/redmoon.js) and every spot of the quests
  const { PEOPLE } = await import('../../js/data/people/redmoon.js'), { AT } = await import('../../js/data/quests/redmoon/places.js');
  for (const k in AT) want('quest spot ' + k, ...AT[k], .6); for (const p of PEOPLE) for (const s of [p, ...(p.spots || [])]) if (s.at) want('person ' + p.id, ...s.at, .6);
}
function inside([x, z], P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
// can the camera see the street? It stands 12.5 m up and 9.5 m south of the hero. A house whose wall or roof is in the way hides him.
{ let all = 0, hid = 0; const spots = new Map(), houses = land.plots.filter(p => p.kind !== 'stall').map(p => ({ ...p, y: H.groundAt(p.x, p.z) + (p.h || land.tall?.[p.kind] || 6) }));
  for (let j = 0; j < H.nz; j += 2) for (let i = 0; i < H.nx; i += 2) { const k = j * H.nx + i; if (!seen[k * 2] || H.clear[k] < 0) continue; const x = H.x0 + i * S, z = H.z0 + j * S, r = land.regions.find(q => inside([x, z], q.poly)); if (!r?.city) continue; all++;
    const near = houses.filter(p => Math.abs(p.x - x) < p.w && p.z > z - 1 && p.z < z + 14); let by = null; for (let t = .06; t < 1 && !by; t += .06) { const pz = z + 9.5 * t, py = H.ground[k] + 1 + 11.5 * t; by = near.find(p => py < p.y && Math.abs(x - p.x) < p.w / 2 && Math.abs(pz - p.z) < p.d / 2) || null; } if (by) { hid++; spots.set(by.id, (spots.get(by.id) || 0) + 1); } }
  console.log(`streets hidden behind a house: ${(hid / all * 100).toFixed(1)}% of the city`, [...spots].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => `${k} (${n} sq m)`).join('  ')); if (hid / all > .05) fail('too much of the city is hidden behind houses'); }
// islands: walkable ground nobody can reach on foot (a leap could land there)
let lost = 0; const where = new Map(); for (let j = 0; j < H.nz; j++) for (let i = 0; i < H.nx; i++) { const k = j * H.nx + i; if (H.clear[k] > .3 && !seen[k * 2] && !seen[k * 2 + 1]) { lost++; const key = `${Math.round((H.x0 + i * S) / 15) * 15},${Math.round((H.z0 + j * S) / 15) * 15}`; where.set(key, (where.get(key) || 0) + 1); } }
console.log(`${(lost * S * S) | 0} square meters can be stood on but not walked to:`, [...where].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, n]) => `${k} (${(n * S * S) | 0})`).join('  '));

// ---------- walkers: stepHero's rules (js/game/heroMoves.js), long and short steps ----------
let seed = 7; const rnd = () => ((seed = Math.imul(1664525, seed) + 1013904223 | 0) >>> 0) / 4294967296, SLIDE = [.45, -.45, .85, -.85, 1.22, -1.22];
function step(p, me, x, z) {
  const x0 = p.x, z0 = p.z, from = { x: x0, z: z0 }; let edge = false; const ok = q => H.walk(q.x, q.z, me, from);
  for (const [tx, tz] of [[x, z], [x, p.z], [p.x, z]]) { const q = { x: tx, z: tz }; H.push(q, .45, me); if (ok(q)) { const m = Math.hypot(q.x - p.x, q.z - p.z) > 1e-4; p.x = q.x; p.z = q.z; if (m) return true; } else edge = true; }
  if (edge) for (const a of SLIDE) { const c = Math.cos(a), s = Math.sin(a), k = Math.max(.45, c), dx = (x - x0) * k, dz = (z - z0) * k, q = { x: x0 + dx * c - dz * s, z: z0 + dx * s + dz * c }; H.push(q, .45, me); if (ok(q) && Math.hypot(q.x - x0, q.z - z0) > 1e-4) { p.x = q.x; p.z = q.z; return true; } }
  return false;
}
const homes = [land.start, ...land.spots.map(s => s.at), ...land.camps.map(c => c.at)], walkers = opt('walkers', 60), steps = opt('steps', 5000); let climbs = 0, left = 0, frozen = 0, far = 0;
for (let w = 0; w < walkers; w++) {
  const p = { x: homes[w % homes.length][0], z: homes[w % homes.length][1] }, me = H.follow(); me.to(p.x, p.z, !!land.spots[(w % homes.length) - 1]?.under);
  if (!H.walk(p.x, p.z, me)) continue; let a = rnd() * 6.28, hold = 0;
  for (let n = 0; n < steps; n++) {
    if (--hold < 0) { a = rnd() * 6.28; hold = 20 + rnd() * 160; } const l = n % 40 < 6 ? .8 : .11 + rnd() * .2, h = me.h, x0 = p.x, z0 = p.z;
    if (!step(p, me, x0 + Math.sin(a) * l, z0 + Math.cos(a) * l)) { hold = 0; let free = false; for (let k = 0; k < 16 && !free; k++) { const q = { ...p }; free = step(q, me, x0 + Math.sin(k * .39) * .3, z0 + Math.cos(k * .39) * .3); } if (!free) { frozen++; fail(`walker stuck at ${x0.toFixed(2)}, ${z0.toFixed(2)}`); break; } }
    me.to(p.x, p.z); const d = Math.hypot(p.x - x0, p.z - z0); far += d;
    if (Math.abs(me.h - h) > .7 + 1.2 * d) { climbs++; if (climbs < 6) fail(`a wall was climbed at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}: ${h.toFixed(1)} to ${me.h.toFixed(1)}`); }
    if (!H.walk(p.x, p.z, me)) { left++; if (left < 6) fail(`off the land at ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`); break; }
  }
  if (!reach(p.x, p.z, .9)) fail(`walker ended somewhere nobody can walk to: ${p.x.toFixed(1)}, ${p.z.toFixed(1)}`);
}
console.log(`${walkers} walkers, ${(far / 1000).toFixed(1)} km: ${climbs} walls climbed, ${left} left the land, ${frozen} stuck`);
console.log(bad ? `${bad} problems` : 'all good'); process.exit(bad ? 1 : 0);
