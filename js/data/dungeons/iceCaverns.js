// THE ICE CAVERNS AS A REAL MAP (?play&zone=iceCaverns&map=new): eleven rooms that never move, the Ice Giant who hunts you through them, a
// tunnel back to the start, three secrets. Plan: docs/research/13-great-dungeons.md. How a map file works: js/data/dungeons/drownedKeep.js.
// Rules of these rooms: js/runs/iceRooms.js, the hunt: js/runs/hunt.js. x = right, z = toward the camera. The hall stays at 0, 0: his fight is
// made for it.
//   place.shape 'hall'   a long bending room: `line` = its middle, `half` = half its width, `bays` = [{ s: meters along it, side: 1 | -1, w, d }] gaps to hide in
//   place.glass          clear ice: you see what lies below          place.top    enemies come from the far end only
const imps = { sailor: 1 }, mixed = { sailor: 3, archer: 1 };

export const ICE_MAP = {
  id: 'iceCaverns', name: 'The Ice Caverns', gates: 'ice', pathWidth: 5, rules: 'ice', under: 'ice', look: 'ice', light: 'ice',
  places: [
    { id: 'mouth', name: 'The Frozen Mouth', type: 'calm', walls: 2.2, at: [-70, 76], r: [10, 8.5], y: .6, level: 1, start: [-3.6, 1.6], yaw: 1.6, look: { at: [-5.8, -2.4], to: [-3.4, -.6] } },
    { id: 'knocking', name: 'The Knocking Hall', type: 'fight', walls: 2.8, at: [-40, 80], r: [12, 9], shape: 'box', y: .3, level: 1, lock: true,
      waves: [[{ count: 5, mix: imps }, { count: 6, mix: mixed }, { count: 6, mix: imps }], [{ count: 5, mix: mixed }, { count: 6, mix: imps }, { count: 6, mix: mixed }]] },
    { id: 'wide', name: 'The Wide Ice', type: 'fight', at: [-4, 78], r: [16, 13], y: 0, lump: .04, level: 2, glass: true, look: { at: [2.4, 9], to: [0, 2.4] },
      groups: [{ at: [-5, 1], count: 1, mix: { frostTitan: 1 }, job: 'guard' }, { at: [6.5, -4.5], count: 1, mix: { frostTitan: 1 }, job: 'guard' }, { at: [9, 5], count: 1, mix: { frostTitan: 1 }, job: 'guard' },
        [{ at: [0, -8], count: 5, mix: imps, job: 'camp' }, { at: [0, -8], count: 4, mix: mixed, job: 'camp', elite: 1 }], [{ at: [1, 6], count: 4, mix: mixed, job: 'camp' }, { at: [1, 6], count: 5, mix: imps, job: 'camp' }], [{ at: [-10, 2.6], count: 4, mix: imps, job: 'camp' }, { at: [-9.4, -1], count: 4, mix: mixed, job: 'camp' }], { at: [10.4, -4.6], count: 4, mix: mixed, job: 'camp' }] },
    { id: 'kettle', name: 'The Warm Kettle', type: 'rest', walls: 1.6, at: [-12, 38], r: [10.5, 9.5], y: .7, lump: 0, level: 2 },
    { id: 'narrow', name: 'The Narrow', type: 'strange', walls: 3, at: [-48, 20], r: [18, 18], shape: 'hall', y: .3, level: 3, half: 3, line: [[16, 14.5], [-2, 14.5], [-14, 3], [-14, -14]],
      bays: [{ s: 11, side: 1, w: 3.4, d: 3 }, { s: 20, side: -1, w: 3.4, d: 3 }, { s: 31, side: 1, w: 3.4, d: 3 }, { s: 43, side: -1, w: 3.4, d: 3 }] },
    { id: 'cuts', name: 'Clean Cuts', type: 'strange', walls: 2.6, at: [-62, -16], r: [10.5, 10], y: .3, lump: 0, level: 3 },
    { id: 'slope', name: 'The Sledge Slope', type: 'fight', walls: 1.4, at: [-34, -40], r: [12, 12], shape: 'box', y: 0, level: 4, lock: true, top: true,
      waves: [[{ count: 7, mix: imps }, { count: 7, mix: mixed, elites: 1, eliteMix: { sailor: 1 } }, { count: 8, mix: imps }, { count: 6, mix: mixed, plus: { frostTitan: 2 } }], [{ count: 7, mix: mixed }, { count: 8, mix: imps, elites: 1, eliteMix: { archer: 1 } }, { count: 8, mix: mixed }, { count: 6, mix: imps, plus: { frostTitan: 2 } }]] },
    { id: 'giant', name: 'The Broken Lake', type: 'mini', at: [0, 0], r: [17, 17], shape: 'box', corner: 2.4, y: 0, level: 4, lock: true, boss: true, glass: true },
    { id: 'stair', name: 'The Quiet Stair', type: 'strange', walls: 2.8, at: [36, -6], r: [7.5, 11], shape: 'box', y: 0, level: 5 },
    { id: 'rack', name: 'Her Rack', type: 'treasure', walls: 2.8, at: [36, -40], r: [9, 8], y: -.7, lump: 0, level: 5, chest: [0, -3.6], bossChest: [5, 1.6], loot: { gold: [90, 130], coins: 12, stones: 2, potions: 2 } },
    { id: 'end', name: 'The Hush', type: 'boss', walls: 3.6, at: [2, -46], r: [15, 15], y: -.7, lump: 0, level: 6, closed: true },
    // the secrets (always last: they are not on the map)
    { id: 'den', name: 'The Snow Den', type: 'treasure', walls: 2.2, at: [-40, 62], r: [4.6, 4.2], y: .3, lump: .04, level: 2, secret: true, parent: 'knocking' },
    { id: 'cache', name: 'Behind the Wall', type: 'treasure', walls: 2.2, at: [10, 40], r: [4.6, 4.3], y: .5, lump: .04, level: 3, secret: true, parent: 'kettle', chest: [1.2, -1.4], loot: { gold: [60, 90], coins: 10, stones: 2, potions: 1 } },
  ],
  paths: [
    { id: 'trail', from: 'mouth', to: 'knocking', pts: [[-66, 77], [-48, 79]], gate: .6 },
    { id: 'shelf', from: 'knocking', to: 'wide', pts: [[-32, 80], [-14, 79]], gate: .5, opens: 'knocking' },
    { id: 'thaw', from: 'wide', to: 'kettle', pts: [[-7, 69], [-11, 43]] },
    { id: 'crawl', from: 'kettle', to: 'narrow', pts: [[-18, 36], [-35, 34.5]] },
    { id: 'gorge', from: 'narrow', to: 'cuts', pts: [[-62, 8], [-62, -10]] },
    { id: 'track', from: 'cuts', to: 'slope', pts: [[-55, -20], [-41, -36]], gate: .7 },
    { id: 'rim', from: 'slope', to: 'giant', pts: [[-26, -32], [-26, -8], [-12, -8]], gate: .85, opens: 'slope' },
    { id: 'hush', from: 'giant', to: 'stair', pts: [[14, -4], [32, -4]], gate: .5, opens: 'giant' },
    { id: 'step', from: 'stair', to: 'rack', pts: [[36, -12], [36, -36]] },
    { id: 'final', from: 'rack', to: 'end', pts: [[31, -41], [10, -45]], w: 6.4, gate: .2, opens: 'final' },
    // the two shortcuts
    { id: 'tunnel', from: 'kettle', to: 'mouth', pts: [[-18, 43], [-42, 51], [-66, 71]], w: 4.4, gate: .12, opens: 'far', keep: true },
    { id: 'barred', from: 'giant', to: 'kettle', pts: [[0, 14], [0, 24], [-8, 33]], gate: .4, opens: 'giant' },
    { id: 'denway', from: 'knocking', to: 'den', pts: [[-40, 73], [-40, 63]], w: 3.8, gate: .06, opens: 'smash', secret: true },
    { id: 'cacheway', from: 'kettle', to: 'cache', pts: [[-4, 39], [8, 40]], w: 3.8, gate: .2, opens: 'wall', secret: true },
  ],

  // who waits behind the last door: boss null = nobody yet (see the Keep). The fight starts in `startLast` in js/runs/mapGame.js
  last: { room: 'end', boss: null, at: [-5, 0] },

  // ---------- the hunt ----------
  // He never kills: a blow takes `blow` of the hero's health and never the last `spare` of it. speed: a hero walks 6.5.
  hunt: { speed: 4.9, blow: .2, spare: .15, reach: 3.1, warn: .9, rests: 2.8, swings: 4, wallReach: 3.6, from: 13, again: 10, times: 6, lost: 2.6, gives: 45 },
  knock: { spots: { in: -7, den: 0, out: 7.5 }, stand: 2.7, reach: 3.1 },   // three places in the north wall of the hall, seen from its middle
  tired: { miss: .05, wall: .1, most: .25 },   // what the hunt has cost him when his fight starts
  sinks: { boss: 'iceTroll', at: .3, seconds: 2.4 },   // the ice breaks and he goes under. Nobody has finished him
  thin: { spots: [[-9, -4], [-2.4, -1.4], [3.6, 1.2], [10.4, 0], [4.4, -9], [-5.5, 7.4], [5.6, 8.6]], r: 1.9, heavy: ['frostTitan', 'frostColossus'], shut: 8 },
  sleds: { x: [-8.4, -4.2, 0, 4.2, 8.4], rope: -8.2, reach: 1.25, hold: .35, speed: 12, half: 1.5, hurts: .6, hero: .12 },
  stand: { at: [0, 3.4], reach: 1, seconds: 10, aura: 'stillRing' },
  egg: { pet: 'scoop', at: [0, -.6], reach: 1.4 },

  // ---------- words ----------
  say: {
    shut: 'It will not open yet.', far: 'It opens from the other side.', tunnel: 'You push the ice block aside. The tunnel stays open for good.', barred: 'Behind you, ice falls from a door.',
    knock: 'Something knocks. Inside the wall.', crack: 'A crack runs through this wall. No weapon will open it.', gone: 'He is gone. For now.', chase: 'He is behind you. Run, or hide in a gap.', lost: 'He listens. He turns away.',
    miss: 'He hits the ice. That hurt him more than you.', thin: 'The ice carries you. It will not carry them.', sled: 'The rope snaps. Down it goes.', still: 'Somebody whispers your name.', stand: 'One stand is empty.',
    egg: 'Something small was waiting in the snow. You take the egg along. Look in Pets.', eggOwned: 'Somebody small lived here. They left you something.', sinks: 'The ice breaks under him. He goes down, looking at you.', quiet: 'It is very quiet here.',
    denway: 'A secret place!', cacheway: 'The wall comes down. There is something behind it.', secret: 'A secret place!', fell: 'Back to the door of this room. What you opened stays open.', home: 'The door stays shut. The way home is open.', sunk: 'He goes under the ice',
  },
};
