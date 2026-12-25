// OPEN CAMERA (switch `openCamera`, off): every number, key and word of the test with a camera behind the hero. Notes: docs/OPEN_CAMERA.md.
// Code: js/openCamera/. Nothing here loads while the switch is off. Angles in degrees, lengths in meters, times in seconds.

export const WHERE = { zone: 'bloomland', cls: 'warrior' };          // the test: this land and this hero only, alone

export const CAMERA = {
  far: 6.5, near: 3.5, most: 12,        // how far behind him: at the start, and as close and as far as the wheel goes
  steps: [6.5, 9.5, 4.5],               // a click on the left stick goes through these
  eye: 1.35, eyeFar: .11,               // it looks at a spot this high above his feet, and a bit higher for every meter it is away, so he stands in the lower half
  up: -25, down: 65, start: 13,         // how far it turns up and down, and how it begins
  fov: 55, fovLow: 9,                   // width of view, and how much wider when it looks up from the ground
  lowNear: .62, highFar: 1.22,          // looking up it comes closer (share of the distance), looking down it goes farther
  crowd: .22,                                   // and this much more when many stand around him
  fight: 1.15, fightIn: .8, fightOut: .35,      // a bit farther back in a fight, slowly and once
  mouse: .13,                           // degrees for one step of the mouse
  spike: 260,                           // browsers sometimes report one giant jump of the mouse: more than this at once is thrown away
  stick: [165, 110],                    // degrees a second with the stick at the rim: sideways, up and down
  curve: 1.7,                           // small pushes of the stick turn slowly
  swing: 26, swingWait: 1.1,            // controller: running sideways turns the camera along this fast, if the right stick has rested this long
  lead: .28,                            // it looks this many seconds ahead of him for hills
  // out of the way of hills and rocks
  lift: 34, liftUp: 7, liftDown: 1.5,   // over a hill it rises, at most this much · how quickly up and back down
  skin: .55,                            // stays this far off the ground
  side: .45,                            // feels this far to both sides
  closer: 16, farther: 1.7,             // coming closer is quick, going back is slow
  least: 1.5,                           // never closer than this
  fade: 1.15,                           // closer than this he isn't drawn, so nobody looks into his helmet
  hands: .45,                           // this long after his hand moved the view, the camera has no ideas of its own about up and down
};

// Settings the player has (Settings, "Camera"). [least, most, step, start]
export const SETTINGS = {
  speed: { name: 'Camera speed', range: [.3, 2.5, .1, 1], show: v => Math.round(v * 100) + '%' },
  far: { name: 'Camera distance', range: [3.5, 12, .5, 6.5], show: v => v.toFixed(1) + ' m' },
  fov: { name: 'Width of view', range: [45, 80, 1, 55], show: v => v + '°' },
  flip: { name: 'Up and down', words: ['Normal', 'Reversed'] },
};
export const SAVED = 'tf_open_camera';

// ---------- keys: by where they sit on the keyboard ----------
export const KEYS = { KeyQ: 'Q', KeyF: 'W', KeyE: 'E', KeyR: 'R', ShiftLeft: 'dodge', Space: 'jump', KeyX: 'use' };
export const MOUSE = { 0: 'light', 1: 'lock', 2: 'heavy' };
export const SCHEME = {
  name: 'Open camera', labels: { Q: 'Q', W: 'F', E: 'E', R: 'R', S: 'Shift' }, abilities: {}, cursorReachM: 5, clickSpotM: 1.6,
  help: [['Run', 'W A S D'], ['Look around', 'Mouse'], ['Light hit', 'Left click, or hold'], ['Heavy hit', 'Right click, or hold'], ['Jump', 'Space'], ['Dodge', 'Left Shift'],
    ['Your four skills', 'Q · F · E · R'], ['Lock on to an enemy', 'Middle mouse button'], ['Next enemy while locked on', 'Move the mouse quickly'], ['Talk, pick up, open', 'X'], ['Potion', '2'], ['Closer or farther', 'Mouse wheel'],
    ['Bag and gear', 'I'], ['Map', 'Tab or M'], ['Pause, free the mouse', 'Esc']],
};
// ---------- the controller ----------
export const PAD = { west: 'light', north: 'heavy', south: 'jump', east: 'dodge', l1: 'potion', l3: 'zoom', r3: 'lock', start: 'pause', select: 'map', up: 'bag', down: 'journal' };
export const PAD_SKILLS = { hold: 'r1', west: 'Q', north: 'W', south: 'E', east: 'R' };
export const PAD_HELP = [['Run', '{stickL}'], ['Look around', '{stickR}'], ['Light hit, talk, pick up', '{west}'], ['Heavy hit', '{north}'], ['Jump', '{south}'], ['Dodge', '{east}'],
  ['Your four skills', '{r1} held, and {west} {north} {south} {east}'], ['Lock on to an enemy', '{r3}'], ['Next enemy while locked on', '{stickR} flick'], ['Potion', '{l1}'], ['Closer or farther', '{l3}'],
  ['Bag and gear', '{up}'], ['Map', '{select}'], ['Pause', '{start}'], ['In menus: choose, back', '{south} {east}']];

export const WORDS = { title: 'Camera', click: 'Click to look around', light: 'Light', heavy: 'Heavy', jump: 'Jump', dodge: 'Dodge', lock: 'Lock on', skills: 'Skills', use: 'X' };
