// Plain tuning reference for a future balance editor. Not imported by game code.
// hp and defense targets are editor proposals. Defense is mitigation fraction, not live armor.
export const BALANCE_BASELINE = {
  damageFormula: "round(amt * (buffActive ? buffMultiplier : 1) * (crit ? 1.8 : 1) * random(0.9, 1.1)); then apply existing target frontArmor if applicable",
  resourceRule: "No mana or energy. Abilities are gated by cooldowns.",
  enemyTargets: {
    normal: { hp: 60, defense: 0, damagePerSecond: 6 },
    tough: { hp: 180, defense: 0.20, damagePerSecond: 12 },
    boss: { hp: 1600, defense: 0.10, damagePerSecond: 18 },
  },
  classTargets: {
    warrior: { hp: 200, defense: 0.10, damagePerSecond: 35 },
    ranger: { hp: 175, defense: 0.05, damagePerSecond: 34 },
    mage: { hp: 160, defense: 0, damagePerSecond: 36 },
    rogue: { hp: 165, defense: 0.05, damagePerSecond: 38 },
    keeper: { hp: 185, defense: 0.10, damagePerSecond: 30 },
  },
  bossRules: { maxHealsPerPhase: 1, healAmount: null },
};
