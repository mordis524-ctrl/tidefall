// CO-OP FOR GIANTS (js/boss/giantKit.js, redmoonGiants.js): one brain, two screens. In solo play nothing here runs.
//   the host   thinks. It picks whom the giant goes for, decides every move and tells the guest its name, its dice and how slow it comes.
//              20 times a second it also sends where the giant stands, its health and the spot it aims at.
//   the guest  plays the same move from the same data (same warnings, same dust, same openings), at the moment it sees the giant there, and
//              decides itself whether its OWN hero is hit. What it takes off a foot or a face goes to the host, who counts.
// So every number is shared and nobody is hit by something that wasn't on their own screen.
import { coop } from '../coop/state.js';
import { mix, mixAngle } from '../coop/playback.js';
import { COOP } from '../data/coop.js';

const r2 = v => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const dice = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const isGuest = () => coop.on && coop.guest;

const live = new Map(), beaten = {};      // id -> its brain on this page · id -> how often the friend's hero has won
let around = () => null, last = null;     // the playback's two pictures (guest) · the giants of the newest one
// ---------- host ----------
export const tell = (id, what, ...a) => { if (coop.host && coop.friend) coop.tell('giant', id, what, ...a); };
// Whom it goes for: the nearest hero who stands, kept until another one is clearly closer. `at` = its home, `leash` = how far it goes.
export function target(G, was) {
  const all = coop.heroes().filter(h => dist(h, { x: G.spec.at[0], z: G.spec.at[1] }) <= G.spec.leash); if (!all.length) return coop.heroes()[0] || null;
  const g = G.g.position, near = all.sort((a, b) => dist(a, g) - dist(b, g))[0], old = all.find(h => !!h.friend === !!was?.friend);
  return was && old && dist(old, g) < dist(near, g) / COOP.aggro.closer ? old : near;
}
// Is any hero in this warning, as far as the host knows? For moves that go on differently when they caught somebody.
export const caughtFriend = (m, inside) => { const f = coop.friend; return !!f && !f.dead && !f.at.dodge && inside(m, f.at.x, f.at.z); };
export const health = () => coop.on && coop.friend ? COOP.health.boss : 1;
export const heroDist = (x, z, me) => { const f = coop.on && coop.host && coop.friend?.at, d = Math.hypot(me.x - x, me.z - z); return f ? Math.min(d, Math.hypot(f.x - x, f.z - z)) : d; };
export const friendWins = id => beaten[id] || 0;
export function enter(id, G) { live.set(id, G); }
export function exit(id, G) { if (live.get(id) === G) live.delete(id); }
// ---------- guest ----------
export const hit = (id, part, lost) => coop.tell('giant', id, 'hit', part, r2(lost));
export const listed = id => !!last?.some(r => r[0] === id);
export function picture(id) {
  const S = around(); if (!S) return null; const a = S.a.g?.find(r => r[0] === id), b = S.b.g?.find(r => r[0] === id), p = a || b, q = b || a, k = Math.min(1, S.k); if (!p) return null;
  const n = (S.now.g?.find(r => r[0] === id)) || p, jump = Math.hypot(p[1] - q[1], p[2] - q[2]) > 6 ? 1 : k;
  return { x: mix(p[1], q[1], jump), z: mix(p[2], q[2], jump), face: mixAngle(p[3], q[3], k), tx: mix(p[4], q[4], k), tz: mix(p[5], q[5], k), hp: n[6], max: n[7], phase: n[8], state: n[9] };
}
// ---------- both ----------
export function setUp({ playback, wins, rematch }) {
  if (!coop.on) return; around = () => playback()?.around() || null;
  coop.giants = () => [...live].map(([id, G]) => [id, r2(G.g.position.x), r2(G.g.position.z), r2(G.face), r2(G.aim.x), r2(G.aim.z), Math.round(G.hp), Math.round(G.spec.hp), G.phase, G.state]);
  coop.sawGiants = () => { last = playback()?.around()?.now.g || null; };
  coop.hears.giant = (id, what, ...a) => {
    if (what === 'wins') { Object.assign(beaten, a[0]); return; }
    if (what === 'rematch') { rematch(id); return; }
    const G = live.get(id); if (!G) return;
    if (what === 'hit') { const q = coop.host && G.parts.find(p => p.id === a[0]); if (q && a[1] > 0) q.p.hp -= a[1]; return; }
    if (coop.guest) G.hear(what, a);
  };
  coop.tellWins = () => coop.tell('giant', '', 'wins', wins());
}
export const forget = () => { for (const k in beaten) delete beaten[k]; };
