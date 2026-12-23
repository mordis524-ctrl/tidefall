// THE EMBER DEPTHS AS A REAL MAP (?play&zone=emberDepths&map=new): eleven rooms that never move, lava that climbs slowly behind you, one lift
// back to the start, three secrets. Plan: docs/research/13-great-dungeons.md. How a map file works: js/data/dungeons/drownedKeep.js.
// Rules of these rooms: js/runs/emberRooms.js, the lava: js/runs/lavaFront.js. x = right, z = toward the camera. The caldera stays at 0, 0:
// the Forge Tyrant's fight and its hex floor are made for it.
//   path.hint     what the shut gate says when you stand at it (a line in `say`)
//   groups.weak   share of the usual health
const small = { lavaBeetle: 3, flameSkull: 2 }, mixed = { lavaBeetle: 2, flameSkull: 2, salamander: 1 };

export const EMBER_MAP = {
  id: 'emberDepths', name: 'The Ember Depths', gates: 'ember', pathWidth: 5, rules: 'ember', under: 'lava', look: 'ember', light: 'ember',
  places: [
    { id: 'stove', name: 'The Cold Stove', type: 'calm', walls: 2.4, at: [-74, 72], r: [9.5, 8], y: .8, level: 1, start: [-3, 3], yaw: 1.6, look: { at: [-6, -.6], to: [-3.6, 0] } },
    { id: 'bellows', name: 'The First Bellows', type: 'fight', walls: 2.4, at: [-44, 76], r: [11.5, 9], y: .4, lump: .02, level: 1, lock: true,
      waves: [[{ count: 4, mix: { lavaBeetle: 1 } }, { count: 5, mix: small }, { count: 5, mix: { flameSkull: 1 } }], [{ count: 4, mix: small }, { count: 5, mix: { flameSkull: 1, lavaBeetle: 1 } }, { count: 5, mix: { lavaBeetle: 1 } }]] },
    { id: 'ladle', name: 'The Ladle Line', type: 'fight', walls: 2.4, at: [-12, 68], r: [13.5, 8.5], shape: 'box', y: 0, level: 2, lock: true,
      waves: [[{ count: 5, mix: { salamander: 2, flameSkull: 2 } }, { count: 6, mix: mixed }, { count: 7, mix: { flameSkull: 2, lavaBeetle: 1 } }, { count: 5, mix: { salamander: 2, flameSkull: 1 }, plus: { basaltBrute: 1 } }], [{ count: 5, mix: mixed }, { count: 6, mix: { salamander: 2, flameSkull: 2, lavaBeetle: 1 } }, { count: 7, mix: small }, { count: 5, mix: { salamander: 1, flameSkull: 1 }, plus: { basaltBrute: 1 } }]] },
    { id: 'yard', name: 'The Cooling Yard', type: 'rest', at: [-14, 37], r: [10.5, 10], y: .7, lump: 0, level: 2 },
    { id: 'rejects', name: 'The Rejects', type: 'strange', walls: 2.8, at: [-52, 30], r: [13, 8], shape: 'box', y: .4, level: 3,
      groups: [{ at: [0, 0], count: 3, mix: { basaltBrute: 1 }, weak: .5, wake: 2.6, job: 'coat', spots: [[4, -1.3], [-4, 1.3], [-8, -1.3]] }] },
    { id: 'molds', name: 'Two Molds', type: 'fight', walls: 2, at: [-52, -6], r: [11, 12], shape: 'box', y: 0, level: 3, lock: true,
      waves: [[{ count: 5, mix: mixed }, { count: 6, mix: { flameSkull: 2, lavaBeetle: 2, salamander: 1 }, elites: 1, eliteMix: { flameSkull: 1 } }, { count: 7, mix: small }, { count: 5, mix: { salamander: 1, flameSkull: 1 }, plus: { basaltBrute: 2 } }], [{ count: 5, mix: small }, { count: 6, mix: mixed, elites: 1, eliteMix: { lavaBeetle: 1 } }, { count: 7, mix: { flameSkull: 1, lavaBeetle: 1 } }, { count: 5, mix: { salamander: 1, flameSkull: 1 }, plus: { basaltBrute: 2 } }]] },
    { id: 'bed', name: 'The Apprentice\'s Bed', type: 'treasure', walls: 2.4, at: [-78, -8], r: [5.5, 5], y: .5, lump: .02, level: 3, chest: [-2.7, -1.4], loot: { gold: [40, 60], coins: 8, stones: 1, potions: 1 } },
    { id: 'tyrant', name: 'The Anvil Throne', type: 'mini', at: [0, 0], r: [18, 18], shape: 'poly', y: 0, level: 4, lock: true, boss: true,
      poly: [[-18, -14], [-12, -18], [10, -18], [18, -13], [19, -8], [17, -1], [12, 1], [10, 4], [12, 6], [17, 7], [17, 13], [11, 18], [4, 18], [2, 15], [-2, 15], [-6, 18], [-14, 17], [-18, 11], [-18, 2], [-16, -1], [-11, -2], [-9, -5], [-12, -7], [-18, -8]] },
    { id: 'drop', name: 'The Long Drop', type: 'fight', walls: 1.2, at: [42, -10], r: [10.5, 10.5], shape: 'box', y: 0, level: 5, lock: true,
      waves: [[{ count: 6, mix: small }, { count: 7, mix: mixed, elites: 1, eliteMix: { salamander: 1 } }, { count: 8, mix: { flameSkull: 1, lavaBeetle: 1 } }, { count: 5, mix: { salamander: 2, flameSkull: 1 }, plus: { basaltBrute: 2 } }, { count: 8, mix: mixed, elites: 1, eliteMix: { flameSkull: 1 } }],
        [{ count: 6, mix: { flameSkull: 1 } }, { count: 8, mix: small, elites: 1, eliteMix: { flameSkull: 1 } }, { count: 7, mix: mixed }, { count: 5, mix: { salamander: 1, lavaBeetle: 1 }, plus: { basaltBrute: 2 } }, { count: 8, mix: { salamander: 1, flameSkull: 2 }, elites: 1, eliteMix: { salamander: 1 } }]] },
    { id: 'quench', name: 'The Quench', type: 'treasure', walls: 2.4, at: [42, -44], r: [9.5, 8.5], y: -.6, lump: 0, level: 5, chest: [5, -3.4], bossChest: [5.4, 1.4], loot: { gold: [90, 130], coins: 12, stones: 2, potions: 2 } },
    { id: 'end', name: 'The Unfinished', type: 'boss', walls: 3.6, at: [6, -47], r: [15, 15], y: -.6, lump: 0, level: 6, closed: true },
    // the secret room (always last: it is not on the map)
    { id: 'vault', name: 'The Key Room', type: 'treasure', walls: 2.4, at: [14, 67], r: [5, 4.6], y: .3, lump: .04, level: 3, secret: true, parent: 'ladle', chest: [1.6, -1.2], loot: { gold: [50, 70], coins: 8, stones: 2, potions: 1 } },
  ],
  paths: [
    { id: 'hearth', from: 'stove', to: 'bellows', pts: [[-70, 73], [-48, 76]], gate: .7 },
    { id: 'flue', from: 'bellows', to: 'ladle', pts: [[-38, 75], [-18, 69]], gate: .3, opens: 'heat', hint: 'cold' },
    { id: 'spill', from: 'ladle', to: 'yard', pts: [[-12, 64], [-14, 42]], gate: .4, opens: 'ladle' },
    { id: 'hall', from: 'yard', to: 'rejects', pts: [[-19, 35.5], [-44, 31]] },
    { id: 'chute', from: 'rejects', to: 'molds', pts: [[-58, 26], [-58, 1]], gate: .7 },
    { id: 'nook', from: 'molds', to: 'bed', pts: [[-59, -8], [-76, -8]], w: 4.2, gate: .3, opens: 'molds' },
    { id: 'ramp', from: 'molds', to: 'tyrant', pts: [[-45, -12], [-30, -12], [-25, 6.5], [-14, 6.5]], gate: .8, opens: 'molds' },
    { id: 'shaft', from: 'tyrant', to: 'drop', pts: [[14, -9], [36, -9]], gate: .5, opens: 'tyrant' },
    { id: 'steps', from: 'drop', to: 'quench', pts: [[42, -16], [42, -40]], gate: .3, opens: 'drop' },
    { id: 'final', from: 'quench', to: 'end', pts: [[36, -44.5], [14, -46]], w: 6.4, gate: .2, opens: 'final' },
    // the two shortcuts
    { id: 'lift', from: 'yard', to: 'stove', pts: [[-20, 42], [-42, 56], [-69, 68]], gate: .14, opens: 'far', keep: true },
    { id: 'barred', from: 'tyrant', to: 'yard', pts: [[0, 13], [0, 25], [-9, 34]], w: 4.4, gate: .4, opens: 'tyrant' },
    { id: 'keyway', from: 'ladle', to: 'vault', pts: [[-2, 67], [12, 67]], w: 3.8, gate: .3, opens: 'key', secret: true },
  ],

  // who waits behind the last door: boss null = nobody yet (see the Keep). The fight starts in `startLast` in js/runs/mapGame.js
  last: { room: 'end', boss: null, at: [-5, 0] },

  // ---------- the lava ----------
  // It runs along a course, room by room, as a band: what lies more than `tail` meters behind its front has cooled and is safe again.
  // speed = meters per second (a hero walks 6.5: never more than half of that). It stands still while somebody is in a room in `waits`.
  // burn = share of the hero's health per tick; it never takes the last `spare` of it.
  // goals = how far it climbs once that has happened: [room or way on its course, share of it]
  lava: {
    speed: 1.9, tail: 30, burn: .04, tick: .5, spare: .15, waits: ['yard', 'rejects', 'bed', 'stove', 'quench', 'vault'],
    courses: {
      a: { on: ['bellows', 'flue', 'ladle', 'spill'], enter: 'hearth', goals: { heat: ['bellows', .42], ladle: ['flue', .25], rejects: ['spill', 1] } },
      b: { on: ['molds', 'ramp'], enter: 'chute', goals: { tyrant: ['ramp', .75] } },
    },
  },
  hammer: { every: 4, last: 3 },   // one stroke every 4 seconds. After the Tyrant: 3 seconds of nothing, then one more, from below
  bellows: { at: [7.6, -3.6], reach: 1.7, pumps: 3, pump: .8 },
  rail: { z: 0, speed: 1.5, gap: 6.75, levers: [[-5.5, 5.6], [5.5, 5.6]], reach: 1.4, hold: .35, rest: 4.5, falls: 1, radius: 2.9, hurts: .45, heals: .25, hero: .12, mold: 7.4, close: 1.7, eases: 3 },   // eases = after so many tries the ladle stops over the mold
  flow: { half: 1.5, dry: 4, warn: 1, runs: 3 },   // the channel between the two lanes, in time with the hammer
  drop: { every: 6.5, warn: 1.7, burns: 2.4, deep: 3.4 },
  drawings: { spots: [[-1.5, -3.2], [0, -3.3], [1.5, -3.2]], right: 2, reach: 1, seconds: 1 },
  hook: { at: [3.4, -5], reach: 1.5, seconds: 1 },
  pool: { at: [-1.4, -.6], r: 3.1, inner: 1.5, seconds: 1.6, dye: 'quenchBlue' },

  // ---------- words ----------
  say: {
    shut: 'It will not open yet.', far: 'It opens from the other side.', cold: 'Stone cold. This door wants heat.', lift: 'The lift comes down. It stays down for good.', barred: 'Somewhere below, a chain lets go.',
    pump: 'The bellows breathe in.', flue: 'The door glows and swings open. Behind you, something starts to glow too.', climbs: 'The lava climbs a step. It is in no hurry.', edge: 'At the blue water the lava stops.',
    key: 'The mold is full. It cools into a key.', mold: 'An empty mold in the floor, in the shape of a key.', keyway: 'The key turns.',
    tool: 'You turn the third drawing. A small hammer is tied to the back.', hook: 'You hang the hammer back in its place. The top forge wakes up.',
    hush: 'The hammer has stopped.', stroke: 'One more stroke. From below.', dive: 'Something blue sticks to your sleeves.', drop: 'The lift goes down.',
    secret: 'A secret place!', fell: 'Back to the door of this room. What you opened stays open.', home: 'The door stays shut. The way home is open.',
  },
};
