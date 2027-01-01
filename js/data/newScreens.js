// NEW SCREENS (switch `newScreens`, off): every number and word of the fight screen and the full-screen Bag made for the camera behind the hero.
// Code: js/screens/. Looks: css/newScreens.css (fight), css/newBag.css (Bag). Nothing of it loads while the switch is off. Notes: docs/NEW_SCREENS.md.
import { NEW } from './newLooks.js';
export const SAVED = 'tf_screens', TOLD = 'tf_screens_told';          // what he chose in Settings · the one message has been shown

// ---------- when things show ----------
export const SHOW = {
  after: 4,            // seconds after a fight before the skills go
  cast: 2.5,           // a skill used while nobody is near: so long the buttons show its clock
  look: 9,             // the button that brings everything back: so many seconds, or until it is pressed again
  full: .995,          // health counts as full from here
  near: 13,            // m, the same as the camera's own idea of a fight (js/openCamera/index.js)
  told: 5,             // seconds the one message stays
  tracker: 12,         // seconds the story line on the right stays after it changed
};
export const CHOICES = {
  fade: { name: 'Fight screen', words: ['Fade while exploring', 'Always show'] },
  text: { name: 'Text size', steps: [1, 1.25, 1.5, 1.75, 2] },
  signs: { name: 'Controller signs', words: ['Automatic', 'PlayStation', 'Plain'] },          // STILL WATER
};
export const START = { fade: 0, text: 1 };          // new games: it fades, words in their normal size

// ---------- the skill buttons, in design units (1920 x 1080), counted from the corner at the bottom right: [from the right, from the bottom, size] ----------
export const PAD_AT = {
  south: [190, 88, 104], east: [82, 190, 104], west: [298, 190, 104], north: [190, 292, 104],
  r1: [326, 330, 92], r2: [452, 268, 124], l1: [470, 400, 84],
};
export const PAD_MORE = { sign: [420, 128], at: [[392, 52], [470, 52]], size: 62 };          // the two that come with L2 held wait here, small, beside its picture
export const PAD_ROW = { from: 590, step: 112, y: 62, size: 88 };                           // whatever somebody puts on any other button
export const KEY_ROW = { from: 66, step: 122, y: 66, size: 104, ult: 120, small: 90 };       // keyboard: one row, the last one in the corner
export const BAR = { w: 640, h: 104, tube: { x: 332, y: 40, len: 560, half: 29, sag: 0 }, beads: { n: 18, drop: 18, r: 7.5, off: 5.6, on: '#7fe4ff', empty: '#5d7fa6' } };      // the hero's health: the same water, straight

export const WORDS = {
  told: 'You can keep this on in Settings.', look: 'Show everything', bag: 'Bag', map: 'Map', kept: 'That one is kept free for something that comes later. Nothing changed.',
  attack: 'Attack', jump: 'Jump', buffs: 'On you right now', left: 'left',
};
export const BAG_FACING = .72;          // radians he is turned toward the page when the Bag opens. The stick or a drag turns him
export const BAG_WORDS = {
  better: 'better by', worse: 'worse by', same: 'the same', more: 'More stats', less: 'Back to the Bag',
  hint: 'Point at a weapon to see it. Click it or drag it onto the one in your hand to equip it. Right click drops it.',
  hintPad: 'Go from weapon to weapon to see what each one does.',
  hintStill: 'Click equips it. Right click drops it.', inHand: 'In hand', weapons: 'Weapons', sockets: 'Tidestone sockets',          // STILL WATER
  stones: 'Click a stone or drag it onto a socket to set it. Click a set stone to take it out.', left: 'Click: right hand. Shift and click: left hand.',
};
// kept free for the blue butterfly (the owner, Dec 26): nobody can put anything on them yet
export const KEPT = { pad: NEW.nellCall ? [] /* NELLCALL: it is Nell's */ : ['l1'], keys: ['KeyF'] };
// the marble pictures there are: assets/icons/marble/ (made by tools/marble-buttons on the branch skills/marble-buttons)
export const MARBLES = new Set(['arcstep', 'armyofthedead', 'arrowrain', 'bonearmor', 'bonerush', 'briarlash', 'cleave', 'dodge', 'firebolt', 'frostnova', 'guardianbond', 'jump', 'nightfall', 'packsignal', 'piercingshot', 'quickstep', 'raiseskeleton', 'shadowstep', 'spin', 'starvolley', 'stormfall', 'twinstrike', 'venomcloud', 'warcry', 'wildheartbloom']);
export const marble = name => `assets/icons/marble/${name}.webp`;

// the sign on somebody he is locked on to: four corners around him. k = share of his height, least/most = meters
export const LOCK = { color: '#7ff5e6', ink: '#07122e', k: 1.12, least: 1.7, most: 7, share: .72, pulse: .05, screen: .13 /* never smaller than this share of the picture's height */ };
// the arrow that hangs over him instead (switch `lockArrow`, js/screens/lockArrow.js). share, bigShare = its height as a share of the picture's, for everybody and for giants · over = meters above his name or level · boss, least = never lower than this (meters) · edge = how far up in the picture it may go (1 = the upper edge) · bob, beat = how it hovers
export const ARROW = { color: '#3fb4ff', light: '#c8f1ff', deep: '#1a6fe0', ink: '#07122e', share: .075, bigShare: .095, over: .28, boss: 2.6, least: 1.1, edge: .56, bob: .12, beat: 4.2 };
