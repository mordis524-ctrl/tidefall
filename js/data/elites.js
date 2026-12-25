// ELITES: rare, tougher versions of normal enemies. Every number here is tunable; js/elites.js reads it.
// Colors are plain 0..1 hex colors (the outline and glow stay readable under bloom; nothing goes above ~1).
export const ELITE_RULES = {
  chance: 1 / 40,        // chance that a normal wave spawn is an elite (?elite makes it 1)
  twoTraitChance: .35,   // chance of a second trait
  size: 1.3,             // model size multiplier
  hp: 4,                 // health multiplier (owner, Dec 21: was 3)
  dmg: 1.5,              // damage multiplier, all traits (owner, Dec 21: was 1.25)
  xp: 3,                 // xp multiplier
  gold: 3,               // gold multiplier (coins dropped)
  soulChance: 1 / 25,    // its own enemy soul
  stoneChance: 1 / 4,    // a Tidestone (Tidestones helper's rollTidestone, through a guarded hook)
  outlineWidth: 1.6,     // outline thickness compared with normal enemies (solid parts: weapons, code-built bodies)
  skinOutline: 2.7,      // the same for animated models (raised Dec 22 when the normal outline got thinner, so elites look as bold as before)
};

// Elite title for each enemy type: the name over its head is "<trait prefix> <title>" (e.g. "Frenzied Shellback").
export const ELITE_TITLES = {
  sourGrapes: 'Vintage', strawBoss: 'Foreman', downspout: 'Cloudburst', strayGate: 'Tollgate', stack: 'Monument', goodCoat: 'Sunday Best',   // LAND:
  blowball: 'Four O’Clock', twolip: 'Prize Tulip', looseKite: 'Box Kite', haymaker: 'Heavyweight',   // BLOOM:
  sailor: 'Bosun', archer: 'Sharpshooter', skeleton: 'Bonecaller', crab: 'Shellback',
  frostTitan: 'Rimeguard', frostColossus: 'Glacierheart',
  lavaBeetle: 'Magmaback', flameSkull: 'Hellfire Skull', salamander: 'Pyrecaller', cinderSnail: 'Kilnlord', snowglobeImp: 'Snowmaster', icicleLobber: 'Hailgunner', basaltBrute: 'Obsidian Crusher',   // FIRE
};

// Traits. The first trait picked is the main one: it colors the outline, glow and name prefix.
// `name` is the ONE word the player sees for a trait: the name prefix ("Frostbound Rimeguard") and the trait line under it.
export const ELITE_TRAITS = {
  frenzied: { name: 'Frenzied', color: '#ff4a32', atkCd: .55, speed: 1.2 },
  frost:    { name: 'Frostbound', color: '#5ad2ff', slow: .45, slowSeconds: 2.2 },
  shielded: { name: 'Warded', color: '#ffd23c', hits: 4 },
  vampiric: { name: 'Bloodthirsty', color: '#e0285a', heal: 1.5 },  // heals this many times the damage it deals
  splitting:{ name: 'Splitting', color: '#7cf05a', at: .5, childSize: .78 },
  molten:   { name: 'Molten', color: '#ff8a1e', every: .4, radius: 1.05, life: 4, damage: 5, tick: .5 },   // damage = per tick at level 1; grows with the elite's level and room like its hits
};
export const TRAIT_ORDER = Object.keys(ELITE_TRAITS);
