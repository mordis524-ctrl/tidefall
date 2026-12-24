// LEARNING YOUR ABILITIES (Dec 23, the owner): a new hero starts with ONE ability and remembers the others on the way to the
// Captain. Every number and word is here. Rules (pure): js/abilityUnlocks.js. On the screen: js/hud/learnShow.js + css/unlocks.css.
// Glue: js/game/unlocks.js. Switch: `abilityUnlocks` in js/data/newLooks.js. Other files: search UNLOCK.
// The XP for the first three levels goes with it: XP_CURVE.first in js/data/scaling.js.

// The level each slot opens at. The dodge (Space) and the potion are never locked.
export const OPENS = { Q: 1, W: 2, E: 3, R: 4 };
// A class that needs another order: only the slots that differ, e.g. mage: { E: 2, W: 3 }.
export const CLASS_OPENS = {};

// "You remember: ..." One short line per ability, what it does or how it feels. No key names in here.
export const REMEMBER = {
  cleave: 'one wide swing, and room to breathe.',
  spinAttack: 'when they surround you, spin.',
  jumpAttack: 'don\'t walk into a fight. Land in it.',
  warCry: 'how loud you are.',
  piercingShot: 'one arrow can go through more than one of them.',
  arrowRain: 'aim at the sky, and let it come down on them.',
  quickstep: 'be gone before they swing.',
  starVolley: 'the night the stars fell where you pointed.',
  firebolt: 'the first spark you ever threw.',
  frostNova: 'breathe out, and everything near you slows down.',
  arcStep: 'you never did like walking.',
  stormfall: 'the sky listens to you.',
  twinStrike: 'two knives, one breath.',
  venomCloud: 'leave something in the air for them.',
  shadowstep: 'every shadow is a door.',
  nightfall: 'the dark is on your side.',
  briarLash: 'the roots hold what you point at.',
  packSignal: 'whistle, and somebody comes running.',
  guardianBond: 'you were never really alone out here.',
  wildheartBloom: 'everything you ever planted.',
};

// The moment itself, in seconds.
export const MOMENT = {
  flight: 1.15,          // the light's way from the hero to the slot
  big: 1.1,             // how long the name stays big
  read: 5.2,            // how long the words stay at least, once the light is in; perLetter is added for long lines
  perLetter: .045,
  fade: .7,
  next: 3.4,            // two abilities at once (a big reward): the second light starts this long after the first one landed
  glow: 14,             // the new slot keeps glowing until it is used, at most this long
  ribbons: 5, ultRibbons: 8,
};
