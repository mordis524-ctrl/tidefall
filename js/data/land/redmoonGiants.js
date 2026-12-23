// WORLD BOSSES of the Redmoon Coast: every number a fight uses. Fights: js/boss/longlegsArch.js, oldVinegar.js, shepherd.js (what they
// share: giantKit.js). Who stands where and what you get: js/boss/redmoonGiants.js. Metres and seconds.
//   share   = damage as a part of the full health of a Warrior of the giant's own level (.25 = a quarter)
//   wind    = seconds of warning before it lands
//   phases  = health left (1 = all) where the next phase starts
//   at, face, leash, wake = home (the same spots as LONGLEGS, VINEGAR and SHEPHERD in js/data/land/redmoon.js), the way it looks while asleep, how far you may lead it, how close wakes it
const DIR = 'assets/models/blender/redmoon/';
export const GIANT_MODELS = {   // height = metres from the lowest to the highest point of the model
  longlegs: { url: DIR + 'longlegs_arch.glb', info: DIR + 'longlegs_arch.json', height: 13.81 },
  vinegar: { url: DIR + 'old_vinegar.glb', info: DIR + 'old_vinegar.json', height: 4.5 },
  shepherd: { url: DIR + 'shepherd.glb', info: DIR + 'shepherd.json', height: 9.57 },
};
export const redmoonGiants = [
  // ---------------------------------------------------------------- The Longlegs Arch
<<<<<<< HEAD
  { id: 'longlegs', name: 'The Longlegs Arch', model: 'longlegs', base: 'basaltBrute', level: 28, at: [104, 18], face: .5,
    hp: 27000, xp: 2300, stone: 'tide', rank: 3, tag: 15, near: 60, zoom: 2.1, north: 7.5,
=======
  { id: 'longlegs', name: 'The Longlegs Arch', model: 'longlegs', bar: 'longlegs', base: 'basaltBrute', level: 28, at: [104, 18], face: .5,
    hp: 27000, xp: 2300, stone: 'tide', rank: 3, tag: 15, near: 60, zoom: 1.9, north: 5,
>>>>>>> land/oneworld
    phases: [.66, .33], leash: 36, wake: 9, mend: .10, pace: 2, turn: .55, unit: 3,
    slip: { grip: 1.1, share: .85 }, window: { from: 2.6, open: 3.1 },
    trick: { near: 13, still: 1.5, quiet: 1.7 },                      // stand this near for `still` seconds: the water stops, and `quiet` seconds later it wakes. Walk off in time and it runs again
    feet: { size: 3.1, breaks: .11, height: 1.2 },                  // breaks: a foot that loses this share of all its health gives way, and it kneels
    face_: { size: 3.6, mul: 1.75, height: 2.4 },                   // on its knees the face takes this much more
    step: { share: .10, r: 1.75, jump: true },                       // every foot that lands while it walks
    stomp: { share: .24, r: 3.1, wind: [1.15, 1.1, 1.05], chain: [2, 2, 3], gap: .42, reach: 1.7 },   // reach: how far it leans to land on you
    ring: { share: .16, r: 6.2, wind: .75 },                         // phase 3: the last stomp of a chain sends a ring out. Jump it
    sweep: { share: .30, r: 7.6, half: 1.25, wind: 1.25, push: 5 },
    cross: { every: [15, 13, 11], rate: 1.55, cycles: 2 },           // "Step Over": it strides right across you
    river: { share: .42, r: 17, hole: [2.7, 3.6], wind: 3.1, again: 46, pools: 9 },     // "The Whole River": the dry place is under its own belly
    kneel: { seconds: [5.2, 5.2, 5.6], after: 4 },                       // after this many moves in a row it has to kneel, broken foot or not
    pool: { r: 1.7, life: 7, every: 1.5 },
    look: { marks: { ink: '#1c0b34', danger: '#e2503c', edge: '#ffd9a0', safe: '#1fae8a', safeEdge: '#c8fff0' }, pools: { deep: '#07406a', body: '#1590a0', foam: '#dcfff4' }, water: { deep: '#0b5674', body: '#1fa8a0', foam: '#f2fff8', glow: .55 }, stone: ['#e6bd83', '#c08a62', '#8d74a0', '#7f4a58'], drops: ['#bdf6ee', '#5fd6cc', '#ffffff'], leaf: ['#d42a7c', '#ff6aa0', '#2f8a4c'] },
    words: { rise: 'The Longlegs Arch', bored: 'The Longlegs Arch forgets about you', stir: 'The water stopped.', foot: 'A foot gave way! Hit the face!', kneel: 'It has to catch its breath', river: 'The Whole River! The dry place is under its belly.', cross: 'Step Over', phase: ['', 'The Longlegs Arch shakes the birds out of its hair', 'Something in the old stone gives. It is angry now'], fall: 'The Longlegs Arch lies down. It makes a good bridge.' } },
  // ---------------------------------------------------------------- Old Vinegar
<<<<<<< HEAD
  { id: 'vinegar', name: 'Old Vinegar', model: 'vinegar', base: 'basaltBrute', level: 20, at: [-150, 29], face: .3,
    hp: 17500, xp: 1150, stone: 'leech', rank: 2, tag: 5.6, near: 46, zoom: 1.65, north: 4.5,
=======
  { id: 'vinegar', name: 'Old Vinegar', model: 'vinegar', bar: 'vinegar', base: 'basaltBrute', level: 20, at: [-150, 29], face: .3,
    hp: 17500, xp: 1150, stone: 'leech', rank: 2, tag: 5.6, near: 46, zoom: 1.5, north: 3,
>>>>>>> land/oneworld
    phases: [.66, .33], leash: 28, wake: 5.5, mend: .12, pace: 2.3, turn: 2.6, unit: 1.325,
    slip: { grip: 1.5, share: .7 }, window: { on: false },
    body: { size: 3, height: 1.9 }, tap: { size: 1.9, height: 1.8, mul: 1.6, breaks: .035 },   // breaks: the tap gives way after this share of his health
    slam: { share: .24, r: 2.7, wind: [1.05, 1, .95], chain: [2, 3, 3], gap: .28, ahead: 2.1, step: 1.5 },
    splash: { share: .12, inner: 2.7, r: 4.6, wind: .6 },            // phase 3: wine jumps out round the last slam
    roll: { share: .34, width: 3, len: 17, wind: 1.85, speed: 9.4, times: [1, 2, 2], every: 11, from: 5.5, patience: 3, push: 4 },
    spray: { share: .085, tick: .3, r: 9, half: .24, from: 1.6, seconds: 2.05, turn: [.75, .85, .95], every: 9 },
    whirl: { share: .085, tick: .3, seconds: 5.2, spin: 1.35, jets: 2, again: 38 },            // "Bottoms Up": both ends of him spray while he turns. Run with it
    dizzy: { seconds: 5.4, mul: 1.6, after: 5 },
    pool: { r: 1.25, life: 8 },
    look: { marks: { ink: '#1c0726', danger: '#d81e5e', edge: '#ffd0e0', safe: '#d69a1e', safeEdge: '#fff0b0' }, pools: { deep: '#4a0630', body: '#a3154e', foam: '#ff9ac0' }, jet: { core: '#ff5a92', edge: '#ffc4dc', mist: '#ff86b0' }, wood: ['#eaa552', '#c06a34', '#7a3030', '#8c2a9c'], drops: ['#ff4a86', '#c21a58', '#ffb0cc'], leaf: ['#4f9a3c', '#d8442e', '#a8cc4c'] },
    words: { rise: 'Old Vinegar', bored: 'Old Vinegar goes back to sleep it off', slam: 'Double Pour', roll: 'Barrel Roll', spray: 'On the House! Hit the tap!', tap: 'The tap broke!', whirl: 'Bottoms Up! Run around him, ahead of the spray.', phase: ['', 'Old Vinegar has had a few', 'Old Vinegar turns sour'], fall: 'Old Vinegar is out. For good this time.' } },
  // ---------------------------------------------------------------- The Shepherd of No Sheep. Meant to kill a level 22 hero in two mistakes
<<<<<<< HEAD
  { id: 'shepherd', name: 'The Shepherd of No Sheep', model: 'shepherd', base: 'frostColossus', level: 40, at: [-70, -156], face: 0,
    hp: 47000, xp: 4200, stone: 'echo', rank: 4, tag: 10.6, near: 58, zoom: 2, north: 6,
=======
  { id: 'shepherd', name: 'The Shepherd of No Sheep', model: 'shepherd', bar: 'shepherd', base: 'frostColossus', level: 40, at: [-70, -156], face: 0,
    hp: 47000, xp: 4200, stone: 'echo', rank: 4, tag: 10.6, near: 58, zoom: 1.95, north: 5,
>>>>>>> land/oneworld
    phases: [.66, .33], leash: 42, wake: 8.5, mend: .08, pace: 1.85, turn: 1.1, unit: 2.27,
    slip: { grip: 1, share: 0 }, window: { from: 2.2, open: 2.5 },
    gentle: { casts: 2, slower: 1.35 }, mercy: .6,                     // he is learnable: the first two casts of every move come slower, and no two blows land at once
    body: { size: 3.6, height: 3.2 }, lantern: { size: 2.6, height: 1.8, mul: 1.6, breaks: .035 },      // breaks: this share of his health off the stuck lantern, and he reels
    sweep: { share: .31, r: 8, half: 1.3, wind: 1.35, push: 5, chain: [1, 2, 2], second: 1.1 },
    hook: { share: .20, len: 11, width: 2.4, wind: 1.3, to: 3.1, pull: .36, stuck: 2.3 },                // it misses: the hook is stuck in the ground, and the lantern hangs in reach
    boot: { share: .31, r: 3.3, wind: 1.1 },                          // what comes after he pulled you in: get out of the ring
    flock: { share: .23, len: 30, width: 2.5, room: 2, wind: 1.45, speed: 16, lanes: [3, 4, 4], waves: [2, 2, 3], gap: 1.75, every: [19, 17, 15], heads: 5 },
    count: { share: .56, r: 24, wind: 5, hollows: [3, 3, 2], hr: 2.5, drift: [0, 0, .9], again: 42 },   // "Count Them": hide among the sheep you can't see
    vanish: { from: 13, every: [16, 14, 11], under: 1.5, wind: 1.15, r: 3.4, share: .30 },
    kneel: { seconds: 6.5, mul: 1.6 }, reel: { seconds: 4.6, mul: 1.5 }, graze: 13,
    look: { marks: { ink: '#0a0b2c', danger: '#3f7fb8', edge: '#d8fff4', safe: '#d8a02c', safeEdge: '#fff0b0' }, pools: { deep: '#16305a', body: '#3a7f94', foam: '#c8f4e8' }, light: '#8ffff0', dust: ['#b9a6cc', '#8f86b8', '#d8c8e0'], grass: ['#2f8a4c', '#7fb045', '#12544a'], wool: ['#f4ead8', '#d8c8e0'], bloom: ['#d458ac', '#ff9cc4', '#8a2488'] },
    words: { rise: 'The Shepherd of No Sheep', bored: 'The Shepherd goes back to counting', near: 'Bells. No sheep.', sweep: 'Crook Sweep', hook: 'Come Here', stuck: 'The hook is stuck! Hit the lantern!', broke: 'The light goes out for a moment!', flock: 'Here They Come', count: 'Count Them. Hide where the bells ring.', phase: ['', 'The Shepherd puts his hand to his ear', 'He has lost count. He starts again, with you'], fall: 'The bells go quiet.' } },
];
export const giantRewards = {   // first win: everything sure. Again: a chance
  first: { gold: [460, 620], potions: 3, stones: 2, weapon: { rare: .42, epic: .47, legendary: .11 } },
  again: { gold: [160, 230], potions: 2, stones: 1, weapon: { rare: .22, epic: .07, legendary: .01 } }
};
