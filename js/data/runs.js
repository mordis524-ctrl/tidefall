// RUNS: dungeon runs (Diablo-style). A run is a path of rooms played in order; the zone that has `run: '<id>'`
// plays it instead of the endless wave loop. Change room order, counts, enemy mixes or loot here; the layout
// (js/runs/runLayout.js), the director (js/runs/runDirector.js) and the looks (js/runs/runLooks.js) all follow.
//
// Room fields:
//   type    'fight' | 'elite' | 'treasure' | 'boss' | 'horde' (a horde room = a fight room with many waves on a timer)
//   layout  floor shape: 'round' | 'wide' | 'long' | 'small' (js/runs/runLayout.js SHAPES); the boss room is the zone's own arena
//   radius  room size in metres (half its width)
//   swing   which way this room sits from the room after it (degrees; 0 = straight toward the camera, + = east)
//   level   enemy strength, the same scale as the old wave number (1-5)
//   waves   [{ count, mix: { enemyId: weight }, elites: n (forced elites, part of count), eliteMix: { enemyId: weight } (what the elites are; default mix), next: 'clear' | seconds }]
//           next 'clear' (default): the next wave comes when at most `left` (default 1) enemies are still up;
//           next: 6 = the next wave comes 6 seconds after this one started (horde rooms)
//   decor   extra kit pieces for the room, positions relative to the room centre (x right, z toward the camera)
//   loot    treasure rooms: { gold: [min, max], coins, stones, potions }
export const RUNS = {
  emberDepths: {
    id: 'emberDepths', name: 'Ember Depths', floor: 'runFloor', sideFall: true,
    corridor: { length: 5, width: 4.6 },          // between rooms (metres)
    rooms: [
      { type: 'fight', layout: 'round', radius: 8.5, level: 1, swing: 22, name: 'The Cinder Gate',
        waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2 } }, { count: 6, mix: { lavaBeetle: 2, flameSkull: 3 } }],
        decor: [{ type: 'steamVent', x: -4.5, z: 2.5 }, { type: 'emberMushrooms', x: 5.2, z: -3.5 }, { type: 'brazier', x: -5.6, z: -4.6 }] },
      // Dec 20: room 2 is a long hall, room 3 a wide forge split into two lanes by a ridge of basalt pillars
      { type: 'fight', layout: 'hall', radius: 9.5, level: 2, swing: -26, name: 'The Long Hall',
        waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2, salamander: 1 } }, { count: 7, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }],
        decor: [{ type: 'brazier', x: -3.4, z: -6 }, { type: 'brazier', x: 3.4, z: -6 }, { type: 'brazier', x: -3.4, z: 5 }, { type: 'brazier', x: 3.4, z: 5 },
          { type: 'steamVent', x: 0, z: -.5 }] },
      { type: 'fight', layout: 'wide', radius: 10, level: 3, swing: 26, name: 'The Split Forge',
        waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }, { count: 6, mix: { lavaBeetle: 3, salamander: 1, basaltBrute: 1 } },
          { count: 5, mix: { flameSkull: 2, salamander: 2, basaltBrute: 1 } }],
        decor: [{ type: 'basaltPillar', x: 0, z: -2.6, height: 3.4, radius: 1 }, { type: 'basaltPillar', x: .4, z: 0, height: 2.6, radius: .9 }, { type: 'basaltPillar', x: -.3, z: 2.4, height: 3, radius: .95 },
          { type: 'anvil', x: -6.4, z: -2.6 }, { type: 'emberMushrooms', x: 7.4, z: -1.4 }, { type: 'brazier', x: -7.2, z: 3 }, { type: 'brazier', x: 7.2, z: 3 }] },
      { type: 'elite', layout: 'wide', radius: 10.5, level: 4, swing: -24, name: 'The Champions\' Foundry',
        waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 1 }, elites: 2, eliteMix: { basaltBrute: 2, salamander: 1, flameSkull: 1 } },
          { count: 5, mix: { lavaBeetle: 2, salamander: 2, flameSkull: 1 }, elites: 1, eliteMix: { basaltBrute: 1, salamander: 1 } }],
        decor: [{ type: 'foundrySeal', x: 0, z: 0 }, { type: 'brazier', x: -8, z: 0 }, { type: 'brazier', x: 8, z: 0 }, { type: 'brazier', x: -5, z: -6 }, { type: 'brazier', x: 5, z: -6 }] },
      { type: 'treasure', layout: 'small', radius: 6.5, level: 4, swing: 0, name: 'The Slag Vault',
        loot: { gold: [90, 140], coins: 14, stones: 2, potions: 2 },
        decor: [{ type: 'brazier', x: -4, z: -3.4 }, { type: 'brazier', x: 4, z: -3.4 }] },
      { type: 'boss', layout: 'arena', level: 5, door: [0, 15] },   // the zone's own boss arena; door = where the path meets it (its south notch)
    ],
  },
  // Dec 20: The Drowned Keep as a run. You land on the outer rocks and fight along a drowned causeway of flagstone
  // platforms in the sea, back to the keep, where the Captain waits in the courtyard. Signature room: the Sea Wall horde.
  drownedKeep: {
    id: 'drownedKeep', name: 'The Drowned Keep', floor: 'keepRunFloor', gates: 'keep',
    corridor: { length: 5, width: 4.6 },
    rooms: [
      { type: 'fight', layout: 'round', radius: 8, level: 1, swing: 20, name: 'The Outer Rocks',
        waves: [{ count: 6, mix: { sailor: 3, skeleton: 2 } }, { count: 6, mix: { sailor: 3, skeleton: 3 } }],
        decor: [{ type: 'harborLantern', x: -5, z: -3 }, { type: 'tidePool', x: 3.6, z: 2.4 }, { type: 'brokenColumn', x: 5.4, z: -3.6, height: 1.8 }] },
      { type: 'fight', layout: 'wide', radius: 9, level: 2, swing: -24, name: 'The Drowned Steps',
        waves: [{ count: 6, mix: { sailor: 2, skeleton: 2, archer: 2 } }, { count: 7, mix: { sailor: 3, archer: 2, skeleton: 2 } }],
        decor: [{ type: 'brokenColumn', x: -5, z: -1, height: 2.6 }, { type: 'keepFallenColumn', x: 4.2, z: 1.2, dx: 2.6, dz: -1.6 }, { type: 'harborLantern', x: 6.4, z: -3.4 }, { type: 'netBarrels', x: -6.8, z: 2.6 }] },
      { type: 'horde', layout: 'long', radius: 10, level: 3, swing: 18, name: 'The Sea Wall',
        waves: [{ count: 5, mix: { sailor: 3, skeleton: 2 }, next: 6 }, { count: 5, mix: { sailor: 2, skeleton: 2, archer: 1 }, next: 6 },
          { count: 5, mix: { sailor: 2, archer: 2, skeleton: 1 }, next: 6 }, { count: 4, mix: { crab: 1, sailor: 2, skeleton: 1 }, next: 'clear' }],
        decor: [{ type: 'harborLantern', x: -4.6, z: -6 }, { type: 'harborLantern', x: 4.6, z: -6 }, { type: 'harborLantern', x: -4.6, z: 5 }, { type: 'harborLantern', x: 4.6, z: 5 },
          { type: 'beachedAnchor', x: -3.2, z: .6 }] },
      { type: 'elite', layout: 'wide', radius: 10, level: 4, swing: -20, name: 'The Barnacle Court',
        waves: [{ count: 6, mix: { sailor: 2, archer: 2, skeleton: 1 }, elites: 2, eliteMix: { crab: 2, archer: 1, sailor: 1 } },
          { count: 5, mix: { sailor: 2, archer: 2, skeleton: 1 }, elites: 1, eliteMix: { crab: 1, skeleton: 1 } }],
        decor: [{ type: 'keepGlow', x: 0, z: 0, size: 7, color: '#0f8f95' }, { type: 'harborLantern', x: -7.4, z: 0 }, { type: 'harborLantern', x: 7.4, z: 0 }, { type: 'brokenColumn', x: -5, z: -5.5, height: 2.2 }, { type: 'brokenColumn', x: 5, z: -5.5, height: 1.6 }] },
      { type: 'treasure', layout: 'small', radius: 6.5, level: 4, swing: 0, name: 'The Old Pier',
        loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
        decor: [{ type: 'harborLantern', x: -3.8, z: -3.4 }, { type: 'harborLantern', x: 3.8, z: -3.4 }, { type: 'netBarrels', x: -4.6, z: 1.6 }] },
      { type: 'boss', layout: 'arena', level: 5, door: [-.75, 16.6] },   // the courtyard; the path comes in through the broken south wall
    ],
  },
  // Dec 20: Ice Caverns as a run. Canyons carved into the ice shelf lead to the Frost Troll's hall.
  // Signature room: the Glacier Bridge (a long, narrow room).
  iceCaverns: {
    id: 'iceCaverns', name: 'Ice Caverns', floor: 'iceRunFloor', gates: 'ice',
    // LEVEL WALLS (Dec 21): colors of the ice ledge that rims every canyon floor (js/kit/runFloors.js iceRunFloor).
    // Repaint here for another place (e.g. black ice with a purple top for a dark cave); leave `ledge` out for no ledge.
    floorLook: { ledgeBase: '#2a2766', ledge: '#4f6cc8', ledgeAlt: '#5d80d6', ledgeTop: '#7ea7ec', ledgeSnow: '#d9e6fb', ledgeGlow: '#79faff' },
    corridor: { length: 5, width: 4.6 },
    rooms: [
      { type: 'fight', layout: 'round', radius: 8, level: 1, swing: -20, name: 'The Frozen Mouth',
        waves: [{ count: 6, mix: { sailor: 3, skeleton: 3 } }, { count: 6, mix: { skeleton: 3, sailor: 2, archer: 1 } }],
        decor: [{ type: 'crystalCluster', hue: 1, x: -5.2, z: -2.6, size: .9 }, { type: 'glowingFrostFlowers', x: 4.4, z: 2 }, { type: 'iceLantern', x: 5.4, z: -3.4 }] },
      { type: 'fight', layout: 'long', radius: 9.5, level: 2, swing: 24, name: 'The Glacier Bridge',
        waves: [{ count: 6, mix: { skeleton: 2, sailor: 2, archer: 2 } }, { count: 6, mix: { archer: 3, skeleton: 2, frostTitan: 1 } }],
        decor: [{ type: 'iceLantern', x: -3.2, z: -5 }, { type: 'iceLantern', x: 3.2, z: 5 }, { type: 'auroraVein', x: 0, z: 0 }] },
      { type: 'fight', layout: 'wide', radius: 9.5, level: 3, swing: -22, name: 'Crystal Hollow',
        waves: [{ count: 6, mix: { skeleton: 2, archer: 2, sailor: 2 } }, { count: 6, mix: { frostTitan: 1, skeleton: 2, archer: 2, sailor: 1 } },
          { count: 5, mix: { frostColossus: 1, skeleton: 2, archer: 2 } }],
        decor: [{ type: 'crystalCluster', hue: 2, x: -6, z: -2.4, size: 1.2 }, { type: 'crystalCluster', hue: 0, x: 6.4, z: 1.8, size: 1 }, { type: 'frozenLake', x: 0, z: 0, r: 2.6, depth: 1.8 }, { type: 'glowingFrostFlowers', x: -3, z: 4 }] },
      { type: 'elite', layout: 'wide', radius: 10, level: 4, swing: 20, name: 'The Frost Court',
        waves: [{ count: 6, mix: { skeleton: 2, archer: 2, sailor: 1 }, elites: 2, eliteMix: { frostTitan: 2, archer: 1, skeleton: 1 } },
          { count: 5, mix: { skeleton: 2, archer: 2, sailor: 1 }, elites: 1, eliteMix: { frostColossus: 1, frostTitan: 1 } }],
        decor: [{ type: 'iceLantern', x: -7, z: 0 }, { type: 'iceLantern', x: 7, z: 0 }, { type: 'crystalCluster', hue: 1, x: 0, z: -6, size: 1.1 }, { type: 'auroraVein', x: 0, z: 2 }] },
      { type: 'treasure', layout: 'small', radius: 6.5, level: 4, swing: 0, name: 'The Frozen Cache',
        loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
        decor: [{ type: 'iceLantern', x: -3.8, z: -3.4 }, { type: 'iceLantern', x: 3.8, z: -3.4 }, { type: 'glowingFrostFlowers', x: -4, z: 2 }] },
      { type: 'boss', layout: 'arena', level: 5, door: [0, 16.8] },   // the cavern hall; the path comes in through a gap in the south ice wall
    ],
  },
};

// The banner text for each room type (n = room number, of = rooms before the boss).
export const ROOM_TEXT = {
  fight: (n, of) => `Room ${n} of ${of}`,
  horde: (n, of) => `Room ${n} of ${of} · Horde!`,
  elite: (n, of) => `Room ${n} of ${of} · Elite room!`,
  treasure: () => 'Treasure',
  boss: (n, of, name) => `${name || 'The boss'} awaits`,
};

// Gate looks per run (run.gates above; drawn by js/runs/runLooks.js): post, cap, bar and bar-glow colors, the bar tips
// (bright RGB, may go past 1 for glow) and the floor arrows that point the way on after a room is cleared.
// Runes stay red (sealed) / gold (open). LEVEL WALLS (Dec 21): moved here from runLooks.js so every color is a setting.
export const GATE_LOOKS = {
  ember: { post: '#3f2739', cap: '#d98a3e', capGlow: '#3a1a06', bar: '#4a2a30', barGlow: '#ff4810', tip: [2.4, 1, .25], arrow: [1.5, .85, .2] },
  keep: { post: '#4c4e66', cap: '#2f8f86', capGlow: '#062a26', bar: '#3a3644', barGlow: '#1a8f96', tip: [.6, 2.2, 2.2], arrow: [1.5, .9, .25] },     // slate posts, copper caps, iron bars with a teal glow
  ice: { post: '#344a94', cap: '#cfeaff', capGlow: '#0a2a55', bar: '#5f8fe0', barGlow: '#2a8fd0', tip: [.9, 2.2, 2.6], arrow: [1.6, 1.1, .35] },     // glacier posts, frost caps, ice bars
};
