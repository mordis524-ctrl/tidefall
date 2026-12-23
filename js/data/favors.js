// FAVORS: the people you helped show up in a fight. One entry per favor: who, what it does, how it is earned, what they say.
// Rules: js/favors/rules.js (pure). What it does to enemies: js/favors/sway.js. How it looks: js/favors/looks/<id>.js.
// Check after changing anything: node tools/favors/check.mjs. Try one: ?play&wave=2&favor=<id> (or <id>:<answer>).
//
//   who      people from js/data/people/ who come (the first one is on the picture)      cast  their bodies here, when they need one of their own
//   best     the ONE thing it is best at. No two favors share it: that is how none is better than another
//   sum      one short line under the name              does   what it does, in plain words
//   seconds  how long the show lasts                    cooldown  seconds, or until the next fight (RULES.freshAfter)
//   power    every number. dmg = times the hero's damage, spread over the whole favor
//   colors   every color of its light and paint (screen colors, 0 to 1 or '#hex')
//   needs    how it is earned, in the words of js/story/facts.js        lost   the choice that costs it: { when, text }
//   hint     what the page says before it is earned (never spoils the story)
//   answers  what you chose decides what they say and one small thing they do. The first that fits wins; the last has no `when`.
//            line = the voice line, why = the page's reason, set = numbers it changes, look = a word for the drawing
const pick = (id, a) => ({ picked: [id, a] }), done = id => ({ quest: [id, 'done'] }), all = (...w) => Object.assign({}, ...w);

export const RULES = {
  version: 1,
  secondAt: 3,          // guild rank that opens the second place
  freshAfter: 45,       // a new fight makes a favor ready again, if it was called at least this long ago
  quiet: 5,             // seconds without an awake enemy near = the fight is over
  near: 20,             // meters: an awake enemy this close = a fight
  reach: 11,            // meters around the caller where a favor finds its enemies
  boss: .5,             // a boss feels this share of every `seconds of helpless`
};

export const FAVORS = {
  goodEvening: {
    order: 1, name: 'Good Evening', land: 'redmoon', best: 'fear', who: ['oswin', 'doris', 'agnes'],
    sum: 'Three members of Local 13, right behind you.', sees: 'Three members step out behind three enemies, and say it.',
    does: 'Three enemies run for their lives for {run} seconds. The next hit on each one counts double.',
    seconds: 5.4, cooldown: 110, power: { targets: 3, run: 4, mark: 2, markFor: 9 },
    colors: { main: [.25, 1.25, 1.05], hot: [.85, 1.7, 1.45], dark: [.01, .055, .075], dusk: [.012, .03, .06], card: '#d2fff0', ink: '#155060', edge: '#3fae9d' },
    needs: done('redmoon.thirdFromTheLeft'), hint: 'Somebody under the harbor is nervous about a job.',
    titles: { terror: 'GOOD EVENING!!', evening: 'Good evening.', third: '…Good evening.' },   // redmoon.oswinTitle: how Oswin says it
    answers: [
      { id: 'up', when: pick('redmoon.oswin', 'up'), line: 'I had my hand out and everything!', why: 'You held out your hand to Oswin Pell. He’s been practicing.', set: { run: 4.5 }, look: 'hand' },
      { id: 'fair', when: pick('redmoon.oswin', 'fair'), line: 'A proper one! Did you see? A PROPER one!', why: 'You gave Oswin Pell a proper fight. Nobody ever had.', set: { mark: 2.2, run: 3.5 } },
      { id: 'fell', line: 'And nobody even had to pretend.', why: 'You clutched your chest and fell over for Oswin Pell. He knew. He won’t say.', set: { faint: 1 }, look: 'faint' }],
  },
  lightsOn: {
    order: 2, name: 'Lights On', land: 'redmoon', best: 'reveal', who: ['linnet'],
    sum: 'Linnet does the whole street. You’re on it.', sees: 'Six street lamps drop out of the dark, and light in the order she runs past.',
    does: 'For {last} seconds, enemies in the light can’t hide, dodge or block, and they take {more} more damage. You heal slowly in it.',
    seconds: 13, cooldown: 120, power: { radius: 6.2, last: 10, more: 1.2, heal: .012 },
    colors: { main: [1.5, .78, .26], hot: [2.1, 1.6, .85], dark: [.10, .045, .02], dusk: [.016, .012, .06], card: '#ffe9b8', ink: '#6b2f10', edge: '#ffb45a' },
    needs: done('redmoon.steps'), hint: 'Four hundred and twelve steps, and somebody has to light them.',
    answers: [
      { id: 'thole', when: pick('redmoon.knife', 'thole'), line: 'There! Now nobody can say it wasn’t them!', why: 'You told Sergeant Thole that the knife was his. To his face. Linnet still talks about it.', set: { more: 1.25, last: 9 } },
      { id: 'mine', when: pick('redmoon.knife', 'mine'), line: 'There! So you don’t drop any more knives!', why: 'You said the knife was yours. Linnet knows it wasn’t. You use the other pocket.', set: { heal: .017 } },
      { id: 'girl', line: 'There. Now look at who you’re pointing at.', why: 'You carried the lamp oil up the Steps with Linnet, and she carried the conversation.', set: { last: 11, heal: .009 } }],
  },
  ninthPrompt: {
    order: 3, name: 'The Ninth Prompt', land: 'redmoon', best: 'stun', who: ['ansel'],
    sum: 'He’s had nothing to crow at for nine generations. Until you.', sees: 'He clears his throat. He crows, badly. For one second, it’s morning.',
    does: 'Morning rolls over everything. Every enemy in it is stunned for {stun} seconds, and the undead burn.',
    seconds: 5.2, cooldown: 130, power: { radius: 11, stun: 2.5, dmg: .6, undead: 1.6, burn: 2.4 },
    colors: { main: [1.55, .82, .34], hot: [2.3, 1.75, 1.0], dark: [.12, .04, .05], dusk: [.014, .014, .055], card: '#fff0c4', ink: '#7a2a12', edge: '#ff9d4a', dawn: '#ffd59a' },
    undead: ['sailor', 'archer', 'skeleton', 'captain'],
    needs: done('redmoon.rooster'), hint: 'A man and a rooster sit on a garden wall, both looking east.',
    answers: [
      { id: 'island', when: pick('redmoon.rooster', 'island'), line: 'He’s been practicing. It hasn’t helped.', by: 'memory', why: 'Prompt the Ninth lives on your island. He crows at every sunrise. He’s very bad at it.', set: { stun: 2.3, undead: 2 } },
      { id: 'stay', line: 'That’s it! That’s it! Oh, that was TERRIBLE!', by: 'ansel', why: 'Prompt the Ninth stayed on his wall. He comes when you need a morning.', set: {} }],
  },
  nobodyMissesIt: {
    order: 4, name: 'Nobody Misses It', land: 'redmoon', best: 'disarm', who: ['tansy'],
    sum: 'You never saw her. Nobody did. Check your pockets.', sees: 'Nothing. You see nothing. A button rolls across the floor.',
    does: 'The strongest enemy nearby has lost something for {gone} seconds: its trait, its armor or its weapon. It comes back polished.',
    seconds: 5.6, cooldown: 100, power: { gone: 12, weak: .35, more: 1.25 },
    colors: { main: [.5, 1.05, .55], hot: [1.2, 1.7, 1.0], dark: [.02, .05, .045], dusk: [.008, .016, .03], card: '#d9f7c6', ink: '#1d4f42', edge: '#5aa86a', button: '#e9b85a' },
    needs: all(done('redmoon.nobodyMissesIt'), { not: pick('redmoon.tansy', 'told') }), hint: 'The button seller never quite finishes a sentence.',
    lost: { when: pick('redmoon.tansy', 'told'), text: '“I haven’t forgiven you. I’m going to, I can feel it coming on. But not today.”' },
    lostLater: { when: { quest: ['redmoon.knot', 'done'] }, text: '“Oh, all right, dear. Today.”' },   // she does forgive you: after main quest 3 the favor comes back
    answers: [
      { id: 'went', when: pick('redmoon.tansy', 'went'), line: 'Can’t stop, dear. There’s soup on.', why: 'You watched Tansy’s stall so that she could go up and tell him herself.', set: { gone: 13 } },
      { id: 'quiet', when: pick('redmoon.tansy', 'quiet'), line: 'You never saw me, dear. …No. You really didn’t.', why: 'You kept Tansy’s secret. She keeps yours. She has quite a few of them.', set: { weak: .3 } },
      { id: 'told', line: 'I’m still cross with you, dear. Duck.', why: 'You told him what wasn’t yours to tell. She’s nearly over it.', set: { gone: 11 } }],
  },
  mindTheStep: {
    order: 5, name: 'Mind the Step', land: 'redmoon', best: 'throw', who: ['step', 'ambrose'],
    sum: 'Number two hundred and six and a half, reporting.', sees: 'One step rises under the crowd. “Sorry. Sorry. Sorry.”',
    does: 'Throws everybody up and over. The step stays for {last} seconds: you hit {more} harder from up there.',
    seconds: 10.6, cooldown: 105, power: { radius: 3.6, dmg: 1.1, stun: 1.3, last: 8, more: 1.25, stand: 2.0 },
    colors: { main: [1.2, .74, .42], hot: [1.9, 1.35, .8], dark: [.09, .05, .05], dusk: [.02, .012, .04], card: '#ffe6cc', ink: '#5b2f3c', edge: '#e0a878', stone: ['#c99a78', '#f0cfa6', '#8d5f5a'] },
    needs: done('redmoon.halfStep'), hint: 'A man counts the steps every evening. He keeps getting one too many.',
    answers: [
      { id: 'met', when: pick('redmoon.halfStep', 'met'), line: 'He lent me the cushion!', why: 'You introduced Ambrose Tally to a step. They sit together now.', set: { last: 9 }, look: 'cushion' },
      { id: 'thirteen', when: pick('redmoon.halfStep', 'thirteen'), line: 'I’ve got a NUMBER now. Did you see my number?', why: 'You told Ambrose Tally to write it down: four hundred and thirteen.', set: { more: 1.28, last: 7 }, look: 'plate' },
      { id: 'twelve', line: 'You could say good evening. You don’t have to.', why: 'You told Ambrose Tally he was tired. The step still listens for him.', set: { stand: 2.3 } }],
  },
  asFresh: {
    order: 6, name: 'As Fresh as It Gets', land: 'redmoon', best: 'area', who: ['fishman'],
    sum: 'It doesn’t get very fresh.', sees: '“SQUID!” A cart tips over somewhere above you.',
    does: 'A very wet {hits} hits in a wide circle. The floor stays slippery for {last} seconds, and every enemy who runs on it falls over.',
    seconds: 9, cooldown: 95, power: { radius: 5.4, hits: 6, dmg: 2.2, last: 6, slip: 1.1 },
    colors: { main: [.22, .85, 1.0], hot: [.9, 1.5, 1.6], dark: [.015, .06, .09], dusk: [.012, .02, .06], card: '#cdf3ff', ink: '#14506b', edge: '#45b9d6', fish: ['#7fb6c9', '#e8f6f2', '#f2a04f', '#5d7fa6'], squid: ['#f26a7d', '#ffd1c4', '#a92f5b'] },
    needs: { any: [pick('redmoon.haul', 'pulled'), pick('redmoon.askedFish', 'yes')] }, hint: 'The loudest man on Harbor Row could use a hand on the rope.',
    answers: [
      { id: 'name', when: pick('redmoon.askedFish', 'yes'), line: 'It’s NESTOR! And it’s STILL GOOD!', why: 'You asked the Fish Man his name. He dropped a whole tray.', set: { last: 7 } },
      { id: 'pulled', line: 'GAP TWO! Catch! …It’s still good!', why: 'You took the rope in Gap Two, right where his wife stood for twenty years.', set: {} }],
  },
  nine: {
    order: 7, name: 'Nine', land: 'redmoon', best: 'endure', who: ['constance'],
    sum: 'She counts. You don’t have to get up until nine.', sees: 'She counts, out loud, slowly, over the whole fight.',
    does: 'For nine seconds you can’t go below 1 health. Every wound you take makes your next hit heavier.',
    seconds: 11, cooldown: 140, power: { last: 9, perWound: .3, most: 2.5, blow: 1 },
    colors: { main: [1.45, .72, .28], hot: [2.0, 1.5, .8], dark: [.10, .035, .03], dusk: [.03, .012, .03], card: '#ffe2a8', ink: '#7a2f1c', edge: '#d9803a' },
    needs: done('redmoon.stayDown'), hint: 'The big hall by the fountain smells of onions. Go hungry.',
    answers: [
      { id: 'hand', when: pick('redmoon.nine', 'hand'), line: 'NINE! …Here. Take mine.', why: 'At nine, you held up one hand. That’s the hard one.', set: { perWound: .27 }, look: 'hands' },
      { id: 'soup', when: pick('redmoon.nine', 'soup'), line: 'NINE! …Soup’s ready!', why: 'At nine, you asked about the soup. She’s had to start making it better.', set: { heal: .15, perWound: .25 } },
      { id: 'stay', when: pick('redmoon.nine', 'stay'), line: 'NINE! …Take your time.', why: 'At nine, you stayed down and looked at her ceiling. She came and lay down, too.', set: { last: 9, blow: .8 } },
      { id: 'won', when: pick('redmoon.nine', 'won'), line: 'NINE! …Look up, honey!', why: 'You put Big Constance on the floor of her own ring. She’d forgotten about the ceiling.', set: { most: 2.7 } },
      { id: 'up', line: 'NINE! …Up you get!', why: 'At nine, you got up. It took both hands and her boot.', set: {} }],
  },
  handleHead: {
    order: 8, name: 'Handle, Then Head', land: 'redmoon', best: 'refresh', who: ['seventeen'],
    sum: 'Every part of him has been changed. Not the kindness.', sees: 'A brass hand mends your weapon in the middle of a swing.',
    does: 'Your abilities are ready again (your ultimate gets half its wait back), and your next {hits} hits land {more} harder.',
    seconds: 4.8, cooldown: 125, power: { hits: 3, more: 1.35, ult: .5 },
    colors: { main: [1.5, .92, .3], hot: [2.2, 1.7, .8], dark: [.09, .05, .015], dusk: [.022, .016, .035], card: '#fff6cf', ink: '#8a4a14', edge: '#f0b445', brass: ['#8a4a14', '#e0a23a', '#ffe59a'], copper: '#d9764a' },
    needs: done('redmoon.seventeenQuest'), hint: 'Under the bridge in the gardens, a brass man hums a tune that never ends.',
    answers: [
      { id: 'mend', when: pick('redmoon.seventeen', 'mend'), line: 'There. How’s your left knee?', why: 'You changed the last old piece in Seventeen. He’s well, and he’s new, and he’s still kind.', set: {}, look: 'hand' },
      { id: 'finish', line: null, why: 'You let the tune finish. Every hour he plays it, all the way to the last note.', look: 'tune',
        sees: 'A tune plays that you almost know. This time, it gets to the end.',
        does: 'For {tune} seconds, enemies slow down to the tune, and they only hit on its beat. Read it, and they can’t touch you.', set: { tune: 9.6, slow: .4, radius: 11 }, seconds: 10.6 }],
  },
  notTonight: {
    order: 9, name: 'Not Tonight', land: 'redmoon', best: 'save', who: ['bastian', 'livia'], itself: true,
    sum: 'One lamp out there has your name on it.', sees: 'A lamp boat slides in where you fell, and its light goes out instead of you.',
    does: 'Works by itself. The first time you would die, you stand up with {health} health. Then it rests for ten minutes.',
    seconds: 4.4, cooldown: 600, power: { health: .35, safe: 2, push: 4.5 },
    colors: { main: [1.5, .8, .24], hot: [2.0, 1.5, .8], dark: [.01, .05, .07], dusk: [.006, .02, .04], card: '#d8f4ee', ink: '#123f4c', edge: '#57c9b4', water: ['#0d4a55', '#57e0b8'] },
    needs: done('redmoon.ownLight'), hint: 'One of the lamps on the bay won’t go out. Ask the man with the net.',
    answers: [
      { id: 'truth', when: pick('redmoon.livia', 'truth'), line: 'Not tonight. And get off my rope.', by: 'livia', why: 'You told Bastian Reed who fills the lamp. Now they row out together.', set: {}, look: 'both' },
      { id: 'miracle', when: pick('redmoon.livia', 'miracle'), line: 'Not tonight. …Call it a miracle. People like that.', by: 'bastian', why: 'You told Bastian Reed it was a miracle. He knew what you were doing.', set: { health: .4, safe: 1.5 } },
      { id: 'tired', line: 'She isn’t dead. Neither are you.', by: 'bastian', why: 'You told Bastian Reed that Livia is tired. He put the lamp out himself. He keeps another one lit, just in case.', set: { safe: 2.8, health: .32 } }],
  },
  theHaul: {
    order: 10, name: 'The Haul', land: 'redmoon', best: 'gather', who: ['fishman', 'linnet', 'crane'],
    sum: 'Sixty strangers and one rope. They aren’t strangers.', sees: 'Three stamps, far away. A red rope runs through the fight, and a whole street leans back.',
    does: 'Every enemy in sight is dragged into one line in front of you.',
    seconds: 5.6, cooldown: 150, power: { radius: 15, dmg: .9, stun: 1.2, line: 3.4 },
    colors: { main: [1.5, .22, .24], hot: [2.0, 1.1, .7], dark: [.11, .015, .03], dusk: [.045, .008, .035], card: '#ffe0cc', ink: '#7a1526', edge: '#e0404a', rope: ['#7a1022', '#d3273c', '#ff8a78'] },
    needs: done('redmoon.wayDown'), soon: 'redmoon.wayDown', hint: 'The whole street would have to owe you one.',   // soon = that quest isn't written yet (main quest 8)
    answers: [
      { id: 'pulled', when: pick('redmoon.haul', 'pulled'), line: 'GAP TWO! And… LEAN!', why: 'You took the rope the very first time. You pull like you’ve got somewhere to be.', set: {} },
      { id: 'watched', line: 'There’s always been room! And… LEAN!', why: 'You kept your hands in your pockets, the first time. Nobody minded. They saved you a gap.', set: { stun: 1.4 } }],
  },
};

// WHEN things happen, in seconds after the call. The drawing and the rules read the same moments, so a blow always lands with its picture.
//   blow = the moment it counts        line = the voice line        leave = they go
export const BEATS = {
  goodEvening: { seep: .3, up: .62, blow: 1.35, line: 2.35, leave: 4.3 },
  lightsOn: { lamps: [.75, 1.12, 1.48, 1.84, 2.2, 2.56], sulk: 4, kick: 3.3, blow: 1.48, line: 3.7, leave: 5.2 },   // sulk = the lamp that hates her
  ninthPrompt: { land: .5, ahem: .85, inhale: 1.35, crow: 1.95, blow: 2.32, line: 3.25, leave: 4.25 },
  nobodyMissesIt: { roll: .3, stop: 1.62, blinks: [2.3, 2.72, 3.14], blow: 2.72, line: 3.4 },
  mindTheStep: { rumble: .12, blow: .8, down: 1.95, line: 2.5 },
  asFresh: { shout: .2, blow: 1, hits: [1, 1.42, 1.68, 1.92, 2.14, 2.42], man: 2.65, line: 3.45, leave: 4.9 },
  nine: { ring: .15, up: .3, first: .9, every: 1, blow: .3, nine: 8.9 },
  handleHead: { open: .15, hand: .4, taps: [1.1, 1.45, 1.95], blow: 1.95, line: 2.3, leave: 3.55, start: .7, note: .6 },   // start and note = the tune
  notTonight: { boat: .45, out: 2, blow: 2.05, line: 2.35, leave: 3.35 },
  theHaul: { stamps: [.25, .7, 1.15], blow: 1.5, taut: 2.3, line: 1.18, cheer: 2.65, leave: 4.3 },
};
// Where a favor is called to: the hero, the thick of the crowd, or the strongest enemy. free = also without an enemy in reach.
export const PLACE = { goodEvening: 'hero', lightsOn: 'hero', ninthPrompt: 'hero', nobodyMissesIt: 'strong', mindTheStep: 'crowd', asFresh: 'crowd', nine: 'hero', handleHead: 'hero', notTonight: 'hero', theHaul: 'hero' };
export const FREE = ['handleHead', 'nine'];
