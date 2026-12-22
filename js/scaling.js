// LEVEL SCALING rules (pure: numbers in, numbers out; no Three.js, no DOM, no game state), so a co-op server can
// run the same math. Every number lives in js/data/scaling.js.
//   xpToNext(level)                   XP to go from level to level + 1
//   enemyLevel(heroLevel, zoneId, boss)  the level an enemy spawns at
//   enemyStats(def, level, tier, room)   an enemy's health, damage and kill XP at that level, tier and run room
//   bossOver(heroLevel, zoneId)        extra boss health and damage when the hero is over the dungeon's level
//   killGold(level, tier, room, roll)    gold in one coin drop (roll = a random number 0-1)
//   chestGold(gold, level, tier, room)   treasure-room / boss treasure gold at that enemy level and tier
//   petKillXp(xp, level, tier, room)     a pet's XP from one kill (the hero's kill XP without the level bonus)
//   tierFor / tierUnlocked / markBossBeaten / scalingState   the hero's difficulty tier and what it has unlocked
import { XP_CURVE, ENEMY_LEVEL, BOSS_OVER, ZONE_BOSSES, ENEMY_GROWTH, KILL_REWARDS, TIERS, DEFAULT_TIER, CHEST_GOLD, PET_XP } from './data/scaling.js';

export const MAX_LEVEL = XP_CURVE.cap;
export const tierOf = id => TIERS[id] || TIERS[DEFAULT_TIER];

// ---------- XP ----------
export function xpToNext(level) {
  const L = Math.max(1, Math.min(level || 1, XP_CURVE.cap));
  return Math.round(XP_CURVE.base + XP_CURVE.perLevel2 * L * L);
}
// Old saves kept xp against the old x1.35 curve: keep the same share of the bar, measured on the new curve.
export function convertXp(level, xp, oldNext) {
  const next = xpToNext(level), share = oldNext > 0 ? Math.min(.999, Math.max(0, (xp || 0) / oldNext)) : 0;
  return { xp: Math.floor(share * next), next };
}

// ---------- enemy level ----------
// heroLevel: the hero's level (in co-op, the party's level: the caller decides, e.g. the average).
export function enemyLevel(heroLevel, zoneId, boss = false) {
  const hero = Math.max(1, Math.round(heroLevel || 1)), T = ENEMY_LEVEL.trail;
  const trailed = hero - Math.floor(Math.max(0, hero - T.from) / T.per);
  const floor = (ENEMY_LEVEL.floors[zoneId] ?? ENEMY_LEVEL.defaultFloor) + (boss ? ENEMY_LEVEL.boss : 0);
  return Math.max(floor, trailed);
}

// How much more health and damage a dungeon boss gets when the hero is over its own level (BOSS_OVER). Other zones: none.
export function bossOver(heroLevel, zoneId) {
  const floor = ENEMY_LEVEL.floors[zoneId];
  const over = floor == null ? 0 : Math.min(BOSS_OVER.max, Math.max(0, Math.round(heroLevel || 1) - floor - ENEMY_LEVEL.boss));
  return { over, hp: 1 + BOSS_OVER.hp * over, dmg: 1 + BOSS_OVER.dmg * over };
}

// ---------- enemy strength ----------
// def: the enemy's entry from js/data/enemies.js (hp, hpW, dmg, dmgW, xp, boss). Optional def.baseHp / def.baseDmg
// replace hp / dmg (the Creator's Stats Editor overrides). room: run room level (1 = first room) or ?wave=N.
// Returns { level, tier, hp, dmg, xp, hpMul, dmgMul } (dmgMul also scales bosses' special attacks).
// extra: { hp, dmg } multipliers on top (bossOver).
export function enemyStats(def, level = 1, tier = DEFAULT_TIER, room = 1, extra = { hp: 1, dmg: 1 }) {
  const G = ENEMY_GROWTH, t = tierOf(tier), L = Math.max(1, level), step = def.boss ? 0 : Math.max(0, (room || 1) - 1);
  const hpMul = (1 + G.hpPerLevel * (L - 1)) * (1 + G.room.hp * step) * t.hp * extra.hp;
  const dmgMul = (1 + G.dmgPerLevel * (L - 1)) * (1 + G.room.dmg * step) * t.dmg * extra.dmg;
  const hp = Math.max(1, Math.round(((def.baseHp ?? def.hp) + (def.hpW || 0)) * hpMul));
  const dmg = Math.round(((def.baseDmg ?? def.dmg) + (def.dmgW || 0)) * dmgMul);
  const xp = Math.round((def.xp ?? 12) * (1 + KILL_REWARDS.xpPerLevel * (L - 1)) * t.xp);
  return { level: L, tier: TIERS[tier] ? tier : DEFAULT_TIER, hp, dmg, xp, hpMul, dmgMul };
}

// ---------- gold ----------
export function killGold(level = 1, tier = DEFAULT_TIER, room = 1, roll = .5) {
  const g = KILL_REWARDS.gold, L = Math.max(1, level);
  const base = g.min + (g.max - g.min) * roll;
  return Math.max(1, Math.floor(base * (1 + g.perLevel * (L - 1)) * tierOf(tier).gold + g.perRoom * Math.max(0, room || 0)));
}

// SCALING: chest gold (treasure room, boss treasure). gold = the unscaled amount; room = run room level (0 = none).
export function chestGold(gold, level = 1, tier = DEFAULT_TIER, room = 0) {
  const L = Math.max(1, level || 1);
  return Math.max(0, Math.round(gold * (1 + CHEST_GOLD.roomStep * Math.max(0, room || 0)) * (1 + CHEST_GOLD.perLevel * (L - 1)) * tierOf(tier).gold));
}

// SCALING: pet XP from one kill. xp = the kill XP the hero got (already x level and tier, elites included).
// Takes the level bonus back out so the pet's flat curve keeps its old pace, then adds the old per-room bonus.
export function petKillXp(xp, level = 1, tier = DEFAULT_TIER, room = 0) {
  const L = Math.max(1, level || 1);
  let v = (xp || 0) / (1 + KILL_REWARDS.xpPerLevel * (L - 1));
  if (!PET_XP.tier) v /= tierOf(tier).xp;
  return Math.max(0, Math.round(v + PET_XP.perRoom * Math.max(0, room || 0)));
}

// ---------- difficulty tiers (kept on the hero: hero.scaling = { tier, beaten: { zoneId: [tier ids beaten] } }) ----------
export const TIER_IDS = Object.keys(TIERS);
// Fills hero.scaling on new and old heroes. accountBosses = boss ids this save has ever beaten (old saves:
// heroes who beat a boss before tiers existed keep Hard unlocked in that zone).
export function scalingState(hero, accountBosses = []) {
  if (!hero.scaling) {
    const beaten = {};
    if ((hero.bossKills || 0) > 0) for (const [zone, boss] of Object.entries(ZONE_BOSSES)) if (accountBosses.includes(boss)) beaten[zone] = [DEFAULT_TIER];
    hero.scaling = { tier: DEFAULT_TIER, beaten };
  }
  hero.scaling.beaten ??= {};
  if (!TIERS[hero.scaling.tier]) hero.scaling.tier = DEFAULT_TIER;
  return hero.scaling;
}
export function tierUnlocked(hero, tierId, zoneId) {
  const t = TIERS[tierId]; if (!t) return false;
  if (t.unlock === 'always') return true;
  const beaten = hero?.scaling?.beaten?.[zoneId] || [];
  return t.after ? beaten.includes(t.after) : beaten.length > 0;
}
// Does this hero have any tier above Normal unlocked anywhere (to show the toggle as usable)?
export const anyTierUnlocked = (hero, tierId) => Object.keys(hero?.scaling?.beaten || {}).some(z => tierUnlocked(hero, tierId, z));
// The tier a zone plays at: the hero's chosen tier if it is unlocked there, else the best unlocked one below it.
// override = a test link (?tier=hard): always wins.
export function tierFor(hero, zoneId, override = null) {
  if (override && TIERS[override]) return override;
  const want = hero?.scaling?.tier || DEFAULT_TIER;
  for (let i = TIER_IDS.indexOf(want); i > 0; i--) if (tierUnlocked(hero, TIER_IDS[i], zoneId)) return TIER_IDS[i];
  return DEFAULT_TIER;
}
export function markBossBeaten(hero, zoneId, tierId = DEFAULT_TIER) {
  const s = scalingState(hero), list = (s.beaten[zoneId] ??= []);
  if (!list.includes(tierId)) list.push(tierId);
  return s;
}
