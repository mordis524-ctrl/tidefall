// HORDES (test room: ?play&zone=drownedKeep&horde): about 40 enemies in three surges. Rules: js/game/hordeTest.js.
// The owner, Dec 24: no horde room in every dungeon (then everybody expects it), crowds grow as the hero does, a mix of near, far and hard to
// kill, and a horde must not level anybody faster.
//   surges  each a list of packs: at = seconds after the surge starts, from = 'far' (the side the hero is furthest from) or 'side' (another one),
//           foes = { type: how many }, elites = how many of them are elites (the first ones)
//   next    the next surge comes when at most `left` enemies still stand (one number per surge), or after `after` seconds
//   pays    the whole horde gives as much XP as this many normal enemies (a normal room has about 12)
//   reward  gold, a Tidestone and potions in the middle of the room at the end
export const HORDE = {
  next: { left: [4, 9], after: 11 }, breath: 1,   // breath = seconds between "few enough are left" and the next surge
  soft: { hp: .85, dmg: .65 },                 // one of many hits softer than the same enemy in a small room, so the crowd is the danger and not each one. Elites: health only
  gap: .07,                                    // seconds between two bodies of one pack: together, but never all in one picture
  pays: 12, room: 3,                           // room = how far into a dungeon this counts as (health and damage steps, js/data/scaling.js)
  reward: { gold: [150, 190], coins: 16, stones: 1, potions: 2 },
  words: ['Here they come', 'More of them', 'The last of them'], done: 'The horde is broken',
};
// weak ones swarm, a few shoot from behind, a few block the way, one or two are the ones to kill first
export const HORDES = {
  drownedKeep: [
    [{ at: 0, from: 'far', foes: { sailor: 5, skeleton: 3 } }, { at: 1.6, from: 'side', foes: { skeleton: 4 } }],
    [{ at: 0, from: 'far', foes: { sailor: 4, skeleton: 4 } }, { at: 2, from: 'side', foes: { crab: 2 } }, { at: 3.5, from: 'side', foes: { archer: 3 } }],
    [{ at: 0, from: 'far', foes: { crab: 2, skeleton: 2 }, elites: 1 }, { at: 1.6, from: 'side', foes: { sailor: 4, skeleton: 4 }, elites: 1 }, { at: 4, from: 'side', foes: { archer: 3 } }],
  ],
  iceCaverns: [   // more tough ones. Sailors, skeletons and archers come as Snowglobe Imps and Icicle Lobbers here
    [{ at: 0, from: 'far', foes: { sailor: 5, skeleton: 3 } }, { at: 1.6, from: 'side', foes: { sailor: 4 } }],
    [{ at: 0, from: 'far', foes: { sailor: 7 } }, { at: 2, from: 'side', foes: { frostTitan: 2 } }, { at: 4, from: 'side', foes: { archer: 3 } }],
    [{ at: 0, from: 'far', foes: { frostTitan: 2, sailor: 3 }, elites: 1 }, { at: 1.6, from: 'side', foes: { skeleton: 7 }, elites: 1 }, { at: 4, from: 'side', foes: { archer: 3, frostColossus: 1 } }],
  ],
  emberDepths: [   // more shooters
    [{ at: 0, from: 'far', foes: { lavaBeetle: 9 } }, { at: 1.6, from: 'side', foes: { flameSkull: 4 } }],
    [{ at: 0, from: 'far', foes: { lavaBeetle: 5, flameSkull: 3 } }, { at: 2, from: 'side', foes: { basaltBrute: 1 } }, { at: 3.5, from: 'side', foes: { salamander: 4 } }],
    [{ at: 0, from: 'far', foes: { basaltBrute: 2 }, elites: 1 }, { at: 1.6, from: 'side', foes: { flameSkull: 4, lavaBeetle: 4 }, elites: 1 }, { at: 4, from: 'side', foes: { salamander: 4 } }],
  ],
};
