// BUTTON HOUSES (Button Island): which pieces there are, what goes with what, all colors. Code: js/packs/buttonHouses.js. Page: button-houses-test.html. docs/BUTTONHOUSES.md
// A house is one line: { floors: [{ body, front, turn, colors: { wall, front } if this floor has its own }, ...from the ground up], roof, roofTurn, size, lit, colors: { wall, front, roof, second, trim, gold, button, wood, glass } }
export const HOUSE_KIT = {
  folder: 'assets/models/packs/village/buttonhouses', floor: 3, seat: 2.6 /* the front stands this far from the middle */, round: 2.95, near: 36 /* meters, beyond that the light version */,
  bodies: { spool: {}, pocket: {}, sweater: { chimney: [4.1, 1.5, 2.3] /* how far out, how wide, how long */ } },          // chimney = the sleeve, its cuff is open
  roofs: { hat: { high: 3.5, tip: Math.PI * 1.5 /* where the bobble hangs, 0 = front */ }, flap: { high: 2, still: true /* its button belongs to the front */ }, cushion: { high: 4.45 } },
  fronts: { zip: { door: true, parts: ['zip', 'nook'] /* the frame, and the small room behind it */ }, window: {} },
};
// The cloths of the island
export const CLOTH = { mustard: '#e6a03c', teal: '#107f86', crimson: '#bb2440', plum: '#964272', navy: '#33639a', coral: '#e4614d', sage: '#86a866', cream: '#efd9a6', violet: '#8863b3', sky: '#4c9cc2', rust: '#bd562c', forest: '#3a8260', rose: '#e08c90', mint: '#68b79c' };
// wall -> fronts and roofs that look good on it. second = a second color on the roof
export const WALLS = {
  mustard: { front: ['teal', 'plum', 'navy', 'forest'], roof: ['crimson', 'teal', 'violet', 'forest'] }, teal: { front: ['mustard', 'crimson', 'cream', 'plum'], roof: ['coral', 'mustard', 'plum', 'cream'] },
  crimson: { front: ['cream', 'navy', 'mustard', 'teal'], roof: ['teal', 'navy', 'mustard', 'sage'] }, plum: { front: ['mint', 'mustard', 'rose', 'cream'], roof: ['mustard', 'mint', 'sky', 'rose'] },
  navy: { front: ['coral', 'mustard', 'cream', 'mint'], roof: ['mustard', 'coral', 'sky', 'rose'] }, coral: { front: ['navy', 'teal', 'cream', 'plum'], roof: ['navy', 'teal', 'violet', 'mustard'] },
  sage: { front: ['plum', 'rust', 'navy', 'cream'], roof: ['rust', 'plum', 'mustard', 'violet'] }, cream: { front: ['teal', 'crimson', 'violet', 'forest'], roof: ['teal', 'rust', 'violet', 'sky'] },
  violet: { front: ['mustard', 'mint', 'cream', 'rose'], roof: ['mustard', 'sky', 'rose', 'mint'] }, sky: { front: ['rust', 'navy', 'cream', 'crimson'], roof: ['crimson', 'navy', 'mustard', 'plum'] },
  rust: { front: ['teal', 'cream', 'navy', 'mint'], roof: ['teal', 'forest', 'sky', 'cream'] }, mint: { front: ['plum', 'crimson', 'navy', 'rust'], roof: ['plum', 'coral', 'rust', 'violet'] },
};
export const SECOND = { mustard: 'teal', teal: 'mint', crimson: 'coral', plum: 'rose', navy: 'sky', coral: 'mustard', sage: 'forest', cream: 'rust', violet: 'rose', sky: 'navy', rust: 'mustard', forest: 'sage', rose: 'plum', mint: 'teal' };
export const TRIMS = ['#f7e6bb', '#fbeccb', '#f0dcb0'], GOLDS = ['#f0aa35', '#f4b94a', '#e89a3a'], KNOBS = ['#f0a02c', '#3aa3ad', '#d8394a', '#f3e6c6', '#8d5fc0'], GLASS = ['#48b9c6', '#48b9c6', '#8fc96a', '#f0b04a', '#e88fa6'], WOODS = ['#c98047', '#b56b38', '#d69a5c', '#9c5a3a'];
export const NO_BOBBLE_HAT = ['crimson', 'coral'];          // a red hat with a white rim is a Santa hat, the owner's island isn't Christmas
// What every part of ChatGPT's kit gets its color from: one of the nine, and how much lighter (+) or darker (-)
export const DYES = {
  Cloth_Pocket: 'wall', Cloth_Welt: ['wall', -.12], Cord_Pocket: 'trim', Cloth_Patch: 'front', Cord_Embroidery: 'gold', Wood_Spool: 'wood', Wood_Edge: ['wood', -.2], Cord_Spool: 'wall', Cord_Loose: ['wall', .1],
  Knit_Sweater: 'wall', Knit_Yoke: 'trim', Knit_Stripe: 'gold', Knit_Rib: ['wall', -.11], Knit_Inside: '#2c1c30', Cord_Braid: 'gold', Cord_BraidLight: 'trim',
  Knit_Hat: 'roof', Knit_Brim: 'trim', Knit_HatBand: 'second', Knit_HatStripe: 'gold', Knit_Pom: 'trim', Cloth_Flap: 'roof', Cloth_Fold: ['roof', -.13], Cord_Flap: 'trim', Button_Flap: 'button', Cord_Button: '#57203a',
  Cloth_Cushion: 'roof', Cloth_Gores: ['roof', .09], Cord_Cinch: 'gold', Button_Shaft: '#e2a852', Button_PinSun: '#f4b32c', Button_PinBlue: '#2f95b4', Button_PinRed: '#cc2f47', Button_PinMilk: '#f6e8c8',
  Cloth_Window: 'front', Cord_Eyelet: 'gold', Cord_Stitch: 'trim', Knit_Frame: 'gold', Glass_Window: 'glass',
  Cloth_Frame: ['front', -.07], Cloth_NookA: '#e9bd7c', Cloth_NookB: '#dca365', Cloth_NookFloor: '#b9794a', Cloth_Curtain: 'roof', Knit_RugA: 'wall', Knit_RugB: 'trim', Button_Teeth: 'gold', Button_Slider: ['gold', -.06], Button_Pull: 'button',
  Door: 'front', DoorLining: ['roof', .07], DoorTape: 'trim',          // the two cloths of the door, js/packs/zipDoor.js
};
export const GLOW = '#ff8f26';          // a button window at night
// THE ZIPPER DOOR (js/packs/zipDoor.js). Meters, for a house of size 1. half = from the zipper to the frame, high = where the zipper ends, wide = half of the way in at the ground, bow = 1 is a straight tent, more is rounder,
// lapel = how much of the cloth folds back, teeth = on each side, slow = seconds to open and to shut
export const ZIP = { half: .815, high: 2.42, low: .39 /* where the slider rests when it is shut: high enough for the button to hang free */, wide: .76, bow: 1.4, lapel: .36, thick: .024, teeth: 23, slow: { open: 1, shut: 1.35 } };
