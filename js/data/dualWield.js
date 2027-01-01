// TWO WEAPONS AT ONCE (switch `dualWield`): every number. Who may do it: `dualWield` in the powers of a class (js/data/classes.js: the
// Rogue) or of a form (js/data/classLines.js: Gladiator and Champion, from level 20). Rules: js/dualRules.js. Moves: js/looks/dualWield.js,
// made by tools/blender-heroes/rig/dualwield.py. The second weapon is `eq.left` on the hero.
//
// HOW IT PLAYS: right, left, then both at once, over and over (a Gladiator's third, big hit is always the one with both).
//   The RIGHT weapon does everything a weapon does: its damage, Tidestones, Tidemarks and powers, in every strike and every ability.
//   The LEFT weapon brings its blade: its own damage in its own strikes, and half of the attack speed. Its stones and marks sleep.
// WHY IT IS A CHOICE: basic attacks get stronger, abilities get weaker. So: two weapons = the better duelist between abilities,
//   one weapon = the stronger spells and bursts, a two-handed weapon = the heaviest single blows. Measured: docs/handover/tonight-play.md.
import { NEW } from './tonight.js';

export const DUAL = {
  on: NEW.dualWield,
  // ---- damage, as a share of one normal strike with that hand's weapon ----
  strike: { right: 1, left: 1, both: .7, bigBoth: .6 },   // both = each of the two blades; bigBoth = the same on the big hit of a combo (Gladiator), which is already x1.6
  ability: .9,             // everything that is not a basic attack: abilities, ultimates, their burns
  order: ['right', 'left', 'both'], pause: 1.6,   // pause = this many seconds without a strike and it starts with the right hand again
  // ---- the moves ---- (BEAT and HIT in tools/blender-heroes/rig/dualwield_moves.py)
  beat: .40, hit: .115, slowest: .7, fastest: 2.4,   // hit = seconds until the blade is there, at `beat` seconds per strike; a faster hero swings faster
  letGo: .12,
  // ---- the slash behind each blade ---- from, to = seconds of the swing in which it is drawn; long = how far past the tip the light reaches
  slash: { from: .072, fromBoth: .085, to: .205, inner: .22, long: { dagger: 1.7, other: 1.12 } },
  // hero bodies (MODELS key) that have the moves
  bodies: { heroRogue: 'heroRogue', heroDawnguard: 'heroDawnguard', heroSolar: 'heroSolar', heroNolan: NEW.newNolan ? 'heroNolan2' : 'heroNolan', heroWarrior: 'heroWarrior' },
  // ---- words ----
  words: {
    right: 'Right hand', left: 'Left hand',
    empty: 'Empty. Click, then pick a weapon.', pick: 'Pick a weapon for your left hand.', none: 'No weapon in your Bag fits your left hand.',
    rule: 'Right hand: damage, stones and magic. Left hand: its own strikes.',
    two: 'That one needs both hands.', twoOut: '{name} needs both hands, so {left} went to your Bag.',
    swap: 'Swap hands', off: 'Take off', needRight: 'Put a weapon in your right hand first.',
    trade: 'Strikes: right, left, then both at once. Abilities hit {ability}% softer.',
    learn: 'You can hold a second weapon now. Open your Bag and click the left hand.',
  },
};
export const dualFile = body => 'assets/models/dual/' + DUAL.bodies[body] + '.glb';
