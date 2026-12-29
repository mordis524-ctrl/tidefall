// DANGER MARKS (switch `dangerMarks`): a skull by the names of bosses, a small kite by those of elites and rares. It says how dangerous he is FOR YOU.
// A NEW LAND ADDS ITS BOSSES LIKE THIS (nothing else to do: marks, map, "come back later" and the healing moment then work by themselves):
//   1. One row in PLACES: { id, zone, name, at: [x, z], level: 34 }. Import positions and levels from your own data file, don't copy them.
//   2. He grows with the hero? `rises: true` instead of `level` (never below the zone's floor), and `min: 30` if he never stands lower than that.
//   3. In the fight he is found by his name (def.name), so it must be the same as in the row. Or put `markId: '<id>'` in his def.
//   4. e.def.level is the level that counts. Still asleep, or looks like a rock? e.awake = false until he gets up: no mark, and nobody has seen him.
//   5. Secret boss: NO row here. `secret: true` in his def, or his type in SECRET. He gets nothing at all until he is awake.
//   6. Elites and rares need nothing. Somebody with a name of his own: e.nameTag = his name sprite. Check: node tools/check-marks.mjs
import { giants } from './valeGiants.js';
import { HALFSTORM_GIANTS } from './land/newvale/giants.js';   // VALELIFE
import { redmoonGiants } from './land/redmoonGiants.js';
import { bloomGiants } from './land/bloomGiants.js';   // BLOOM

// ---------- how dangerous: his level minus the hero's ----------
export const GAPS = { fair: 2, risky: 5 };   // up to 2 above you = a fair fight, 3 to 5 = risky, 6 and more = he crushes you

// ---------- colors: light, body, dark, and the wave inside. The shape says it too (js/marks/markArt.js) ----------
export const SEAL = {
  ink: '#0a1030',
  fair: { light: '#ffffff', body: '#f4fafc', dark: '#8fc3d4', wave: '#1d5c7a' },
  risky: { light: '#ffd89a', body: '#ff9a2b', dark: '#c4530d', wave: '#5a1c06' },
  crushing: { light: '#ffb3a6', body: '#ff3046', dark: '#980a2c', wave: '#3b0418' },
  ready: { light: '#fff3b8', body: '#ffc832', dark: '#c27a10', wave: '#7a4206', seam: '#fffdf0' },
};

// ---------- sizes ----------
// meters: near the camera. least: never smaller than this share of the picture's height, however far he is. quiet: while he fights you.
export const SIZES = {
  elite: { meters: .64, least: .036, quiet: .46, quietLeast: .03 },
  boss: { meters: 1.25, least: .072, quiet: .78, quietLeast: .052 },
  plain: { meters: .56, least: .036, quiet: .48, quietLeast: .032 },   // OPENCAM: an ordinary enemy far too strong for you always has one, a risky one only while you fight him or are locked on. A fair fight shows nothing
  fair: { meters: .4, least: .026, quiet: .36, quietLeast: .024 },     // SCREENS: with the switch `newScreens` every enemy has one, an easy one a small one
  quietAlpha: .85, near: 9,        // hero this close (meters), or he attacks = quiet
  gap: .1, ease: 6,                // meters between the mark and the name, how fast it changes size
  seen: 40,                        // on your screen and this close (meters) = you have seen him
  edge: .74,                       // a name above the picture: the seal stays this high (0 = middle, 1 = top edge)
  most: 48,                        // marks at the same time
};

// ---------- OPENCAM: with the camera behind the hero ----------
// meters: fully there up to the first, gone at the second. bigger: names' seals are this much larger than from above. hill: the ground must be this much above the line of sight before it hides somebody
// giant: a boss's skull. He is big enough to be seen from far away. His skull and his name stay small, but one can read who he is and his level from well outside his reach
//   (the owner, Dec 29, after 24 m was too close: "I would have to get almost next to where he could attack me"). name = his name is never lower than this share of the picture's height, so it is still words from far off
export const NEARBY = { elite: [34, 46], boss: [55, 68], name: .032, plain: [20, 27], giant: { meters: .62, least: .034, quiet: .5, quietLeast: .028 }, bigger: 1.3, hill: .6, every: .15, ease: 7, over: .55, clear: .74 /* SCREENS: a little higher, clear of his health bar */ };

// ---------- the level over everybody's head (js/marks/levels.js), only with the camera behind the hero ----------
// meters: height of the line up close. least: never smaller than this share of the picture's height. see: there up to the first, gone at the second (meters).
// Colors like the seals: white = a fair fight, orange = risky, red = far too strong, pale = far below you
export const LEVELS = { most: 40, highest: 99, meters: .42, least: .030, see: [27, 35], gap: .07, ink: '#1a1030', easyBelow: 4,
  colors: { easy: '#b9c6cf', fair: '#ffffff', risky: '#ffb04a', crushing: '#ff5a5c' } };

// ---------- words: plain, warm, no numbers a child has to work out ----------
export const WORDS = {
  level: 'Lv {n}',
  fair: 'A fair fight', risky: 'Risky', crushing: 'Far too strong for now', ready: 'You are ready',
  beaten: ['Beaten once', 'Beaten {n} times'],
  healed: 'You are ready for', more: 'and {n} more',
};

// ---------- the moment the crack heals (seconds) ----------
export const MOMENT = {
  in: .32, shut: [.42, .8], gold: [.78, 1.2], turn: [1.12, 1.42], out: [2.85, 3.2], next: .25,   // slides in, the halves close, gold runs down the crack, he turns gold, he leaves
  sound: .72,                      // the sound starts here: its little crack is the halves closing
  most: 3,                         // one after another, then "and N more"
  flakes: 11, wait: 1,             // gold flakes, seconds after a level up before the first one starts
};

// ---------- secrets ----------
export const SECRET = ['lighthouseCrab', 'vesperlock'];

// ---------- who stands where. at left out = the boss place of that dungeon (it moves with the floor) ----------
// ownStone: once beaten his land shows a memorial of its own on the map. on: only while this switch is on.
// VALELIFE: Brasscap, Mistralune and Orren live on Halfstorm now. Who is in the new land sees them there, at their new levels
const HALFSTORM = typeof location !== 'undefined' && new URLSearchParams(location.search).get('zone') === 'newBellwake';
export const PLACES = [
  ...(HALFSTORM ? [...HALFSTORM_GIANTS.map(g => ({ id: g.id, zone: 'newBellwake', name: g.name, at: g.at, level: g.level, ownStone: true })), { id: 'orren', zone: 'newBellwake', name: 'Orren, Keeper of Dusk', at: [0, -130], rises: true, min: 30, on: 'duskGuardian' }] : []),
  ...(HALFSTORM ? [] : giants).map(g => ({ id: g.id, zone: 'bellwake', name: g.name, at: g.at, level: g.level, ownStone: true })),
  { id: 'orison', zone: 'bellwake', name: 'Orison, the Bellwhale', short: 'Orison', rises: true },
  ...(HALFSTORM ? [] : [{ id: 'orren', zone: 'bellwake', name: 'Orren, Keeper of Dusk', at: [49, -97], rises: true, min: 30, on: 'duskGuardian' }]),
  ...redmoonGiants.map(g => ({ id: g.id, zone: 'redmoon', name: g.name, at: g.at, level: g.level })),
  ...bloomGiants.map(g => ({ id: g.id, zone: 'bloomland', name: g.name, at: g.at, level: g.level })),   // BLOOM
  { id: 'captain', zone: 'drownedKeep', name: 'The Drowned Captain', rises: true },
  { id: 'tollkeeper', zone: 'drownedKeep', name: 'The Tollkeeper', rises: true },
  { id: 'iceTroll', zone: 'iceCaverns', name: 'The Frost Troll', rises: true },
  { id: 'hush', zone: 'iceCaverns', name: 'The Hush', rises: true },
  { id: 'emberTyrant', zone: 'emberDepths', name: 'The Forge Tyrant', rises: true },
  { id: 'unfinished', zone: 'emberDepths', name: 'The Unfinished', rises: true },
];
