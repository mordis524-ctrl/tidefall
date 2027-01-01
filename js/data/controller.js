// CONTROLLER (switch `controller`, Dec 24): what every button does, in a fight and in menus, and every number of the feel.
// The rules that read this: js/controls/pad*.js. The game side: js/game/pad.js. The pictures: js/ui/padIcons.js.
// Buttons go by where they sit, never by a brand's letters: south, east, west, north are the four under the right thumb.

// The browser's "standard" layout: which number is which button. Works for nearly every controller sold today.
export const BUTTONS = { south: 0, east: 1, west: 2, north: 3, l1: 4, r1: 5, l2: 6, r2: 7, select: 8, start: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 };
export const PRESSED = .5;           // how far a trigger goes down before it counts

export const STICK = {
  dead: .24,                         // under this a stick is at rest (old controllers never stand quite still)
  wake: .45,                         // a stick has to go this far before the screen changes over to the controller
  menu: .55,                         // in menus: this far = one step
  first: .34, again: .105,           // in menus: held this many seconds before it repeats, and then every so many seconds
  scroll: 1150,                      // right stick in menus, pixels a second
  turn: 420,                         // right stick over the hero's window: how fast he turns, pixels of a drag a second
  mapPan: 780,                       // left stick on the map, pixels a second
};

// ---------- in the world ----------
export const PLAY = {
  south: 'attack',                   // attack, and with nobody to fight close by: talk, pick up, open
  east: 'dodge', west: 'Q', north: 'W', r1: 'E', r2: 'R',
  l1: 'potion', l2: 'dodge',         // dodge sits under a finger too, so the thumb can keep attacking
  start: 'pause', select: 'map', up: 'bag', down: 'journal', left: 'favor1', right: 'favor2', l3: 'zoom', r3: 'point',
};
// Which button's picture stands for an ability slot, the potion and the rest (first in the list = the one shown)
export const SHOWN = { Q: 'west', W: 'north', E: 'r1', R: 'r2', S: 'east', P: 'l1', use: 'south', bag: 'up', map: 'select', journal: 'down', pause: 'start', favor1: 'left', favor2: 'right' };

export const AIM = {
  range: 13,                         // nobody farther away than this is chosen by himself, in meters
  drop: 16,                          // the chosen one is let go beyond this
  cone: 70,                          // who he is facing: degrees to each side that count fully against the others
  near: 3.2,                         // this close, facing matters less: whoever stands next to him can be hit at once
  side: 1.5,                         // how much standing off to the side counts, against standing far away
  keep: .22,                         // the chosen one stays chosen unless somebody else is better by this much
  flick: .6,                         // right stick: this far = choose
  hold: .28,                         // held this long, it chooses whoever stands in that direction from the hero
  lock: 4,                           // somebody chosen with the right stick stays chosen this many seconds after the last attack
  chase: 8,                          // attack held, left stick at rest: he walks up to somebody this far away
  ahead: 6,                          // nobody there: abilities go this many meters ahead of him
  away: 100,                         // jumps and blinks: with the left stick this many degrees off the chosen enemy, they follow the stick
};
export const MOVES = ['leapImpact', 'blinkImpact'];   // abilities that carry the hero somewhere

export const USE = { reach: 2.7, quiet: 5.5 };         // how close something has to be, and how far away every enemy

export const RUMBLE = {                                // strong = the heavy motor, weak = the light one, ms = how long
  hurt: { strong: .55, weak: .35, ms: 170, from: .02 },   // from = share of his health a hit takes before it is felt
  heavy: { strong: .4, weak: .5, ms: 130, from: .22 },    // from = how hard the picture shakes
  down: { strong: .9, weak: .6, ms: 420 },
  try: { strong: .5, weak: .5, ms: 220 },
};

// The mark under the chosen enemy
export const MARK = { color: '#ffc02e', locked: '#4ff0e0', opacity: .95, height: .07, turn: .5 };

// ---------- in menus ----------
// Every window a controller can walk through. The one lying on top is used. at = where it starts, back = what the back button clicks
// (nothing = the Esc key), tabs = what the bumpers switch, tabs2 = the triggers, north = what the upper button clicks, stay = there is no way back out of it,
// soft = the world goes on around it.
export const WINDOWS = [
  { root: '#padBoard' },
  { root: '#load.go', gate: true },
  { root: '#report.on', at: '.rpAsk, textarea, button' },
  { root: '#evoScreen.on' },
  { root: '#tfAtlas[open]', map: true, at: '.chartList button:not(:disabled), .chartHere', tabs: 'nav button' },
  { root: '#treasure[open]', at: '.relic, footer button:not([hidden])', back: '[data-bag]', north: '[data-all]:not([hidden])' },
  { root: '#qBook[open]', at: '.qList button', tabs: '.qTabs button' },
  { root: 'dialog[open]', at: 'input, button' },
  { root: '#hatch.on', at: '#hEquip, button', stay: true },
  { root: '#petBattle', at: '.pbGrand, .pbMove:not(:disabled), .pbWho button, .pbRow button', back: '.pbStop', tap: true },
  { root: '.ringWin', at: 'button.main, .who:not(:disabled), .card', back: '.close', tabs: '.tabs button' },
  { root: '#evershoreEnd', at: 'button.main' },
  { root: '#demoEnd', at: 'button.main', back: 'button:not(.main)' },
  { root: '#favorPage', at: '.fvCard button', back: '.fvClose' },
  { root: '#fair:not([hidden])', at: '.body button', back: '.close' },
  { root: '#coopLobby', at: '#coHost, button', back: '#coBack' },
  { root: 'html.qTalking #qTalk', talk: true, at: ':is(.qAnswer,.tkAnswer)', north: '.tkTry'/* NEWTALK: the other sound, only on the test links */, quiet: '.newTalk'/* makes its own one sound, nothing else is heard there */ },
  { root: '#coop .coCard:not([hidden])', at: 'button' },
  { root: '#readyAsk.on', at: '.rdYes:not([hidden]), .rdNo' },
  { root: '#travelPanel.on', at: '.travelCard:not(:disabled)' },
  { root: '#classMaster.on', at: '.cmCard button.go, .cmCard button, .cmClose' },
  { root: '#stonecutter.on', at: '.cutPouch .slot.stone' },
  { root: '#smith.on, #gambler.on', at: '.slot, .cut.go, .cut', tabs: '.smithTabs button, [role=tab]' },
  { root: '#title.on', stay: true, at: '#tContinue, #tNew' },
  { root: '#classPick.on', at: '#cClass button' },
  { root: '#create.on', at: '#cName', turn: '#create' },
  { root: '#select.on', at: '.hero .go, #sNew' },
  { root: '#pause.on', at: '#pResume' },
  { root: '#settings.on', at: '#volR' },
  { root: '#confirm.on', at: '#cfNo' },
  { root: '.screen.on:not(.hubPage)' },
  { root: '#inv.open', at: '#bag .slot:not(.empty), #inv[data-page=stones] #pouch .slot, #weaponCard .slot, .hubPage .stNode, .hubPage button', tabs: '#hubTabs button', tabs2: '#packTabs button, .hubPage [data-tab]', turn: '#heroWin' },
  { root: '.opCard', stay: true },
  { root: '#win', stay: true, shown: 'grid', at: '#winGo' },
  { root: '#dead', stay: true, shown: 'grid', at: '#again' },
  // these stand on the fight screen; the game goes on
  { root: 'section[aria-label="Bellwake conversation"]:not([hidden])', soft: true },
  { root: '#towerBelt:not([hidden])', soft: true },
];
// What can be walked to
export const REACHABLE = 'button, input, select, textarea, a[href], summary, [role=button], .stNode, .coffer';

// What the buttons do on some things. go = confirm, other = the left button of the four, lift = the upper one (pick it up and carry it).
// A plain thing is clicked. double and right are the mouse's double-click and right-click; carry ends on a place that takes it (js/ui/drag.js).
export const ITEMS = [
  { on: '#bag .slot.inHand', go: 'none', other: 'takeOff', say: { other: 'Take off' } },          // STILL WATER: the weapon in his hand is the first one in the Bag
  { on: '#bag.picking .slot.fits', go: 'click', say: { go: 'Left hand' } }, { on: '#bag.picking .slot:not(.empty)', go: 'click', say: { go: 'Too big' } },
  { on: '#bag .slot[data-left]', go: 'double', other: 'right', lift: 'leftHand', say: { go: 'Equip', other: 'Drop', lift: 'Left hand' } },
  { on: '.lSlot.empty', go: 'click', say: { go: 'Choose a weapon' } }, { on: '.lSlot', go: 'click', other: 'takeOff', say: { go: 'Choose another', other: 'Take off' } },
  { on: '#bag .slot:not(.empty)', go: 'double', other: 'right', say: { go: 'Equip', other: 'Drop' } },
  { on: '.pouch .slot.stone:not(.bench *):not(.offer *)', go: 'double', lift: 'carry', say: { go: 'Set in your weapon', lift: 'Choose a socket' } },
  { on: '.weaponCard .socket.full', go: 'double', lift: 'carry', say: { go: 'Take out' } },
  { on: '.weaponCard .socket:not(.full)', go: 'none', say: {} },
  { on: '#weaponCard .wSlot:not(.empty)', go: 'none', other: 'takeOff', say: { other: 'Take off' } },
  { on: '.stNode', go: 'double', other: 'right', say: { go: 'Learn', other: 'Take back' } },
  { on: 'button.hold', go: 'hold', say: { go: 'Hold' } },
  { on: '.evoStop', go: 'none', say: {} },   // only the back button stops an evolution: a second press of the choice must not
  { on: 'input[type=range]', go: 'none', say: { side: 'Change' } },
  { on: 'select', go: 'none', say: { side: 'Change' } },
  { on: 'input[type=text], input:not([type]), textarea', go: 'write', say: { go: 'Write' } },
  { on: '#favorPage .fvCard button', go: 'click', say: { go: 'Choose' } },
];

// ---------- the letter board ----------
export const BOARD = {
  rows: ['abcdefghij', 'klmnopqrst', "uvwxyz'-. "], digits: '1234567890',
  names: '#cName, .opName input, #coName',            // here it can think of a name too
  surprise: ['Bramble', 'Fenwick', 'Isolde', 'Corin', 'Marlow', 'Wren', 'Tamsin', 'Oswin', 'Juniper', 'Percival', 'Sable', 'Rowan', 'Elspeth', 'Dorian', 'Linnet', 'Alaric',
    'Hazel', 'Cassian', 'Briar', 'Leofric', 'Maren', 'Thistle', 'Gideon', 'Saffron', 'Orla', 'Bastian', 'Clementine', 'Hollis', 'Vesper', 'Tobias', 'Merrin', 'Ansel'],
};

// ---------- words ----------
// {name} = a button's picture
export const WORDS = {
  legend: { go: 'Choose', back: 'Back', tabs: 'Page', tabs2: 'List', scroll: 'Scroll', done: 'Done', space: 'Space', erase: 'Erase', here: 'Put it here', cancel: 'Never mind', next: 'Go on', zoom: 'Closer', move: 'Look around' },
  use: { loot: 'Pick up {what}', talk: 'Talk to {what}', chest: 'Open the chest', boat: 'Talk to {what}', find: 'Try it', raise: 'Help {what} up', treasure: 'Open your treasure' },
  lost: 'Your controller went quiet. The game waits for you.',
  lostTogether: 'Your controller went quiet. Mouse and keyboard still work.',
  sound: 'Your browser starts the sound with a mouse click or a key.',
  full: 'Your browser wants a mouse click or a key for full screen.',
  gate: 'Press a button to begin', skip: 'Press any button to skip',
  board: { title: 'Write it down', name: 'What’s your name?', space: 'Space', erase: 'Erase', big: 'Big letters', small: 'Small letters', surprise: 'Surprise me', done: 'Done' },
  settings: { title: 'Controller', on: 'Rumble: on', off: 'Rumble: off', list: 'With a controller', signs: 'Button signs', kinds: { auto: 'By itself', ps: 'PlayStation', xbox: 'Xbox' } },
};

// The Controls list in Settings while a controller is in use. [what, buttons]; when = only once that exists for this hero
export const HELP = [
  ['Move', '{stickL}'], ['Attack, talk, pick up', '{south}'], ['Choose another enemy', '{stickR}'], ['Your abilities', '{west} {north} {r1} {r2}'],
  ['Dodge', '{east} or {l2}'], ['Potion', '{l1}'], ['Bag and gear', '{up}'], ['Map', '{select}'], ['Pause', '{start}'], ['Closer or farther', '{l3}'],
  ['Journal', '{down}', 'Journal'], ['Call someone who owes you one', '{left} {right}', 'Call someone who owes you one'],
  ['Point at something', '{r3}', 'coop'], ['Let go of an enemy', '{r3}', 'alone'],
  ['In menus: choose, back', '{south} {east}'], ['In menus: change the page', '{l1} {r1} {l2} {r2}'],
];

// Words on the screen that name a key, and what stands there while a controller is in use. find = the part that changes (missing = all of it)
export const SWAPS = [
  { on: '#aQ small', icon: 'west' }, { on: '#aW small', icon: 'north' }, { on: '#aE small', icon: 'r1' }, { on: '#aR small', icon: 'r2' }, { on: '#aS small', icon: 'east' }, { on: '#aP small', icon: 'l1' },
  { on: '#bagBtn kbd', to: '{up}' }, { on: '#bagBtn', find: /I$/, to: '{up}' },
  { on: '#tfMini button kbd', to: '{select}' },
  { on: '#hubTabs kbd', to: '' },
  { on: '#doorAsk i', to: '{south}' },
  { on: '#treasure footer button', find: / · Space$/, to: ' {north}' },
  { on: '#tfAtlas .chartClose', find: / Esc$/, to: ' {east}' },
  { on: '#tfAtlas footer span:first-child', find: /Drag to pan · Scroll to zoom/, to: '{stickL} looks around, {l2} {r2} zoom' },
  { on: '#tfAtlas footer span:last-child', to: '{select} or {east} Close map', whole: true },
  { on: '#bossScene .skip span', to: 'Hold {south} to skip' }, { on: '.ldGo', to: 'Press a button to begin' },
  { on: '#aFavor small', to: '{left}' }, { on: '#aFavor2 small', to: '{right}' },
  { on: '#tip .t', find: /Double-click: right hand\. Shift \+ double-click: left hand\./, to: '{south} right hand, {north} left hand' },
  { on: '.lhand small', find: /^Empty\. Click, then pick a weapon\.$/, to: 'Empty. {south}, then pick a weapon.' },
  { on: '#toast', find: /Open your Bag and click the left hand\./, to: 'Open your Bag with {up} and choose the left hand.' },
  { on: '#tip .t', find: /Drag it onto a socket, or double-click, to set it in your weapon/, to: '{south} sets it in your weapon, {north} carries it to a socket' },
  { on: '#tip .t', find: /Drag it to your pouch, or double-click, to take it out/, to: '{south} takes it out' },
  { on: '.stBubble .stHow', find: /Double-click to/, to: '{south} to' }, { on: '.stBubble .stHow', find: /Right-click to/, to: '{west} to' },
  { on: '.fvOffer kbd', find: /^C$/, to: '{left}' }, { on: '.fvOffer kbd', find: /^V$/, to: '{right}' },
  { on: '.opHint', find: /^Click the wreck$/, to: '{south} Look at the wreck' }, { on: '.opHint', find: /^Click the tide pool$/, to: '{south} Look into the tide pool' }, { on: '.opHint', find: /^Click the crab to attack$/, to: 'Hold {south} to attack the crab' },
  { on: '#hatch .petNote', find: /^Tap the egg to hatch it$/, to: '{south} hatches the egg' },
  { on: '.dragHint', to: '{stickR} turns your hero' },
];
