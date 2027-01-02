// DAY ONE ON NOLAN'S ISLAND (switch `threeDays`, docs/NORTHLAND.md "Step 3"): every word, step and place. The owner's approved lines, word for word (scenes 2 to 5, Dec 31). Nobody changes or adds one without his yes.
// Code: js/evershore/dayOne/. Voices: assets/audio/voices/homeIsland/, made by tools/evershore/voices.py, which reads `v` below. Meters: x east, z south. Pure, imports nothing.
export const DAY = {
  id: 'evershore.dayOne', name: 'Nolan',                    // the hero's name in the demo: nobody types one
  regions: ['cove', 'hill', 'lookout', 'tongue', 'raft', 'beach'],
};
// ---------- the line in the corner ----------
const N = {
  none: '',
  top: 'Climb the stairs around the lighthouse and look at the beach.',
  her: 'Somebody’s lying on the big beach. Go see if they’re okay.',
  sword: 'Find something in the wreck you can fight with.',
  fight: 'Beat the crab before it gets to Minnow.',
  line: 'Go check the fishing line on the big beach.',
  thief: 'That crab took your fish! Go get it back.',
};
export const BUTTONS = { top: 'Look at the beach', sword: 'Take the sword', fish: 'Pull it in' };
export const LOOKS = { title: 'Your look', hair: 'Hair', done: 'That’s me', turn: 'Drag to turn him around' };          // the words of the color window (barrel.js), the zones are named in js/data/dyes.js
// the signs of the first fight (signs.js). when = what the crab does, key = the button
export const SIGNS = [{ when: 'lift', key: 'dodge', text: 'Its claw is up. Get out of the way!' }, { when: 'stuck', key: 'light', text: 'Its claw is stuck. Hit it!' }, { when: 'walk', key: 'dodge', text: 'Dodge when it lifts its claw' }];

// ---------- where ----------
export const AT = {
  bed: [0, -11.1], up: [.2, -9.2],                          // in his room: where his head lies, where he stands when he is up
  barrel: [3.15, -4.55], wash: [3.55, -3.35],               // the barrel, and where he stands to use it
  look: { at: [4.6, -1.2], face: .35, from: [5.45, 1.18, 1.25], aim: [5.28, .90, -1.2], after: [-27, 6] },          // his look: where he stands, where the camera stands and looks. The window is on the right
  top: [2.95, -9.4], over: 10,                              // up at the lamp. over = so many meters above the tower's foot
  her: [11, 55.4], herFace: .28,                           // where the sea left her
  kneel: [9.62, 55.75],                                      // where he kneels beside her
  hide: [-3.6, 52.4],                                       // behind the wreck while he fights
  wreck: { at: [.6, 55.6], yaw: 1.18, sunk: .10 }, sword: [5.3, 52.7],
  crab: { sea: [16.8, 70.5], sand: [14.6, 60.2] },
  won: [9.2, 53.6],
  rod: [24.6, 57.4], pull: [24.3, 56.2], hook: [25.5, 64.9], lands: [21.4, 55.2], thief: [20.2, 56.3],          // the fishing line: its stand, where he pulls, where it goes into the water, where the fish lands, where the small crab comes up
  run: [[16.5, 51.6], [9, 47.6], [0, 46.6], [-9, 47.4], [-16.5, 49.6], [-20.5, 53.0]],          // the way the thief takes along the beach. It stops at the last one
  stare: { her: [-16.4, 48.6], him: [-18.9, 51.0], line: [-34, -7], n: 17 },          // who stands where when it stops; the others stand along the water from x to x
  fire: [-8.8, -1.6], hers: [-7.20, .51, 1.20], his: [-6.26, -.79, .66], stands: [-4.7, -1.15], lies: [-6.0, .82, .94], sleeps: [-4.7, -2.0, 2.3],          // the cook spot, and beside it: her seat, his seat (third number = where they look), where he stands, where she sleeps, where he sleeps
  goes: { him: [-4.4, -.6], her: [-5.6, .5] }, stick: [-7.75, -1.05],          // where the two stand when they are about to go fishing; where her half of the fish stands by the fire
  door: [-.6, -2.6], morning: [-6.4, 1.6],
};
// loose boards on the sand, more and more toward the wreck: how many, and what stays free (x, z, meters)
export const WOOD = { n: 74, free: [[...AT.her, 1.05], [...AT.kneel, .8], [...AT.sword, .8], [...AT.won, .7], [...AT.hide, .8], [14.6, 60.2, 1.5]] };

// ---------- the steps. lead = where the light and the star stand ----------
const done = f => ({ done: 'dayOne.' + f }), told = (talk, next, note = N.none, more = {}) => ({ note, talk, next, ...more });
export const QUEST = {
  id: DAY.id, name: 'Home', giver: null, land: 'homeIsland', kind: 'main', level: 1, needs: {}, tale: '',
  steps: {
    wake: told('d1.up', 'rise'),
    rise: { note: N.none, when: done('face'), next: 'go' },
    go: told('d1.wood', 'top', N.top, { lead: AT.top }),
    top: { note: N.top, lead: AT.top, when: done('top'), next: 'look' },
    look: told('d1.look', 'her', N.top),
    her: { note: N.her, at: AT.her, near: 3.3, talk: 'd1.meet', next: 'crab' },
    crab: told('d1.crab', 'sword', N.her),
    sword: { note: N.sword, lead: AT.sword, when: done('sword'), next: 'fight' },
    fight: { note: N.fight, when: done('won'), next: 'won' },
    won: told('d1.won', 'fire', N.none),
    fire: told('d1.fire', 'dusk'),
    dusk: told('d1.dusk', 'line'),
    line: { note: N.line, lead: AT.pull, with: 'minnow', when: done('line'), next: 'bite' },
    bite: told('d1.bite', 'pull', N.line, { with: 'minnow' }),
    pull: { note: N.line, lead: AT.pull, when: done('fish'), next: 'big' },
    big: told('d1.big', 'thief', N.none),
    thief: { note: N.thief, with: 'minnow', when: done('caught'), next: 'stare' },
    stare: told('d1.stare', 'eat'),
    eat: told('d1.eat', 'promise'),
    promise: told('d1.promise', 'night'),
    night: told('d1.night', 'sleep'),
    sleep: { note: N.none },          // the director ends the day
  },
  end: { over: {} },
};
// these talks begin by themselves, wherever he stands
export const TOLD = new Set(Object.entries(QUEST.steps).filter(([, s]) => s.talk && !s.at).map(([k]) => k));

// ---------- the lines. v = the recordings, one after the other. cue = a move that is over before the line comes, wait = its seconds (js/evershore/dayOne/moves are in index.js, `CUES`) ----------
const M = (text, v, more) => ({ who: 'minnow', text, v, ...more }), H = (text, v, more) => ({ who: 'hero', text, v, ...more });
export const SCENES = [
  // scene 2
  { id: 'd1.up', lines: [H('Okay, okay, I’m up.', ['s2_nolan_1'])] },
  { id: 'd1.wood', lines: [H('All right, Blue, let’s see if any good wood washed up last night. Come on, let’s go up top and take a look.', ['s2_nolan_2', 's2_nolan_5'])] },
  { id: 'd1.look', lines: [
    H('Whoa, look at all that. That’s enough to finish the raft.', ['s2_nolan_3'], { cue: 'beach', wait: 3.0 }),
    H('Blue, wait.', ['s2_nolan_4a'], { cue: 'takesOff', wait: .7 }),
    H('Is that somebody down there?', ['s2_nolan_4b'], { cue: 'circles', wait: 4.0 })] },
  // scene 3
  { id: 'd1.meet', lines: [
    H('Hey, are you okay? Can you hear me?', ['s3_nolan_1'], { cue: 'kneels', wait: 1.9 }),
    M('Oh. Hi. I think I’m okay. Where am I? I don’t remember getting here. I don’t really remember anything, just my name. It’s Minnow.', ['s3_minnow_1'], { cue: 'wakes', wait: 5.0 }),
    H('I’m Nolan.', ['s3_nolan_2']),
    M('I like that name. Do you live out here all by yourself?', ['s3_minnow_2']),
    H('No, I live here with Blue. He’s the one on your shoulder.', ['s3_nolan_3']),
    M('Oh! Hi, Blue. Did you find me?', ['s3_minnow_3'], { cue: 'turnsToBlue', wait: 1.5 }),
    H('Yeah, he saw you before I did. You’re soaked. Let’s get you up to the lighthouse, and I’ll start a fire.', ['s3_nolan_4a', 's3_nolan_4b'], { cue: 'backToHim' }),
    H('Blue? What’s wrong?', ['s3_nolan_5'], { cue: 'blueUp', wait: 4.4 })] },
  { id: 'd1.crab', lines: [
    M('Nolan? Why is it looking at me?', ['s3_minnow_4'], { cue: 'crabComes', wait: 6.6 }),
    H('Get behind me! There’s got to be something in that wreck I can use.', ['s3_nolan_6'], { cue: 'inFront', wait: 1.9 })] },
  { id: 'd1.won', lines: [
    M('Do they always do that?', ['s3_minnow_5'], { cue: 'blueBack', wait: 3.0 }),
    H('No, they’ve never bothered us before.', ['s3_nolan_7']),
    M('Can we go start that fire now?', ['s3_minnow_6'], { cue: 'lookOut', wait: 2.8 })] },
  // scene 4
  { id: 'd1.fire', lines: [
    H('I keep dry wood inside, so this should last a while. Get some sleep if you want. Nothing ever comes up here.', ['s4_nolan_1a', 's4_nolan_1b'], { cue: 'byTheFire', wait: .9 }),
    M('Okay. I’m just gonna close my eyes for a minute.', ['s4_minnow_1'])] },
  { id: 'd1.dusk', lines: [
    M('How long was I asleep?', ['s4_minnow_2'], { cue: 'sitsUp', wait: 4.6 }),
    H('Pretty much all day. Are you feeling any better?', ['s4_nolan_2']),
    M('Yeah, a lot better. Where’d Blue go?', ['s4_minnow_3']),
    H('He wanders off sometimes. I don’t know where he goes, but he always comes back. Hey, I left a fishing line out last night. You want to go see if we caught dinner?', ['s4_nolan_3a', 's4_nolan_3b']),
    M('Sure. I don’t really want to stay up here by myself.', ['s4_minnow_4'])] },
  { id: 'd1.bite', lines: [H('Oh, there’s something on there!', ['s4_nolan_4'])] },
  { id: 'd1.big', lines: [
    M('Look at the size of that thing!', ['s4_minnow_5'], { cue: 'flops', wait: 2.3 }),
    H('Hey! That’s our dinner!', ['s4_nolan_5'], { cue: 'steals', wait: 2.3 })] },
  { id: 'd1.stare', lines: [
    M('What do they want?', ['s4_minnow_6'], { cue: 'stares', wait: 11.4 }),
    H('I don’t know.', ['s4_nolan_6']),
    H('Come on. Let’s get back up to the fire.', ['s4_nolan_7'], { cue: 'wave', wait: 10.6 })] },
  // scene 5
  { id: 'd1.eat', lines: [
    H('Here, take half.', ['s5_nolan_1'], { cue: 'half', wait: 1.6 }),
    M('Oh, no, you keep it. I’m not hungry, and you’re the one who had to chase it. I’m just happy you guys found me.', ['s5_minnow_1a', 's5_minnow_1b']),
    H('Me too. Blue’s great, but he doesn’t say much, so it gets pretty quiet out here.', ['s5_nolan_2a', 's5_nolan_2b'], { cue: 'eats' })] },
  { id: 'd1.promise', lines: [
    M('I keep feeling like somebody’s out there looking for me. I don’t know who it is, or where I’m supposed to go. Will you help me find my way home?', ['s5_minnow_2a', 's5_minnow_2b'], { cue: 'fireLow', wait: 4.0 })],
    choices: [{ text: 'I promise.', to: 'd1.yes', do: { pick: ['dayOne.promise', 'promise'] } }, { text: 'I’ll try.', to: 'd1.try', do: { pick: ['dayOne.promise', 'try'] } }] },
  { id: 'd1.yes', lines: [H('I promise.', ['s5_nolan_3_promise'], { cue: 'toHer' }), M('Thank you, Nolan. I feel a lot better now.', ['s5_minnow_3_promise'])] },
  { id: 'd1.try', lines: [H('I’ll try.', ['s5_nolan_3_try'], { cue: 'toHer' }), M('Thank you. That really means a lot to me.', ['s5_minnow_3_try'])] },
  { id: 'd1.night', lines: [M('Hi, Blue. Where’d you go?', ['s5_minnow_4'], { cue: 'blueLands', wait: 7.6 })] },
];
// ---------- BIG PEOPLE ON THE SCREEN WHILE THEY TALK (switch `bigTalk`, js/talk/stage/). Not one word changes here, only who is seen and what comes before a line ----------
// stage = who stands left and right in the beginning. 0, 1, 2 ... = a line: small = said out in the land with nobody big (short words while something is happening), cue and wait = instead of the line's own (null = none), shows = they are there already while it waits,
// left, right = who stands there from now on, moods = faces that change with this line, blue = on whose shoulder Blue sits. A scene that isn't in this list stays as it is. The cues whose names begin with `big` are in js/evershore/dayOne/big.js
const TWO = { left: 'hero', right: 'minnow' }, gone = { cue: null, wait: 0 };
export const BIG = {
  'd1.wood': { stage: { left: 'hero' }, 0: { cue: 'bigBarrel', wait: .5, shows: true, blue: 'hero', moods: { hero: 'happy' } } },
  'd1.look': { stage: { left: 'hero' }, 0: { blue: 'hero', moods: { hero: 'happy' } }, 1: { small: true }, 2: { small: true } },
  'd1.meet': { stage: { left: 'hero' }, 0: { cue: 'bigFinds', wait: 2.1, moods: { hero: 'worried' } }, 1: { cue: 'bigWakes', wait: 3.1, right: 'minnow', blue: 'minnow', moods: { hero: 'calm', minnow: 'calm' } }, 2: { blue: 'minnow' }, 3: { blue: 'minnow', moods: { minnow: 'happy' } }, 4: { blue: 'minnow' }, 5: { ...gone, blue: 'minnow', moods: { minnow: 'happy', hero: 'happy' } }, 6: { ...gone, blue: 'minnow' }, 7: { cue: 'bigBlueUp', wait: 3.9, blue: null, moods: { hero: 'worried', minnow: 'surprised' } } },
  'd1.crab': { stage: TWO, 0: { cue: 'bigCrab', wait: 5.5, moods: { hero: 'worried', minnow: 'surprised' } }, 1: { ...gone } },
  'd1.won': { stage: TWO, 0: { cue: 'bigWon', wait: 2.4, moods: { minnow: 'worried' }, blue: 'hero' }, 1: { blue: 'hero' }, 2: { ...gone, blue: 'hero', moods: { hero: 'calm', minnow: 'calm' } } },
  'd1.fire': { stage: TWO, 0: { cue: 'bigFire', wait: .9, shows: true } },
  'd1.dusk': { stage: TWO, 0: { cue: 'bigDusk', wait: 2.4 }, 2: { moods: { minnow: 'happy' } } },
  'd1.stare': { stage: TWO, 0: { cue: 'bigStare', wait: 11.2, moods: { hero: 'worried', minnow: 'worried' } }, 2: { cue: 'bigWave' } },
  'd1.eat': { stage: TWO, 0: { cue: 'bigHalf', moods: { hero: 'happy' } }, 1: { moods: { minnow: 'happy' } }, 2: { ...gone, moods: { hero: 'happy' } } },
  'd1.promise': { stage: TWO, 0: { cue: 'bigFireLow', moods: { hero: 'worried', minnow: 'sad' } } },
  'd1.yes': { stage: TWO, 0: { ...gone, moods: { hero: 'calm' } }, 1: { moods: { minnow: 'happy', hero: 'happy' } } },
  'd1.try': { stage: TWO, 0: { ...gone, moods: { hero: 'calm' } }, 1: { moods: { minnow: 'happy', hero: 'happy' } } },
};
// the same talks as the big people need them: { lines: as above, with everything from BIG, in the same places }
export const bigScene = s => BIG[s.id] ? { ...s, big: BIG[s.id].stage, lines: s.lines.map((l, i) => { const o = { blue: null, ...l, ...BIG[s.id][i] }; if (!o.cue) delete o.cue; if (!o.wait) delete o.wait; return o; }) } : s;
for (const s of SCENES) s.stays = true;          // nobody walks away in the middle of one of these
export const MINNOW = { id: 'minnow', name: 'Minnow', color: '#1f8f8a', guest: true, at: AT.her, face: AT.herFace, pace: 3.6, look: { model: 'minnow' }, lines: [] };

// what stops his feet at the wreck, for the land's solids (js/zones/homeIsland.js): boxes along its keel. wide, deep, along it, across it, top
export const wreckSolids = ground => { const p = AT.wreck, c = Math.cos(p.yaw), s = Math.sin(p.yaw), y = ground(...p.at);
  return [[2.3, 3.5, -1.6, .2, 2.4], [2.2, 3.1, .5, .1, 2.8], [1.5, 1.7, 2.1, 0, 3.0]].map(([w, d, dx, dz, top]) => ({ kind: 'box', x: p.at[0] + dx * c + dz * s, z: p.at[1] - dx * s + dz * c, w, d, yaw: p.yaw, top: y + top })); };
