// WHAT EACH ABILITY DOES, in one or two short sentences (ABILITY TIP). Shown when you point at a button on the ability bar
// (js/hud/abilityTip.js) and at the foot of each branch in Skills (js/skillTreeUi.js). Switch: `abilityTips` in js/data/newLooks.js.
// The player is no reader: short, concrete words, and only what the ability really does. No key by hand: {R} becomes the key of that slot.
// {durationSeconds} and the like = that number as this hero has it now, ranks and Awakenings included (js/data/abilityUpgrades.js).
// Numbers like damage and cooldown are added by themselves. A new ability needs a line here: node tools/check-ability-tips.mjs
export const ABILITY_TIPS = {
  cleave: 'Swings wide and hits everything in front of you.',
  spinAttack: 'You spin for {durationSeconds} seconds and hit everything around you. You can walk while you spin.',
  jumpAttack: 'Leaps to where you point. The landing hits, stuns and knocks back everything near it.',
  warCry: 'A roar that hits and stuns everything around you. Then you hit twice as hard for {selfBuffSeconds} seconds.',

  piercingShot: 'One arrow that goes through up to {maxTargets} enemies in a line.',
  arrowRain: 'Arrows rain on the spot you point at for {durationSeconds} seconds. Enemies in it are slowed.',
  quickstep: 'A quick jump to where you point. Enemies where you land are hit and pushed away.',
  starVolley: 'Stars fall on the spot you point at. They hit everything there, again and again.',

  firebolt: 'Throws a ball of fire. It bursts on the first enemy and hurts the ones next to it too.',
  frostNova: 'A burst of ice around you. It hits everything near you and slows it for {slowSeconds} seconds.',
  arcStep: 'You flash to where you point. Lightning hits everything there, and you get a shield.',
  stormfall: 'Lightning strikes the spot you point at for {durationSeconds} seconds and hits everything there.',

  twinStrike: 'Two fast cuts that hit everything in front of you.',
  venomCloud: 'Leaves a poison cloud where you point for {durationSeconds} seconds. It hurts and slows everything in it.',
  shadowstep: 'You vanish and appear where you point. Everything around you there is hit.',
  nightfall: 'It goes dark, and blades cut everything around you. Press {R} again at the last flash to step behind an enemy.',

  briarLash: 'Throws thorny roots in a line. They hit and stun up to {maxTargets} enemies.',
  packSignal: 'Sends a spirit wolf at your enemies. It stuns the first one it hits and bursts on the ones around it.',
  guardianBond: 'Heals you, gives you a shield, and pushes away everything near you.',
  wildheartBloom: 'A giant flower opens around you. It hits and slows your enemies, heals you and gives you a shield.',

  raiseSkeleton: 'Raises skeletons that fight for you. At the limit, the oldest is swapped for a new one and the rest heal.',
  boneRush: 'All your skeletons rush the enemy you point at. They are faster and hit harder for {durationSeconds} seconds.',
  boneArmor: 'Puts a shield of bone around you and your skeletons.',
  armyOfTheDead: '{count} skeletons burst out of the ground, hit what stands there, and fight for you for {durationSeconds} seconds.',

  dodge: 'A quick roll. Most attacks can\'t hurt you while you roll.',
  potion: 'Drink it to get health back.',
};

// the small words around the numbers
export const TIP_WORDS = {
  blast: 'The blast', first: 'First hit', after: 'The cold around you', landing: 'Where you land', back: 'Jumping back', leap: 'Each leap of lightning',   // MAGE SPLITS
  potion: 'Health Potion',
  damage: 'Damage', perHit: 'Damage per hit', splash: 'To the ones around it', rising: 'When they rise',
  about: n => 'about ' + n, hits: (n, most) => `about ${n}, up to ${most} hits`,
  times: (n, k) => `about ${n}, ${k === 2 ? 'twice' : k + ' times'}`,
  heal: 'Heals you', shield: 'Shield', forSeconds: (n, s) => `${n} for ${s} seconds`,
  helpers: 'Skeletons', most: n => 'up to ' + n, helperHit: 'Each skeleton hits for',
  cooldown: 'Cooldown', seconds: s => s === '1' ? '1 second' : s + ' seconds', left: 'You have',
  apex: 'Apex: ',
  choose: (lvl, a, b) => `At level ${lvl} you choose between ${a} and ${b}.`,
  rankFirst: (a, b) => `Learn rank 1 in Skills, then choose between ${a} and ${b}.`,
  noPoint: (a, b) => `With your next skill point you can choose ${a} or ${b}.`,
  now: (a, b) => `${a} or ${b}? You can choose now: open Skills.`,
  locked: lvl => `You remember this at level ${lvl}.`,
};
// seconds: over = the mouse rests this long before the bubble opens (moving on to the next button is instant), press = a finger held
// this long opens it, stay = it stays this long after the finger lets go, fresh = how often the numbers are worked out again while open
export const TIP_TIMES = { over: .16, press: .4, stay: 4, fresh: .25 };
