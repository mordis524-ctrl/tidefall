// SOULS: pure rules (no screens, no 3D). Hero save shape (hero.souls):
//   owned:  { soulId: copies }     copies you hold (1+ = you have it)
//   ranks:  { soulId: 1..5 }
//   altar:  { boss: soulId|null, minions: [soulId|null x5] }
//   essence, tokens                 spirit essence (from releasing souls) and boss tokens (one per boss kill)
//   seen:   [enemyType]             enemies met (the Codex shows their name)
//   found:  [soulId]                souls ever found (stays even if you release them)
//   auras:  [auraId]                auras granted by cosmetic souls (kept so the auras system can catch up)
import { SOULS, SOUL_RULES, SOUL_RARITY, rankMul } from '../data/souls.js';
import { NEW } from '../data/newLooks.js';
// OLDSOULS: the soul board (js/soulBoard/) took the place of all of this (the owner, Dec 31). Nothing drops and nothing on an altar helps; what a hero owns stays in his save, untouched. Back: &old=noOldSouls
export const over = () => NEW.noOldSouls && NEW.soulBoard;

// Migration + defaults: called once from js/save.js fillDefaults (old heroes get an empty altar).
export function soulState(hero) {
  const s = hero.souls = (hero.souls && typeof hero.souls === 'object') ? hero.souls : {};
  if (!s.owned || typeof s.owned !== 'object') s.owned = {};
  if (!s.ranks || typeof s.ranks !== 'object') s.ranks = {};
  if (!s.altar || typeof s.altar !== 'object') s.altar = {};
  if (s.altar.boss === undefined || (s.altar.boss && !SOULS[s.altar.boss])) s.altar.boss = null;
  if (!Array.isArray(s.altar.minions)) s.altar.minions = [];
  s.altar.minions = Array.from({ length: SOUL_RULES.minionSlots }, (_, i) => SOULS[s.altar.minions[i]] ? s.altar.minions[i] : null);
  for (const k of ['essence', 'tokens']) if (typeof s[k] !== 'number') s[k] = 0;
  for (const k of ['seen', 'found', 'auras']) if (!Array.isArray(s[k])) s[k] = [];
  for (const id of Object.keys(s.owned)) if (!SOULS[id] || !(s.owned[id] > 0)) delete s.owned[id];
  s.v = 1;
  return s;
}

export const owns = (hero, id) => (soulState(hero).owned[id] || 0) > 0;
export const rankOf = (hero, id) => soulState(hero).ranks[id] || 1;
export const onAltar = (hero, id) => { const a = soulState(hero).altar; return a.boss === id || a.minions.includes(id); };

// Add one copy. Returns { first } (first = never found before).
export function addSoul(hero, id) {
  const s = soulState(hero); if (!SOULS[id]) return null;
  const first = !s.found.includes(id);
  s.owned[id] = (s.owned[id] || 0) + 1;
  if (first) s.found.push(id);
  if (!s.ranks[id]) s.ranks[id] = 1;
  const aura = SOULS[id].aura;
  const newAura = !!aura && !s.auras.includes(aura);
  if (newAura) s.auras.push(aura);
  return { first, aura: newAura ? aura : null };
}
// Owner (Dec 21: "I got one and couldn't find it"): true when the hero holds a soul that isn't on the altar and a slot
// of its kind is empty. The Souls hub tab shows a glowing dot in town while this is true.
export function altarHint(hero) {
  const s = soulState(hero), a = s.altar;
  return Object.keys(s.owned).some(id => !onAltar(hero, id) && (SOULS[id].kind === 'boss' ? !a.boss : a.minions.includes(null)));
}
export function markSeen(hero, enemy) { const s = soulState(hero); if (enemy && !s.seen.includes(enemy)) { s.seen.push(enemy); return true; } return false; }

// Place a soul in a slot ('boss' or 0..4); id null empties it. Returns an error text or ''.
export function place(hero, slot, id) {
  const s = soulState(hero), a = s.altar;
  if (id) {
    const d = SOULS[id]; if (!d || !owns(hero, id)) return 'You don\'t have that soul';
    if ((slot === 'boss') !== (d.kind === 'boss')) return slot === 'boss' ? 'Only boss souls fit the center' : 'Boss souls go in the center';
    if (slot !== 'boss') { const at = a.minions.indexOf(id); if (at >= 0 && at !== slot) a.minions[at] = null; }
  }
  if (slot === 'boss') a.boss = id; else a.minions[slot] = id;
  return '';
}

export function rankCost(hero, id) {
  const r = rankOf(hero, id); if (r >= SOUL_RULES.maxRank) return null;
  return SOUL_RULES.rankCost[r];
}
// Uses duplicate copies (you always keep one) + essence.
export function rankUp(hero, id) {
  const s = soulState(hero), c = rankCost(hero, id);
  if (!c) return 'Already at rank V';
  if ((s.owned[id] || 0) - 1 < c.copies) return `Needs ${c.copies} more cop${c.copies === 1 ? 'y' : 'ies'}`;
  if (s.essence < c.essence) return `Needs ${c.essence} spirit essence`;
  s.owned[id] -= c.copies; s.essence -= c.essence; s.ranks[id] = rankOf(hero, id) + 1;
  return '';
}
export const releaseValue = id => SOUL_RARITY[SOULS[id]?.rarity]?.essence || 0;
// Release one copy for essence. The last copy can't go while it sits on the altar; legendary souls can't be released.
export function release(hero, id) {
  const s = soulState(hero), d = SOULS[id];
  if (!d || !owns(hero, id)) return 'You don\'t have that soul';
  if (!releaseValue(id)) return 'This soul is too precious to release';
  if (s.owned[id] === 1 && onAltar(hero, id)) return 'Take it off the altar first';
  s.owned[id]--; if (!s.owned[id]) delete s.owned[id];
  s.essence += releaseValue(id);
  return '';
}
export const forSale = id => { const d = SOULS[id]; return !!d && !!d.price && !d.secret && d.tier !== 'legendary'; };
export function buy(hero, id) {
  const s = soulState(hero), d = SOULS[id];
  if (!forSale(id)) return 'The Medium will not part with this soul';
  if (!s.seen.includes(d.enemy)) return 'You have not met this spirit yet';
  if (s.tokens < d.price) return `Needs ${d.price} boss tokens`;
  s.tokens -= d.price; addSoul(hero, id);
  return '';
}

// ---- drop rolls ----
// Chance for an enemy kill. elite = true uses the elite chance.
export function killChance(type, elite, mul = 1) {
  const d = SOULS[type]; if (!d || d.kind !== 'minion') return 0;
  return Math.min(1, (elite ? SOUL_RULES.odds.elite : SOUL_RULES.odds[d.tier] || 0) * mul);
}
// Boss kill: returns the soul ids that dropped (its own soul, maybe the legendary).
export function rollBoss(type, rnd, mul = 1) {
  const got = [];
  if (SOULS[type]?.kind === 'boss' && rnd() < Math.min(1, SOULS[type].odds * mul)) got.push(type);
  for (const [id, d] of Object.entries(SOULS)) if (d.tier === 'legendary' && rnd() < Math.min(1, d.odds * mul)) got.push(id);
  return got;
}

// ---- bonuses from the altar ----
let bonuses = {}, powers = {};
// Recompute after any altar or rank change (and when a hero loads).
export function refreshBonuses(hero) {
  bonuses = {}; powers = {};
  if (!hero || over()) return;
  const a = soulState(hero).altar;
  for (const id of [a.boss, ...a.minions]) {
    const d = SOULS[id]; if (!d || !owns(hero, id)) continue;
    const m = rankMul(rankOf(hero, id));
    for (const [k, v] of Object.entries(d.give || {})) bonuses[k] = (bonuses[k] || 0) + v * m;
    if (d.power) powers[d.power.id] = { ...d.power, rank: rankOf(hero, id), mul: m };
  }
}
// soulBonus('health' | 'damage' | 'crit' | 'moveSpeed' | 'healing' | 'regen' | 'gold'), like petBonuses' bonus().
export const soulBonus = key => bonuses[key] || 0;
// Active powers on the altar: { powerId: { ...numbers, rank, mul } }.
export const soulPower = id => powers[id] || null;
// main.js recalc(): add the altar's stats to the gear stats object g before it is applied, so they are
// added and taken away exactly like gear (st.gb keeps track). Percent stats use the hero's own base (no gear, no souls).
export function addSoulStats(g, st) {
  const baseHp = st.maxHp - (st.gb?.hp || 0), baseDmg = st.dmg - (st.gb?.dmg || 0);
  g.hp += Math.round(baseHp * soulBonus('health'));
  g.dmg += Math.round(baseDmg * soulBonus('damage'));
  g.crit = Math.round((g.crit + soulBonus('crit')) * 1000) / 1000;
  g.ms = Math.round((g.ms + soulBonus('moveSpeed')) * 1000) / 1000;
  g.regen = Math.round((g.regen + soulBonus('regen')) * 10) / 10;
  return g;
}
// Test shortcut ?souls=all: one of every soul (plus spare copies, essence and tokens) so the screens can be checked,
// and the altar filled so soul powers work right away in a fight (the altar can only be changed in town):
// the best boss soul in the center (or `center`, e.g. ?souls=all&altar=captain), five minion souls around it
// (souls with a power first, then by rarity).
export function grantAllSouls(hero, center = null) {
  const s = soulState(hero);
  for (const id of Object.keys(SOULS)) { addSoul(hero, id); addSoul(hero, id); if (SOULS[id].enemy) markSeen(hero, SOULS[id].enemy); }
  s.essence = Math.max(s.essence, 300); s.tokens = Math.max(s.tokens, 25);
  const order = Object.keys(SOUL_RARITY), score = id => (SOULS[id].power ? 10 : 0) + order.indexOf(SOULS[id].rarity);
  const best = kind => Object.keys(SOULS).filter(id => SOULS[id].kind === kind).sort((a, b) => score(b) - score(a));
  s.altar.boss = SOULS[center]?.kind === 'boss' ? center : best('boss')[0] || null;
  s.altar.minions = Array.from({ length: SOUL_RULES.minionSlots }, (_, i) => best('minion')[i] || null);
}
