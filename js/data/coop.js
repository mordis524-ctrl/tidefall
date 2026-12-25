// CO-OP TEST: every number, color and line of text for two players (rules in js/coop/ and js/game/coop*.js).
// Owner's rules: the story document, "Co-op rules".
export const COOP = {
  build: 27,                 // 27 = the new Keep's bosses have more moves (js/boss/dance.js), and the host says which Keep it is. 26 = creatures who are left in peace (the message `roused`). 25 = the new skill looks are on (skillEffects). 24 = two weapons, the difficulty of the host (tonight/play), smaller weapons. both players must have the same number: raise it when messages or numbers here change. 17 = The Hush (new boss, her messages and damage); 18 = her numbers of the second pass; 20 = real heroes of the demo; 22 = who enemies go for; 23 = War Cry and the bloom help the friend, pings
  zone: 'drownedKeep', town: 'applebellGreen',   // town = where two friends meet first (coopTown)
  cls: 'warrior', level: 1, potions: 3,
  dye: { host: null, guest: { main: 'crimson', trim: null, metal: null } },   // so the two Warriors can be told apart

  // ---------- DEMO (?demo&coop): real heroes, any class, everything is kept (js/demo/coop.js, js/coop/heroPick.js) ----------
  // Different levels: both fight with the higher level's health and damage, and so do the enemies. Abilities, XP and loot stay each hero's own.
  demo: { potions: 3,        // the fewest potions a hero starts the Keep with
    page: 8,                 // seconds one waits for the other's cards before the closing page comes anyway
    again: 14 },             // seconds one waits for the other's pages before the Keep starts over anyway

  // ---------- test heroes with every upgrade (?coop&strong), to look at each other's effects ----------
  // awakenings: 0 = the first of the two, 1 = the second (js/data/skillTree.js)
  strong: { level: 30, stoneRank: 3, passives: { thickHide: 3, heavyHands: 3, secondWind: 3 },
    host: { awakenings: { Q: 1, W: 0, E: 0, S: 1 }, stoneword: 'wildfire' },       // Tidal Cleave, Cyclone, Earthshaker, Riptide Roll
    guest: { awakenings: { Q: 0, W: 0, E: 0, S: 1 }, stoneword: 'thunderspin' } }, // Rending Cleave, Cyclone, Earthshaker, Riptide Roll

  // ---------- how much tougher enemies are while a friend is there ----------
  // Bots (Dec 22): elite rooms took 41 s solo and 75 to 125 s for two at 1.5, so elites get less than the rest.
  health: { normal: 1.4, elite: 1.2, boss: 1.8 },   // elite = elites and rares, on top of their own multipliers

  // ---------- who an enemy goes for: the closest hero, but it only changes its mind for one clearly closer ----------
  // With the switch `coopAggro` (owner's go, Dec 24): packs split up, elites hold a grudge, bosses take turns (rules: js/coop/aggro.js).
  aggro: { every: .5, closer: .7,
    pack: { from: 3, share: 2 / 3, near: 12 },          // from this many enemies on, at most this share of them goes for one hero while both are within `near` meters
    grudge: { more: 1.3, fades: 6, from: .01, hold: 2.5, reach: 10 },   // an elite goes for whoever hurt it `more` times as much lately (seconds until most is forgotten); `from` = share of its health before it cares; `hold` = seconds it stays with one hero; not further away than `reach`
    boss: { strings: 2, patience: 4,                    // at most this many strings of attacks on one hero, then the other one; `patience` = seconds without a move before he takes the one he can reach
      near: 5,                                          // both of you this near: closer or not makes no difference
      shared: { captain: ['W', 'E', 'R'] } } },         // moves that are for both heroes don't count as a turn
  // ---------- helping each other (switch `coopTeam`, owner's go Dec 24; js/coop/teamHelp.js) ----------
  help: { near: 10,        // meters: only a friend this close gets it
    cry: .5,               // War Cry: the share of the extra damage the friend gets (2x for the Warrior = 1.5x for the friend)
    bloom: 1 },            // Wildheart Bloom: the share of the healing the friend gets

  // ---------- pings (js/coop/pings.js) ----------
  ping: { key: 'KeyT', label: 'T', hold: .22, dead: 26,   // held this long = the wheel; dead = pixels around its middle that mean "never mind"
    seconds: 6, most: 2, every: .35,                      // how long one stays, how many of one hero's at a time, seconds between two
    reach: 1.7,                                           // an enemy this near the cursor is what you mean
    words: { here: { say: 'Here', icon: 'anchor', sound: 'starHit' }, foe: { say: 'This one', icon: 'sword', sound: 'starHit' }, careful: { say: 'Careful', sign: '!', sound: 'edgeWarn' },
      help: { say: 'Help', icon: 'heart', sound: 'edgeWarn' }, way: { say: 'On my way', icon: 'wing', sound: 'starHit' } },
    wheel: ['careful', 'way', 'help', 'here'],            // up, right, down, left
    colors: { mine: '#ffd98a', theirs: '#5fe6b4' }, volume: { mine: .55, theirs: 1 },
    tip: 'Press T to show {name} a spot or an enemy. Hold it for more.' },
  // the mark on the ground under the hero a boss goes for: red, because gold is you and green is your friend
  turnMark: { color: '#ff4d3d', r: 1.1, wide: .17, tooth: .36, opacity: .92, slide: .35, spin: .35 },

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
  },
  tag: '#bfe9ff', tagDown: '#ffb3a8',
};
