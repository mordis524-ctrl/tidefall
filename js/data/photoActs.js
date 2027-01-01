// PHOTO MODE, enemy attacks (js/photo/acts/, docs/PHOTO.md): numbers, words and nicer names. WHAT an enemy can do is never written here: it is read from his own brain and his own data, so a new
// enemy shows up by himself. A name that is missing here is made out of the word his data uses ("lunge" -> "Lunge").
export const ACT = {
  aim: 6,                                 // meters in front of him the attack goes, until the owner picks a spot
  tail: 1.3, gap: .45,                    // seconds an attack is still "on" after he is done (dust, water), and the pause before it plays again
  walk: 3.6,                              // seconds he walks
  settle: 1.25,                           // seconds a boss needs to stand ready after he was put back to his place (pillars rise, phase lights)
  slow: [1, .5, .25, .1],                 // the speeds. The key goes from one to the next
  step: 1 / 30, sim: 1 / 60,              // seconds of one small step, and of the hidden steps that run up to a moment
  probe: [.5, 24, .5],                    // from, to, every: meters at which an enemy's brain is asked "what would you do now?"
};
export const ORBIT = { near: .7, far: 90, speed: 70, ease: 7, move: 1.1, start: 2.6, most: 30 };          // nearest and farthest (times his height · meters), degrees a second with A and D, how softly, W and S (share of the distance a second), first distance (times his height) if he is farther away than `most` meters
export const KEYS = { again: 'KeyG', repeat: 'KeyT', slow: 'KeyX', back: 'Comma', on: 'Period', free: 'KeyL' };
export const SAY = {
  hint: 'Click an enemy to see his attacks', aim: 'Click the ground: attacks go there', attacks: 'Attacks', more: 'Also', stage: 'Fight stage', repeat: 'Repeat', again: 'Play again', freeze: 'Freeze', go: 'Go on', back: 'Step back', on: 'Step on', free: 'Let go of him',
  room: 'only in his own room', far: 'Jump to his room first', run: 'playing', speed: s => s === 1 ? 'Normal' : s * 100 + '%', none: 'No attacks of his own', wait: 'One moment…',
  roar: 'Roar', enter: 'Entrance', walk: 'Walk', die: 'Death', rush: ' (second half of the fight)', shot: 'Shot', hit: 'Hit',
  keys: [['Circle him', 'Drag, or A D'], ['Closer, farther', 'W S'], ['Higher, lower', 'E Q'], ['Move him in the picture', 'Right button, drag'], ['Zoom, normal', 'Wheel, R'], ['Play again', 'G'], ['Repeat', 'T'], ['Slow motion', 'X'], ['Freeze', 'F'], ['Step back, on', ', and .'], ['Picture, shape', 'F9, 1 2 3'], ['Let go', 'L'], ['Hide all this', 'H']],
};
// ---------- names ----------
// enemy or boss -> move (the word of his brain or his kit) -> what the button says. null = not an attack, leave it out
export const NAMES = {
  any: { back: null, dig: 'Digs himself in', seek: null, cough: null, bald: null, caught: null },
  pincher: { wind: 'Snip' }, gullet: { wind: 'Spits a stone', peck: 'Peck' }, rammer: { wind: 'Charge', butt: 'Headbutt' }, snatcher: { wind: 'Two quick cuts' }, rotjaw: { wind: 'Lunge' }, cur: { wind: 'Leap', bite: 'Double bite' },
  tableBoy: { wind: 'Fork dart' }, cook: { wind: 'Cleaver swing' }, harpooner: { wind: 'Harpoon throw', jabUp: 'Jab' }, hauler: { wind: 'Ground slam' },
  blowball: { wind: 'Big breath', bump: 'Bump' }, twolip: { wind: 'Long bite' }, looseKite: { wind: 'Dive' }, haymaker: { one: 'One, two, and the big one' },
  clockmane: { Q: 'Swat', W: 'Pounce', E: 'Big Breath', R: 'Roar (rings)', T: 'Tail', D: 'Stampede', hour: 'The Hour', seed: 'Goes to seed', bald: 'Loses his hair', tired: 'Out of breath' },
  pickmenot: { Q: 'Drums its fingers', W: 'The Hold', E: 'Root Whip', S: 'Thorns', P: 'Black pollen', R: 'Bloom', shriek: 'Shriek' },
  captain: { cloth: 'Tablecloth Pull', swing: 'Chain Swing', silver: 'Silverware', dark: 'Lights Out', thirty: 'The Thirty', sweep: 'Anchor sweep', chop: 'Anchor chop' },
  tollkeeper: { clang: 'Hits a column, his bell stuns him', tug: 'Chain caught on a column', whirl: 'Whirl', cross: 'Cross' },
  orren: { echo: 'Last Light and its echo', dawn: 'His cage opens' },
};
// the new Captain's own attacks took the place of these three (js/boss/captainOwn.js, KIND)
export const REPLACED = { captain: { when: 'cloth', gone: ['W', 'E', 'R'] } };
// what needs the boss's own room (pillars, stones, a floor of a certain size), and how many seconds it goes on after he himself is done
export const ROOM = { captain: ['Q', 'W', 'E', 'R', 'cloth', 'swing', 'silver', 'dark', 'thirty', 'enter', 'die'], tollkeeper: ['W', 'E', 'R', 'clang', 'tug', 'enter', 'die'], orren: ['E', 'R', 'enter', 'die'], clockmane: ['hour'] };
export const TAIL = { captain: { cloth: 4.5, silver: 1.8, thirty: 4.2, swing: 1.5, dark: 1.5, W: 6, R: 3 }, tollkeeper: { W: 9.5, Q: 2.4, R: 2 }, orren: { Q: 2, W: 3, E: 1.6, R: 2, echo: 5 }, pickmenot: { P: 8 } };
// a move of a land's giant that only looks right when he is in a certain state
export const BEFORE = { clockmane: { D: G => { G.phase = 3; G.setMane('bald', true); }, bald: G => G.setMane('white', true), hour: G => { G.setMane('white', true); G.display(); }, any: G => G.setMane('gold', true) } };
// ---------- the Drowned Keep: who stands where (js/photo/keep.js). The kinds come from the rooms' own waves ----------
export const KEEP = { near: 46, high: 20, gone: 70, each: 2, most: 6, apart: 3, bossNear: 60, captain: [0, 1.5], table: { from: [1.6, 4.1, 4.4], to: [8.1, 2.7, 8] } };          // rooms this close to the camera are filled (meters away, up and down), and emptied · how many of each kind, and in all · meters between them · from how far a boss stands there · where the Captain stands for his attacks, clear of his table · table = the view of him in his chair (true heights)
export const HOME = { captain: 'drownedKeep', tollkeeper: 'drownedKeep', orren: 'newBellwake' };          // the land with the boss's own room. Somebody who isn't here needs none
