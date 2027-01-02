// DAY TWO ON NOLAN'S ISLAND (switch `dayTwo`, docs/NORTHLAND.md "Day two"): every word, step, place and number. The owner's approved lines, word for word (scene 6, Jan 1, 2027). Nobody changes or adds one without his yes.
// Code: js/evershore/dayTwo/. The crab fight in the middle of it: js/data/rockCrab.js. Meters: x east, z south. Pure, imports nothing.
export const DAY2 = { id: 'evershore.dayTwo', over: 'dayTwo.over' };
// ---------- the line in the corner. None while they talk or fight: the crab fight has "Get down to the raft" at the top of the picture ----------
export const UP = 'Head back up to the lighthouse.';
// where he stands at the end of the walk: the top of the way up from the raft beach. near = meters
export const WALK = { to: [37.6, -20], near: 4.2 };
export const QUEST = {
  id: DAY2.id, name: 'Home', giver: null, land: 'homeIsland', kind: 'main', level: 1, needs: {}, tale: '',
  // fire: she wakes him, the crab comes · first: the first small fight · edge: the raft from the hill · way: down to the beach, and the big one · dawn: at the broken raft · rain: up again · storm: black
  steps: { fire: { note: '' }, first: { note: '' }, edge: { note: '' }, way: { note: '' }, dawn: { note: '' }, rain: { note: UP, lead: WALK.to }, storm: { note: '' } },
  end: { over: {} },
};
export const STEPS = Object.keys(QUEST.steps);
// closed in the middle of something: he begins here again
export const REWIND = { storm: 'rain' };

// ---------- the lines. sound = the recording under assets/audio/voices/. parts = two recordings in one file, `gap` seconds apart: the mouth needs to know ----------
export const GAP = .45;
const M = (text, sound, mood) => ({ who: 'minnow', text, sound, mood }), H = (text, sound, mood, parts) => ({ who: 'hero', text, sound, mood, parts });
export const LINES = {
  wake: [M('Nolan, wake up! Something’s coming up the hill.', 'threeDays/s6_minnow_1', 'surprised')],
  behind: [H('They’ve never come up this far before. Stay behind me!', 'threeDays/s6_nolan_1', 'worried')],
  raft: [H('That’s my raft down there. I’ve been building it so I can get off this island, and they’re gonna tear it apart. Come on, and stay close to me.', 'dayTwo/s6_nolan_2', 'worried', ['s6_nolan_2a', 's6_nolan_2b'])],
  sorry: [M('I’m so sorry, Nolan. How long have you been out here?', 'threeDays/s6_minnow_2', 'sad')],
  counting: [H('Honestly, I stopped counting a long time ago. I wanted to see what else is out there, and now we’ve got to get you home, too. I’ll figure something out.', 'dayTwo/s6_nolan_3', 'worried', ['s6_nolan_3a', 's6_nolan_3b'])],
};
// BIG PEOPLE (switch `bigTalk`, docs/NORTHLAND.md "The talking test"): which lines are one talk, who stands on which side, and where the small ones stand in the one calm picture behind them: their backs to us, [x, z, yaw]. from, at = the camera, [x, meters over the ground there, z] and [x, true height, z].
// Small, said out in the land: "Nolan, wake up!" She is shaking him, and he is asleep
const TWO = { left: 'hero', right: 'minnow' };
export const BIG = {
  behind: { lines: ['behind'], stage: TWO, stand: { hero: [-3.4, -1.0, .06], minnow: [-4.8, -1.7, .28] }, from: [-4.3, 2.3, -5.9], at: [-4.0, .9, 3.0] },
  raft: { lines: ['raft'], stage: TWO, stand: { hero: [18.9, -28.4, 2.86], minnow: [20.2, -28.0, 2.92] }, from: [18.6, 2.4, -24.2], at: [24.4, 1.6, -55] },
  sorry: { lines: ['sorry', 'counting'], stage: TWO, stand: { hero: [31.0, -51.6, -2.34], minnow: [32.3, -52.3, -2.45] }, from: [34.6, 2.1, -48.6], at: [28.0, .9, -55.2] },
};
export const WHO = { hero: { name: 'Nolan', color: '#2f7fc0' }, minnow: { name: 'Minnow', color: '#1f8f8a' } };

// ---------- where ----------
export const AT = {
  fire: [-8.8, -1.6],
  // by the fire: where he sleeps (as day one left him), where she kneels beside him, where both stand when he is up
  sleeps: [-4.7, -2.0, 2.3], kneels: [-5.5, -2.5], up: [-3.4, -1.0], her: [-4.8, -1.7],
  crab: { from: [-2.4, 9.8], to: [-3.1, 4.0] },                  // out of the dark, up to where the fire's light begins
  edge: [18.9, -28.4], edgeHer: [20.2, -28.0], way: [3.6, 2.6], wayHer: [1.6, 1.4],                    // on the edge of the hill: one sees the whole raft beach from there
  raft: [27.5, -55], dawn: [31.0, -51.6], dawnHer: [32.75, -51.0], dawnFace: -2.476, board: [30.81, -51.95],          // at the broken raft
};
// the crabs one sees from the hill, over the whole raft. Only for that picture: 17 of them meet him on the way down, 6 are still there when he comes (js/data/rockCrab.js)
// the last number: so high above the sand, on the raft itself
export const SWARM = [['clawCrab2', 23.2, -52.4], ['clawCrab2', 31.6, -58.2], ['sandCrab', 30.9, -53.2], ['sandCrab', 26.0, -51.6], ['sandCrab', 24.3, -56.6], ['hillCrab', 28.7, -51.9], ['hillCrab', 28.1, -54.2, .42], ['hillCrab', 26.7, -55.6, .42], ['hillCrab', 29.3, -57.6], ['hillCrab', 27.0, -58.9], ['hillCrab', 32.4, -55.4], ['hillCrab', 21.2, -55.2], ['hillCrab', 20.4, -51.0], ['sandCrab', 35.4, -60.0], ['hillCrab', 24.6, -60.6]];

// ---------- the hour: as in the crab fight (js/evershore/crabFight/light.js) ----------
export const HOUR = { night: { h: 4.9, bright: 1.08 }, dawn: { h: 7.0, bright: 1.06 } };
// ---------- the rain, and the storm in the black. Seconds; how = 0..1 ----------
export const STORM = {
  first: .22, walk: [.25, 1, 16],                                  // how hard it rains when it begins · on the way up: from, to, in so many seconds
  black: 7.5, calm: 2.8,                                           // so long it gets louder in the black · then it dies down
  thunder: [1.2, 4.3, 6.4],                                        // in the black, at these seconds, each one nearer
  drops: 2600, box: [34, 17, 34], long: .62, wide: .0065, wind: [3.4, -17.5, 1.6], color: '#dcebf2', see: .5,          // streaks around the camera: how many, in which box, how long and wide (meters), how they fall (meters a second), how clearly one sees them
  rings: 110, ring: .17, ringLife: .38, ringIn: 15,                // where they hit the ground: how many at once, how wide, seconds, within so many meters of him
  grey: '#8596a5', dim: [.24, .62],                                // what the light turns to: a color takes this grey, as bright as dim[0] + dim[1] * its own brightness
  sun: .16, fill: .84,                                             // what is left of the sun and of the sky's light
};
