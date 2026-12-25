// DANGER MARKS, the rules (pure: no three.js, no page). Numbers, words and who stands where: js/data/bossMarks.js.
// Saved per hero, only while the switch is on and only for bosses he has seen:
//   hero.bossMarks = { [id]: { zone, level, was, healed } }
//     level = his level when last seen, was = the worst this hero ever saw him as ('risky', 'crushing' or null), healed = the gold moment has been shown
import { GAPS, PLACES, SEAL, SECRET, WORDS } from '../data/bossMarks.js';
import { NEW } from '../data/tonightSwitches.js';
import { enemyLevel } from '../scaling.js';

const WORSE = { fair: 0, risky: 1, crushing: 2 };
const byId = new Map(PLACES.map(p => [p.id, p])), byName = new Map(PLACES.map(p => [p.name, p]));
const open = p => p && (!p.on || NEW[p.on]) ? p : null;
export const placeOf = id => open(byId.get(id));
export const placesIn = zone => PLACES.filter(p => p.zone === zone && open(p));

// How dangerous somebody of this level is for a hero of that level.
export function dangerOf(foeLevel, heroLevel) {
  const gap = (foeLevel || 1) - (heroLevel || 1);
  return gap <= GAPS.fair ? 'fair' : gap <= GAPS.risky ? 'risky' : 'crushing';
}

// ---------- who is who ----------
export const isSecret = e => !!(e.secret || e.def?.secret || SECRET.includes(e.def?.markId || e.type));
const LIES = { asleep: 1, stirring: 1, dying: 1, remains: 1 };   // js/boss/giantKit.js
// Up and about? Somebody asleep, or still in his entrance, gives nothing away.
export const awake = e => !e.dead && !e.dying && !e.entering && !e.staged && e.awake !== false && !e.def?.asleep && (!LIES[e.brain?.state] || !!e.brain.spec?.known);   // BLOOM: known = he sleeps in the open, everybody sees what he is
// The boss this enemy is: his id, or null (no boss, or nobody we keep a place for)
export function bossId(e) {
  const d = e.def; if (!d || d.giantPart) return null;
  if (isSecret(e)) return d.markId || e.type;
  return (open(byId.get(d.markId)) || open(byName.get(d.name)) || (d.boss ? open(byId.get(e.type)) : null))?.id || null;
}

// ---------- the hero's book ----------
// Old heroes have none, and a broken line in it must never stop a hero from loading.
export function readBook(hero) {
  const b = hero?.bossMarks, out = {};
  if (b && typeof b === 'object' && !Array.isArray(b)) for (const [id, r] of Object.entries(b)) if (r && typeof r === 'object') out[id] = tidy(r);
  return out;
}
const tidy = r => ({ zone: String(r.zone || ''), level: Math.max(1, Math.round(+r.level) || 1), was: WORSE[r.was] ? r.was : null, healed: !!r.healed });
export function openBook(hero) { hero.bossMarks = readBook(hero); return hero.bossMarks; }

// The level he stands at for this hero today
export function levelNow(id, heroLevel, last = 1) {
  const p = placeOf(id); if (!p) return last;
  return p.level ?? Math.max(p.min || 0, enemyLevel(heroLevel, p.zone, true));
}
// fair, risky, crushing, or ready = he once was too much for this hero, and now he isn't
export function stateOf(record, level, heroLevel) {
  const d = dangerOf(level, heroLevel);
  return d === 'fair' && record?.was ? 'ready' : d;
}
// He is on the hero's screen. True = something new to save.
export function see(book, id, zone, level, heroLevel) {
  const d = dangerOf(level, heroLevel), r = book[id];
  if (!r) { book[id] = { zone, level, was: d === 'fair' ? null : d, healed: false }; return true; }
  let news = false;
  if (r.level !== level) { r.level = level; news = true; }
  if (WORSE[d] > WORSE[r.was || 'fair']) { r.was = d; r.healed = false; news = true; }
  return news;
}
// After a level up (and once when a hero comes in): whose crack heals now? Each one only once. The strongest comes last, he is the one to remember.
export function heal(book, heroLevel, beaten = () => false) {
  const out = [];
  for (const id in book) {
    const r = book[id]; if (!r.was || r.healed || !placeOf(id) && !SECRET.includes(id)) continue;
    const level = levelNow(id, heroLevel, r.level); if (dangerOf(level, heroLevel) !== 'fair') continue;
    r.healed = true; if (!beaten(id)) out.push({ id, level });
  }
  return out.sort((a, b) => a.level - b.level);
}
export const winsOver = (hero, id) => hero?.worldBosses?.[id] || hero?.loot?.[id]?.wins || 0;

// ---------- words ----------
const fill = (s, n) => s.replace('{n}', n);
export const levelWord = n => fill(WORDS.level, n);
export const beatenWord = n => n === 1 ? WORDS.beaten[0] : fill(WORDS.beaten[1], n);
export const moreWord = n => fill(WORDS.more, n);

// ---------- the map ----------
// Pins of the bosses this hero has seen in this zone. spot(id) = where a boss without a place of his own stands (a dungeon), or null.
// Secrets never come from the book: the game adds one by hand while he is up.
export function pinsFor(hero, zone, heroLevel, spot = () => null) {
  const book = hero?.bossMarks || {}, out = [];
  for (const p of placesIn(zone)) {
    const r = book[p.id], wins = winsOver(hero, p.id); if (!r || SECRET.includes(p.id) || p.ownStone && wins) continue;
    const at = p.at || spot(p.id); if (!at) continue;
    out.push(pin(p.id, p.short || p.name, at, levelNow(p.id, heroLevel, r.level), r, heroLevel, wins));
  }
  return out;
}
export function pin(id, name, at, level, record, heroLevel, wins = 0) {
  const state = stateOf(record, level, heroLevel);
  return { at, name, icon: 'skull', color: PIN[state], detail: levelWord(level) + '. ' + (wins ? beatenWord(wins) : WORDS[state]), seal: { id, state, glows: state === 'ready' && !wins, ink: SEAL[state].light, note: name + ', ' + levelWord(level) } };
}
const PIN = Object.fromEntries(['fair', 'risky', 'crushing', 'ready'].map(k => [k, SEAL[k].body]));
