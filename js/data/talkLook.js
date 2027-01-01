// THE CONVERSATION WITHOUT A BOX (switch `newTalk`): every number of its three versions. Code: js/talk/window.js and light.js, layout and type: css/talk.css.
// Waits for the owner's pick. The link says which one: &new=newTalk&talkLook=sun (1), brush (2) or beam (3). Without talkLook it is the first.
import { NEW } from './newLooks.js';
const P = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

export const TALK_LOOKS = {
  // 1. LOW SUN: a storybook letter in the middle. The chosen answer lies in the sun's path on the water.
  sun: { name: 'middle', light: 'sun', gold: ['#fff3c4', '#ffc04a', '#ff8a2e'] },
  // 2. WET BRUSH: dark ink washed over the picture by hand. The name follows whoever speaks, the chosen answer gets one stroke of sea color.
  brush: { name: 'speaker', light: 'brush', ink: ['#04101f', '#071a2e', '#0a2238'], stroke: ['#0b5563', '#14808a', '#2ba6a4', '#8ff0e2'] },
  // 3. NIGHT BEAM: night falls over the corner, and the light of a lighthouse swings to the answer he is on.
  beam: { name: 'left', light: 'beam', ray: { core: .6, end: .66, tip: .2, fit: .88 } }          // core = how much of it is full light, end = how slim it is on the right, tip = where it runs out on the left,
};
export const TALK_NOW = {
  on: !!NEW.newTalk, look: TALK_LOOKS[P.get('talkLook')] ? P.get('talkLook') : 'sun',
  testing: P.has('talkLook'),       // the line in the corner that changes the sound, only on the test links
  lines: 3,                         // never more at a time; a longer text goes on with the next press
  ask: .35, guard: .4, soon: .18,   // seconds: the answers come after the line; a press right after they came, or right after a line came, doesn't count
  picked: .3, counts: .62,          // how long a chosen answer stays; the same for one the game remembers
};
// The one soft sound (js/talk/soft.js). Three to choose from, the owner picks.
export const SOFT = { first: 'tap', volume: .5, list: { tap: 'Felt tap', page: 'Page', drop: 'Water drop' } };
