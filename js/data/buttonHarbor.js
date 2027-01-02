// THE BUTTON HARBOR (Button Island): which pieces there are, all colors, how the ship floats, how the crane works, and where everything stands. Code: js/packs/buttonHarbor.js. Page: button-harbor-test.html. docs/BUTTONHARBOR.md
// A piece is one line, as in the castle: { piece, at: [x, z], y, face, size, colors: { crimson: 'plum', ... } }. y = 0 is what one walks on, `water` is how far below it the sea lies.
export const HARBOR_KIT = {
  folder: 'assets/models/packs/village/buttonharbor', near: { ship: 70, deckA: 24, deckB: 24, edge: 22, post: 24, gang: 24, stall: 26, craneBase: 34, craneArm: 50, crank: 30, line: 40, hook: 30, net: 30, load: 30, basket: 16, bolts: 18, coil: 16, crate: 20, lamp: 24 } /* meters, beyond that the light version */,
  still: ['deckA', 'deckB', 'line', 'gang'] /* throws no shadow of its own */, wound: [0, 1, 1], square: 3 /* a dock is made of squares this big */, post: 4, under: .32 /* so thick are the boards with their beams */,
};
const BLUE = '#33639a', PLUM = '#964272';
// Every part: which dye, and how much lighter (+) or darker (-). A piece's own `colors` win: { crimson: 'plum' }
export const DYES = {
  Ash_Dark: 'dark', Ash_Deep: ['dark', -.1], Ash_Oak: 'wood', Ash_Honey: ['wood', .1], Ash_Maple: ['wood', .2], Ash_Pale: ['wood', .27], Ash_Red: 'crimson', Brass_Gold: 'gold', Glass_Crimson: 'glass', Window_Lamp: ['pane', .1], Knit_Ink: 'ink',
  Yarn_Red: 'poppy', Yarn_Crimson: 'crimson', Yarn_Cream: 'cream', Yarn_Mustard: 'mustard', Yarn_Gold: 'mustard', Yarn_Teal: 'teal', Yarn_Navy: 'navy', Yarn_Plum: 'plum', Yarn_Maple: ['wood', .2], Yarn_Stitch: 'cream',
  Knit_Crimson: 'crimson', Knit_Pennant: 'crimson', Knit_Red: 'crimson', Knit_Teal: 'teal', Knit_Mustard: 'mustard', Knit_Cream: 'cream', Knit_Honey: ['wood', .1], Knit_Maple: ['wood', .2], Knit_Oak: 'wood',
  Brocade_Crimson: 'crimson', Brocade_Red: 'crimson', Brocade_Teal: 'teal', Brocade_Cream: 'cream', Brocade_Gold: 'mustard', Brocade_Seam: ['wood', -.05],
  Button_Crimson: 'crimson', Button_Teal: 'teal', Button_Mustard: 'mustard', Button_Navy: 'navy', Button_Cream: ['cream', .1], Button_Deep: 'peacock', Button_Knob: 'crimson',
};
export const OWN = { navy: BLUE, plum: PLUM };
// THE SHIP. Its deck: `deck` meters above the water, and both ends swing up (sheer: [bow, stern], over `long` meters). rail = how wide the rail stands every half meter from the stern (-8) to the bow. way = the gap in the rail where the ruler lies
export const SHIP = { deck: 1.2, sheer: [1, 1.55], long: 7.9, rail: [.41, .86, 1.18, 1.47, 1.76, 1.96, 2.1, 2.28, 2.4, 2.56, 2.69, 2.74, 2.83, 2.9, 2.9, 2.9, 2.9, 2.9, 2.9, 2.9, 2.83, 2.74, 2.69, 2.56, 2.4, 2.28, 2.1, 1.96, 1.76, 1.47, 1.18, .86, .41], way: .85,
  roll: [.020, .83], pitch: [.007, .61], heave: [.07, .71] /* how far (radians, radians, meters), how fast */,
  stands: [{ x: 0, z: .35, w: 2.1, d: 2.1 }, { x: 0, z: -1.6, r: .5 }, { x: -1.15, z: -3.25, w: 1.9, d: 1.5 }, { x: .72, z: -3.5, w: 1.6, d: 1 }, { x: -.55, z: -2.55, r: .42 }, { x: -1.85, z: 2.15, r: .45 }, { x: 0, z: -5.2, r: .35 }, { x: 0, z: -6.15, r: .5 }] /* what one walks around on deck */, wheel: [0, -7.0] /* where the helmsman stands */, ties: [[2.35, 4.6], [2.1, -5]] /* where ropes are tied, on both sides */ };
// THE CRANE. size, where its arm ends and the winch turns (before size), how long the cord is when all is pulled up, the two places it goes to: turn (radians) and how high the ground is there. seconds for waiting, winding, turning
export const CRANE = { size: 1.3, tip: [4.49, 4.25, .51], winch: [-.31, 1.56, .9], low: 2.453, up: .3, wait: 2.6, wind: 4.2, turn: 5.4, seat: { at: [0, 2.0], high: .42 } /* the crate the winder stands on: it turns with the arm */ };
// The harbor of the page: a boardwalk along the shore, a pier with a wider end, the ship beside it, the crane that unloads it. docks = [x of the left edge, z of the back edge, squares to the right, squares to the front]
export const HARBOR = {
  water: -1.4, docks: [[-18, -6, 12, 2], [-3, 0, 2, 6], [-6, 18, 3, 3]],
  ship: { at: [6.9, 12], face: 0, side: -1 /* the pier is on this side */ }, gang: { at: [3.85, 12] },
  crane: { at: [1.45, 15], ship: { turn: -.35, y: .15 }, dock: { turn: -2.0, y: 0 } },
  bollards: [[2.55, 26.4], [2.55, 1.2], [-5.55, 26.55], [-5.55, 18.5], [-17.4, -.6], [17.4, -.6]], ropes: [[0, 0], [1, 1]] /* [which bollard, which of the ship's ties] */,
  stalls: [{ at: [-9.2, -4.0], face: 0 }, { at: [9.4, -4.0], face: 0, colors: { teal: 'plum', plum: 'teal' } }, { at: [-15.2, -4.0], face: 0, colors: { teal: 'mustard', mustard: 'teal' } }],
  lamps: [[-2.5, .8], [2.45, 8.6], [-2.5, 9.6], [-5.5, 22.6], [-12.2, -.7], [12.2, -.7], [-6, -5.4], [5.9, -5.4]],
  goods: [['crate', -2.3, 23.2, .1], ['crate', -2.35, 24.2, -.2, .85], ['crate', -3.35, 23.7, .4], ['crate', -2.5, 23.6, .3, .8, .9], ['basket', -4.5, 24.6, 1], ['basket', -3.6, 24.9, 2, .85], ['bolts', -4.9, 21.4, 1.5], ['bolts', -4.1, 21.2, 1.65, .95], ['coil', -5.0, 19.6, 0], ['coil', 1.9, 24.9, 1], ['crate', 2.2, 5.6, .15], ['basket', 2.3, 4.5, 0], ['coil', -2.3, 4.2, 2, .9], ['bolts', 14.6, -4.9, .1], ['crate', 13.1, -5.2, .2], ['crate', 16.2, -5.1, -.1], ['crate', 15.9, -5.15, .5, .8, .9], ['basket', 6.9, -4.9, 1], ['basket', -12.3, -5.1, 2], ['coil', 16.6, -3.2, 1]],
};
