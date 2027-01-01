// TALKING TO SOMEONE (js/talk/window.js): its colors, its seconds and its one sound. Layout and type: css/talk.css.
export const TALK_INK = { ink: ['#04101f', '#071a2e', '#0a2238'], stroke: ['#0b5563', '#14808a', '#2ba6a4', '#8ff0e2'] };   // the dark behind the words; the stroke under the chosen answer, dark to wet
export const TALK_NOW = {
  lines: 3,                         // never more at a time; a longer text goes on with the next press
  ask: .35, guard: .4, soon: .18,   // seconds: the answers come after the line; a press right after they came, or right after a line came, doesn't count
  picked: .3, counts: .62,          // how long a chosen answer stays; the same for one the game remembers
};
// The one soft sound (js/talk/soft.js): when he picks an answer, and once for a line nobody has recorded. To change it: another word in `use`, 'tap' (felt tap), 'page' or 'drop' (water drop).
export const SOFT = { use: 'tap', volume: .5 };
