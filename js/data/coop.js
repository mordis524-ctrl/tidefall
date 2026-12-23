// CO-OP TEST: every number, color and line of text for two players (rules in js/coop/ and js/game/coop*.js).
// Owner's rules: the story document, "Co-op rules".
export const COOP = {
  build: 9,                 // both players must have the same number: raise it when messages or numbers here change
  zone: 'drownedKeep',
  cls: 'warrior', level: 1, potions: 3,
  // LAND: a land of its own (?coop&zone=redmoon; only where js/land/gate.js lets both players in). Everything two players share there: js/land/together.js
  lands: {
    redmoon: { level: 20, potions: 5, weapon: 'rare', title: 'the Redmoon Coast', sub: 'Two Warriors on the Redmoon Coast. This is a test: these heroes are not saved.',
      share: 45,      // m: farther away than this, a kill or a cleared camp pays only the one who did it
      story: 28,      // m: this near, a step you finish with your hands counts for a friend on the same step
      duel: 30,       // m: this near, you both fight a story fight
      wipe: 'You both wake up on the quay in a moment.' },
  },
  dye: { host: null, guest: { main: 'crimson', trim: null, metal: null } },   // so the two Warriors can be told apart

  // ---------- test heroes with every upgrade (?coop&strong), to look at each other's effects ----------
  // awakenings: 0 = the first of the two, 1 = the second (js/data/skillTree.js)
  strong: { level: 30, stoneRank: 3, passives: { thickHide: 3, heavyHands: 3, secondWind: 3 },
    host: { awakenings: { Q: 1, W: 0, E: 0, S: 1 }, stoneword: 'wildfire' },       // Tidal Cleave, Cyclone, Earthshaker, Riptide Roll
    guest: { awakenings: { Q: 0, W: 0, E: 0, S: 1 }, stoneword: 'thunderspin' } }, // Rending Cleave, Cyclone, Earthshaker, Riptide Roll

  // ---------- how much tougher enemies are while a friend is there ----------
  // Bots (Dec 22): elite rooms took 41 s solo and 75 to 125 s for two at 1.5, so elites get less than the rest.
  health: { normal: 1.4, elite: 1.2, boss: 1.8 },   // elite = elites and rares, on top of their own multipliers

  // ---------- who an enemy goes for: the closest hero, but it only changes its mind for one clearly closer ----------
  aggro: { every: .5, closer: .7 },

  // ---------- going down ----------
  raise: { seconds: 3, reach: 1.9, stopAt: 1.35, click: 1.7, health: .5, safeSeconds: 2 },
  wipe: { wait: 2.4, potions: 2 },   // both down: seconds before the room starts over, and the fewest potions you come back with

  // ---------- moving on together ----------
  gather: { remindEvery: 5, pullAfter: 12 },   // one hero waits in the next room: remind the other, then bring them over

  // ---------- the connection ----------
  net: { snapshots: 20, buffer: .08, bufferMax: .25, lostAfter: 8, retryEvery: 2, retryFor: 40 },
  code: { letters: 'BCDFGHJKMNPQRSTVWXZ', length: 5 },   // no vowels (no accidental words), no L: easy to read out loud

  // ---------- looks ----------
  // the ground under a downed hero changes with the land
  down: {
    drownedKeep: { pool: '#0e6f86', ring: '#7fe9e2', soul: '#bff4ff', core: '#ffffff' },
    iceCaverns: { pool: '#3a6fb8', ring: '#d6f1ff', soul: '#cfe6ff', core: '#ffffff' },
    emberDepths: { pool: '#7a2412', ring: '#ffb04a', soul: '#ffd9a0', core: '#fff6e0' },
    redmoon: { pool: '#7a1f4a', ring: '#ff9ac0', soul: '#ffd9c0', core: '#fff6ea' },   // LAND:
  },
  tag: '#bfe9ff', tagDown: '#ffb3a8',
};
