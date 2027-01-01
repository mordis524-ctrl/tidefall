// DAY ONE ON NOLAN'S ISLAND (switch `threeDays`, docs/NORTHLAND.md "Step 3"): every word, step and place. The owner's approved lines, word for word (Dec 28 and 30). Nobody changes or adds one without his yes.
// Code: js/evershore/dayOne/. Meters: x east, z south. Pure, imports nothing.
export const DAY = {
  id: 'evershore.dayOne', name: 'Nolan',                    // the hero's name in the demo: nobody types one
  regions: ['cove', 'hill', 'lookout', 'tongue', 'raft', 'beach'],
};
// ---------- the line in the corner ----------
const N = {
  face: 'Wash your face in the rain barrel by the door.',
  top: 'Climb to the top of the lighthouse and look at the sea.',
  her: 'Somebody’s lying on the big beach. Go see if they’re okay.',
  sword: 'Grab a sword from the old wreck.',
  fight: 'Beat the crab before it gets to Minnow.',
  fish: 'Catch a fish with the rod on the big beach.',
  thief: 'That crab took your fish! Go get it back.',
  back: 'Take the fish back to Minnow. She’s by the fire at the lighthouse.',
};
export const BUTTONS = { face: 'Wash your face', top: 'Look at the sea', sword: 'Take the sword', fish: 'Catch a fish', sit: 'Sit by the fire' };
export const LOOKS = { title: 'Your look', hair: 'Hair', done: 'That’s me' };          // the words of the old color window (js/opening/screen.js), the zones are named in js/data/dyes.js

// ---------- where ----------
export const AT = {
  bed: [0, -11.1], up: [.2, -9.2],                          // in his room: where his head lies, where he stands when he is up
  barrel: [3.15, -4.55], wash: [3.55, -3.35],               // the barrel, and where he stands to use it
  top: [2.95, -9.4], over: 10,                              // up at the lamp. over = so many meters above the tower's foot
  her: [11, 56.6], herFace: .35,                            // where the sea left her
  wait: [14.2, 50.8],                                       // where she goes while he fights
  wreck: { at: [-2.4, 55.2], yaw: .62, size: 1.3 }, sword: [.9, 53.4],
  crab: { sea: [17.5, 67.5], sand: [15.4, 60.4] },
  rod: [24.6, 57.4], fishing: [24.6, 56.86], hook: [25.5, 64.9], thief: [21.5, 57.5],          // fishing: made in Blender for exactly this place (tools/blender-heroes/film/fishing.py), rod and he move together
  run: [[17, 52.4], [9, 47.4], [0, 48.4], [-8, 47], [-16.5, 46.6], [-23, 50.6], [-30, 51.6]],          // the way the thief takes along the beach
  fire: [-8.8, -1.6], hers: [-10.15, .95], his: [-7.35, .95], sit: [-7.2, 1.2],          // the cook spot, where the two sit
  door: [-.6, -2.6], morning: [-6.4, 1.6],
};

// ---------- the steps. lead = where the light and the star stand ----------
const done = f => ({ done: 'dayOne.' + f });
export const QUEST = {
  id: DAY.id, name: 'Home', giver: null, land: 'homeIsland', kind: 'main', level: 1, needs: {}, tale: '',
  steps: {
    wake: { note: N.face, lead: AT.barrel, when: done('up'), next: 'face' },
    face: { note: N.face, lead: AT.barrel, when: done('face'), next: 'top' },
    top: { note: N.top, lead: AT.top, when: done('seen'), next: 'her' },
    her: { note: N.her, at: AT.her, near: 3.1, talk: 'd1.meet', next: 'crab' },
    crab: { note: N.sword, lead: AT.sword, when: done('crab'), next: 'arm' },
    arm: { note: N.sword, lead: AT.sword, talk: 'd1.arm', next: 'sword' },
    sword: { note: N.sword, lead: AT.sword, when: done('sword'), next: 'claw' },
    claw: { note: N.fight, talk: 'd1.claw', next: 'fight' },
    fight: { note: N.fight, when: done('won'), next: 'won' },
    won: { note: N.fish, talk: 'd1.won', next: 'fish' },
    fish: { note: N.fish, lead: AT.rod, when: done('fish'), next: 'thief' },
    thief: { note: N.thief, when: done('thief'), next: 'back' },
    back: { note: N.back, at: AT.sit, near: 3.4, talk: 'd1.back', next: 'sit' },
    sit: { note: N.back, lead: AT.sit, when: done('sat'), next: 'eat' },
    eat: { note: N.back, talk: 'd1.eat', next: 'dark' },
    dark: { note: N.back, when: done('dark'), next: 'promise' },
    promise: { note: N.back, talk: 'd1.promise', next: 'night' },
    night: { note: N.back },          // he falls asleep, and the director ends it: no big words in the morning
  },
  end: { over: {} },
};
export const TOLD = new Set(['arm', 'claw', 'won', 'eat', 'promise']);          // these talks begin by themselves, wherever he stands

// ---------- the lines ----------
const M = text => ({ who: 'minnow', text }), H = text => ({ who: 'hero', text });
export const SCENES = [
  { id: 'd1.meet', lines: [
    M('Oh! Hi. Where am I? I don’t remember getting here. I don’t really remember anything, just my name. It’s Minnow. What’s yours?'),
    H('I’m Nolan.'), M('I like that name. Do you live out here all by yourself?'), H('Yeah, as long as I can remember.')] },
  { id: 'd1.arm', lines: [H('Stay behind me. I need a weapon, and there’s got to be something in that old wreck.')] },
  { id: 'd1.claw', lines: [M('Watch the claw! It lifts it up right before it swings. Get out of the way, and hit it while the claw’s stuck in the sand!')] },
  { id: 'd1.won', lines: [M('You did it! I don’t know how I knew that. I just did.')] },
  { id: 'd1.back', lines: [M('You got it back! I can’t believe that crab just took it right out of your hands. Come sit down, you’re soaked.')] },
  { id: 'd1.eat', lines: [
    H('Here, take half.'), M('Oh, no, you keep it. I’m not hungry, and you’ve been running all over this beach. I’m just happy you found me.'),
    H('Me too. It gets pretty quiet out here.')] },
  { id: 'd1.promise', lines: [M('I keep feeling like somebody’s out there looking for me. I don’t know who it is, or where I’m supposed to go. Will you help me find my way home?')],
    choices: [{ text: 'I promise.', to: 'd1.yes', do: { pick: ['dayOne.promise', 'promise'] } }, { text: 'I’ll try.', to: 'd1.try', do: { pick: ['dayOne.promise', 'try'] } }] },
  { id: 'd1.yes', lines: [M('Thank you, Nolan. I feel a lot better now.')] },
  { id: 'd1.try', lines: [M('Thank you. That really means a lot to me.')] },
];
export const MINNOW = { id: 'minnow', name: 'Minnow', color: '#1f8f8a', voice: 'minnow', guest: true, at: AT.her, face: AT.herFace, pace: 3.6, look: { model: 'minnow' }, lines: [] };

// what stops his feet at the wreck, for the land's solids (js/zones/homeIsland.js)
export const wreckSolids = ground => { const p = AT.wreck, c = Math.cos(p.yaw), s = Math.sin(p.yaw), k = p.size, y = ground(...p.at);
  return [[3.1, 1.75, 1.8, 0, 2.2], [2.7, 2.5, -1.55, 0, 1.7], [3.7, 1.5, 0, -2.86, .5, true]].map(([w, d, dx, dz, top, slim]) => ({ kind: 'box', x: p.at[0] + (dx * c + dz * s) * k, z: p.at[1] + (-dx * s + dz * c) * k, w: w * k, d: d * k, yaw: p.yaw, top: y + top * k, slim: !!slim })); };
