// FREE SOUNDS (switch `freeSounds`, off): real recordings by Kenney (CC0) for what one hears all the time. Joined to the list in js/data/sounds.js, played by js/audio.js.
// Off = nothing here is loaded and every sound is the old one. Cut and layered by tools/free-sounds/build.py, sources in assets/audio/sfx/CREDITS.md.
//
// HOW TO USE ONE, anywhere: sfx('hitNew|hit')   the new name, a line, the old name. With the switch off, or while a file is missing, the old one plays.
//                           sfx('doorIn|')      nothing after the line = there was no sound before
//
//   takes    how many files; never the same one twice in a row
//   volume   measured against the old sound (tools/free-sounds/check.mjs). `volume` in sfx(name, { volume }) turns it down from there, 1 = as it is here
//   pitch    how much each play varies (.05 = 5% up or down). `pitch` in sfx(name, { pitch }) = higher or lower on purpose, 1 = as recorded
//   gap      seconds before the same sound may start again
//   crowd    [name, most, seconds]: of all sounds with this name at most so many start within so many seconds, so ten enemies hit at once are not ten sounds
import { NEW } from './newLooks.js';
const DIR = 'assets/audio/sfx/free/';
const f = (file, takes, volume, more = {}) => ({ free: true, here: true, files: takes ? Array.from({ length: takes }, (_, i) => DIR + file + '_' + (i + 1) + '.mp3') : [DIR + file + '.mp3'], volume, pitch: .05, gap: .04, seconds: 1, ...more });

export const FREE = {
  // his feet (js/audio/footsteps.js)
  stepGrass: f('step_grass', 5, 0.39, { pitch: .07, gap: .1 }),
  stepWood:  f('step_wood', 5, 0.24, { pitch: .06, gap: .1 }),
  stepStone: f('step_stone', 5, 0.36, { pitch: .06, gap: .1 }),
  stepSand:  f('step_sand', 5, 0.077, { pitch: .07, gap: .1 }),
  stepPath:  f('step_path', 5, 0.2, { pitch: .06, gap: .1 }),
  // the fight
  hitNew:    f('hit', 4, 0.28, { pitch: .07, gap: .045, crowd: ['blow', 3, .22] }),
  critNew:   f('crit', 3, 0.38, { pitch: .05, gap: .06, crowd: ['crit', 2, .22] }),
  blockNew:  f('block', 3, 0.65, { pitch: .05, gap: .08, crowd: ['blow', 3, .22] }),
  swingNew:  f('swing', 3, 0.038, { pitch: .07, gap: .05 }),
  dodgeNew:  f('dodge', 2, 0.23, { pitch: .05 }),
  jumpNew:   f('jump', 2, 0.15, { pitch: .05 }),
  landBig:   f('land_big', 3, 0.61, { pitch: .05 }),
  landSoft:  f('land_soft', 3, 1.4, { pitch: .06 }),
  // things
  coinNew:   f('coin', 4, 0.39, { pitch: .05, gap: .06, crowd: ['coin', 3, .25] }),
  coinsNew:  f('coins', 0, 0.27, { pitch: .03, gap: .2 }),
  itemNew:   f('item', 3, 0.2, { pitch: .05 }),
  gearNew:   f('gear', 3, 0.21, { pitch: .04 }),
  doorIn:    f('door_open', 0, 0.15, { pitch: .03, gap: 1.2, echo: .08 }),
  doorOut:   f('door_close', 0, 0.14, { pitch: .03, gap: 1.2, echo: .08 }),
  // menus (js/audio/menuSounds.js)
  uiMove:    f('ui_move', 0, 0.23, { pitch: .04, gap: .05 }),
  uiClick:   f('ui_click', 0, 0.19, { pitch: .02 }),
  uiOpen:    f('ui_open', 0, 0.15, { pitch: .02, gap: .12 }),
  uiClose:   f('ui_close', 0, 0.25, { pitch: .02, gap: .12 }),
  uiBack:    f('ui_back', 0, 0.14, { pitch: .02 }),
  uiNo:      f('ui_no', 0, 0.089, { pitch: .02, gap: .15 }),
};
export const FREE_SOUNDS = NEW.freeSounds ? FREE : {};

// FOOTSTEPS. Everything about when and how loud
export const STEPS = {
  stop: .4,           // he touches the ground when his falling foot is suddenly slower than this share of its fastest fall
  touch: .12,         // or, at the latest, when it is this low (share of how high it was lifted)
  lift: .42,          // and may do so again after it was lifted this high
  least: .05,         // meters: feet that move less than this are not walking
  apart: .17,         // seconds between two steps at least
  slow: .55, fast: 1, // loudness at a slow walk and at a full run
};
// What the floor is made of in places that don't say so themselves (js/audio/floor.js). Everywhere else: grass
export const FLOORS = {
  zones: { drownedKeep: 'Stone', iceCaverns: 'Stone', emberDepths: 'Stone', crystalCavern: 'Stone', crabBeach: 'Sand', soulArena: 'Stone' },
  styles: { dirt: 'Path', planks: 'Wood', stones: 'Stone', flags: 'Stone', cobbles: 'Stone', marble: 'Stone' },     // style of a skin (SKINS of a land) -> sound
  paints: { sand: 'Sand', bare: 'Path' },                                     // wild ground of a land (paintAt)
  bridges: { arch: 'Grass', aqueduct: 'Stone' },                              // every other bridge is wood
};
