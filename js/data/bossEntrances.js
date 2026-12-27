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
  hold: 1,                             // to skip, hold the button this many seconds (the owner, Dec 26: a press is too easy while mashing in a fight)
  back: .7,                            // the camera eases back to the hero
  wait: 1.5,                           // co-op: he waits this much longer at most for a friend who is still watching
};
// back at the door after a death: seconds until you stand there, and the fewest potions you come back with
export const RETRY = { seconds: 2, potions: 2 };

// act = js/boss/acts/<act>.js. seconds = where the act ends the first time. from = where it starts every time after (its last beat and the
// name), again = how long that short one lasts. name = when his name lands, die = seconds of his death scene.
// pace = the speed of the entrance, each boss his own (the owner, Dec 23: they came out far too quickly, he wants time to wonder what that
// is, and time to read the name). [[from this moment of the act on, speed], ...]: 1 = as the act was made, .5 = half as fast. The build-up
// is slow; keep every blow and landing at 1, or it floats. All other times here and in the act files are moments of the act, not of the clock:
// how long it really takes says lasts().
export const ACTS = {
  vesperlock:  { act: 'vesperlock', seconds: 5.7, from: 3.1, name: 3.95, die: 7.4 },
  captain:     { act: 'captain', seconds: 5.75, from: 3.05, again: 2.6, name: 2.72, die: 5.2, pace: [[0, .5], [.9, 1], [1.04, .4], [1.5, .5], [1.98, .34], [2.18, 1]] },   // the sea goes, one hand, he climbs and stands up there; then he drops like a stone
  iceTroll:    { act: 'iceGiant', seconds: 6.25, from: 3, again: 2.6, name: 3.22, die: 5, pace: [[0, .5], [1.62, .33], [1.94, 1], [2.55, .5], [2.95, 1]] },   // three slow thuds, then nothing for a moment
  hush:        { act: 'hush', seconds: 7.5, from: 3.8, again: 2.6, name: 4.7, die: 6.4, pace: [[0, .5], [.9, .75], [2.1, 1], [3.74, .58], [4.5, 1]] },   // a long quiet with her back to you, something charges, one swing at full speed; then she turns around slowly
  tollkeeper:  { act: 'tollkeeper', seconds: 6.4, from: 2.75, again: 2.8, name: 3.3, die: 6, pace: [[0, .72], [1.0, .68], [2.4, .8], [2.95, 1]] },   // was close to right (the owner): only a little slower
  emberTyrant: { act: 'forgeTyrant', seconds: 6.25, from: 3, again: 2.6, name: 3.22, die: 5.2, forge: [0, -14.6], pace: [[0, .72], [1.76, .38], [2.66, .6], [3.02, 1]] },   // he stops hammering, and turns around slowly. forge = where the fire behind him is, in the zone
  unfinished:  { act: 'unfinished', seconds: 7.4, from: 3.75, again: 2.7, name: 4.45, die: 6.8, pace: [[0, .72], [1.94, .5], [2.72, .66], [3.2, .72], [4.1, 1]] },   // an empty suit of armor, for a long moment. Then a fire catches in it, and it reaches for its sword
  orren:       { act: 'orren', seconds: 6.6, from: 2.77, again: 2.5, name: 4.55, die: 10.4, pace: [[0, .62], [.9, .72], [2.5, .62], [3.05, .8], [3.72, 1], [4.3, .8]] },   // THE GUARDIAN: a clock that stopped, for a long moment. One tick, then more; the hands meet at full speed
  lighthouseCrab: { act: 'lighthouseCrab', seconds: 7.25, from: 3.2, again: 2.8, name: 4.26, die: 7.2, pace: [[0, .72], [1.24, .36], [1.95, 1], [2.85, .8], [4.0, 1]] },   // a lamp that can't make up its mind, then the lighthouse TURNS, very slowly, and stops; then he is up in one heave
};
// how fast his act runs at the moment t (a short blend, so nobody sees the gear change), and how many real seconds it lasts
export function paceAt(type, t) {
  const P = ACTS[type]?.pace; if (!P) return 1; let i = P.length - 1; while (i > 0 && P[i][0] > t) i--;
  const k = Math.min(1, Math.max(0, (t - P[i][0]) / .08)), was = i ? P[i - 1][1] : P[i][1]; return was + (P[i][1] - was) * k;
}
export function lasts(type, first = true) { const A = ACTS[type]; if (!A) return 0; let n = 0; for (let t = first ? 0 : A.from; t < endOf(type, first); t += .01) n += .01 / paceAt(type, t); return n; }
export const endOf = (type, first) => { const A = ACTS[type]; return first || !A.again ? A.seconds : A.from + A.again; };
// The names. Colors only; the letters are baked by tools/boss-names.py. style picks how js/boss/nameArt.js paints them.
export const NAME_LOOK = {
  vesperlock: { style: 'glass', size: .96, ink: '#0b0418', back: '#1a0834', shade: ['f4', '9c'], fat: 1.2, brass: ['#ffe9ae', '#f0a548', '#8a4a20'], lead: '#16082c', glass: ['#ff5a78', '#d81e4e', '#7a2ba6', '#2fe0c4', '#12a5a0', '#3a1c86', '#ffb04a'], edge: '#fff2c4', dark: '#4a2210', mint: '#7dffe8', small: '#ffdf9c' },
  captain: { style: 'brass', size: 1, ink: '#04161c', back: '#04222a', shade: ['f4', '98'], fat: 2.4, metal: ['#fff3c0', '#e0a83e', '#8a4f16'], edge: '#ffe9a6', dark: '#4a2408', water: ['#9cffe2', '#1fb99c', '#056058'], foam: '#eafff6', small: '#fff0c4' },
  lighthouseCrab: { style: 'beacon', size: .92, ink: '#120a26', back: '#241238', shade: ['f4', '9c'], fat: 1.6, wall: ['#fff3e2', '#f2dccb', '#b89ab0'], teal: ['#6fe0d6', '#2aa3ac', '#175c78'], brick: '#c5533c', edge: '#ffffff', dark: '#4a2c52', lit: '#ffd98a', heart: '#fff6dc', hot: '#ff9a3c', small: '#ffdca8' },
  tollkeeper: { style: 'bell', size: .92, ink: '#03131c', back: '#03202c', shade: ['f6', 'a0'], fat: 1.6, metal: ['#f4e3a8', '#b88a46', '#4d5a4c'], patina: ['#8fe0cc', '#3a9a8a', '#1b4e55'], edge: '#fff0bd', dark: '#182c33', crack: '#7ffff0', water: '#0d5f6b', foam: '#eafff8', small: '#e8dfb4' },
  hush: { style: 'hush', size: 1.02, ink: '#070616', back: '#0c0f38', shade: ['f4', '9a'], fat: 1.2, ice: ['#7f9cf0', '#2c3a96', '#12123e', '#0b0a26'], frost: '#eefaff', cold: '#9fdcff', crack: '#dffcff', glow: '#58d2ff', small: '#d9efff' },
  iceTroll: { style: 'ice', size: 1, ink: '#0a1748', back: '#1a3a9a', ice: ['#ffffff', '#a9e2ff', '#4a86f0'], facet: '#dff6ff', dark: '#2a4fc0', crack: '#0d2a8a', glow: '#7fe0ff', small: '#dff4ff' },
  emberTyrant: { style: 'iron', size: 1, ink: '#160509', back: '#3a0d10', iron: ['#5a4654', '#2e2029', '#150c12'], hot: ['#fff6cf', '#ffc04a', '#ff5a14'], cool: ['#ffb45a', '#f0661c', '#8e1c0c'], edge: '#ffd98a', small: '#ffcf94' },
};
NAME_LOOK.orren = { style: 'dusk', size: 1.06, ink: '#0b0414', back: '#210b38', shade: ['f4', '9c'], fat: 1.6, sky: ['#ffe9a8', '#ff9a4a', '#d63a6a', '#4a2488', '#1b1048'], edge: '#fff0c0', dark: '#1a0a34', rim: ['#fff0bc', '#f0a03c', '#8a4018'], face: '#fff2d2', hand: '#241a5c', lark: '#ffd98a', small: '#ffd59a' };
NAME_LOOK.unfinished = { style: 'forged', size: 1, ink: '#0c0616', back: '#1c0c2c', shade: ['f4', 'a0'], fat: 1.2, steel: ['#8f8fc4', '#3b3a68', '#1c1938', '#0e0b20'], raw: ['#c9cbd6', '#8b8c9c', '#55566a', '#2c2b3c'], hot: ['#fff1b0', '#ffb030', '#f2560c'], edge: '#ff8a24', glow: '#ff5a10', chalk: '#cfc4e8', small: '#ffc27a' };
