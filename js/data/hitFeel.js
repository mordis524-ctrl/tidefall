// HIT FEEL: one table decides how heavy every hit feels. Each ability has a `weight` in js/data/abilityUpgrades.js.
// Looks can be switched off with `hitFeel` in js/data/newLooks.js; the interrupt below is a rule and always counts.
//   hold   the picture stands still this long, in seconds (only for the player who hit, never the fight itself)
//   punch  how far the camera jumps in    shake  how much it shakes (meters)    light  how bright the hit lights the floor
//   lean   how far the enemy's head is knocked back, in meters    flash  how white the enemy turns (0 to 1, kept under .6 so its paint shows)
export const HIT_FEEL = {
  none:     { hold: 0,   punch: 0,    shake: 0,   light: 0,   lean: 0,   flash: 0 },     // burns, bleeds, pets
  light:    { hold: 0,   punch: 0,    shake: 0,   light: 0,   lean: .17, flash: .2 },   // basic attacks, small repeated hits
  medium:   { hold: .02, punch: .01,  shake: .06, light: 15,  lean: .3, flash: .28 },   // Q and W
  heavy:    { hold: .04, punch: .025, shake: .15, light: 40,  lean: .44, flash: .36},    // E, last hits, crits that kill
  ultimate: { hold: .06, punch: .05,  shake: .3,  light: 120, lean: .5, flash: .4},    // R
};
export const WEIGHTS = Object.keys(HIT_FEEL);   // co-op sends the place in this list, so keep the order

export const HIT_LOOK = {
  flashSeconds: .07,                // how long an enemy stays bright
  flashColor: [1.3, 1.2, 1],    // warm white, linear light
  bossFlash: .5,                   // bosses, elites and rares get this share of the flash, and bosses never lean
  reducedFlash: .3,                 // share left with Reduced flashes on
  leanSeconds: .42, wobble: 13,     // one lean back, then a small sway to rest
  squash: .75,                      // how much it is pressed together, as a share of the lean (.44 m lean = 19% shorter)
  splash: { light: .3, medium: .38, heavy: .52 },   // size of the painted burst at the contact point, in meters
  bigSplash: { light: .4, medium: .54, heavy: .74 },   // the same with the switch `bigHits`
  holdEvery: .25,                   // at most one freeze this often, so a spin in a crowd never stutters
  splashColor: { warrior: '#ffb52e', rogue: '#ff4f78', ranger: '#ffd23e', mage: '#a77bff', summoner: '#7be08a' },
  color: { warrior: '#bfe9ff', rogue: '#ff8aa8', ranger: '#ffe08a', mage: '#c9a8ff', summoner: '#b8ffc4' },
};

// INTERRUPT: a heavy hit or an ultimate breaks off a normal enemy's attack. Elites, rares, mini-bosses and bosses keep swinging.
export const INTERRUPT = {
  weights: ['heavy', 'ultimate'],
  seconds: .35,        // the short stun
  again: 2,            // the same enemy can't be interrupted for this long afterward
  windup: .36,         // it has to raise its weapon again before the next blow (js/enemyMotion.js draws the last .36 s)
};
export const canInterrupt = (weight, e) => INTERRUPT.weights.includes(weight) && !e.dead && !e.elite && !e.rare && !e.valeThink
  && !e.def?.boss && !e.def?.miniBoss && !(e.firm > 0);
