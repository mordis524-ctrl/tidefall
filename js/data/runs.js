// RUNS: dungeon runs (Diablo-style). A run is a path of rooms played in order; the zone that has `run: '<id>'`
// plays it instead of the endless wave loop. Change room order, counts, enemy mixes or loot here; the layout
// (js/runs/runLayout.js), the director (js/runs/runDirector.js) and the looks (js/runs/runLooks.js) all follow.
//
// SHUFFLE (Dec 21): each run has a room `pool` and a `plan`. js/runs/runPicker.js picks one room per slot of the plan
// from the pool (never the same room twice in a run), from the run's seed, so every trip is a new path. Run fields:
//   plan     slot order. 'fight|horde' = either kind; a slot ending in '?' is played only sometimes (`optional` = chance).
//            Owner rule: 3 to 5 fight rooms, then an elite room, a treasure room and the boss.
//   swing    [min, max] turn between rooms in degrees (the picker picks a side and a size); a room's `turn` caps it
//            (narrow halls turn gently, so their doors stay at the ends)
//   weights  how likely each room kind is when a slot allows several (default 1 per room)
//   heavy    { enemyId: first slot level it may appear in }: big enemies stay out of the early rooms' normal waves
//   avoid    [[x, z, r]] fixed zone pieces the rooms must keep clear of (the keep's wreck)
//   classic  the rooms of the old fixed run, in order (played when there is no seed: old builder copies of a zone)
//   boss     the boss room (fixed: the zone's own arena)
// Difficulty comes from the slot, not the room: a room's level is its place in the plan (fight rooms 1, 2, 3...,
// the elite room next, the treasure room the same as the elite), and SLOT_RULES below trims or adds enemies by level.
//
// Pool room fields:
//   type    'fight' | 'elite' | 'treasure' | 'horde' (a horde room = a fight room with many waves on a timer)
//   layout  floor shape: 'round' | 'small' | 'wide' | 'broad' | 'long' | 'hall' (js/runs/runLayout.js SHAPES)
//   radius  room size in metres (half its width); rough = lumpier edge (default 1)
//   swing   the classic run's turn only (the picker chooses its own)
//   waves   [{ count, mix: { enemyId: weight }, elites: n (forced elites, part of count), eliteMix: { enemyId: weight } (what the elites are; default mix), next: 'clear' | seconds }]
//           next 'clear' (default): the next wave comes when at most `left` (default 1) enemies are still up;
//           next: 6 = the next wave comes 6 seconds after this one started (horde rooms)
//   decor   extra kit pieces for the room, positions relative to the room centre (x right, z toward the camera).
//           Doors sit at the far end (-z) and the near end (+z), up to `swing` max degrees off the middle line: keep
//           solid pieces out of those lanes (tools/check-runs.mjs checks it), tall pieces on the far side.
//   loot    treasure rooms: { gold: [min, max], coins, stones, potions }
export const SLOT_RULES = {
  maxWaves: { 1: 2 },              // the first room never plays more than two waves
  extra: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 1 },   // enemies added to every wave, by slot level
};
// ELITE ROOMS (owner, Dec 21: 10 to 15% softer, so the boss is the hardest fight of the dungeon). Everything that spawns in a
// run's elite room gets its health and damage multiplied by these; elites and rares met anywhere else keep their full numbers
// (js/data/elites.js). The elites give up less than the normal enemies around them, so they still stand well above them.
export const ELITE_ROOM = {
  elite: { hp: .94, dmg: .94 },     // x4 health and x1.5 damage become x3.76 and x1.41
  normal: { hp: .95, dmg: .85 },
};
const PLAN = ['fight', 'fight', 'fight|horde', 'fight|horde?', 'elite', 'treasure', 'boss'];

export const RUNS = {
  emberDepths: {
    id: 'emberDepths', name: 'Ember Depths', floor: 'runFloor', sideFall: true,
    corridor: { length: 5, width: 4.6 },          // between rooms (metres)
    plan: PLAN, optional: .5, weights: { horde: 2 }, swing: [14, 30], heavy: { salamander: 2, basaltBrute: 3 },
    classic: ['The Cinder Gate', 'The Long Hall', 'The Split Forge', 'The Champions\' Foundry', 'The Slag Vault'],
    boss: { type: 'boss', layout: 'arena', level: 5, door: [0, 15] },   // the zone's own boss arena; door = where the path meets it (its south notch)
    pool: {
      fight: [
        { type: 'fight', layout: 'round', radius: 8.5, swing: 22, name: 'The Cinder Gate',
          waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2 } }, { count: 6, mix: { lavaBeetle: 2, flameSkull: 3 } }],
          decor: [{ type: 'steamVent', x: -4.5, z: 2.5 }, { type: 'emberMushrooms', x: 5.2, z: -3.5 }, { type: 'brazier', x: -4.9, z: -4 }] },
        // Dec 20: a long hall, and a wide forge split into two lanes by a ridge of basalt pillars
        { type: 'fight', layout: 'hall', radius: 9.5, swing: -26, turn: 16, name: 'The Long Hall',
          waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2, salamander: 1 } }, { count: 7, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }],
          decor: [{ type: 'brazier', x: -3.4, z: -6 }, { type: 'brazier', x: 3.4, z: -6 }, { type: 'brazier', x: -3.4, z: 5 }, { type: 'brazier', x: 3.4, z: 5 },
            { type: 'steamVent', x: 0, z: -.5 }] },
        { type: 'fight', layout: 'wide', radius: 10, swing: 26, name: 'The Split Forge',
          waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } }, { count: 6, mix: { lavaBeetle: 3, salamander: 1, basaltBrute: 1 } },
            { count: 5, mix: { flameSkull: 2, salamander: 2, basaltBrute: 1 } }],
          decor: [{ type: 'basaltPillar', x: 0, z: -2.6, height: 3.4, radius: 1 }, { type: 'basaltPillar', x: .4, z: 0, height: 2.6, radius: .9 }, { type: 'basaltPillar', x: -.3, z: 2.4, height: 3, radius: .95 },
            { type: 'anvil', x: -6.4, z: -2.6 }, { type: 'emberMushrooms', x: 7.4, z: -1.4 }, { type: 'brazier', x: -7.2, z: 3 }, { type: 'brazier', x: 7.2, z: 3 }] },
        // SHUFFLE (Dec 21): new rooms
        // a mine track crossing a wide, shallow gallery, ore carts parked on it
        { type: 'fight', layout: 'broad', radius: 9, name: 'The Ore Line',
          waves: [{ count: 6, mix: { lavaBeetle: 3, flameSkull: 2, salamander: 1 } }, { count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 2 } },
            { count: 5, mix: { lavaBeetle: 3, salamander: 1, basaltBrute: 1 } }],
          decor: [{ type: 'mineRail', x: -5, z: -1 }, { type: 'mineRail', x: 0, z: -1 }, { type: 'mineRail', x: 5, z: -1 }, { type: 'mineCart', x: -5.4, z: -1, track: false },
            { type: 'mineCart', x: 6.2, z: -1, track: false }, { type: 'brazier', x: -9.2, z: 1.6 }, { type: 'brazier', x: 9.2, z: 1.6 },
            { type: 'emberMushrooms', x: 7.4, z: 3 }, { type: 'steamVent', x: -7.4, z: 2.8 }, { type: 'cinderSeam', x: 2, z: 3.2 }] },
        // a brass floor seal round a hissing vent, four stacks of basalt and violet obsidian at its corners: the fight circles the ring
        { type: 'fight', layout: 'round', radius: 9, rough: 1.3, name: 'The Bellows Ring',
          waves: [{ count: 6, mix: { flameSkull: 3, lavaBeetle: 2, salamander: 1 } }, { count: 6, mix: { flameSkull: 2, lavaBeetle: 2, salamander: 2 } },
            { count: 5, mix: { flameSkull: 2, salamander: 2, basaltBrute: 1 } }],
          decor: [{ type: 'foundrySeal', x: 0, z: 0, emblem: false }, { type: 'steamVent', x: 0, z: 0 },   // the vent sits where the anvil mark would be
            // cracks in the stone outside the seal, on the near and far side
            { type: 'cinderSeam', x: -1.6, z: 5.6, rot: -12 }, { type: 'cinderSeam', x: 1.2, z: -5.6, rot: 8 },
            // far stacks: tall, with two shorter shoulders on the inner side (nothing toward the edge: enemies must not get boxed in); near stacks stay low on the camera side
            { type: 'basaltPillar', x: -4.8, z: -2.8, height: 3.9, radius: .9 }, { type: 'basaltPillar', x: -4.1, z: -2.1, height: 2.1, radius: .5, dark: false, angle: .4 }, { type: 'basaltPillar', x: -4.2, z: -3.7, height: 1.5, radius: .45, dark: false, angle: .9 },
            { type: 'basaltPillar', x: 4.8, z: -2.8, height: 3.3, radius: .85, angle: .3 }, { type: 'basaltPillar', x: 4.1, z: -2.1, height: 1.4, radius: .5, dark: false }, { type: 'basaltPillar', x: 4.2, z: -3.7, height: 2.2, radius: .45, dark: false, angle: .6 },
            { type: 'basaltPillar', x: -4.8, z: 2.8, height: 1.5, radius: .8 }, { type: 'obsidianFan', x: -4.1, z: 3.2, scale: .55, rot: 18 },   // violet = the cool accent against all the orange
            { type: 'basaltPillar', x: 4.8, z: 2.8, height: 1.3, radius: .8, angle: .5 }, { type: 'obsidianFan', x: 4.1, z: 3.2, scale: .55, rot: -18 },
            { type: 'brazier', x: -5.3, z: .2 }, { type: 'brazier', x: 5.3, z: .2 }] },
        // a narrow hall hung with chains, two by two
        { type: 'fight', layout: 'hall', radius: 9.5, turn: 16, name: 'The Chain Gallery',
          waves: [{ count: 6, mix: { flameSkull: 2, lavaBeetle: 2, salamander: 2 } }, { count: 6, mix: { lavaBeetle: 3, salamander: 2, flameSkull: 1 } },
            { count: 4, mix: { basaltBrute: 1, salamander: 2, flameSkull: 1 } }],
          decor: [{ type: 'chainPost', x: -3.4, z: -2.6 }, { type: 'chainPost', x: 3.4, z: -2.2, rot: 180 }, { type: 'chainPost', x: -3.4, z: 3.4 }, { type: 'chainPost', x: 3.4, z: 3.8, rot: 180 },
            { type: 'brazier', x: -4, z: .6 }, { type: 'brazier', x: 4, z: .6 }, { type: 'steamVent', x: 0, z: -5.6 }, { type: 'emberMushrooms', x: -3.6, z: 7 }, { type: 'cinderSeam', x: .6, z: 5.6 }] },
      ],
      horde: [
        // beetles pour in on a timer past a cooling crucible
        { type: 'horde', layout: 'long', radius: 10, turn: 20, name: 'The Crucible Run',
          waves: [{ count: 5, mix: { lavaBeetle: 4, flameSkull: 1 }, next: 5 }, { count: 5, mix: { lavaBeetle: 3, flameSkull: 2 }, next: 5 },
            { count: 6, mix: { lavaBeetle: 3, flameSkull: 2, salamander: 1 }, next: 6 }, { count: 4, mix: { lavaBeetle: 2, basaltBrute: 1, salamander: 1 }, next: 'clear' }],
          decor: [{ type: 'crucible', x: -4.4, z: -1.2 }, { type: 'brazier', x: -5, z: -4.6 }, { type: 'brazier', x: 5, z: -4.6 }, { type: 'brazier', x: 5, z: 3.6 },
            { type: 'anvil', x: 4.6, z: -.6 }, { type: 'cinderSeam', x: -2.4, z: 4 }, { type: 'emberMushrooms', x: -4.6, z: 5.6 }] },
      ],
      elite: [
        { type: 'elite', layout: 'wide', radius: 10.5, swing: -24, name: 'The Champions\' Foundry',
          waves: [{ count: 6, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 1 }, elites: 2, eliteMix: { basaltBrute: 2, salamander: 1, flameSkull: 1 } },
            { count: 5, mix: { lavaBeetle: 2, salamander: 2, flameSkull: 1 }, elites: 1, eliteMix: { basaltBrute: 1, salamander: 1 } }],
          decor: [{ type: 'foundrySeal', x: 0, z: 0 }, { type: 'brazier', x: -8, z: 0 }, { type: 'brazier', x: 8, z: 0 }, { type: 'brazier', x: -6.4, z: -4.6 }, { type: 'brazier', x: 6.4, z: -4.6 }] },
        // SHUFFLE: an anvil between two forge chimneys; the champions come one at a time, three waves
        { type: 'elite', layout: 'round', radius: 10.5, rough: .8, name: 'The Anvil Throne',
          waves: [{ count: 5, mix: { lavaBeetle: 2, flameSkull: 2, salamander: 1 }, elites: 1, eliteMix: { basaltBrute: 1, flameSkull: 1 } },
            { count: 6, mix: { flameSkull: 2, salamander: 2, lavaBeetle: 2 }, elites: 1, eliteMix: { salamander: 1, basaltBrute: 1 } },
            { count: 4, mix: { salamander: 2, lavaBeetle: 1, flameSkull: 1 }, elites: 1, eliteMix: { basaltBrute: 1 } }],
          decor: [{ type: 'forgeChimney', x: -6.3, z: -2.9 }, { type: 'forgeChimney', x: 6.3, z: -2.9 }, { type: 'anvil', x: 0, z: -.8 }, { type: 'cinderSeam', x: -2.2, z: 1.8 },
            { type: 'steamVent', x: -3.2, z: 2.6 }, { type: 'steamVent', x: 3.2, z: 2.6 }, { type: 'brazier', x: -7.2, z: 2 }, { type: 'brazier', x: 7.2, z: 2 },
            { type: 'brazier', x: -6, z: 5.2 }, { type: 'brazier', x: 6, z: 5.2 }] },
      ],
      treasure: [
        { type: 'treasure', layout: 'small', radius: 6.5, swing: 0, name: 'The Slag Vault',
          loot: { gold: [90, 140], coins: 14, stones: 2, potions: 2 },
          decor: [{ type: 'brazier', x: -3.6, z: -3 }, { type: 'brazier', x: 3.6, z: -3 }] },
        { type: 'treasure', layout: 'small', radius: 7, rough: .8, name: 'The Cooling Vault',
          loot: { gold: [90, 140], coins: 14, stones: 2, potions: 2 },
          decor: [{ type: 'brazier', x: -4.2, z: -2.6 }, { type: 'brazier', x: 4.2, z: -2.6 }, { type: 'anvil', x: -4.2, z: 1.4 }, { type: 'emberMushrooms', x: 4.2, z: 1.6 },
            { type: 'cinderSeam', x: .4, z: 2.8 }] },
      ],
    },
  },
  // Dec 20: The Drowned Keep as a run. You land on the outer rocks and fight along a drowned causeway of flagstone
  // platforms in the sea, back to the keep, where the Captain waits in the courtyard. Signature room: the Sea Wall horde.
  drownedKeep: {
    id: 'drownedKeep', name: 'The Drowned Keep', floor: 'keepRunFloor', gates: 'keep',
    corridor: { length: 5, width: 4.6 },
    plan: PLAN, optional: .5, weights: { horde: 2 }, swing: [14, 30], heavy: { crab: 3 },
    avoid: [[24, 60, 8]],                                                   // the wreck
    classic: ['The Outer Rocks', 'The Drowned Steps', 'The Sea Wall', 'The Barnacle Court', 'The Old Pier'],
    boss: { type: 'boss', layout: 'arena', level: 5, door: [-.75, 16.6] },   // the courtyard; the path comes in through the broken south wall
    pool: {
      fight: [
        { type: 'fight', layout: 'round', radius: 8, swing: 20, name: 'The Outer Rocks',
          waves: [{ count: 6, mix: { sailor: 3, skeleton: 2 } }, { count: 6, mix: { sailor: 3, skeleton: 3 } }],
          decor: [{ type: 'harborLantern', x: -5, z: -3 }, { type: 'tidePool', x: 3.6, z: 2.4 }, { type: 'brokenColumn', x: 4.6, z: -3.1, height: 1.8 }] },
        { type: 'fight', layout: 'wide', radius: 9, swing: -24, name: 'The Drowned Steps',
          waves: [{ count: 6, mix: { sailor: 2, skeleton: 2, archer: 2 } }, { count: 7, mix: { sailor: 3, archer: 2, skeleton: 2 } }],
          decor: [{ type: 'brokenColumn', x: -5, z: -1, height: 2.6 }, { type: 'keepFallenColumn', x: 4.2, z: 1.2, dx: 2.6, dz: -1.6 }, { type: 'harborLantern', x: 6.4, z: -3.4 }] },
        // SHUFFLE (Dec 21): new rooms
        // a lumpy platform half sunk in a kelp bed and tide pools
        { type: 'fight', layout: 'round', radius: 9, rough: 1.3, name: 'The Kelp Shallows',
          waves: [{ count: 6, mix: { sailor: 3, skeleton: 2, archer: 1 } }, { count: 6, mix: { skeleton: 3, sailor: 2, archer: 1 } },
            { count: 5, mix: { sailor: 2, archer: 2, crab: 1 } }],
          decor: [{ type: 'keepGlow', x: 0, z: 0, size: 6, color: '#0f8f95' }, { type: 'tidePool', x: -3.4, z: 2.6 }, { type: 'tidePool', x: 2.8, z: -2.4 },
            { type: 'reefGarden', x: -4.4, z: .8 }, { type: 'keepKelp', x: -4.6, z: -2.8 }, { type: 'keepKelp', x: 5, z: 2.2 }, { type: 'harborLantern', x: 5, z: -3.2 },
            { type: 'keepPuddle', x: 2.2, z: 4, w: 2.6, d: 1.4, rot: .3 }] },
        // a long quay of lanterns: archers keep their distance along it
        { type: 'fight', layout: 'broad', radius: 9, name: 'The Lantern Quay',
          waves: [{ count: 6, mix: { sailor: 2, archer: 2, skeleton: 2 } }, { count: 6, mix: { archer: 3, sailor: 2, skeleton: 1 } },
            { count: 5, mix: { sailor: 2, archer: 2, crab: 1 } }],
          decor: [{ type: 'harborLantern', x: -6.4, z: -3 }, { type: 'harborLantern', x: 6.4, z: -3 }, { type: 'harborLantern', x: -9.2, z: .5 }, { type: 'harborLantern', x: 9.2, z: .5 },
            { type: 'beachedAnchor', x: 6, z: 1.6 }, { type: 'keepGlow', x: 0, z: 0, size: 5, color: '#0f8f95' },
            { type: 'keepPuddle', x: -2.8, z: -1.8, w: 2.2, d: 1.2, rot: -.2 }, { type: 'keepPuddle', x: 3, z: 3.2, w: 1.8, d: 1, rot: .5 }] },
        // a narrow walk between broken columns
        { type: 'fight', layout: 'hall', radius: 9.5, turn: 16, name: 'The Fallen Colonnade',
          waves: [{ count: 6, mix: { skeleton: 3, sailor: 2, archer: 1 } }, { count: 6, mix: { sailor: 2, skeleton: 2, archer: 2 } },
            { count: 4, mix: { crab: 1, skeleton: 2, archer: 1 } }],
          decor: [{ type: 'brokenColumn', x: -3.3, z: -2.6, height: 2.8 }, { type: 'brokenColumn', x: 3.3, z: -2.2, height: 2.2 }, { type: 'brokenColumn', x: -3.3, z: 3.6, height: 1.3 },
            { type: 'brokenColumn', x: 3.3, z: 4, height: 1.1 }, { type: 'harborLantern', x: -4, z: .6 }, { type: 'harborLantern', x: 4, z: .6 },
            { type: 'keepGlow', x: 0, z: -5.5, size: 5, color: '#0f8f95' }, { type: 'keepGlow', x: 0, z: 6, size: 5, color: '#127e8c' }, { type: 'keepPuddle', x: 1, z: -.4, w: 1.8, d: 1, rot: .2 }] },
      ],
      horde: [
        { type: 'horde', layout: 'long', radius: 10, swing: 18, turn: 20, name: 'The Sea Wall',
          waves: [{ count: 5, mix: { sailor: 3, skeleton: 2 }, next: 6 }, { count: 5, mix: { sailor: 2, skeleton: 2, archer: 1 }, next: 6 },
            { count: 5, mix: { sailor: 2, archer: 2, skeleton: 1 }, next: 6 }, { count: 4, mix: { crab: 1, sailor: 2, skeleton: 1 }, next: 'clear' }],
          decor: [{ type: 'harborLantern', x: -4.6, z: -6 }, { type: 'harborLantern', x: 4.6, z: -6 }, { type: 'harborLantern', x: -4.6, z: 5 }, { type: 'harborLantern', x: 4.6, z: 5 },
            { type: 'beachedAnchor', x: -3.2, z: .6 }] },
        // SHUFFLE: wreckers swarm a landing where their boat is pulled up
        { type: 'horde', layout: 'wide', radius: 10, name: 'The Wreckers\' Landing',
          waves: [{ count: 5, mix: { sailor: 3, skeleton: 2 }, next: 6 }, { count: 5, mix: { skeleton: 3, sailor: 2 }, next: 6 },
            { count: 5, mix: { sailor: 2, archer: 2, skeleton: 1 }, next: 6 }, { count: 4, mix: { crab: 1, sailor: 2, archer: 1 }, next: 'clear' }],
          decor: [{ type: 'rowboat', x: -6, z: 1.2 }, { type: 'brokenColumn', x: 7, z: 2.6, height: 1.4 },
            { type: 'harborLantern', x: -5.6, z: -3.6 }, { type: 'harborLantern', x: 5.6, z: -3.6 }, { type: 'tidePool', x: 2.6, z: 3.4 }, { type: 'keepKelp', x: -8.4, z: -1.6 },
            { type: 'keepGlow', x: -6, z: 1.2, size: 6, color: '#127e8c' }] },
      ],
      elite: [
        { type: 'elite', layout: 'wide', radius: 10, swing: -20, name: 'The Barnacle Court',
          waves: [{ count: 6, mix: { sailor: 2, archer: 2, skeleton: 1 }, elites: 2, eliteMix: { crab: 2, archer: 1, sailor: 1 } },
            { count: 5, mix: { sailor: 2, archer: 2, skeleton: 1 }, elites: 1, eliteMix: { crab: 1, skeleton: 1 } }],
          decor: [{ type: 'keepGlow', x: 0, z: 0, size: 7, color: '#0f8f95' }, { type: 'harborLantern', x: -7.4, z: 0 }, { type: 'harborLantern', x: 7.4, z: 0 }, { type: 'brokenColumn', x: -6, z: -4.2, height: 2.2 }, { type: 'brokenColumn', x: 6, z: -4.2, height: 1.6, pearl: true }] },
        // SHUFFLE: a sunken altar ringed by broken columns; the champions come one at a time, three waves
        { type: 'elite', layout: 'round', radius: 10.5, rough: .8, name: 'The Tide Altar',
          waves: [{ count: 5, mix: { sailor: 2, skeleton: 2, archer: 1 }, elites: 1, eliteMix: { crab: 1, skeleton: 1 } },
            { count: 6, mix: { sailor: 2, archer: 2, skeleton: 2 }, elites: 1, eliteMix: { archer: 1, sailor: 1 } },
            { count: 4, mix: { sailor: 1, archer: 1, skeleton: 2 }, elites: 1, eliteMix: { crab: 1 } }],
          decor: [{ type: 'keepGlow', x: 0, z: 0, size: 8, color: '#0f8f95' }, { type: 'tidePool', x: 0, z: 0 },
            { type: 'brokenColumn', x: -5.2, z: -3, height: 2.6 }, { type: 'brokenColumn', x: 5.2, z: -3, height: 2.2 }, { type: 'brokenColumn', x: -5.2, z: 3, height: 1.4 }, { type: 'brokenColumn', x: 5.2, z: 3, height: 1.2 },
            { type: 'harborLantern', x: -7, z: 0 }, { type: 'harborLantern', x: 7, z: 0 }, { type: 'keepKelp', x: -4.4, z: 6.4 }, { type: 'keepKelp', x: 6.2, z: -4.4 }] },
      ],
      treasure: [
        { type: 'treasure', layout: 'small', radius: 6.5, swing: 0, name: 'The Old Pier',
          loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
          decor: [{ type: 'harborLantern', x: -3.6, z: -3.1 }, { type: 'harborLantern', x: 3.6, z: -3.1 }, { type: 'netBarrels', x: -4.4, z: 1.5, helm: true }] },
        { type: 'treasure', layout: 'small', radius: 7, rough: .8, name: 'The Smugglers\' Nook',
          loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
          decor: [{ type: 'harborLantern', x: -4.2, z: -2.6 }, { type: 'harborLantern', x: 4.2, z: -2.6 }, { type: 'netBarrels', x: 4.2, z: 1.6 },
            { type: 'tidePool', x: -3.6, z: 2 }, { type: 'keepKelp', x: -4.6, z: .2 }, { type: 'keepGlow', x: 0, z: -1.4, size: 4, color: '#0f8f95' },
            { type: 'keepPuddle', x: 2, z: 3.6, w: 1.8, d: 1, rot: -.3 }] },
      ],
    },
  },
  // Dec 20: Ice Caverns as a run. Canyons carved into the ice shelf lead to the Frost Troll's hall.
  // Signature room: the Glacier Bridge (a long, narrow room).
  iceCaverns: {
    id: 'iceCaverns', name: 'Ice Caverns', floor: 'iceRunFloor', gates: 'ice',
    // LEVEL WALLS (Dec 21): colors of the ice ledge that rims every canyon floor (js/kit/runFloors.js iceRunFloor).
    // Repaint here for another place (e.g. black ice with a purple top for a dark cave); leave `ledge` out for no ledge.
    floorLook: { ledgeBase: '#2a2766', ledge: '#4f6cc8', ledgeAlt: '#5d80d6', ledgeTop: '#7ea7ec', ledgeSnow: '#d9e6fb', ledgeGlow: '#79faff' },
    corridor: { length: 5, width: 4.6 },
    plan: PLAN, optional: .5, weights: { horde: 2 }, swing: [14, 30], heavy: { frostTitan: 2, frostColossus: 3 },
    classic: ['The Frozen Mouth', 'The Glacier Bridge', 'Crystal Hollow', 'The Frost Court', 'The Frozen Cache'],
    boss: { type: 'boss', layout: 'arena', level: 5, door: [0, 16.8] },   // the cavern hall; the path comes in through a gap in the south ice wall
    pool: {
      fight: [
        { type: 'fight', layout: 'round', radius: 8, swing: -20, name: 'The Frozen Mouth',
          waves: [{ count: 6, mix: { sailor: 3, skeleton: 3 } }, { count: 6, mix: { skeleton: 3, sailor: 2, archer: 1 } }],
          decor: [{ type: 'crystalCluster', hue: 1, x: -4.9, z: -2.4, size: .9 }, { type: 'glowingFrostFlowers', x: 4.4, z: 2 }, { type: 'iceLantern', x: 4.9, z: -3.1 }] },
        { type: 'fight', layout: 'long', radius: 9.5, swing: 24, turn: 18, name: 'The Glacier Bridge',
          waves: [{ count: 6, mix: { skeleton: 2, sailor: 2, archer: 2 } }, { count: 6, mix: { archer: 3, skeleton: 2, frostTitan: 1 } }],
          decor: [{ type: 'iceLantern', x: -3.2, z: -5 }, { type: 'iceLantern', x: 3.2, z: 5 }, { type: 'auroraVein', x: 0, z: 0 }] },
        { type: 'fight', layout: 'wide', radius: 9.5, swing: -22, name: 'Crystal Hollow',
          waves: [{ count: 6, mix: { skeleton: 2, archer: 2, sailor: 2 } }, { count: 6, mix: { frostTitan: 1, skeleton: 2, archer: 2, sailor: 1 } },
            { count: 5, mix: { frostColossus: 1, skeleton: 2, archer: 2 } }],
          decor: [{ type: 'crystalCluster', hue: 2, x: -6, z: -2.4, size: 1.2 }, { type: 'crystalCluster', hue: 0, x: 6.4, z: 1.8, size: 1 }, { type: 'frozenLake', x: 0, z: 0, r: 2.6, depth: 1.8 }, { type: 'glowingFrostFlowers', x: -3, z: 4 }] },
        // SHUFFLE (Dec 21): new rooms
        // a pine grove closing in on both sides of a wide shelf, a small frozen pond and a lantern camp
        { type: 'fight', layout: 'broad', radius: 9, name: 'The Pine Shelf',
          waves: [{ count: 6, mix: { sailor: 3, skeleton: 2, archer: 1 } }, { count: 6, mix: { skeleton: 2, archer: 2, sailor: 2 } },
            { count: 5, mix: { frostTitan: 1, skeleton: 2, archer: 2 } }],
          decor: [
            // left grove: the big pine and its young ones, snow banked at their feet
            { type: 'frostPine', x: -8.9, z: -1.5, size: 1 }, { type: 'frostPine', x: -6.4, z: -3.7, size: .62 }, { type: 'frostPine', x: -9.3, z: 1, size: .5 },
            { type: 'snowDrift', x: -8.2, z: -.6, size: 1.1 }, { type: 'snowDrift', x: -9, z: 0, size: .9 }, { type: 'glowingFrostFlowers', x: -7.2, z: -.9 },
            // right grove
            { type: 'frostPine', x: 9.1, z: -1.2, size: .82 }, { type: 'frostPine', x: 9.3, z: 1, size: .46 }, { type: 'snowDrift', x: 8.9, z: 0, size: 1 }, { type: 'glowingFrostFlowers', x: 8, z: .9, count: 5 },
            // lantern camp under the far wall
            { type: 'iceLantern', x: 5.5, z: -3.4 }, { type: 'frozenBarrel', x: 6.6, z: -3.5 }, { type: 'frozenBarrel', x: 4.6, z: -3 },
            // the pond, reeds of frost flowers on its shore
            { type: 'frozenLake', x: 3.6, z: 1, r: 2.5, depth: 1.45 }, { type: 'glowingFrostFlowers', x: 6.5, z: 2.7, count: 5 },
            // one low violet crystal on the near side
            { type: 'crystalCluster', hue: 2, x: -5.9, z: 3.1, size: .5 }, { type: 'glowingFrostFlowers', x: -4.5, z: 3, count: 5 },
            { type: 'auroraVein', x: -2.4, z: -.6 }] },
        // a narrow stair of ice spikes and crystals
        { type: 'fight', layout: 'hall', radius: 9.5, turn: 16, name: 'The Icefall Stair',
          waves: [{ count: 6, mix: { skeleton: 3, archer: 2, sailor: 1 } }, { count: 6, mix: { archer: 2, skeleton: 2, sailor: 2 } },
            { count: 4, mix: { frostTitan: 1, archer: 2, skeleton: 1 } }],
          decor: [{ type: 'crystalCluster', hue: 1, x: 3.6, z: -4.4, size: .75 }, { type: 'crystalCluster', hue: 2, x: -3.6, z: 4.6, size: .75 },
            { type: 'iceLantern', x: -3.9, z: 1.4 }, { type: 'iceLantern', x: 3.9, z: -1.4 }, { type: 'auroraVein', x: 0, z: -6.2 }, { type: 'glowingFrostFlowers', x: .4, z: 6.6 }] },
        // a frozen mere with a glowing sigil under the ice
        { type: 'fight', layout: 'round', radius: 9.5, name: 'The Moon Mere',
          waves: [{ count: 6, mix: { sailor: 2, skeleton: 3, archer: 1 } }, { count: 6, mix: { skeleton: 2, archer: 2, sailor: 2 } },
            { count: 5, mix: { frostColossus: 1, skeleton: 2, archer: 2 } }],
          decor: [{ type: 'frozenLake', x: 0, z: 0, r: 3.6, depth: 3, sigil: true }, { type: 'iceLantern', x: -5.4, z: -2.6 }, { type: 'iceLantern', x: 5.4, z: -2.6 },
            { type: 'iceLantern', x: -5, z: 3.2 }, { type: 'iceLantern', x: 5, z: 3.2 }, { type: 'glowingFrostFlowers', x: 3.8, z: 4.8 }, { type: 'glowingFrostFlowers', x: -4.2, z: -4.4 },
            { type: 'snowDrift', x: 6, z: .2, size: .9 }] },
      ],
      horde: [
        // SHUFFLE: the dead come down the snow in timed waves
        { type: 'horde', layout: 'wide', radius: 10, name: 'The Avalanche Gate',
          waves: [{ count: 5, mix: { skeleton: 3, sailor: 2 }, next: 6 }, { count: 5, mix: { sailor: 3, skeleton: 2 }, next: 6 },
            { count: 5, mix: { archer: 2, skeleton: 2, sailor: 1 }, next: 6 }, { count: 4, mix: { frostTitan: 1, skeleton: 2, archer: 1 }, next: 'clear' }],
          decor: [{ type: 'frozenBarrel', x: -6.8, z: -2.2 }, { type: 'frozenBarrel', x: -5.8, z: -1.4 }, { type: 'snowDrift', x: -8.2, z: 1.6, size: 1.3 },
            { type: 'snowDrift', x: 7.6, z: 2.8, size: 1.1 }, { type: 'crystalCluster', hue: 1, x: 7.2, z: -2.8, size: .9 }, { type: 'iceLantern', x: -5.6, z: 4.2 },
            { type: 'iceLantern', x: 5.6, z: 4.2 }, { type: 'auroraVein', x: 0, z: -.6 }, { type: 'glowingFrostFlowers', x: -2.6, z: 3.6 }] },
      ],
      elite: [
        { type: 'elite', layout: 'wide', radius: 10, swing: 20, name: 'The Frost Court',
          waves: [{ count: 6, mix: { skeleton: 2, archer: 2, sailor: 1 }, elites: 2, eliteMix: { frostTitan: 2, archer: 1, skeleton: 1 } },
            { count: 5, mix: { skeleton: 2, archer: 2, sailor: 1 }, elites: 1, eliteMix: { frostColossus: 1, frostTitan: 1 } }],
          decor: [{ type: 'iceLantern', x: -7, z: 0 }, { type: 'iceLantern', x: 7, z: 0 }, { type: 'crystalCluster', hue: 1, x: -5.4, z: -3.4, size: 1 }, { type: 'crystalCluster', hue: 2, x: 5.4, z: -3.4, size: .9 }, { type: 'auroraVein', x: 0, z: 2 }] },
        // SHUFFLE: great crystals flank a sigil lake; the champions come one at a time, three waves
        { type: 'elite', layout: 'round', radius: 10.5, rough: .8, name: 'The Shard Throne',
          waves: [{ count: 5, mix: { skeleton: 2, archer: 2, sailor: 1 }, elites: 1, eliteMix: { frostTitan: 1, skeleton: 1 } },
            { count: 6, mix: { sailor: 2, archer: 2, skeleton: 2 }, elites: 1, eliteMix: { archer: 1, frostTitan: 1 } },
            { count: 4, mix: { skeleton: 2, archer: 1, sailor: 1 }, elites: 1, eliteMix: { frostColossus: 1 } }],
          decor: [{ type: 'crystalCluster', hue: 2, x: -5.6, z: -2.6, size: 1 }, { type: 'crystalCluster', hue: 0, x: 5.6, z: -2.6, size: 1 },
            { type: 'frozenLake', x: 0, z: .4, r: 3.2, depth: 2.6, sigil: true }, { type: 'iceLantern', x: -5.8, z: 3.6 }, { type: 'iceLantern', x: 5.8, z: 3.6 },
            { type: 'glowingFrostFlowers', x: -3, z: -5.6 }, { type: 'glowingFrostFlowers', x: 3.4, z: 6 }] },
      ],
      treasure: [
        { type: 'treasure', layout: 'small', radius: 6.5, swing: 0, name: 'The Frozen Cache',
          loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
          decor: [{ type: 'iceLantern', x: -3.6, z: -3.1 }, { type: 'iceLantern', x: 3.6, z: -3.1 }, { type: 'glowingFrostFlowers', x: -4, z: 2 }] },
        { type: 'treasure', layout: 'small', radius: 7, rough: .8, name: 'The Glimmer Vault',
          loot: { gold: [80, 120], coins: 12, stones: 2, potions: 2 },
          decor: [{ type: 'crystalCluster', hue: 1, x: -3.8, z: -2.2, size: .6 }, { type: 'crystalCluster', hue: 2, x: 3.8, z: -2.2, size: .6 },
            { type: 'frozenBarrel', x: 4.4, z: .6 }, { type: 'frozenBarrel', x: 4.2, z: 1.6 }, { type: 'snowDrift', x: -4.2, z: .6, size: .8 },
            { type: 'glowingFrostFlowers', x: -3.4, z: 2.8 }, { type: 'auroraVein', x: 0, z: 2.6 }] },
      ],
    },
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
// top (Dec 22) = the carved top of its posts (shapes in js/runs/gateTops.js) and its colors.
export const GATE_LOOKS = {
  ember: { post: '#3f2739', cap: '#d98a3e', capGlow: '#3a1a06', bar: '#4a2a30', barGlow: '#ff4810', tip: [2.4, 1, .25], arrow: [1.5, .85, .2],
    top: { style: 'basalt', foot: '#2a1a2c', trim: '#6b3d3c', collar: '#3a2438', rim: '#6d4558', stone: '#7a4f66', light: '#b07a86', iron: '#e0964a', ironDark: '#8a4a2c', glowDeep: '#ff3c06', glow: '#ff8a1e', hot: '#ffd45e' } },
  keep: { post: '#4c4e66', cap: '#2f8f86', capGlow: '#062a26', bar: '#3a3644', barGlow: '#1a8f96', tip: [.6, 2.2, 2.2], arrow: [1.5, .9, .25],
    top: { style: 'lantern', foot: '#34364e', trim: '#6d7090', collar: '#565a7c', rim: '#7d7fa4', light: '#c9b9cf', dark: '#15162a', ember: '#c4490e', glowDeep: '#ff7d12', glow: '#ffe58c' } },     // slate posts, copper caps, iron bars with a teal glow
  ice: { post: '#344a94', cap: '#cfeaff', capGlow: '#0a2a55', bar: '#5f8fe0', barGlow: '#2a8fd0', tip: [.9, 2.2, 2.6], arrow: [1.6, 1.1, .35],
    top: { style: 'crystal', foot: '#232f74', trim: '#6f90e0', collar: '#3c56b0', rim: '#86a8ec', snow: '#e4f0ff', blue: '#1566ea', violet: '#7a3cf0', mint: '#1fb4e6', tip: '#7ccfff', glow: '#58e6ff' } },     // glacier posts, frost caps, ice bars
};
GATE_LOOKS.deep = { ...GATE_LOOKS.keep, bare: true };          // NEWKEEP: the new Drowned Keep has its gate posts in its own stone
