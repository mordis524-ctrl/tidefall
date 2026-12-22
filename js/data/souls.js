// SOULS: one soul per enemy type, plus secret legendary souls. Every number here is tunable.
// kind: 'minion' (goes in one of the 5 outer altar slots) or 'boss' (the center slot).
// tier sets the drop odds: normal / strong minion souls, boss souls (odds on the soul), legendary (any boss).
// give: stat bonuses (fractions: .05 = +5%; crit is added straight to crit chance; regen is health per second).
// power: a small (minion) or big (boss) effect run by js/souls/soulPowers.js. Its numbers are at rank I and grow with rank.
// aura: a cosmetic aura unlocked the first time you find the soul (auras helper's unlockAura, through a guarded hook).
// icon: the drawn glyph on the soul orb (a name from js/ui/icons.js).
// price: boss tokens at the Spirit Medium. No price = never for sale (legendary and secret souls).
export const SOUL_RARITY = {
  common:    { name: 'Common',    color: '#3fc6f0', essence: 6 },
  rare:      { name: 'Rare',      color: '#4f78ff', essence: 15 },
  epic:      { name: 'Epic',      color: '#a855f0', essence: 40 },
  legendary: { name: 'Legendary', color: '#ffa81e', essence: 0 },   // legendary souls can't be released
};

export const SOULS = {
  sailor: { enemy: 'sailor', name: 'Drowned Sailor Soul', kind: 'minion', tier: 'normal', rarity: 'common', icon: 'anchor', price: 2,
    power: { id: 'ghostShipmate', name: 'Ghost Shipmate', chance: .12, cooldown: 10, seconds: 5, damage: .5, every: .8 },
    text: r => `On kill: ${pct(.12)} chance a ghost sailor fights beside you for ${5 + (r - 1)} s` },
  archer: { enemy: 'archer', name: 'Puffer Gunner Soul', kind: 'minion', tier: 'normal', rarity: 'common', icon: 'arrow', price: 2,
    give: { crit: .02 } },
  skeleton: { enemy: 'skeleton', name: 'Rattling Soul', kind: 'minion', tier: 'normal', rarity: 'common', icon: 'skull', price: 2,
    give: { moveSpeed: .04 } },
  crab: { enemy: 'crab', name: 'Plunder Crab Soul', kind: 'minion', tier: 'strong', rarity: 'rare', icon: 'crab', price: 4,
    give: { health: .05, healing: .05 } },
  frostTitan: { enemy: 'frostTitan', name: 'Frost Titan Soul', kind: 'minion', tier: 'strong', rarity: 'rare', icon: 'snowflake', price: 4,
    power: { id: 'frostBurst', name: 'Frost Burst', cooldown: 6, radius: 3.2, damage: .6, slow: .4, slowSeconds: 2 },
    text: r => `When you are hit: a frost burst hits nearby enemies for ${pct(.6 * rankMul(r))} damage and slows them (6 s cooldown)` },
  frostColossus: { enemy: 'frostColossus', name: 'Frostshard Soul', kind: 'minion', tier: 'strong', rarity: 'epic', icon: 'crystal', price: 6,
    give: { damage: .04 }, aura: 'frostBreath' },
  // WORLD BOSSES (js/data/valeGiants.js): sure to drop on the first win, a chance on rematches. Never for sale.
  brasscap: { enemy: null, name: 'Soul of Brasscap', kind: 'minion', tier: 'world', rarity: 'epic', icon: 'shield',
    give: { health: .08, damage: .04 } },
  mistralune: { enemy: null, name: 'Soul of Mistralune', kind: 'minion', tier: 'world', rarity: 'epic', icon: 'star',
    give: { crit: .04, moveSpeed: .05 } },
  // boss souls: one big power each
  captain: { enemy: 'captain', name: 'Soul of the Drowned Captain', kind: 'boss', tier: 'boss', rarity: 'epic', icon: 'wheel', odds: 1 / 15, price: 10,
    power: { id: 'ghostSalvo', name: 'Ghost Cannon Salvo', shots: 4, damage: 1.1, radius: 2.3, gap: .22 },
    text: r => `Your ultimate (R) fires a ghost cannon salvo: ${4 + Math.floor((r - 1) / 2)} cannonballs, each ${pct(1.1 * rankMul(r))} damage` },
  iceTroll: { enemy: 'iceTroll', name: 'Soul of the Ice Giant', kind: 'boss', tier: 'boss', rarity: 'epic', icon: 'iceCrown', odds: 1 / 20, price: 10,
    power: { id: 'icicleChunks', name: 'Icicle Chunks', count: 3, life: 3.5, radius: 1.3, damage: .3, tick: .5, slow: .4, cooldown: 3 },
    text: r => `Your area abilities leave ${3} icicle chunks that hurt (${pct(.3 * rankMul(r))} damage) and slow enemies touching them` },
  emberTyrant: { enemy: 'emberTyrant', name: 'Soul of the Forge Tyrant', kind: 'boss', tier: 'boss', rarity: 'epic', icon: 'anvil', odds: 1 / 25, price: 10,
    power: { id: 'forgeHeat', name: 'Forge Heat', heat: 20, radius: 3.6, damage: 1.6 }, aura: 'emberWake',
    text: r => `Your hits build heat; every 20 hits it bursts into flame around you for ${pct(1.6 * rankMul(r))} damage` },
  // secret legendary: any boss, about 1 in 100 boss kills
  heartOfTide: { enemy: null, name: 'Heart of the Tide', kind: 'boss', tier: 'legendary', rarity: 'legendary', icon: 'tideHeart', secret: true, odds: 1 / 100,
    power: { id: 'undyingTide', name: 'Undying Tide', below: .25, heal: .35, cooldown: 90, protect: 1 }, give: { health: .04 }, aura: 'starfallCrown',
    text: r => `+4% health. When a hit leaves you under 25% health, the tide heals ${pct(.35 * rankMul(r))} of your health (90 s cooldown)` },
};
export const SOUL_ORDER = ['sailor', 'archer', 'skeleton', 'crab', 'frostTitan', 'frostColossus', 'brasscap', 'mistralune', 'captain', 'iceTroll', 'emberTyrant', 'heartOfTide'];

export const SOUL_RULES = {
  odds: { normal: 1 / 150, strong: 1 / 400, elite: 1 / 25 },   // boss and legendary odds are on the soul (odds)
  luckyMul: 50,                    // ?souls=lucky multiplies every soul chance by this
  tokensPerBoss: 1,                // boss tokens for every boss kill
  maxRank: 5,
  rankStep: .25,                   // each rank adds 25% of the rank I value (rank V = 2x)
  rankCost: [null, { copies: 1, essence: 20 }, { copies: 2, essence: 40 }, { copies: 3, essence: 80 }, { copies: 4, essence: 160 }],   // index = current rank
  minionSlots: 5,
};
export const rankMul = r => 1 + (Math.max(1, r) - 1) * SOUL_RULES.rankStep;
function pct(v) { return Math.round(v * 100) + '%'; }

// Labels for the stat bonuses (soulBonus keys).
export const SOUL_STATS = {
  health: v => `+${pct(v)} health`, damage: v => `+${pct(v)} damage`, crit: v => `+${pct(v)} crit chance`,
  moveSpeed: v => `+${pct(v)} move speed`, healing: v => `+${pct(v)} healing received`, regen: v => `+${Math.round(v * 10) / 10} health per second`,
  gold: v => `+${pct(v)} gold`,
};
// What a soul does at rank r, as one line of text.
export function soulText(id, r = 1) {
  const s = SOULS[id]; if (!s) return '';
  const parts = [];
  if (s.text) parts.push(s.text(r));
  else for (const [k, v] of Object.entries(s.give || {})) parts.push(SOUL_STATS[k]?.(v * rankMul(r)) || k);
  if (s.aura) parts.push('Unlocks an aura');
  return parts.join(' · ');
}
