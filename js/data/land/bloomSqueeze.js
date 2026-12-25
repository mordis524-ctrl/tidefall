// SQUEEZING THROUGH THE PASS between Bellwake and the Dandledown (switch `squeeze`): every number, color and word. Code: js/land/bloom/squeeze.js.
// Rock: tools/atelier/bloomland/pass (build.sh). The way itself: PATH in bloomPass.js (Bellwake's half) and PASS in bloomland.js (the other half).
export const ROCK = {          // turn = where along the way (local z) the green changes from the Vale's to the Dandledown's. foot = below this height no moss, so the slabs in the path stay bare
  vale: { file: 'assets/models/blender/bloomland/pass_vale.glb', at: [98, 0, -98], light: 1.12, green: 1.0, moss: ['#1c5c50', '#36906a', '#8fd08a'], moss2: ['#3a7434', '#68ac44', '#c8e070'], turn: [0, -18], foot: .3, deep: .55, inner: [11.5, 8] },
  dandle: { file: 'assets/models/blender/bloomland/pass_dandle.glb', at: [-6, 14.4, 127], light: .95, green: .95, moss: ['#3f8038', '#6cb444', '#c0e05c'], moss2: ['#3f8038', '#6cb444', '#c0e05c'], turn: [0, -18], foot: .75, bare: -27 },
};
export const CRAG = { paint: 'assets/models/blender/bloomland/pass_stone.webp', large: 3.3, small: .95, vine: ['#123c34', '#2a7a54', '#5cae5c', '#c0e884'] };          // meters one square of the paint covers, large and small
export const BLOSSOM = [          // base = from the heart of a petal to its tip, heart = the middle
  { base: ['#8c1f68', '#d84a98', '#ff8cc0', '#ffd0e2'], heart: ['#c8641c', '#ffd860'] },
  { base: ['#c890a4', '#f4d8d4', '#fffaf2', '#ffffff'], heart: ['#d88a1c', '#ffd850'] },
  { base: ['#c4641c', '#f4a834', '#ffd45c', '#fff2b0'], heart: ['#8a3c14', '#d88024'] },
];
// In front of the crack in Bellwake: from `far` meters on the camera steps back (wide) and looks north (ahead), all of it at `near` meters
export const GATE = { near: 12, far: 22, wide: 1.32, ahead: 5.2 };
// s = meters along the way, counted from Bellwake's side in both halves. The hero runs by himself between from and to, the camera sinks behind him.
export const LEAD = {
  pace: .74, back: 5.6, high: 3.1, ahead: 10, aim: 3.3, down: 1.5, up: 1.2,        // how fast he goes; the low camera: meters behind and above him, what it looks at; seconds to sink and to rise
  vale: { from: 6, to: 38 }, dandle: { from: 18.5, to: 44.5, stand: 59.2, rise: 36 },           // stand = out on the ledge. vale: at `to` the next land loads; dandle: `rise` = here the camera lets go when he has seen the view before
};
// The first time he comes out: the camera flies on past him and up. t = seconds after he has reached the light. eye and look in the land's meters
export const REVEAL = {
  at: 36.2, end: 11.4, title: 1.9, gust: .15, stop: 1.5,
  keys: [
    { t: 1.3, eye: [-8.2, 17.4, 115.6], look: [-6.5, 19.5, 60] },
    { t: 3.6, eye: [-10.6, 18.0, 106.2], look: [-3, 14.8, 60] },         // low behind him: the lip of the ledge, then nothing, then the land far below
    { t: 5.7, eye: [-14.8, 18.2, 95.4], look: [12, 13.0, 66] },          // out beside him, over the drop
    { t: 8.0, eye: [-27, 19.6, 95], look: [20, 11.4, 69] },         // small, on the last stone: the cliff under him, the falls and the great arch behind
    { t: 11.4, eye: [-31.5, 18.4, 92], look: [20, 11.3, 71] },
  ],
};
// THE LEDGE that sticks out of the balcony over the drop. For the walking rules it is a bridge that leads nowhere (js/zones/bloomland.js); its rock: tools/atelier/bloomland/pass/crag.py, same numbers
export const LEDGE = { id: 'ledge', name: 'The Ledge', a: [-8, 99.6], b: [-8, 91.2], ha: 15, hb: 15.7, w: 4.2, arch: 0, thick: 1, rail: 0, span: 24, piece: true, made: true };
export const AIRS = { seed: '#fffdf0', petals: ['#fff8ea', '#ffeec8', '#ffd2dc', '#ffe08a'], light: '#ffe9b0', sand: '#c8935c', dust: '#fff0c8', core: '#f4dc98', gold: '#dc9c48', rose: '#4c9ae0', 
  loading: 'assets/art/loading_pass.webp' };
