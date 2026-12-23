// FAIR AND DANGEROUS (switch `fairFights` in js/data/newLooks.js): what each boss kit gains on top of js/data/bossKits.js.
//  - every hit has a warning, the plain hit too, and big moves hurt when you ignore the warning
//  - moves come in strings of two or three, then a real opening: `rest` seconds in which he can't walk or attack
// Damage is at boss level 1, like in the kits. Aimed at a Warrior of the boss's own level: a plain hit takes about 11% of his
// health, a normal move 20 to 25%, a big one 35 to 40%, never a one-hit kill from full health (docs/research/02-bosses.md).
// The numbers go down for later bosses' small hits on purpose: they land more of them.
//
// strings[phase] = what may follow a move: { move: [[...the next ones], ...] }, one is picked at random ([] = nothing follows).
// 'melee' in a string is skipped when the hero has already walked away: a miss by him is your turn.
export const FAIR = {
  gap: .25,          // seconds between two moves of a string
  chase: 1.7,        // a plain hit follows only if the hero is within reach + this
  bosses: {
    iceTroll: {
      health: 1.03,
      rest: [1.5, 1.4, 1.3], pause: [.7, .6, .5],
      melee: { reach: 3.3, damage: 30, cooldown: 1.2, windup: .6, again: .5, arcDeg: 130, range: 4.3, step: 1.2, look: 'bossTelegraph' },
      charge: { damage: 52, cooldown: 8, minRange: 9 },
      Q: { damage: 54, cooldown: 6 },
      W: { damage: 90, damagePerPhase: 6, stuckSeconds: 2.6, mist: { damage: 42 }, again: .95 },   // again = the warning of a slam that follows a slam
      E: { damage: 56, pattern: { ring: 5.2, second: .75 } },   // first a ring around you, then the middle
      R: { damage: 100, crackedAt: 3, crackSeconds: 1 },        // from phase 3 one gold circle cracks and fails this long before the end
      strings: [
        { melee: [['melee'], ['melee', 'melee'], []], Q: [[], ['melee']], charge: [['melee'], []] },
        { melee: [['melee', 'melee'], ['melee', 'Q']], Q: [['melee', 'melee'], ['charge']], charge: [['charge'], ['melee', 'melee']], E: [['Q']] },
        { melee: [['melee', 'melee'], ['melee', 'Q']], Q: [['charge', 'melee'], ['Q']], charge: [['charge'], ['W']], W: [['W']], E: [['Q', 'melee']] },
      ],
    },
    captain: {
      health: 1.35,   // times the health in js/data/enemies.js: with free hits this often he fell in 40 seconds
      rest: [1.5, 1.4, 1.3], pause: [.7, .6, .5],
      melee: { reach: 2.8, damage: 24, cooldown: 1.1, windup: .55, again: .45, arcDeg: 140, range: 3.9, step: 1.4, look: 'tideTelegraph' },
      Q: { damage: 58, yankDamage: 50, cooldown: 6, wrenchSeconds: 1.9 },
      W: { damage: 78, waves: [1, 2, 3], waveGap: .6, cooldown: 14, noRoll: true },   // noRoll = rolling doesn't carry you through the water
      E: { count: [2, 3, 4] },
      R: { damage: 66 },
      strings: [
        { melee: [['melee'], ['melee', 'melee'], []] },
        { melee: [['melee', 'melee'], ['melee', 'Q']], W: [['Q']], E: [['Q']] },
        { melee: [['melee', 'melee'], ['melee', 'Q']], W: [['melee', 'Q'], ['Q']], E: [['Q']] },
      ],
    },
    emberTyrant: {
      health: .94,
      rest: [1.5, 1.4, 1.3], pause: [.7, .6, .5],
      melee: { reach: 3.2, damage: 28, cooldown: 1.2, windup: .6, again: .5, arcDeg: 130, range: 4.2, step: 1.2, look: 'emberTelegraph' },
      Q: { damage: 48, cooldown: 6, walk: { step: 1.7, every: .22 } },   // the blobs land one after another in a line toward you
      W: { damage: 78, damagePerPhase: 5, again: .85, cooldown: 9 },
      E: { touchDamage: 48, tickDamage: 16, cooldown: 15, second: { fromPhase: 3, warnSeconds: 1.15 } },   // then the safe tiles light too
      R: { touchDamage: 62, tickDamage: 22 },
      emberRain: { damage: 36, leadSeconds: .8 },   // aimed ones fall where you are running to
      strings: [
        { melee: [['melee'], ['melee', 'melee'], []], Q: [[], ['melee']] },
        { melee: [['melee', 'melee'], ['melee', 'W']], Q: [['melee', 'melee'], ['Q']], W: [['W']] },
        { melee: [['melee', 'melee'], ['melee', 'W']], Q: [['W'], ['Q', 'melee']], W: [['W'], ['W', 'melee']] },
      ],
    },
  },
  // normal enemies and elites: seconds an enemy must have had its weapon up before a blow may land, also the very first one
  windup: .36,
};
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] ? merge({ ...a[k] }, b[k]) : b[k]; return a; };
// the kit with the fair numbers written over it (the same kit object, so everything that reads BOSS_KITS sees them)
export function makeFair(kits) { for (const id in FAIR.bosses) if (kits[id]) merge(kits[id], FAIR.bosses[id]); }
