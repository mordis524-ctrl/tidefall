// BUTTON ISLAND'S CREATURES: sizes, colors and every number of their moves. Code: js/packs/buttonCreatures.js (body, paint), js/packs/creatures/ (how each one moves). Page: button-creatures-test.html. docs/BUTTONCREATURES.md
// Colors: the names are the parts of a creature (see `colors` in the kit, docs/BUTTONCREATURES.md). { ...who: 'cat', colors: { YarnMain: '#...' } } = another cat.
export const CREATURE_KIT = { folder: 'assets/models/packs/people/buttoncreatures', near: 11 /* meters, beyond that the light version */ };
export const COATS = {          // other dogs and cats out of the same yarn. '' = as sculpted
  dog: { '': {}, cocoa: { HeadKnit: '#a5673f', YarnMain: '#8d5330', Ears: '#e2b04a', EarWelt: '#f3d27c', Collar: '#1f6f8a' }, cream: { HeadKnit: '#f6ddb0', YarnMain: '#efcb93', Ears: '#b2453f', EarWelt: '#d9695c', Collar: '#3a6b4c' } },
  cat: { '': {}, ginger: { HeadKnit: '#e58a3c', YarnMain: '#d9772a', Ears: '#b95c20', Eyes: '#f4d35a', GlassRim: '#8a5a10' }, smoke: { HeadKnit: '#6f8298', YarnMain: '#5e7087', Ears: '#4b5b70', Eyes: '#f0b64a', GlassRim: '#8a4f12' } },
};
// Degrees, meters, seconds.
export const PETS = {
  dog: { walk: { speed: .85, step: .26, ground: .62, lift: .055, bob: .014, roll: 4, sway: 5 }, run: { speed: 2.9, step: .44, ground: .42, lift: .11, bob: .05, roll: 2.5, sway: 7 }, sit: { low: .085, pitch: 31, hind: .10, wide: 1.28, fore: -.03, tail: 50 }, wag: [34, 1.5, 3.4] /* how far, slow, fast (a second) */, bow: { pitch: 27, low: .05, fore: .10 }, hop: .17, leap: 0, every: 2.5, look: 30, pant: 2.6, tail: 1 },
  cat: { walk: { speed: .75, step: .26, ground: .64, lift: .05, bob: .008, roll: 3, sway: 7 }, run: { speed: 3.1, step: .42, ground: .40, lift: .09, bob: .05, roll: 2, sway: 8 }, sit: { low: .105, pitch: 40, hind: .085, wide: 1.5, fore: -.045, tail: 62 }, wag: [13, .28, .6], bow: { pitch: 9, low: .075, fore: .05 }, hop: .26, leap: .75, every: 3.1, look: 42, pant: 0, tail: .55 },
};
export const HEDGEHOG = { walk: { speed: .42, step: .10, ground: .6, lift: .03, bob: .008, roll: 8, sway: 6 }, wind: .8 /* so long the pins shake before they fly */, fly: [.42, .62], far: [1.5, 3.1] /* where they land */, high: .5, big: 2.3 /* pins grow while they fly, or nobody sees them */, hurry: .85 /* when it has to collect them */, reach: .8 /* it picks up what lies this near */, home: .5 };
export const SNAKE = { speed: .8, long: 2.16, coil: [.115, .172] /* smallest turn, from one turn to the next */, wave: .95 /* meters from bend to bend */, bend: 40 /* degrees */, wind: .6, out: .15, hold: 1.15 /* stretched out: now he can be hit */, back: .62 };
export const SNARL = { walk: { speed: .62, step: .36, ground: .62, lift: .09, bob: .025, roll: 7, sway: 8 }, wind: 1.05, turns: 2.5, fly: .3, wide: 3.3 /* so much the loop opens while it flies */, reach: 4.8, pull: .85, stuck: 2.4 /* the loop sits in the ground: now he can be hit */, back: .35 };
