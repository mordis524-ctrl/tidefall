// THE HERO'S OWN BOAT (ChatGPT's sculpt, Dec 26): one hull that always stays, and pieces on it that get better. Pure data, for any land. Picture: js/packs/playerBoat.js.
// Boat meters: x across, y up (0 = the water), z along, bow = +z. The deck is flat at DECK. Story plan: docs/BOAT.md.
// It can be made longer ONCE: a second middle part goes in, and all in front of it moves on by LONGER. After that comes a whole new, wider ship (another model).
export const BOAT_FILE = 'assets/models/packs/boat/player_boat.glb', BOAT_PICTURE = 'assets/models/packs/boat/player_boat.webp';
export const DECK = 1.2, LONGER = 6, WHEEL_ON = .7;          // WHEEL_ON: how far the wheel moved toward the bow from where ChatGPT had it, so the cabin's door can swing open behind it
// SOCKETS: where a piece turns. A NEW piece, and the same places on the later big ship, must be made for exactly these, so a saved figurehead, flag, wheel or sail fits on it.
//   front: moves on with the longer boat      half: moves on by half of it      twice: stands a second time in the longer part
export const SOCKETS = {
  hullFront: { at: [0, 0, 4], front: true }, hullMiddle: { at: [0, 0, 4], twice: true }, hullBack: { at: [0, 0, -2] }, rudder: { at: [0, 0, -9.16] },
  mast: { at: [0, 1.2, 1], half: true }, flag: { at: [0, 14.01, 1], half: true }, sail: { at: [0, 12.2, 1.32], half: true }, rolled: { at: [0, 12.2, 1.32], half: true },
  figure: { at: [0, 1.87, 8.58], front: true },
  railFront: { at: [0, 0, 4], front: true }, railMiddle: { at: [0, 0, 4], twice: true }, railBack: { at: [0, 0, -2] },
  ironFront: { at: [0, 0, 4], front: true }, ironMiddle: { at: [0, 0, 4], twice: true }, ironBack: { at: [0, 0, -2] },
  cabin: { at: [0, 1.2, -5.7] }, door: { at: [-.65, 1.2, -3.838] }, wheelFoot: { at: [0, 1.2, -2.5 + WHEEL_ON] }, wheel: { at: [0, 2.38, -2.751 + WHEEL_ON] },
  gate: { at: [2.792, 1.2, -1] }, plank: { at: [4.24, 1.378, -1] },
};
// what a player can change. Every choice is 1 or 2 = the number behind the piece's name in the file. A third look = a new row and new pieces
export const PARTS = {
  figure: { name: 'Figurehead', looks: ['Rope post', 'Pelican'], pieces: ['figure'] },
  sail: { name: 'Sail', looks: ['Patched', 'Striped'], pieces: ['sail'] },
  rails: { name: 'Rails', looks: ['Plain', 'Carved'], pieces: ['railFront', 'railMiddle', 'railBack', 'gate'] },
  wheel: { name: 'Wheel', looks: ['Small', 'Big'], pieces: ['wheelFoot', 'wheel'] },
  cabin: { name: 'Cabin', looks: ['Round roof', 'Pointed roof'], pieces: ['cabin', 'door'] },
  iron: { name: 'Iron', looks: ['Bands', 'Ram'], pieces: ['ironFront', 'ironMiddle', 'ironBack'] },
};
// which color each square of the picture has, row by row
export const BOAT_SQUARES = ['wood', 'deck', 'woodDark', 'paint', 'iron', 'rope', 'brass', 'glass', 'sail', 'patch', 'flag', 'stone', 'roof', 'roofDark', 'feather', 'beak'];
export const BOAT_COLORS = { wood: '#a35b32', deck: '#d18947', woodDark: '#663419', paint: '#5b7f7a', iron: '#41353a', rope: '#c9a56b', brass: '#d9a03c', glass: '#89c6da', sail: '#e3a72f', patch: '#f4dba5', flag: '#8e3b46', stone: '#b2a093', roof: '#8a5a78', roofDark: '#6b4560', feather: '#f7e9cf', beak: '#d4674c' };
// what a look doesn't name stays as in BOAT_COLORS
export const PAINTS = {
  harbor: { name: 'Harbor', colors: {} },
  ember: { name: 'Red and cream', colors: { paint: '#a8483a', sail: '#f0dfba', patch: '#d99a5a', roof: '#7a4a3a', roofDark: '#5d3630', flag: '#d9a03c' } },
  deep: { name: 'Deep blue', colors: { wood: '#8a5a40', paint: '#34608f', sail: '#dfe9ea', patch: '#8fb4c4', roof: '#3f4f7d', roofDark: '#303c62', flag: '#e0b04a' } },
};
export const FIRST = { long: false, open: true, plank: true, paint: 'harbor', figure: 1, sail: 1, rails: 1, wheel: 1, cabin: 1, iron: 1 };          // the boat as one gets it. open = the sail is down and full, plank = it lies on the pier and the gate is open
export const clean = s => { const o = { ...FIRST, ...s }; for (const k in PARTS) o[k] = +o[k] === 2 ? 2 : 1; for (const k of ['long', 'open', 'plank']) o[k] = !!o[k]; if (!PAINTS[o.paint]) o.paint = 'harbor'; return o; };
// where a socket stands on this boat: one place, or two
export const placesOf = (id, long) => { const { at: [x, y, z], front, half, twice } = SOCKETS[id], m = front && long ? LONGER : half && long ? LONGER / 3 : 0; return twice && long ? [[x, y, z], [x, y, z + LONGER]] : [[x, y, z + m]]; };

// ---------- what nobody walks through on deck, in boat meters: boxes { x, z, w, d, yaw } ----------
// The rails are thick to the OUTSIDE, so nobody stands on the air beside the boat. side = where the plank lies: -1 or 1 on x
const BOW = [[2.64, 4.6], [2.62, 5], [2.45, 6], [2.08, 7], [1.45, 8], [.5, 8.6]], IN = 2.55, THICK = 7;
export const LANE = { z: -1, half: .56, from: 2.4, to: 5.9 };          // the way over the plank
export function deckWalls(state, side = -1) {
  const S = clean(state), out = [], end = 4.6 + (S.long ? LONGER : 0), add = (x0, x1, z0, z1) => out.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, yaw: 0 });
  for (const s of [-1, 1]) { const wall = (a, b) => add(...(s < 0 ? [-IN - THICK, -IN] : [IN, IN + THICK]), a, b); if (s === side && S.plank) { wall(-13, LANE.z - LANE.half); wall(LANE.z + LANE.half, end); } else wall(-13, end); }
  for (const s of [-1, 1]) for (let i = 1; i < BOW.length; i++) { const [a, b] = BOW[i - 1], [c, d] = BOW[i], l = Math.hypot(c - a, d - b), nx = (d - b) / l, nz = -(c - a) / l, off = THICK / 2 - .12; out.push({ x: s * ((a + c) / 2 + nx * off), z: (b + d) / 2 + nz * off + end - 4.6, w: THICK, d: l + .3, yaw: s * Math.atan2(-nz, nx) }); }
  add(-9.5, 9.5, (S.figure === 2 ? 6.75 : 7.55) + end - 4.6, 21); add(-9.5, 9.5, -13, -8.7);          // bow and stern
  add(-1.95, 1.95, -7.5, -3.75); const m = S.long ? LONGER / 3 : 0; add(-.55, .55, .45 + m, 1.55 + m); const w = S.wheel === 2 ? .9 : .7; add(-w, w, -2.9 + WHEEL_ON, -2.2 + WHEEL_ON);
  return out;
}
