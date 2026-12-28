// WHAT THE WORLD SAYS ABOUT YOU: rules only, no screen, no three.js (checked by tools/check-fame.mjs). Data: js/data/fame.js. Notes: docs/FAME.md.
// Saved on the hero, plain data:  hero.fame { counts: { pincher: 7, died: 1 }, deeds: { crabs: 512 }, told: { hoist: { crabs: 530 } }, names: { hoist: 'the Crab People' } }
//   deeds = when it happened, told = when a town heard of it (both in seconds of playing), names = what a town calls the crew.
import { DEEDS, RANKS, PLACES, NEWS, CREW, CREW_WORDS } from '../data/fame.js';
import { know } from '../story/facts.js';

const BY = new Map(DEEDS.map(d => [d.id, d]));
export const deed = id => BY.get(id);
export function fameOf(h) { const f = h.fame = h.fame && typeof h.fame === 'object' ? h.fame : {}; for (const k of ['counts', 'deeds', 'told', 'names']) if (!f[k] || typeof f[k] !== 'object') f[k] = {}; return f; }
export const count = (h, what, n = 1) => { const c = fameOf(h).counts; return c[what] = (c[what] || 0) + n; };
// Has something new been done? Returns the ids of deeds that are new
export function settleDeeds(h, now = {}) {
  const f = fameOf(h), out = []; for (const d of DEEDS) { if (f.deeds[d.id] !== undefined) continue; if (d.count ? (f.counts[d.count[0]] || 0) >= d.count[1] : know(h, d.when, now)) { f.deeds[d.id] = Math.round(h.playTime || 0); out.push(d.id); } } return out;
}
// How a town knows a story: 'home', 'near', 'far'
export function howTold(d, town) { if (!d.where) return 'home'; if (d.where === town) return 'home'; const a = PLACES[d.where]?.isle, b = PLACES[town]?.isle; return a && a === b ? (d.home.length && PLACES[town]?.town ? 'home' : 'near') : 'far'; }
// The news arrives. In the town itself at once, from the same island a little later, across the sea much later. Returns what is new there
export function hear(h, town) {
  const f = fameOf(h), t = f.told[town] ??= {}, now = h.playTime || 0, out = []; for (const id in f.deeds) { if (t[id] !== undefined || !BY.has(id)) continue; const d = BY.get(id), how = howTold(d, town), wait = !d.where || d.where === town ? 0 : how === 'far' ? NEWS.far : NEWS.near; if (now - f.deeds[id] < wait || !d[how]?.length) continue; t[id] = Math.round(now); out.push(id); } return out;
}
export const known = (h, town) => Object.entries(fameOf(h).told[town] || {}).map(([id, t]) => ({ ...BY.get(id), t })).filter(d => d.id);
export const weight = (h, town) => known(h, town).reduce((a, d) => a + d.size, 0);
export const rankIn = (h, town) => { const w = weight(h, town); return RANKS.findLastIndex(r => w >= r.from); };
export const crewOf = h => Object.keys(CREW).filter(k => CREW[k].with && know(h, CREW[k].with));
// What they call you: the biggest story with a name in it, the newer one when two are as big. Before that only your own name
export function nameIn(h, town) { const l = known(h, town).filter(d => d.calls).sort((a, b) => b.size - a.size || b.t - a.t); return l[0]?.calls || null; }
// Did the name change? { was, now } the first time and every time a bigger story takes over, else null
export function rename(h, town) { const f = fameOf(h), now = nameIn(h, town), was = f.names[town] || null; if (!now || now === was) return null; f.names[town] = now; return { was, now }; }
export const fill = (text, h, town) => { const n = nameIn(h, town); return text.replaceAll('{crew}', n ? n : h.name || 'you').replaceAll('{name}', h.name || 'friend').replace(/([.!?…] |^)(the )/g, (_, a, b) => a + 'The ') /* a crew called "the ..." at the start of a sentence */; };
// Lines somebody with this manner may say about you here. kid = children say their own
export function linesFor(h, town, manner, { fresh = 0 } = {}) {
  const out = []; for (const d of known(h, town)) { const how = howTold(d, town), list = manner === 'kid' ? d.kid || [] : d[how] || []; for (const [i, l] of list.entries()) { const o = typeof l === 'string' ? { t: l } : l; if (o.m && o.m !== manner) continue; out.push({ id: `${d.id}.${manner === 'kid' ? 'kid' : how}.${i}`, deed: d.id, mood: d.mood, size: d.size, own: !!o.m, text: o.t, t: d.t }); } } void fresh; return out;
}
// Is this person cold to you right now? The dark stories weigh against the good ones
export const cold = (h, town) => { let g = 0, b = 0; for (const d of known(h, town)) d.mood === 'dark' ? b += d.size : d.mood === 'good' ? g += d.size : 0; return b > 4 && b > g * .7; };
export { CREW_WORDS };
