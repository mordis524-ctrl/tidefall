// OPEN CAMERA (switch `openCamera`, off): every number, key and word of the test with a camera behind the hero. Notes: docs/OPEN_CAMERA.md.
// Code: js/openCamera/. Nothing here loads while the switch is off. Angles in degrees, lengths in meters, times in seconds.

import { NEW } from './newLooks.js';
import { BUTTONS as NELL } from './nellCall.js';          // NELLCALL

export const WHERE = { zone: 'bloomland', cls: 'warrior' };          // the test: this land and this hero only, alone

// the same camera inside the new Drowned Keep (switch `openKeep`, js/openCamera/keep.js)
export const KEEP = {
  zone: 'drownedKeep', cell: .25,       // the map of its walls: one number every quarter meter
  post: 3.7, tree: [-9.8, 4.1, -12.3, 2.9],      // the camera never stands in a post lower than this, nor in the top of the tree [x, y, z, r]
  yard: 5.1, yardThick: 2.4,            // the Captain's yard: so high its walls count, so deep
  thick: 2.2,                           // behind the wall of a room nothing exists for the camera, this many meters deep
  far: 24, farMore: 7, foes: 46,        // small things farther than `far` + `farMore` times their own size are not drawn, enemies beyond `foes`
  sea: -.75,                            // the camera never dives
  roof: { drying: 5.3, chapel: 8.2, crypt: 4.9, pocket: 4.5 },      // rooms with something overhead: the camera stays below, meters above their floor (js/kit/keepNear.js builds it)
  rig: { lift: 26, boss: 1.16, wide: [6.5, 17], closer: 9, fast: 16, leadMore: .8, feel: [[8, .7], [18, 1.6], [30, 2.8], [45, 4.2]], turning: [[.06, .2], [.12, .6], [.2, 1.2], [.3, 2.2]] },      // boss = so much farther back while he is locked on to a boss · wide = [closer than this, so many degrees more]: with a wall in his back he still stands small in the picture · turning = [seconds ahead while the view turns, the same] · fast = never faster than this, meters a second · lift = it may rise only a little: in a room it comes closer instead · closer = how quickly · feel = [degrees aside, how much longer than the way to the wall there it may be]
};
// the new Drowned Keep (switch `newKeep`, js/openCamera/deepKeep.js): rig = what differs from KEEP.rig · doors = a room behind this many doors and passages isn't drawn
export const DEEP = { doors: 4, post: 5.4 /* so high the columns of a boss reach for the camera */, rig: {} };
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
  trunkOut: 22, trunkBack: 9, trunkAhead: 1.6,           // around the trunk of a tree (js/openCamera/aroundTrunks.js): how quickly it is beside it, and back where it belongs · it begins so many meters before
  hands: .45,                           // this long after his hand moved the view, the camera has no ideas of its own about up and down
};

// He dashed past somebody big who now covers him: the view swings around by itself until he can be seen (js/openCamera/aside.js)
export const ASIDE = {
  half: .7, least: .85, air: .35,       // half an enemy's width = its size times this (or `half` in its own row, in meters) · narrower ones than this never count · so much air beside it
  eye: 1.1,                             // whoever is lower than the line from here on him to the camera doesn't cover him
  most: 190, gain: 900, soft: 7, slow: 24,      // degrees a second at most · how fast it gets going · the last part is slow: so many times the degrees still to go, never under `slow`
  seconds: 1.3, hand: 3,                // after this it stops, wherever it is · his own hand turned the view by more than this many degrees: it stops at once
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
export const KEYS = { Mouse0: 'light', Mouse1: 'lock', KeyX: 'use', Space: 'jump', KeyQ: 'Q', KeyF: 'W', KeyE: 'E', KeyR: 'R', Digit2: 'potion', ShiftLeft: 'dodge' };
export const KEY_WORDS = { Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse 4', Mouse4: 'Mouse 5', Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Right Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\' };
export const KEEP_KEYS = /^(Key[WASDIMJ]|Arrow|Tab|Escape|F\d|Meta|Enter|Alt|Control)/;          // running, the windows and the browser need these
export const BUTTONS_SAVED = 'tf_open_buttons2';          // 2: the layout of Dec 25, 7:30 pm. Older choices don't fit it any more
// [what, its name, 'pad' = only a controller has it]
export const ACTIONS = [['light', 'Attack'], ['Q', ''], ['W', ''], ['E', ''], ['R', ''], ['dodge', 'Dash'], ['potion', 'Potion'], ['use', 'Talk, pick up, open'], ['jump', 'Jump'], ['lock', 'Lock on to an enemy'], ['more', 'Hold for more abilities', 'pad'], ['zoom', 'Camera distance', 'pad']];
export const SCHEME = {
  name: 'Open camera', labels: { Q: 'Q', W: 'F', E: 'E', R: 'R', S: 'Shift' }, abilities: {}, cursorReachM: 5, clickSpotM: 1.6,
  help: [],          // buttons.js writes it
};
// ---------- the controller ----------
// The owner's own layout (Dec 25, 7:33 pm, PlayStation words): Square hits, X does everything one can touch and jumps where there is nothing, Circle dashes,
// Triangle = his favorite ability, R1 = potion, R2 = the ultimate, and with L2 held Triangle and Circle are the other two abilities. 'more+north' = the button that
// is called `more` is held and north is pressed. Everything else works as always while it is held. L2 with X or Square is free for later, so are L1 and the cross
// to the right.
export const PAD = { west: 'light', south: 'use', east: 'dodge', north: 'Q', r1: 'potion', r2: 'R', l2: 'more', 'more+north': 'W', 'more+east': 'E', l3: 'zoom', r3: 'lock', start: 'pause', select: 'map', up: 'bag', down: 'journal' };
export const TRIGGER = { r2: [.45, .2], l2: [.25, .15] };          // a trigger counts from this far down, and is let go under that. R2 a bit deeper: nobody wants to lose the ultimate to a tight grip
export const WORDS = { title: 'Camera', click: 'Click to look around', light: 'Attack', more: 'Hold: more abilities', jump: 'Jump', dodge: 'Dodge', lock: 'Lock on', skills: 'Skills', use: 'X', talk: 'Talk, pick up', ultimate: 'Ultimate', jumpToo: 'Talk or jump', dash: 'Dash' };

// ---------- SCREENS (switch `newScreens`) ----------
// F and L1 stay free for the blue butterfly, so the second ability moves to the right mouse button. One more button brings the whole screen back while exploring
if (NEW.newScreens) { delete KEYS.KeyF; KEYS.Mouse2 = 'W'; KEYS.KeyH = 'show'; PAD.right = 'show'; SCHEME.labels.W = 'Right click'; ACTIONS.push(['show', 'Show the whole screen']); }
// ---------- NELLCALL (switch `nellCall`): L1 and left on the cross were free ----------
if (NEW.nellCall && !NEW.soulDemo) { Object.assign(PAD, NELL.pad); Object.assign(KEYS, NELL.keys); ACTIONS.push(...NELL.actions); }
// ---------- SOULDEMO (switch `soulDemo`): the owner's buttons for the two souls (js/data/soulDemo.js), only in that test ----------
if (NEW.soulDemo) { const S = await import('./soulDemo.js'), fill = (to, from) => { for (const k in to) delete to[k]; Object.assign(to, from); }; fill(KEYS, S.KEYS); fill(PAD, S.PAD); ACTIONS.splice(0, 99, ...S.ACTIONS); Object.assign(TRIGGER, { l2: [.35, .18], r2: [.35, .18] }); }
