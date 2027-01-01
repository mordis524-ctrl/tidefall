// BUTTON FOREST (Button Island): which plants there are, where the treetops sit, all colors. Code: js/packs/buttonForest.js. Page: button-forest-test.html. docs/BUTTONFOREST.md
// A plant is one line: { kind, at: [x, z], y, face, size, colors: { Cap: 'berry', ... } }, a tree also has tops: [{ shape, color, second }], one for every branch. mixPlant(kind, seed) writes it.
export const FOREST_KIT = {
  folder: 'assets/models/packs/village/buttonforest', near: { giant: 28, gold: 26, crownA: 22, crownB: 22, crownC: 22, shroom: 24, shroomling: 15, moss: 10, fern: 12, flowers: 9, vine: 16 } /* meters, beyond that the light version */, flat: ['moss', 'flowers'] /* throw no shadow of their own, it costs more than one sees */, shapes: ['crownA', 'crownB', 'crownC'], round: 3.6 /* how wide a treetop was made */, drop: .65 /* meters: a treetop sits this deep on its branch */, leans: .2 /* radians: the outer ones lean away from the trunk */,
  // trees: where every branch ends, and how wide the treetop on it is. fill = small ones between them that hide the gaps. solid = what nobody walks through [x, z, radius, how high]
  plants: {
    giant: { tops: [[5.2, 10.24, 1, 3.5], [3.7, 9.75, -3.95, 3.7], [-2.6, 11.03, -3.1, 4], [-3.05, 9.6, 2.5, 3.7], [1.25, 11.67, 3.9, 3.8], [-.8, 13.04, -1.5, 4.7], [2.6, 13.52, .37, 4.5], [.51, 15, .05, 4.3]], sway: .012, solid: [[0, 0, 1.75, 9], [.3, 2.4, .8, 1.4], [2.3, 1.2, .8, 1.4], [-2.3, 1.1, .8, 1.4], [-1.9, -1.8, .8, 1.4], [1.6, -2.1, .8, 1.4]], vines: [[3.4, 10, 2.2], [-4.6, 9.4, 1.6], [.2, 11.4, 5.5], [5.1, 9.6, -4.5]], tall: 16.6 },
    gold: { tops: [[.94, 8.34, .56, 3], [-1.03, 9.13, -1.69, 3.2], [-2.95, 8.52, .72, 2.8], [-1.1, 10, .51, 3.7]], sway: .012, solid: [[0, 0, 1.05, 7]], vines: [[2.2, 8.2, 1.5], [-4.1, 8.3, 1.5]], tall: 11.2 },
    shroom: { solid: [[0, 0, 1.35, 3.4]], tall: 7 }, shroomling: { solid: [[0, 0, .72, 2]], tall: 2.5 },
    moss: { tall: 1 }, fern: { tall: 1.8, sway: .03, solid: [] }, flowers: { tall: .9, sway: .05 }, vine: { tall: 4, sway: .05 },
  },
};
// The yarns of the forest: [dark side, light side]. From one to the other the color runs by itself: low to high, shade to sun
export const YARN = {
  teal: ['#0b6674', '#23a3a8'], deep: ['#0e4a6a', '#1f83a0'], sea: ['#14705f', '#3fb08a'], sun: ['#d98a12', '#ffc63a'], honey: ['#c5641a', '#f5a136'], coral: ['#b8402f', '#f0805a'], rose: ['#a8436e', '#ea8fa6'], lime: ['#5d8a1e', '#a9c83c'],
  crimson: ['#9c0f2a', '#d8213c'], berry: ['#7c1746', '#bb3467'], plum: ['#55286c', '#8b4aa3'], amber: ['#c46a10', '#f5a92e'], sky: ['#1c6a94', '#48a9c6'],
  milk: ['#e0b57a', '#ffdd9e'], flax: ['#b5834e', '#e2b981'], cream: ['#e2c592', '#ffeec6'], moss: ['#4a6d22', '#b9c845'], grass: ['#3b6a26', '#86a935'], gold: ['#e9a42c', '#ffce5c'], jade: ['#125a48', '#1f8067'],
};
// What every part of the kit is dyed with. A plant's own `colors` win: { Cap: 'berry' } = CapA and CapB, { Leaf, Second } = a treetop
export const DYES = {
  BarkA: 'milk', BarkB: 'flax', BarkC: 'cream', Gold: ['#e39a26', '#ffcb52'], Honey: ['#8a4a12', '#8a4a12'], Jade: 'jade', Ink: ['#23302c', '#23302c'],
  Heart: ['Leaf', .06], Leaf: 'Leaf', LeafTrim: ['Leaf', .10], Second: 'Second', SecondTrim: ['Second', .12],
  CapA: 'Cap', CapB: ['Cap', -.16], Gill: ['#d8b781', '#fff0cc'], TrimA: ['#efd9ac', '#fff6df'], TrimB: ['#e6c48d', '#fff0cf'], Stitch: ['#a3122c', '#c41c36'], PinShaft: ['#e39a26', '#ffcb52'], PinBright: ['#e02440', '#e02440'], PinPearl: ['#fff0d4', '#fff0d4'], PinBlue: ['#2f7fc4', '#2f7fc4'], PinAmber: ['#f28a24', '#f28a24'], PinEmerald: ['#1fa37f', '#1fa37f'],
  Moss: 'Moss', Fern: ['#3f6f1f', '#92b532'], FernLight: ['#a9c63c', '#cddd5c'], LeafDark: ['#2b5a2c', '#2b5a2c'], LeafMid: ['#5d8a2c', '#5d8a2c'], Twig: ['#d8b27c', '#d8b27c'],
  PetalA: 'PetalA', PetalB: 'PetalB', PetalC: 'PetalC', PetalD: 'PetalD', PetalE: 'PetalE', PetalF: 'PetalF', VineA: ['#f2b62c', '#f2b62c'], VineB: ['#dd9422', '#dd9422'], VineC: ['#9dbb34', '#9dbb34'], VineD: ['#6d9430', '#6d9430'], VineE: ['#3c6c30', '#3c6c30'],
  Ground: 'grass', Path: ['#c98a2e', '#f4c55c'], PathEdge: ['#b9621f', '#ec9a3c'], PathStitch: ['#fff3d8', '#fff8e8'],          // the path and the ground, made in code
};
export const OWN = { Leaf: 'teal', Second: 'sun', Cap: 'crimson', Moss: 'moss', PetalA: ['#c2203c', '#e63a50'], PetalB: ['#d42a44', '#f2505f'], PetalC: ['#eda41f', '#ffd04a'], PetalD: ['#f3e2c2', '#fff8e6'], PetalE: ['#1f93a6', '#45bfca'], PetalF: ['#f6dfb0', '#fff2d2'] };
// How often: the first number. A tree has one main yarn, now and then a top in its `beside`
export const TREES = { giant: [[5, 'teal', ['deep', 'sea'], 'sun'], [3, 'deep', ['teal'], 'honey'], [2, 'sea', ['teal'], 'sun'], [1, 'sun', ['honey'], 'teal']], gold: [[6, 'sun', ['honey'], 'teal'], [3, 'honey', ['sun'], 'deep'], [2, 'coral', ['honey'], 'sun'], [2, 'teal', ['sea'], 'sun'], [1, 'rose', ['coral'], 'sun']] };
export const CAPS = [[9, 'crimson'], [2, 'berry'], [2, 'amber'], [1, 'plum'], [1, 'sky']];
export const PETALS = [{}, { PetalA: 'plum', PetalB: 'rose', PetalE: 'sky' }, { PetalA: 'coral', PetalC: ['#f3e2c2', '#fff8e6'], PetalE: 'plum' }, { PetalB: 'sky', PetalC: 'honey', PetalD: 'rose' }];
export const MOSSES = ['moss', 'moss', ['#43701f', '#a5bd3a'], ['#54742c', '#c8cf52'], ['#39693a', '#93b94c']];
export const SIZES = { giant: [.86, 1.16], gold: [.84, 1.14], shroom: [.8, 1.12], shroomling: [.6, 1.25], moss: [.8, 1.35], fern: [.7, 1.2], flowers: [.85, 1.25], vine: [.7, 1.1] };
