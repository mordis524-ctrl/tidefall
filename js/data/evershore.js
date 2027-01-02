// THE DEMO, "Evershore: Isles of Discovery" (switch `evershore`, address ?evershore; docs/EVERSHORE.md). Halfstorm from the pier to Hank's lit forge, in one piece, with heroes of its own.
// Every word and number of what joins the places together. Code: js/evershore/. What is in it: `IN` below. Pure, imports nothing.
export const DEMO = {
  param: 'evershore', key: 'tf_evershore_v1',          // its own drawer of heroes: the full game's heroes are never touched
  title: 'Evershore',
  first: 'newBellwake',                                // where a new hero arrives, and where whoever is lost comes back to
  nobody: 'Traveler',                                  // whoever gives no name
  cls: 'warrior',                                      // the only class: no class cards
  zones: {
    newBellwake: { name: 'Halfstorm', line: 'Half storm, half bloom.', icon: 'flower' },
    hoist: { name: 'Hoist', line: 'The village on ropes.', icon: 'anchor' },
    drownedKeep: { name: 'The Drowned Keep', line: 'He sets a table for thirty.', icon: 'anchor' },
  },
};
// Which switches it turns on (js/data/newLooks.js). The ones he was asked about have a line of their own: true = in the demo
export const IN = ['nearAll', 'packHits', 'newBellwake', 'villageRaid', 'hoist', 'hoistPieces', 'newKeep', 'abilityUnlocks', 'mistraluneNear' /* his finer body: he is 15 m tall now */];
export const ASKED = { flySlash: true, nellFace: true, townTalk: true /* Jan 1, 11:07 pm: his list for the night */, dayTwo: true, dayThree: true /* Jan 1, 11:07 pm: join all three days and turn them on */, bigTalk: true /* Jan 1, 7:52 pm: "100% better"; his go 7:56 pm */, moreMotions: true /* Jan 1, 6:16 pm */, waterMenus: true /* Jan 1, 6:15 pm: "Yes, turn them on. They look beautiful." */, townMotions: true /* Jan 1, 3:28 pm */, newWendell: true /* Jan 1, 1:48 pm */, openingFilm: true /* Jan 1, 12:31 am: "Turn it on" */, bossSigns: true, quietFoes: true, blueSpark: true, newChests: true /* Jan 1, 11:29 am: "turn all of it on ... one big demo" */, newScreens: true, stillWater: true, lowBlade: true, freeSounds: true, keepDress: true, keepCrew: true, tessAtGate: true /* Dec 29, 3:33 pm */, cleanFalls: true /* Dec 29, 5:58 pm */, homeStart: true /* Dec 30, 3:37 pm */,
  newOrren: true /* Dec 29, 11:24 pm: "put the new Orren in the demo" */,
  newCaptain: true, nolan: true, swordHold: true, softCliffs: true /* Dec 29, 5:41 pm: "turn everything on that we have waiting for approval" */,
  giantSwings: true, castLook: true, newFolk: true /* Dec 29, 11:07 pm: "go on all of those things" */,
  dashFeel: true /* Dec 30, 0:11 am: "All of it feels good. Please let it go live" */,
  nellCall: true /* Dec 31, 6:01 pm: "seems like a success for me" (docs/SOUL_CALL.md) */,
  tessSword: true /* Dec 31, 7:25 pm: "Yes, turn it on as is" (docs/EVERSHORE.md "Tess's sword") */,
  memories: true /* Dec 31, 7:30 pm: his go for three in the Keep (docs/MEMORIES.md) */,
  newNolan: true /* Jan 1, 12:58 pm: "Turn Nolan on" */,
  newMinnow: true /* Jan 1, 2:49 pm: "100% a yes" */,
  newOrison: true /* Jan 1: his go for the whole job, "turn it on in the game and the demo when he is finished" */,
  threeDays: true /* Jan 1, 3:24 pm: day one with the new script, his go. Before: &old=threeDays */ };          // the owner said yes to all of them, Dec 28 to 30

// ---------- Nolan's island comes first (switch `homeStart`, on since Dec 30, off with &old=homeStart; code: js/evershore/home.js) ----------
// place = how it stands among the demo's places while the switch is on. note = the line in the corner. boat = the stand-in at the big beach (meters, x east, z south; deg 0 = its bow points out to sea,
// lean = its bow lies lower, in the water), use = where one stands to take it. [10, 50] on that beach stays free for whoever washes up. It goes one way
// THE OPENING FILM (js/evershore/openingFilm.js, switch `openingFilm`). Seconds: hold = to skip, say = how long the line with the buttons stays, patience = when the film hangs; dark = milliseconds of black after it
export const OPENING_FILM = { file: 'assets/video/opening.mp4', hold: 1, say: 6, patience: 12, dark: 700,
  words: { paused: 'Paused', skip: { keys: 'Hold Space to skip', pad: 'Hold X to skip' }, pause: { keys: 'Esc to pause', pad: 'Menu button to pause' }, go: { keys: 'Esc to resume', pad: 'Menu button to resume' } } };
export const HOME = {
  id: 'homeIsland', place: { name: 'Home', line: 'The broken lighthouse.', icon: 'wheel' }, quest: 'evershore.home', note: 'There’s a boat down on the big beach.',
  boat: { file: 'assets/models/blender/redmoon/fishing_boat.glb', at: [8, 68.6], y: -.42, deg: 0, lean: 7, box: [2.5, 6] }, use: { at: [8, 64.6], far: 3.4, up: 1.2, text: 'Take the boat', zone: 'newBellwake', name: 'Halfstorm' },
};
// what stops the feet and the camera there, for the land's solids (js/zones/homeIsland.js)
export const boatSolids = ({ box: [w, d], at: [x, z], y, deg } = HOME.boat) => { const at = { x, z, yaw: deg * Math.PI / 180 }; return [{ ...at, w, d, top: y + 1.1 }, { ...at, w: w + .5, d: d + .5, slim: true }]; };

// ---------- the Keep's door on top of the cliff ----------
// step = the step of "The Night After" from which on it opens: Tess has told where Hank is
export const KEEPDOOR = { at: [-178, -134.8], far: 6.5, up: 1.8, zone: 'drownedKeep', quest: 'hoist.welcome', steps: ['keep', 'hank'], open: 'Go down into the Keep', shut: 'Try the door', said: 'It won’t move. Something down there is dripping.' };
export const OUTSIDE = { text: 'Go back outside', far: 3.2, up: 1.4 };          // up in the broken tower

// ---------- where a hero stands when he comes back ----------
// every = seconds between two looks, foes = nobody who fights nearer than this, clear = meters of free ground around him
export const STAND = { every: 1.5, foes: 16, clear: .6 };

// ---------- the line in the corner until the village is safe ----------
export const AHEAD = {
  name: 'Halfstorm', level: 4 /* the same as RAID.level in js/data/land/newvale/raid.js */, gate: [-166, 166], tale: 'An island you have never seen before.',
  look: 'Take a look around. A few fights out in the meadow won’t hurt.',
  village: 'There’s a village at the west end of the beach. Go see who lives there.',
  inside: 'The drawbridge is down. Cross it, go into the village, and talk to Ike. He’s by the big wheel.',          // after the fight nobody knew where to go (the owner, Dec 29)
  tess: 'Tess is standing by the drawbridge. Go see if she’s okay.', door: [-203.4, 146.1],          // door = the far end of the drawbridge (`door` in js/land/newvale/raid/index.js)
  star: { at: [-186, 150], up: 5.2, grow: 2.5, from: 7 },          // the story's own star hangs in the open gate until he goes in: seen from the whole beach, gone when he stands under it (meters)
  memory: 'You stood on the beach that night, and the street came down.',
};
// ---------- Tess by the drawbridge, from the end of the fight until he goes in (switch `tessAtGate`, on in the demo since Dec 29, his yes) ----------
// at = gate meters, a few steps out on the sand: right at the gate the posts stood in front of the camera while she talks. She doesn't know yet that they took her father
export const TESS = {
  at: [5, 9],
  scene: ['That thing had a rope on me and I couldn’t get it off. You got there just in time, so thank you. I’m Tess, my dad’s the blacksmith here.',
    'You should go inside, because everybody’s going to want to meet you. Just cross the drawbridge and find Ike. He’s the loud guy standing by the big wheel.',
    'I’ll be there in a minute. I haven’t seen my dad since this whole thing started, and I want to make sure he’s okay.'],
  after: 'Go on in, Ike’s right by the big wheel. I’m going to keep looking for my dad.',
};

// ---------- the end ----------
// wait = seconds after Hank's last words, so the big moment of the story is over first
export const END = {
  quest: 'hoist.welcome', out: 'home', wait: 6.5, small: 'Evershore: Isles of Discovery', title: 'Thank you for playing',
  lines: ['Hank is home, the forge is lit, and that’s the end of the demo.', 'There are a lot more islands out there, and I’m still building them. I’d love to hear what you liked and what you didn’t.'],
  stay: 'Keep walking around', leave: 'Back to the title',
};
