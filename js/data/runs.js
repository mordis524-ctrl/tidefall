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
    id: 'emberDepths', name: 'Ember Depths',
    corridor: { length: 5, width: 4.6 },          // between rooms (metres)
    rooms: [
      { type: 'fight', layout: 'round', radius: 8.5, level: 1, swing: 22,
        waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2 } }, { count: 6, mix: { lavaBeetle: 2, flameSkull: 3 } }],
        decor: [{ type: 'steamVent', x: -4.5, z: 2.5 }, { type: 'emberMushrooms', x: 5.2, z: -3.5 }, { type: 'brazier', x: -5.6, z: -4.6 }] },
      { type: 'fight', layout: 'wide', radius: 9, level: 2, swing: -26,
        waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2, salamander: 1 } }, { count: 7, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }],
        decor: [{ type: 'basaltPillar', x: -4.2, z: -1.6, height: 3.2, radius: .9 }, { type: 'basaltPillar', x: 4.6, z: 1.2, height: 2.4, radius: .8 },
          { type: 'steamVent', x: 1, z: 4.4 }, { type: 'brazier', x: 7.2, z: -3.2 }] },
      { type: 'fight', layout: 'round', radius: 9.5, level: 3, swing: 26,
        waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }, { count: 6, mix: { lavaBeetle: 3, salamander: 1, basaltBrute: 1 } },
          { count: 5, mix: { flameSkull: 2, salamander: 2, basaltBrute: 1 } }],
        decor: [{ type: 'anvil', x: -5.4, z: -3 }, { type: 'cinderSeam', x: 3.5, z: 3 }, { type: 'emberMushrooms', x: 6.4, z: -1.4 }, { type: 'brazier', x: -6.6, z: 3.8 }] },
      { type: 'elite', layout: 'wide', radius: 10.5, level: 4, swing: -24,
        waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 1 }, elites: 2, eliteMix: { basaltBrute: 2, salamander: 1, flameSkull: 1 } },
          { count: 5, mix: { lavaBeetle: 2, salamander: 2, flameSkull: 1 }, elites: 1, eliteMix: { basaltBrute: 1, salamander: 1 } }],
        decor: [{ type: 'foundrySeal', x: 0, z: 0 }, { type: 'brazier', x: -8, z: 0 }, { type: 'brazier', x: 8, z: 0 }, { type: 'brazier', x: -5, z: -6 }, { type: 'brazier', x: 5, z: -6 }] },
      { type: 'treasure', layout: 'small', radius: 6.5, level: 4, swing: 0,
        loot: { gold: [90, 140], coins: 14, stones: 2, potions: 2 },
        decor: [{ type: 'brazier', x: -4, z: -3.4 }, { type: 'brazier', x: 4, z: -3.4 }] },
      { type: 'boss', layout: 'arena', level: 5, door: [0, 15] },   // the zone's own boss arena; door = where the path meets it (its south notch)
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
