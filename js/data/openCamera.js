// OPEN CAMERA (switch `openCamera`, off): every number, key and word of the test with a camera behind the hero. Notes: docs/OPEN_CAMERA.md.
// Code: js/openCamera/. Nothing here loads while the switch is off. Angles in degrees, lengths in meters, times in seconds.

export const WHERE = { zone: 'bloomland', cls: 'warrior' };          // the test: this land and this hero only, alone

export const CAMERA = {
  far: 8, near: 4, most: 14,        // how far behind him: at the start, and as close and as far as the wheel goes
  steps: [8, 10.5, 5.5],               // a click on the left stick goes through these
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
  closer: 14, farther: 1.7,             // coming closer is quick, going back is slow
  least: 1.5,                           // never closer than this
  fade: 1.15,                           // closer than this he isn't drawn, so nobody looks into his helmet
  hands: .45,                           // this long after his hand moved the view, the camera has no ideas of its own about up and down
};

// Settings the player has (Settings, "Camera"). [least, most, step, start]
export const SETTINGS = {
  speed: { name: 'Camera speed', range: [.3, 2.5, .1, 1], show: v => Math.round(v * 100) + '%' },
  far: { name: 'Camera distance', range: [4, 14, .5, 8], show: v => v.toFixed(1) + ' m' },
  fov: { name: 'Width of view', range: [45, 80, 1, 55], show: v => v + '°' },
  flip: { name: 'Up and down', words: ['Normal', 'Reversed'] },
  follow: { name: 'Camera swings in behind him by itself', words: ['Off', 'On'] },
  pad: { name: 'Play with', words: ['What I touch last', 'Controller only'] },
  tap: { name: 'Double tap to dash', words: ['Off', 'On'] },
  jump: { name: 'Jump', words: ['Off', 'On'] },
};
export const SAVED = 'tf_open_camera2';          // 2: he starts farther back than before

// ---------- keys: by where they sit on the keyboard ----------
// What everybody starts with. In Settings each can be changed (js/openCamera/buttons.js)
export const KEYS = { Mouse0: 'light', Mouse2: 'heavy', Mouse1: 'lock', KeyX: 'use', Space: 'jump', KeyQ: 'Q', KeyF: 'W', KeyE: 'E', KeyR: 'R', Digit2: 'potion', ShiftLeft: 'dodge' };
export const KEY_WORDS = { Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\' };
export const KEEP_KEYS = /^(Key[WASDIMJ]|Arrow|Tab|Escape|F\d|Meta|Enter|Alt|Control)/;          // running, the windows and the browser need these
export const BUTTONS_SAVED = 'tf_open_buttons';
// [what, its name, 'pad' = only a controller has it]
export const ACTIONS = [['light', 'Attack'], ['Q', ''], ['W', ''], ['E', ''], ['R', ''], ['dodge', 'Dash'], ['potion', 'Potion'], ['use', 'Talk, pick up, open'], ['jump', 'Jump'], ['heavy', 'Heavy hit'], ['lock', 'Lock on to an enemy'], ['zoom', 'Camera distance', 'pad']];
export const SCHEME = {
  name: 'Open camera', labels: { Q: 'Q', W: 'F', E: 'E', R: 'R', S: 'Shift' }, abilities: {}, cursorReachM: 5, clickSpotM: 1.6,
  help: [],          // buttons.js writes it
};
// ---------- the controller ----------
// The owner's own layout (Dec 25, 6 pm, PlayStation words): Square hits, X does everything one can touch and jumps where there is nothing, Triangle, Circle
// and R2 = three abilities, R1 = the ultimate, potion on the cross. L1 and L2 are extras to try: dash, heavy hit.
export const PAD = { west: 'light', south: 'use', north: 'Q', east: 'W', r2: 'E', r1: 'R', l1: 'dodge', l2: 'heavy', right: 'potion', l3: 'zoom', r3: 'lock', start: 'pause', select: 'map', up: 'bag', down: 'journal' };
export const TRIGGER = { r2: [.25, .15], l2: [.25, .15] };          // a trigger counts from this far down, and is let go under that
export const WORDS = { title: 'Camera', click: 'Click to look around', light: 'Light', heavy: 'Heavy', jump: 'Jump', dodge: 'Dodge', lock: 'Lock on', skills: 'Skills', use: 'X', talk: 'Talk, pick up', ultimate: 'Ultimate', jumpToo: 'Talk or jump', dash: 'Dash' };
