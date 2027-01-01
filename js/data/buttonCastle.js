// THE BUTTON CASTLE (Button Island): which pieces there are, where everything stands, all colors, the king's door, the giant zipper. Code: js/packs/buttonCastle.js, js/packs/giantZip.js. Page: button-castle-test.html. docs/BUTTONCASTLE.md
// A piece is one line: { piece, at: [x, z], y, face, size, wide (longer or shorter along its own x), high (only the tall tower: how high it is before `size`), colors: { crimson: 'plum', ... } }
export const CASTLE_KIT = {
  folder: 'assets/models/packs/village/buttoncastle', near: { keep: 62, tall: 48, small: 34, wall: 34, gate: 34, knob: 20, bridge: 30, flag: 40, needle: 45, nook: 40, tooth: 26, slider: 34, pull: 34 } /* meters, beyond that the light version */, still: ['knob'] /* throws no shadow of its own */,
  wound: [.72, 11.6, 22] /* the thread of the tall tower starts here, is this long, and the whole tower is this high: a higher one only gets more thread */,
  top: { keep: 37.93, tall: 21.94, small: 11.95 } /* where a flag stands */, gap: { half: 1.75, high: 3.3, clear: 1.25 /* so far from its middle one can't go */ }, deck: 5.12 /* the bridge is walked on up here */, span: 12, wall: 10,
};
// The dyes of the castle, the same family as the village's cloths (CLOTH in js/data/buttonHouses.js)
export const DYE = { crimson: '#bb2440', poppy: '#d63f45', teal: '#107f86', peacock: '#0b5f72', mustard: '#e6a03c', cream: '#f3d9a0', wood: '#b9713a', dark: '#7e4526', gold: '#eab34a', old: '#b9792c', ink: '#2c1c30', glass: '#c81f3c', pane: '#f3b457' };
// Every part of ChatGPT's kit: which of them, and how much lighter (+) or darker (-). A piece's own `colors` win: { teal: 'plum' } or { teal: '#964272' }
export const DYES = {
  Quilt_Cream: 'cream', Knit_Cream: ['cream', -.05], Yarn_Cream: 'cream', Button_Cream: ['cream', .1], Yarn_Crimson: 'crimson', Knit_Crimson: 'crimson', Button_Crimson: 'crimson', Yarn_Poppy: 'poppy', Knit_Teal: 'teal', Yarn_Teal: 'teal', Button_Teal: 'teal', Knit_Peacock: 'peacock', Yarn_Mustard: 'mustard', Knit_Mustard: 'mustard', Button_Mustard: 'mustard',
  Knit_Aubergine: 'ink', Knit_Ink: 'ink', Yarn_Frame: 'mustard', Button_Knob: 'knob', Yarn_Stitch: 'stitch', Pearwood_Honey: 'wood', Pearwood_Chestnut: 'dark', Brass_Gold: 'gold', Brass_Mustard: ['gold', -.08], Brass_Antique: 'old', Glass_Crimson: 'glass', Window_Round: 'pane', Window_Square: 'pane', Window_Lamp: ['pane', .1],
  Quilt_HallA: '#f0c98a', Quilt_HallB: ['crimson', -.02], Pearwood_Hall: ['wood', -.05], Knit_Curtain: ['crimson', -.06],
  Door: 'teal', DoorLining: 'mustard', DoorTape: 'cream', Zip_Tape: 'teal', Zip_Dark: '#1b2c40',
};
export const OWN = { knob: 'crimson', stitch: 'cream' };
export const KNOBS = [{ knob: 'crimson', stitch: 'mustard' }, { knob: 'teal', stitch: 'mustard' }, { knob: 'mustard', stitch: 'crimson' }, { knob: '#33639a', stitch: 'cream' }];          // the real buttons on the walls
export const GLOW = '#ff9a34';          // windows at night
// THE KING'S DOOR: the zipper door of the houses, 1.9 times as big. Measures as ZIP in js/data/buttonHouses.js. at = how far in front of the keep's middle
export const KING = { half: 1.12, high: 2.42, low: .44, wide: .86, bow: 1.25, lapel: .34, thick: .026, teeth: 23, slow: { open: 1.5, shut: 1.9 }, size: 1.9, at: 6.02, deep: .78 /* how low it sounds */ };
// THE GIANT ZIPPER. Meters. high = how long, half = how wide its cloth is on each side, gap = how far it opens, pitch = from tooth to tooth, lean = how far it lies back (radians), bands = the cloth from the tape outward [dye, how wide]
export const GIANT = { high: 24, half: 6.6, gap: 2.9, pitch: .88, low: .9, lean: .42, slow: { open: 4.6, shut: 5.4 }, deep: .42, pull: { gold: '#fbe3a4', old: '#c98f3a' } /* paler than the slider, or one doesn't see it hang there */, bands: [['Zip_Tape', .95], ['Yarn_Mustard', .22], ['Knit_Crimson', 1.9], ['Yarn_Cream', .5], ['Knit_Teal', 1.5], ['Knit_Mustard', 1.1]] };
// The castle as it stands on the page: the king's tower, four towers of thread, ten small ones, the wall with its gate in the front on the left, the bridge that ends `start` meters in front of it
export const CASTLE = {
  keep: {}, start: 12, spans: 3, wind: -.18 /* which way all flags point, 0 = to the right */,
  tall: [[-10.6, -4.6, { face: .21, high: 30 }], [10.8, -5, { face: -.21, high: 25, colors: { teal: 'crimson', crimson: 'teal' } }], [-6, -11.3, { face: 2.6, high: 31, size: .84, colors: { crimson: 'mustard', mustard: 'crimson' } }], [6.3, -11.2, { face: -2.5, high: 26, size: .9 }]],
  small: [[-17, 3.95, {}], [17, 3.95, {}], [-17, -16.05, {}], [17, -16.05, {}], [-7.9, 5.1, { size: 1.2, face: -.2 }], [7.9, 5.1, { size: 1.2, face: .2 }], [-17, -6.05, { size: .9, face: -1.57, colors: { teal: 'mustard', mustard: 'teal' } }], [17, -6.05, { size: .9, face: 1.57, colors: { teal: 'mustard', mustard: 'teal' } }], [-5.67, -16.05, { size: 1.08, face: 3.14 }], [5.67, -16.05, { size: 1.08, face: 3.14 }]],
  walls: [[12, 3.95, {}], [-17, -1.05, { face: -Math.PI / 2 }], [-17, -11.05, { face: -Math.PI / 2 }], [17, -1.05, { face: Math.PI / 2 }], [17, -11.05, { face: Math.PI / 2 }], [-11.33, -16.05, { face: Math.PI, wide: 1.133 }], [0, -16.05, { face: Math.PI, wide: 1.133 }], [11.33, -16.05, { face: Math.PI, wide: 1.133 }]],
  gates: [[-12, 3.95, {}]],
};
