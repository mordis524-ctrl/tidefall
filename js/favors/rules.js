// FAVORS, the rules only: what a hero has earned, wears and can call. No screen, no sound, nothing random.
// (js/data/favors.js has the words and numbers; js/favors/favors.js ties this to the game; node tools/favors/check.mjs tests it.)
// Saved on the hero:  hero.favors = { v: 1, worn: ['lightsOn'], told: { lightsOn: 1 }, rest: { notTonight: 5230 }, turn: { lightsOn: 2 } }
//   told = the hero has been told that he earned it     rest = play time (hero.playTime) at which a long rest is over     turn = calls so far: they take turns with their lines
// CO-OP: every hero keeps their own. A call is one small message, { id, answer, x, z, a, dmg, seed }: both browsers draw it, and the
// host's enemies feel it.
import { FAVORS, RULES } from '../data/favors.js';
import { FAVOR_LINES } from '../data/lines/favors.js';
import { know } from '../story/facts.js';

export const IDS = Object.keys(FAVORS).sort((a, b) => FAVORS[a].order - FAVORS[b].order);
export function favorState(h) {
  const s = h.favors = h.favors && typeof h.favors === 'object' ? h.favors : {};
  s.v ??= RULES.version; if (!Array.isArray(s.worn)) s.worn = []; for (const k of ['told', 'rest', 'turn']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  return s;
}
// 'have' | 'lost' (a choice cost it) | 'not' (yet)
export function standing(h, id, now = {}) {
  const F = FAVORS[id]; if (!F) return 'not';
  if (h.favors?.test?.[id]) return 'have';                                 // ?favor=<id> on a test hero
  if (know(h, F.needs, now)) return 'have';
  if (F.lost && know(h, F.lost.when, now)) return F.lostLater && know(h, F.lostLater.when, now) ? 'have' : 'lost';
  return 'not';
}
export const unlocked = (h, now) => h ? IDS.filter(id => standing(h, id, now) === 'have') : [];
// What the choice made in the story changes: the favor with its answer written over it.
export function answerOf(h, id, now = {}) {
  const F = FAVORS[id], forced = h?.favors?.test?.[id];
  return F.answers.find(a => typeof forced === 'string' ? a.id === forced : !a.when || know(h, a.when, now)) || F.answers.at(-1);
}
// n = how often he has called them: they never say the same thing twice in a row. by = who says it, null = nobody, it is written.
export function withAnswer(id, a, n = 0) {
  const F = FAVORS[id], A = typeof a === 'string' ? F.answers.find(x => x.id === a) || F.answers.at(-1) : a, all = FAVOR_LINES[id].arrive[A.id], l = all[n % all.length];
  return { ...F, id, answer: A.id, line: typeof l === 'string' ? l : l.text, by: typeof l === 'string' ? F.who[0] : l.by, n, look: A.look || '', why: A.why, sees: A.sees || F.sees, does: A.does || F.does, seconds: A.seconds || F.seconds, power: { ...F.power, ...A.set } };
}
export const favorOf = (h, id, now) => withAnswer(id, answerOf(h, id, now), h?.favors?.turn?.[id] || 0);
// What they say when the story is over and the favor is his: { who, text }. Or, while his choice has cost him the favor, that.
export const offerOf = (h, id, now = {}) => FAVOR_LINES[id].offer.find(l => !l.when || know(h, l.when, now));
export const lostOf = id => FAVOR_LINES[id].lost;
export const said = (h, id) => { const s = favorState(h); s.turn[id] = (s.turn[id] || 0) + 1; };
// "take 20% more": numbers inside the text come from the data, so the words can never be wrong.
const NUMBER = { more: v => Math.round((v - 1) * 100) + '%', health: v => Math.round(v * 100) + '%', hits: v => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][v] || v };
export const words = f => f.does.replace(/\{(\w+)\}/g, (_, k) => (NUMBER[k] || String)(f.power[k]));

export const places = h => Object.values(h?.guilds || {}).some(g => (g?.rank ?? -1) >= RULES.secondAt) ? 2 : 1;
export function worn(h, now) { const s = favorState(h), n = places(h); return s.worn.filter(id => standing(h, id, now) === 'have').slice(0, n); }
// Take one along (or put it back when it is already worn). True when something changed.
export function wear(h, id, now, fighting = false) {
  if (fighting || standing(h, id, now) !== 'have') return false;
  const s = favorState(h), list = worn(h, now), n = places(h);
  s.worn = list.includes(id) ? list.filter(x => x !== id) : [...list, id].slice(-n); return true;
}
// Earned since we last looked. The first one ever is taken along by itself.
export function news(h, now) {
  const s = favorState(h), list = unlocked(h, now).filter(id => !s.told[id]);
  for (const id of list) { s.told[id] = 1; if (worn(h, now).length < places(h) && !s.worn.includes(id)) s.worn.push(id); }
  return list;
}

// ---------- ready or not. One of these per hero in play; nothing here is saved except a long rest (longer than a fight).
export function createClock() {
  const left = new Map(), ago = new Map(); let calm = 99, fight = false;
  const long = id => FAVORS[id].cooldown >= 300;
  return {
    get fighting() { return fight; },
    // foes = is there an awake enemy near? Returns true in the frame a new fight begins.
    tick(dt, foes) {
      for (const [k, v] of left) left.set(k, Math.max(0, v - dt)); for (const [k, v] of ago) ago.set(k, v + dt);
      if (foes) { const begins = !fight; fight = true; calm = 0; if (begins) for (const [k, v] of left) if (v > 0 && !long(k) && (ago.get(k) ?? 99) >= RULES.freshAfter) left.set(k, 0); return begins; }
      calm += dt; if (calm > RULES.quiet) fight = false; return false;
    },
    wait(h, id) { return long(id) ? Math.max(0, (favorState(h).rest[id] || 0) - (h.playTime || 0)) : left.get(id) || 0; },
    ready(h, id) { return this.wait(h, id) <= 0; },
    used(h, id) { const F = FAVORS[id]; if (long(id)) favorState(h).rest[id] = (h.playTime || 0) + F.cooldown; else { left.set(id, F.cooldown); ago.set(id, 0); } },
    clear() { left.clear(); ago.clear(); calm = 99; fight = false; },
  };
}
export const callOf = (f, x, z, a, dmg, seed) => ({ id: f.id, answer: f.answer, x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100, a: Math.round(a * 100) / 100, dmg: Math.round(dmg * 10) / 10, seed, n: f.n });
