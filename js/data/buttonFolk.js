// BUTTON VILLAGERS (Button Island): what they can look like and how they move. Code: js/packs/buttonFolk.js. Page: button-villagers-test.html. docs/BUTTONFOLK.md
// A villager is one line: { body, arms, legs, boots, cape, eyes, mouth } = which part (cape 0 = none), colors = seven of them, size = all of him, long = his legs alone.
export const BUTTON_KIT = { folder: 'assets/models/packs/people/buttonfolk', parts: { body: 4, arms: 3, legs: 3, boots: 4, cape: 4, eyes: 3, mouth: 4 }, near: 10 /* meters, beyond that the light version */, tall: 1.2 };
export const MOODS = { happy: 1, sad: 2, sly: 3, amazed: 4 };          // which of the four mouths
// Colors that go together. face = yarn that can be read on this button, cape = capes that stand out beside it
const DARK = ['#3a1230', '#1a2553', '#25392e', '#4c201b'], CREAM = ['#fff1c6', '#ffeaba', '#ffe6b8'];
export const BUTTONS = [
  { color: '#ffe1aa', face: ['#990526', '#1a4a5c', '#4c201b'], cape: ['crimson', 'teal', 'forest', 'plum'] }, { color: '#183d71', face: ['#ffb505', ...CREAM], cape: ['crimson', 'amber', 'rust', 'cream'] },
  { color: '#fcaf55', face: DARK, cape: ['teal', 'navy', 'violet', 'crimson'] }, { color: '#009b9e', face: ['#1a2553', ...CREAM], cape: ['crimson', 'amber', 'plum', 'cream'] },
  { color: '#cc1731', face: CREAM, cape: ['amber', 'teal', 'navy', 'cream'] }, { color: '#b26834', face: CREAM, cape: ['forest', 'teal', 'navy', 'crimson'] },
  { color: '#aa7ade', face: ['#471c60', '#2a1a4a'], cape: ['violet', 'teal', 'amber', 'navy'] }, { color: '#ffbc21', face: ['#542318', '#1a2553', '#3a1230'], cape: ['navy', 'crimson', 'violet', 'forest'] },
  { color: '#b1d67f', face: ['#25392e', '#4c201b'], cape: ['plum', 'forest', 'rust', 'violet'] }, { color: '#297eae', face: CREAM, cape: ['rust', 'amber', 'crimson', 'cream'] },
  { color: '#9e2148', face: ['#ffd581', ...CREAM], cape: ['indigo', 'teal', 'amber', 'forest'] }, { color: '#ff988e', face: ['#64204a', '#4c201b'], cape: ['teal', 'plum', 'navy', 'forest'] },
  { color: '#3f8f4f', face: CREAM, cape: ['amber', 'crimson', 'plum', 'cream'] }, { color: '#f2f0e6', face: ['#1a2553', '#8a1030', '#14505a'], cape: ['navy', 'crimson', 'violet', 'teal'] },
  { color: '#e8702a', face: ['#4c201b', ...CREAM], cape: ['indigo', 'teal', 'forest', 'navy'] }, { color: '#5b3f8f', face: ['#ffd15e', ...CREAM], cape: ['amber', 'teal', 'rust', 'cream'] },
];
// cape = the cloth and the cord around it, boots = boots that go with it
export const CAPES = {
  crimson: { color: '#b00931', braid: '#ffb922', boots: ['#00677a', '#63302b', '#16395a'] }, teal: { color: '#007f82', braid: '#ffc650', boots: ['#63302b', '#086e76', '#841936'] }, amber: { color: '#f0a013', braid: '#084d67', boots: ['#72412f', '#16395a', '#841936'] },
  violet: { color: '#8944a7', braid: '#ffd15e', boots: ['#552767', '#076c7c', '#72412f'] }, navy: { color: '#206492', braid: '#ffc52d', boots: ['#841936', '#076c7c', '#63302b'] }, forest: { color: '#217455', braid: '#ebc359', boots: ['#283650', '#72412f', '#841936'] },
  rust: { color: '#cd4f21', braid: '#ffc348', boots: ['#16395a', '#086e76', '#582642'] }, indigo: { color: '#413472', braid: '#fbb823', boots: ['#582642', '#a84229', '#086e76'] }, plum: { color: '#83304c', braid: '#f4ae35', boots: ['#a84229', '#283650', '#086e76'] },
  cream: { color: '#e9d3a0', braid: '#a02a35', boots: ['#63302b', '#841936', '#16395a'] },
};
export const YARNS = ['#f6d596', '#f8dc9e', '#f3e2c4', '#efb460', '#e4c39f'], WELTS = ['#542129', '#401c2a', '#452223', '#3c1e35'];
// How tall: of 100 villagers so many. size = all of him, long = his legs, bare = how many go without a cape
export const AGES = [
  { name: 'child', of: 20, size: [.64, .76], long: [.66, .86], bare: .6, pace: 1.2 }, { name: 'short', of: 18, size: [.96, 1.04], long: [.62, .76], bare: .3, pace: 1.05 },
  { name: 'grown', of: 44, size: [.94, 1.06], long: [.92, 1.1], bare: .25, pace: 1 }, { name: 'tall', of: 18, size: [1, 1.1], long: [1.22, 1.42], bare: .25, pace: .92 },
];
// Degrees, meters and seconds for a villager of size 1
export const MOVES = {
  walk: { speed: .72, step: .36, ground: .6, lift: .085, heel: 26, toe: 14, bob: .016, low: .022, roll: 6.5, turn: 6, lean: 3.5, side: .016, arms: [30, .5] },          // ground = how long a foot stays down. arms = how far they swing, how much each piece of yarn is behind the one before
  stand: { breath: .005, every: 3.4, shift: .014, roll: 1.8, look: 19, wait: [2.2, 6] }, talk: { nod: 3.2, hands: 1 }, wave: { from: 2, to: 98, wide: 74 /* the oval button reaches further out */, swing: 26, every: .62, tilt: 5 }, cheer: { every: .78, high: .2, low: .1 },
  cape: { back: 9, sway: 2.4, wave: 4 }, blink: [1.8, 5.2],
};
