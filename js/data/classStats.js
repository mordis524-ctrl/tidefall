// CLASS STATS: every class's own health, damage and other numbers, and how they grow with level.
// ONE place to tune them: the game (recalc in js/main.js), the class pick screen (js/menus.js) and the Bag stats all
// read from here through classStatsAt() in js/heroStats.js. Design notes and the test table: docs/design/CLASS_BALANCE.md.
//
// Each stat is [at level 1, average gain per level up to 40, curve]:
//   - by level 40 the hero has gained (gain per level x 39); past 40 it keeps going the same way.
//   - curve 1 = the same gain every level (steady). Above 1 = slow at first, fast later (late bloomer, e.g. 1.25).
//     Below 1 = fast at first, then slower (early, e.g. 0.8).
// Stats:
//   hp      max health
//   dmg     base damage (every basic attack and ability multiplies this)
//   crit    crit chance (0.12 = 12%)
//   critMul crit damage (1.8 = a crit hits for 180%)
//   as      attack speed bonus (0.10 = basic attacks 10% faster; the class's own swing time is basicAttack in classes.js)
//   ms      move speed bonus (0.05 = 5% faster)
//   regen   health back per second
//   dr      armor: share of incoming damage blocked (0.10 = 10% less damage taken; Bulwark stones stack on top)
//   heal    healing received bonus (0.10 = potions, regen and heals 10% stronger)
//   pet     pet damage multiplier (1.25 = your pet hits 25% harder)
//
// The Warrior's level 1 numbers (200 health, 22 damage, 12% crit, 2 regen) and +25 health per level are the numbers
// the game always had, so the bosses (Captain, Ice Giant, Forge Tyrant) were tuned against them. Tune others around it.

export const CLASS_STATS = {
  // Warrior: frontline. Steady big health, steady damage, grows armor; the most forgiving class.
  warrior: {
    hp:      [200, 25, 1],      // 200 -> 1175 at 40 (same +25 a level as before)
    dmg:     [22, 4.3, 1],      // 22 -> 190 at 40; level 10 = 61, same as the old growth there
    crit:    [.12, .0008, 1],   // 12% -> 15%
    critMul: [1.8, 0, 1],       // crits hit for 180%
    as:      [0, 0, 1],         // no attack speed growth (heavy swings)
    ms:      [0, 0, 1],         // normal speed
    regen:   [2, .077, 1],      // 2 -> 5 a second
    dr:      [0, .0026, 1],     // armor 0% -> 10% (level 20: 5%)
    heal:    [0, 0, 1],
    pet:     [1, 0, 1],
  },
  // Rogue: glass cannon. Lowest melee health, crit chance and crit damage climb, gets faster early.
  rogue: {
    hp:      [165, 18, 1],      // 165 -> 867
    dmg:     [18, 3.4, 1],      // 18 -> 151 (lower base, but crits and speed carry it)
    crit:    [.18, .0036, 1],   // 18% -> 32%
    critMul: [2, .0077, 1],     // crits 200% -> 230%
    as:      [0, .0031, .8],    // +12% attack speed at 40, most of it early
    ms:      [.08, .0015, .8],  // 8% -> 14% faster, most of it early
    regen:   [1.7, .059, 1],    // 1.7 -> 4
    dr:      [0, 0, 1],
    heal:    [0, 0, 1],
    pet:     [1, 0, 1],
  },
  // Ranger: balanced and safe at range. Middle health, steady damage, a little crit and speed.
  ranger: {
    hp:      [170, 20, 1],      // 170 -> 950
    dmg:     [20, 4, 1],        // 20 -> 176
    crit:    [.14, .0021, 1],   // 14% -> 22%
    critMul: [1.8, 0, 1],
    as:      [0, .0026, 1],     // +10% attack speed at 40
    ms:      [.05, .001, 1],    // 5% -> 9% faster
    regen:   [1.8, .056, 1],    // 1.8 -> 4
    dr:      [0, 0, 1],
    heal:    [0, 0, 1],
    pet:     [1, 0, 1],
  },
  // Mage: lowest health, biggest damage growth (late bloomer: slow at first, the strongest hitter by 40).
  mage: {
    hp:      [155, 15, 1],      // 155 -> 740
    dmg:     [25, 5.4, 1.25],   // 25 -> 236 (level 10: 58, level 20: 111, level 40: 236)
    crit:    [.10, .0013, 1],   // 10% -> 15%
    critMul: [1.8, .0051, 1],   // crits 180% -> 200%
    as:      [0, 0, 1],
    ms:      [0, 0, 1],
    regen:   [1.6, .049, 1],    // 1.6 -> 3.5
    dr:      [0, 0, 1],
    heal:    [0, 0, 1],
    pet:     [1, 0, 1],
  },
  // Summoner: sturdy support. Lower own damage, but the pet hits harder every level and healing is stronger.
  summoner: {
    hp:      [185, 22, 1],      // 185 -> 1043
    dmg:     [19, 3.4, 1],      // 19 -> 152 (lowest own damage)
    crit:    [.10, 0, 1],       // 10%
    critMul: [1.8, 0, 1],
    as:      [0, 0, 1],
    ms:      [.02, 0, 1],       // 2% faster
    regen:   [2, .077, 1],      // 2 -> 5
    dr:      [0, .0013, 1],     // armor 0% -> 5%
    heal:    [.10, .0038, 1],   // healing +10% -> +25%
    pet:     [1.25, .032, 1.2], // pet damage x1.25 -> x2.5, growing faster later
  },
};

// Branch (level 20) and evolution (level 40) forms: a little stat flavor on top of the class (form ids from
// js/data/classLines.js). The evolved form's numbers are the whole bonus (they don't add to the advanced form's).
//   hpPct / dmgPct = % more of the class's own health / damage (gear not included); the rest add to the stat above.
export const FORM_STATS = {
  gladiator:       { dmgPct: .10, as: .05 },                 // arena fighter: hits harder and faster
  champion:        { dmgPct: .20, as: .08, crit: .03 },
  emperor:         { hpPct: .10, dr: .05 },                  // commander in plate: more health and armor
  warlord:         { hpPct: .20, dr: .08, regen: 2 },
  assassin:        { crit: .05, critMul: .2 },               // crits hit harder
  nightblade:      { crit: .08, critMul: .35, ms: .03 },
  poisonblade:     { dmgPct: .08, hpPct: .05 },              // steadier damage, a bit sturdier
  venomQueen:      { dmgPct: .15, hpPct: .10 },
  marksman:        { dmgPct: .12, crit: .03 },               // one perfect shot
  deadeye:         { dmgPct: .22, crit: .06 },
  stormArcher:     { as: .08, ms: .03 },                     // fast arrows over whole packs
  tempest:         { as: .14, ms: .05 },
  pyromancer:      { dmgPct: .12 },                          // raw fire power
  infernoLord:     { dmgPct: .25 },
  frostweaver:     { hpPct: .08, dr: .05 },                  // ice armor
  winterSovereign: { hpPct: .15, dr: .08, dmgPct: .08 },
  elementalist:    { pet: .25, dmgPct: .05 },                // stronger pets
  archon:          { pet: .5, dmgPct: .10 },
  necromancer:     { pet: .20, heal: .10, hpPct: .05 },      // feeds on the fallen: pets + healing
  lichKing:        { pet: .40, heal: .20, hpPct: .10 },
};

// Limits so stacking class + form + gear never breaks the game.
export const STAT_CAPS = {
  crit: .75,    // crit chance never above 75%
  dr: .60,      // class armor never above 60% (Bulwark stones are separate)
  as: 1,        // attack speed never above +100%
  ms: .6,       // move speed never above +60%
};

// One line per class for the class pick screen ("Grows: ...").
export const GROWTH_TEXT = {
  warrior: 'big health and armor',
  rogue: 'crits and speed',
  ranger: 'balanced, a little crit',
  mage: 'the most damage by 40',
  summoner: 'pet power and healing',
};
