// BOSS ENTRANCES: the door, every boss's one act, his death, and how long each part takes (switch `bossDoor` in js/data/newLooks.js).
// The scenes are js/boss/entrance.js (door, camera, skipping) and js/boss/acts/ (what each boss does). Letters: js/boss/nameArt.js.
export const DOOR = {
  url: 'assets/models/blender/boss_door.glb', scale: .92,
  reach: 3.1,                          // a hero this close to the shut door puts their hands on it (meters)
  stand: 1.55,                         // where they stand while they push
  // seconds: hands on it, the leaves swing, black. first = the first time this hero meets him, later = every time after.
  // together with the act below: about 6.5 s, then about 2.5 s
  first: { seconds: 2, push: .45, open: 1.75 }, later: { seconds: 1, push: .1, open: .9 },
  angle: 1.45,                         // how far the leaves swing (radians)
  lamps: { asleep: .12, ready: 1.9, halo: [.25, 1.15, .95] },  // the two witch lamps light when the way is free
  // the paint over the model (js/boss/doorPaint.js): key = the one warm light on the brass, wear = bare edges, lift = how dark the shade may get
  paint: { brass: [1, .5, .1], key: [1.5, .95, .42], stoneWear: [.5, .46, .72], woodWear: [.62, .3, .2], dust: [.16, .3, .3], lift: '#34323f' },
  // the camera, seen from the door: x = along it, y = up, z = toward the hero. [seconds (0 to 1 of the door part), place, looks at]
  camera: [[0, [1.5, 2.1, 5.6], [0, 2.3, 0]], [.55, [.75, 2, 4.5], [0, 2.4, -.5]], [1, [0, 2, .4], [0, 2.1, -4]]],
  // small touches from the zone on the same door: never its shape
  touch: { drownedKeep: { tint: '#cfeee6' }, iceCaverns: { tint: '#d8ecff', halo: .3 }, emberDepths: { tint: '#f1c9b4', halo: .3 } },
};
// Vesperlock's door starts like every other one; then the leaves give way a hand's breadth and stop. stay = how far the camera goes on its way in
export const HIS_DOOR = { first: { seconds: 1.15, push: .45, open: 1.0, stay: .55 }, later: { seconds: .55, push: .1, open: .5, stay: .55 } };
export const SCENE = {
  noSkip: .5,                          // no skipping in the first half second of a first meeting, so a key held in a fight doesn't end it
  back: .7,                            // the camera eases back to the hero
  wait: 1.5,                           // co-op: he waits this much longer at most for a friend who is still watching
};
// back at the door after a death: seconds until you stand there, and the fewest potions you come back with
export const RETRY = { seconds: 2, potions: 2 };

// act = js/boss/acts/<act>.js. seconds = the whole act the first time. from = where it starts every time after (its last beat and the
// name). name = when his name lands, die = seconds of his death scene.
export const ACTS = {
  vesperlock:  { act: 'vesperlock', seconds: 5.7, from: 3.1, name: 3.95, die: 6.2 },
  captain:     { act: 'captain', seconds: 4.6, from: 3.05, name: 3.25, die: 5.2 },
  iceTroll:    { act: 'iceGiant', seconds: 4.6, from: 3, name: 3.4, die: 5 },
  tollkeeper:  { act: 'tollkeeper', seconds: 5.4, from: 2.75, name: 3.36, die: 6 },
  emberTyrant: { act: 'forgeTyrant', seconds: 4.6, from: 3, name: 3.4, die: 5.2, forge: [0, -14.6] },   // forge = where the fire behind him is, in the zone
};
ACTS.unfinished = { act: 'unfinished', seconds: 6.6, from: 3.5, name: 4.62, die: 6.8 };
// The names. Colors only; the letters are baked by tools/boss-names.py. style picks how js/boss/nameArt.js paints them.
export const NAME_LOOK = {
  vesperlock: { style: 'glass', size: .96, ink: '#0b0418', back: '#1a0834', shade: ['f4', '9c'], fat: 1.2, brass: ['#ffe9ae', '#f0a548', '#8a4a20'], lead: '#16082c', glass: ['#ff5a78', '#d81e4e', '#7a2ba6', '#2fe0c4', '#12a5a0', '#3a1c86', '#ffb04a'], edge: '#fff2c4', dark: '#4a2210', mint: '#7dffe8', small: '#ffdf9c' },
  captain: { style: 'brass', size: 1, ink: '#04161c', back: '#04222a', shade: ['f4', '98'], fat: 2.4, metal: ['#fff3c0', '#e0a83e', '#8a4f16'], edge: '#ffe9a6', dark: '#4a2408', water: ['#9cffe2', '#1fb99c', '#056058'], foam: '#eafff6', small: '#fff0c4' },
  tollkeeper: { style: 'bell', size: .92, ink: '#03131c', back: '#03202c', shade: ['f6', 'a0'], fat: 1.6, metal: ['#f4e3a8', '#b88a46', '#4d5a4c'], patina: ['#8fe0cc', '#3a9a8a', '#1b4e55'], edge: '#fff0bd', dark: '#182c33', crack: '#7ffff0', water: '#0d5f6b', foam: '#eafff8', small: '#e8dfb4' },
  iceTroll: { style: 'ice', size: 1, ink: '#0a1748', back: '#1a3a9a', ice: ['#ffffff', '#a9e2ff', '#4a86f0'], facet: '#dff6ff', dark: '#2a4fc0', crack: '#0d2a8a', glow: '#7fe0ff', small: '#dff4ff' },
  emberTyrant: { style: 'iron', size: 1, ink: '#160509', back: '#3a0d10', iron: ['#5a4654', '#2e2029', '#150c12'], hot: ['#fff6cf', '#ffc04a', '#ff5a14'], cool: ['#ffb45a', '#f0661c', '#8e1c0c'], edge: '#ffd98a', small: '#ffcf94' },
};
NAME_LOOK.unfinished = { style: 'forged', size: 1, ink: '#0c0616', back: '#1c0c2c', shade: ['f4', 'a0'], fat: 1.2, steel: ['#8f8fc4', '#3b3a68', '#1c1938', '#0e0b20'], raw: ['#c9cbd6', '#8b8c9c', '#55566a', '#2c2b3c'], hot: ['#fff1b0', '#ffb030', '#f2560c'], edge: '#ff8a24', glow: '#ff5a10', chalk: '#cfc4e8', small: '#ffc27a' };
