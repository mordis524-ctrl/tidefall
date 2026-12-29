// CLASS LINES: "your class is your look" (docs/design/REDESIGN.md, Class lines).
// Each line starts as one class, picks branch A or B at level 20 and evolves at 40, both at the Class Master in town
// (js/looks/classMaster.js; the hero can hold off and come back later). Every form is its own
// whole hero model; gear never changes the body. The forms below are the ONE place to swap a model when the
// owner's Meshy class model arrives: change `model` to the new key in js/models.js MODELS (and run
// tools/dyemap.py on its file for the dye map).
//
//   gender    the line's fixed gender in the alpha ('m' | 'f'); hero creation has no separate pick
//   model     MODELS key of that form's body (the owner's models: heroWarrior, heroSummoner, heroRogue, heroRanger, heroStarweaver, heroDawnguard)
//   title     shown on the class-up title card ("Warrior" -> "Gladiator" -> "Champion")
//   ultimate  the form's new ultimate { id, name } once designed; null until then (the alpha keeps the class's current R,
//             and the Class Master shows no ultimate line)
//   kit       per-form ability override, e.g. { R: 'gladiatorUlt', Q: 'brutalCleave' } (ABILITIES ids in
//             js/data/abilityUpgrades.js). null = the class loadout from js/data/classes.js. Read by js/skills.js.
//   powers    extra powers while in this form (POWER_NAMES), e.g. the Gladiator's dual wield (read by js/equip.js
//             through js/data/classPaths.js)
//   blurb     one line for the branch picker

import { NEW } from './newLooks.js';
import { comboText } from '../comboRules.js';   // COMBO: the sentence is written from js/data/combos.js

// MINIONS: Q Raise Skeleton, W Bone Rush, E Bone Armor, R Army of the Dead (js/data/abilityUpgrades.js)
const NECRO_KIT = { Q: 'raiseSkeleton', W: 'boneRush', E: 'boneArmor', R: 'armyOfTheDead' };
const form = (id, title, model, extra = {}) => ({ id, title, model, ultimate: null, kit: null, powers: [], ...extra });

// NEW LOOKS: switches in js/data/newLooks.js. The owner's Starweaver replaces the Comet Mage (`mage`) as soon as he is on.
const MAGE_BODY = NEW.heroMage ? 'heroStarweaver' : NEW.mage ? 'heroMage' : 'heroMRobe';
const WARRIOR_BODY = NEW.nolan ? 'heroNolan' : NEW.nearWarrior ? 'heroSolar' : NEW.newWarrior ? 'heroDawnguard' : 'heroWarrior';
const ROGUE_BODY = NEW.heroRogue ? 'heroRogue' : 'heroF', RANGER_BODY = NEW.heroRanger ? 'heroRanger' : 'heroF';
export const CLASS_LINES = {
  warrior: {
    name: 'Warrior', gender: 'm',
    start: form('warrior', 'Warrior', WARRIOR_BODY),
    branches: {
      gladiator: { name: 'Gladiator', blurb: `Arena fighter: wild sweeping blows and two weapons at once. ${comboText('gladiator')}`,
        advanced: form('gladiator', 'Gladiator', WARRIOR_BODY, { powers: ['dualWield', 'titanGrip'] }),
        evolved: form('champion', 'Champion', WARRIOR_BODY, { powers: ['dualWield', 'titanGrip'] }) },
      emperor: { name: 'Emperor', blurb: 'Commander in plate: rallies, shields and holds the line.',
        advanced: form('emperor', 'Emperor', WARRIOR_BODY),
        evolved: form('warlord', 'Warlord', WARRIOR_BODY) },
    },
  },
  rogue: {
    name: 'Rogue', gender: 'f',
    start: form('rogue', 'Rogue', ROGUE_BODY),
    branches: {
      assassin: { name: 'Assassin', blurb: 'Strikes from the shadows and is gone before the body falls.',
        advanced: form('assassin', 'Assassin', ROGUE_BODY), evolved: form('nightblade', 'Nightblade', ROGUE_BODY) },
      poisonblade: { name: 'Poisonblade', blurb: 'Coats every blade and cloud in venom; foes melt away.',
        advanced: form('poisonblade', 'Poisonblade', ROGUE_BODY), evolved: form('venomQueen', 'Venom Queen', ROGUE_BODY) },
    },
  },
  ranger: {
    name: 'Ranger', gender: 'f',
    start: form('ranger', 'Ranger', RANGER_BODY),
    branches: {
      marksman: { name: 'Marksman', blurb: 'One perfect shot down a long sightline.',
        advanced: form('marksman', 'Marksman', RANGER_BODY), evolved: form('deadeye', 'Deadeye', RANGER_BODY) },
      stormArcher: { name: 'Storm Archer', blurb: 'Arrows that crackle with lightning and rain over whole packs.',
        advanced: form('stormArcher', 'Storm Archer', RANGER_BODY), evolved: form('tempest', 'Tempest', RANGER_BODY) },
    },
  },
  mage: {
    name: 'Mage', gender: 'm',
    start: form('mage', 'Mage', MAGE_BODY),
    branches: {
      pyromancer: { name: 'Pyromancer', blurb: 'Fire that spreads, lingers and burns everything down.',
        advanced: form('pyromancer', 'Pyromancer', MAGE_BODY), evolved: form('infernoLord', 'Inferno Lord', MAGE_BODY) },
      frostweaver: { name: 'Frostweaver', blurb: 'Slows, freezes and shatters; the battlefield turns to ice.',
        advanced: form('frostweaver', 'Frostweaver', MAGE_BODY), evolved: form('winterSovereign', 'Winter Sovereign', MAGE_BODY) },
    },
  },
  summoner: {
    name: 'Summoner', gender: 'm',
    start: form('summoner', 'Summoner', 'heroSummoner'),
    branches: {
      elementalist: { name: 'Elementalist', blurb: 'Calls living storms, flames and stone to fight beside you.',
        advanced: form('elementalist', 'Elementalist', 'heroSummoner'), evolved: form('archon', 'Archon', 'heroSummoner') },
      necromancer: { name: 'Necromancer', blurb: 'Raises the fallen and feeds on their souls.',
        // MINIONS: the Necromancer kit (skeleton minions, js/minions/); the Lich King keeps it until its own is designed
        advanced: form('necromancer', 'Necromancer', 'heroSummoner', { kit: NECRO_KIT }), evolved: form('lichKing', 'Lich King', 'heroSummoner', { kit: NECRO_KIT }) },
    },
  },
};

export const LINE_RULES = {
  advanceLevel: 20,     // pick a branch at the Class Master (town)
  evolveLevel: 40,      // the branch can evolve at the Class Master from this level
  repickGold: 0,        // re-picking a branch in town (0 = free; owner Dec 21: free for now, maybe earned reset tokens later)
  shieldCap: .25,       // most a hero can be shielded, as a share of max health (was in classPaths.js)
};

// Old class ids that were renamed (save conversion and ?cls= links).
export const RENAMED_CLASSES = { keeper: 'summoner' };

export const lineOf = cls => CLASS_LINES[RENAMED_CLASSES[cls] || cls] || CLASS_LINES.warrior;

// A form by stage: 0 = starting class, 1 = branch's advanced form, 2 = branch's evolved form.
export function formAt(cls, branch, stage) {
  const line = lineOf(cls), br = line.branches[branch];
  return !br || !stage ? line.start : stage >= 2 ? br.evolved : br.advanced;
}
// The hero's current form (hero.line = { branch, stage }, set at the Class Master).
export const formOf = h => formAt(h?.cls, h?.line?.branch, h?.line?.stage || 0);
