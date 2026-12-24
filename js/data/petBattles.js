// PET BATTLES, everything that can be changed without touching code: personalities, the pets' moves, places, numbers.
// Rules: js/battles/rules.js. What the checker proves after every change here: node tools/pets/check-battles.mjs
// Plan and the owner's decisions: docs/design/pet-battles.md

// The ring: each one gets on the nerves of the next (`beats`). Color and shape are the same everywhere in the game.
export const PERSONALITIES = {
  showoff: { name: 'Show-off', color: '#ff5a4e', deep: '#a81f34', shape: 'star', beats: 'sleepy', because: 'Nobody can sleep through that.' },
  sleepy: { name: 'Sleepy', color: '#5b9dff', deep: '#2447a8', shape: 'moon', beats: 'nosy', because: 'There’s nothing to find out.' },
  nosy: { name: 'Nosy', color: '#ffd23f', deep: '#a86a10', shape: 'eye', beats: 'sly', because: 'Finds the trick every time.' },
  sly: { name: 'Sly', color: '#a86bff', deep: '#55259c', shape: 'mask', beats: 'cuddly', because: 'They believe everything.' },
  cuddly: { name: 'Cuddly', color: '#ff86c0', deep: '#b0336f', shape: 'heart', beats: 'grumpy', because: 'Melts. And hates it.' },
  grumpy: { name: 'Grumpy', color: '#b9c0cc', deep: '#59616f', shape: 'cloud', beats: 'showoff', because: 'Won’t clap.' },
};

// Every pet there is has a personality. (`js/data/pets.js`, and the raven.)
export const PERSONALITY_OF = {
  pip: 'showoff', sprat: 'showoff', wisp: 'showoff', bud: 'sleepy', puff: 'sleepy', lux: 'sleepy', folio: 'nosy', scoop: 'nosy', zip: 'nosy',
  nib: 'sly', onyx: 'sly', raven: 'sly', tuft: 'cuddly', kip: 'cuddly', plum: 'cuddly', bell: 'grumpy',
};

// All numbers of the rules. "Tired" goes up from 0 to the pet's `awake`; then it naps.
export const RULES = {
  strong: 1.5, weak: .67,          // personality against personality
  again: .72,                      // the same move twice in a row: everybody saw it coming
  warm: 1.6, soft: .5, guard: .4,  // the next hit after warming up · with a bad conscience · against a shield
  drowsy: 7, bounce: .5,           // tired per round while yawning · what Bud still feels of a hit he sends back
  snack: 22, snacks: 2, mostSnacks: 3, swapRest: 3,   // a pet that goes to sit down gets a little of its breath back
  friend: .25,                     // a best friend (5 hearts) gets up from its first nap with this much left, once per battle
  full: 100, clap: { hit: 9, strong: 24, clever: 28, save: 24, guard: 28, caught: 30, steal: 15, small: 10 },
  truth: .9,                       // how often the thought bubble is true
  late: 6, lateBy: 4, latest: 14,   // from this round on it gets late: everybody in front is a little more tired each round, and a little more again
};

// job: hit, help, prank or own. mood: the picture in the thought bubble. first: goes before everything but swaps and snacks.
// `says` is on the button, in plain words. Effects: js/battles/rules.js, `DO`.
export const FIGHTERS = {
  pip: { awake: 65, quick: 4, moves: [
    { id: 'watchThis', name: 'Watch This', job: 'hit', mood: 'hit', power: 36, says: 'A somersault with sparks. Hits hard.' },
    { id: 'warmingUp', name: 'Warming Up', job: 'help', mood: 'plan', wake: 6, warm: true, says: 'A small rest. The next hit is much bigger.' },
    { id: 'deepBow', name: 'A Deep Bow', job: 'prank', mood: 'prank', power: 15, cross: true, says: 'So annoying that they can only hit back next round.' },
    { id: 'crowdLovesMe', name: 'They Love Me', job: 'own', mood: 'hit', power: 18, cheer: 34, says: 'Hits harder the more lanterns are lit.' },
  ], grand: { id: 'bigFinish', name: 'The Big Finish', power: 50, says: 'The whole sky joins in.' } },
  bud: { awake: 73, quick: 1, moves: [
    { id: 'timber', name: 'Timber', job: 'hit', mood: 'hit', power: 38, says: 'He just falls over. On them.' },
    { id: 'underTheCap', name: 'Under the Cap', job: 'help', mood: 'guard', first: true, guard: true, wake: 5, says: 'Shields whoever is in front from the next hit.' },
    { id: 'yawnsAreCatching', name: 'Yawns Are Catching', job: 'prank', mood: 'prank', power: 10, drowsy: 3, says: 'They get more tired for three rounds.' },
    { id: 'justSitting', name: 'Just Sitting Here', job: 'own', mood: 'wait', first: true, bounce: true, says: 'Whatever hits him bounces back.' },
  ], grand: { id: 'hundredAutumns', name: 'A Hundred Autumns', power: 34, wakeSelf: 24, says: 'Everything falls. Slowly.' } },
  kip: { awake: 81, quick: 2, moves: [
    { id: 'happyTail', name: 'Happy Tail', job: 'hit', mood: 'hit', power: 36, says: 'So glad to see them that things get knocked over.' },
    { id: 'bathTime', name: 'Bath Time', job: 'help', mood: 'care', wakeWorst: 24, says: 'Freshens up your most tired pet.' },
    { id: 'bigWetEyes', name: 'Big Wet Eyes', job: 'prank', mood: 'prank', power: 17, soft: true, says: 'They feel terrible. Their next hit is only half.' },
    { id: 'comeHere', name: 'Come Here, You', job: 'own', mood: 'hug', power: 23, drain: .5, says: 'A long hug. Tires them, freshens Kip up.' },
  ], grand: { id: 'everyLantern', name: 'Every Lantern in the Bay', power: 26, wakeAll: 22, says: 'Freshens up your whole team.' } },
  zip: { awake: 80, quick: 5, moves: [
    { id: 'comingThrough', name: 'Coming Through', job: 'hit', mood: 'hit', power: 38, says: 'Straight ahead, very fast, no brakes.' },
    { id: 'honeyForAll', name: 'Honey for Everyone', job: 'help', mood: 'care', wakeAll: 13, says: 'Freshens up all your pets a little.' },
    { id: 'whatsInHere', name: 'What’s in Here?', job: 'prank', mood: 'prank', power: 17, steal: true, says: 'Goes through their basket and takes a snack.' },
    { id: 'caughtYou', name: 'Caught You', job: 'own', mood: 'peek', power: 52, sneaky: 14, says: 'Very strong if they do anything but hit.' },
  ], grand: { id: 'midsummer', name: 'Midsummer', power: 54, says: 'The whole harbor blooms.' } },
};

// Each place adds one small thing, or nothing. `line` is all anybody ever has to read about it.
export const PLACES = {
  harbor: { name: 'Harbor Row', line: 'Now and then a wave comes over the wall. It’s cold, and it wakes up whoever is more tired.', every: 3, wake: 12, who: 'moreTired' },
  square: { name: 'A town square', line: 'People stop and watch. The lanterns fill up faster here.', claps: 1.3 },
  coliseum: { name: 'A coliseum', line: 'The crowd has a favorite. It starts with a little applause.', favorite: 25 },
  sky: { name: 'High up', line: 'The wind turns every third round and helps whoever is behind.', every: 3, wake: 12, who: 'behind' },
  meadow: { name: 'A meadow', line: '' },
};
