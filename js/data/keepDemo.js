// THE SMALL DEMO (the owner, Jan 2, 2027): only the Drowned Keep with its two bosses, no people, no story. Its own address: ?keepdemo (docs/KEEPDEMO.md).
// Every word and number of it. Code: js/keepDemo/. It stands on the switches of `evershore` and takes out what is in `OFF`. Pure, imports nothing.
export const KEEP_DEMO = {
  param: 'keepdemo', save: 'tf_keepdemo_v1', zone: 'drownedKeep', level: 6, potions: 3,
  sword: { name: 'Levy', rar: 'common', level: 3 },          // the plain one he starts with. The Captain's Carving Knife has to feel much better
  gifts: { captain: 16, tollkeeper: 24 },          // how strong the swords are that the bosses drop (item level). Much better than in the big game, on purpose: one has to feel it at once
  facebook: '',          // the page of the game. Empty = no button
  questions: 'https://tally.so/r/RWL69p',          // "After You Play"
};
// what the big demo has and this one doesn't
export const OFF = ['newBellwake', 'villageRaid', 'hoist', 'hoistPieces', 'abilityUnlocks' /* every skill from the first step */, 'mistraluneNear', 'townTalk', 'threeDays', 'dayTwo', 'dayThree', 'bigTalk', 'moreMotions', 'townMotions', 'openingFilm', 'tessAtGate', 'tessSword', 'homeStart', 'newOrren', 'giantSwings', 'nellCall', 'nellFace', 'memories', 'butterflyFriend', 'bossStories', 'wanderers'];

// ---------- who waits in the halls: more of them, and more the deeper he comes. The same words as CREW in js/data/dungeons/newKeep.js ----------
const boys = (count, plus, more) => ({ count, mix: { tableBoy: 1 }, ...(plus && { plus }), ...more });
export const HALLS = {
  toll: [[boys(4), boys(4, { cook: 1 })], [boys(4), boys(3, { harpooner: 1, cook: 1 })]],
  drying: 6,          // boys between the coats
  lock: [[boys(3, { harpooner: 1 }), boys(3, { cook: 1, harpooner: 1 }), boys(4, { harpooner: 2 })], [boys(4, { cook: 1 }), boys(3, { harpooner: 2 }), boys(3, { cook: 2 })]],
  cellar: 5,
  ropes: [[boys(5, { harpooner: 1 }), boys(4, { cook: 2, harpooner: 1 }), boys(4, { hauler: 1, harpooner: 1 }, { elites: 1, eliteMix: { tableBoy: 1 } }), boys(4, { hauler: 2 })],
    [boys(4, { cook: 1, harpooner: 1 }), boys(5, { harpooner: 2 }), boys(3, { hauler: 1, cook: 1, harpooner: 1 }, { elites: 1, eliteMix: { harpooner: 1 } }), boys(4, { hauler: 2 })]],
};
// the three secrets. sword = a row of FIRST_SWORDS (js/data/firstSwords.js)
export const SECRETS = { nook: { potions: 2 }, behind: { potions: 2 }, crypt: { potions: 1, sword: 'chest:falls', level: 18 } };
// a potion falls out of a boss whenever his fight changes. by = seconds after the change
export const PHASE_POTION = { by: 1.2, far: 2.6 };

// ---------- the lights that show the way ----------
// every = meters between two of them, from, to = how far ahead of him they burn, up = meters over the floor, hide = in a fight they go out
export const LIGHTS = { count: 9, every: 3.6, from: 4, to: 30, up: 1.2, size: .15, glow: 2.4, color: '#ffa52e', core: '#fff6d8' };
// the line in the corner. Rooms in the order he needs them
export const GOALS = [
  ['toll', 'Head down the stairs to the first room.', 'Beat everyone in this room.'],
  ['lock', 'Keep going down. Clear the Lock.', 'Beat everyone in this room.'],
  ['table', 'The Captain is one floor down. Find his door.', 'Beat the Drowned Captain.'],
  ['ropes', 'Head all the way down to the bottom.', 'Beat everyone down here.'],
  ['end', 'The last door is open. Get ready.', 'Beat the Tollkeeper.'],
];

// ---------- the card at the start ----------
export const START = {
  title: 'The Drowned Keep', text: 'Fight your way to the bottom. Two bosses are waiting for you.', list: 'Your controls',
  pad: 'Playing with a controller? Press any button on it to see its buttons here.',          // gone as soon as one is in use
  words: [['Talk, pick up, open', 'Pick up, open doors'], ['Next enemy while locked on', 'Switch to another enemy'], ['Move the mouse quickly', 'Flick the mouse']],          // shorter on this card
  go: 'Have fun!', more: 'Controls again any time: open the pause menu.', again: 'Start over', back: 'Welcome back. You’re right where you left off.',
};
export const SWORD_NOTE = { bag: 'New sword! Open your Bag and equip it.' };
// ---------- the end ----------
// wait = seconds after the Tollkeeper is gone, so one can see his sword and pick it up
export const END = {
  wait: 14, small: 'Evershore: Isles of Discovery', title: 'Thanks for playing!',
  lines: ['You made it through the Drowned Keep, and that’s the end of this demo.', 'There’s a whole world of islands around it, and I’m still building them. I’d love to know what you liked and what you didn’t.'],
  time: 'You finished in {time} and fell {falls}.', never: 'You finished in {time} without falling once.', once: '1 time', times: '{n} times',
  ask: 'Answer a few quick questions', page: 'Follow the game on Facebook', again: 'Play again', stay: 'Keep walking around',
};
export const LINES = [
  'A glowing mark on the ground means something is about to land there. Get out of it.',
  'You can dash right through most attacks.',
  'Watch what they do right before they hit. That’s when you move.',
  'Bosses drop a potion when the fight changes. Go grab it.',
  'If a boss beats you, you start again right at his door.',
  'There are three hidden rooms in the Keep.',
];
