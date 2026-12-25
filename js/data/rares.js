// RARES: very rare, much tougher versions of normal enemies, apart from elites (js/elites.js).
// One spawn is a rare OR an elite, never both: the rare roll comes first (js/rares/rareRules.js).
// Every number and color here is tunable; js/rares/ reads it.
export const RARE_RULES = {
  chance: 1 / 100,       // chance that a normal wave spawn is a rare (?rare makes it 1)
  size: 1.2,             // model size multiplier (elites are 1.3: rares stand out by their glow, not their size)
  hp: 5,                 // health multiplier
  dmg: 1.5,              // damage multiplier
  xp: 6,                 // xp multiplier (elites: 3)
  gold: 6,               // gold multiplier: coins dropped (elites: 3)
  stone: 1,              // a Tidestone on every kill (rollTidestone, source 'elite')
  weaponChance: 1 / 3,   // a Rare-or-better weapon on the ground
  // rarity of that weapon (keys of RAR in js/data/items.js; the weights are shares, not chances)
  weaponRarity: { rare: 70, epic: 24, legendary: 6 },
  // LATER: special attacks and abilities for rares (and elites) go here as ids, one brain per id in js/rares/rares.js (abilityTick).
  abilities: [],
};

// Rare title for each enemy type: the name over its head is "Rare <title>" (e.g. "Rare Tidecaller").
export const RARE_TITLES = {
  sourGrapes: 'Grand Reserve', strawBoss: 'Scare Baron', downspout: 'Old Cistern', strayGate: 'Castle Gate', stack: 'Lost Milestone', goodCoat: 'Heirloom Coat',   // LAND:
  blowball: 'Last Wish', twolip: 'Black Tulip', looseKite: 'Sunday Kite', haymaker: 'Golden Harvest',   // BLOOM:
  sailor: 'Tidecaller', archer: 'Wraith Gunner', skeleton: 'Grave Lord', crab: 'Pearlback',
  frostTitan: 'Frost Warden', frostColossus: 'Crystal Colossus',
  lavaBeetle: 'Cinder Scarab', flameSkull: 'Wailing Skull', salamander: 'Flame Oracle', cinderSnail: 'Hearthkeeper', snowglobeImp: 'Blizzard Imp', icicleLobber: 'Glacier Gunner', basaltBrute: 'Basalt Warlord',
};

// Looks. The rare color range is magenta-pink: no elite trait uses it (red, cyan, gold, crimson, green, orange) and
// no danger telegraph does (boss blue, teal, orange). Keep a rare's colors out of those ranges when retuning.
export const RARE_LOOK = {
  color: '#ff4fd8',      // pulsing glow, edge light, ground ring, health bar
  body: '#e02cb8',       // the body tint: its hue times the texture's brightness (a deep color keeps the lit body pink, not white)
  light: '#ffc4f1',      // name tag, the beam's core
  deep: '#9a1a86',       // name tag outline glow, spawn burst edge
  tint: .75,            // how far the body color moves toward `body` (0..1)
  glow: [.12, .42],       // body glow strength, low and high of the slow pulse
  rim: [.5, 1.3],       // edge light strength, low and high of the pulse
  pulse: 1.5,            // pulse speed (radians per second; about 4 seconds a breath)
  beam: { height: 4.2, width: .5, opacity: .55 },   // the soft light column rising out of it (keep it under ~5 m: the camera can sit at 7 m)
  // the drop: a tall beam, a ground glow and rising motes where a rare's loot lands
  drop: { color: '#ffd76a', core: '#fff1c2', halo: '#ff4fd8', height: 6.5, life: 7, motes: 22 },
};
