// THE OPENING ON THE BEACH (?zone=startIsland&opening): every place, word and number. The scene itself: js/opening/.
// Draft 1 of the script, the owner reads it out loud before it is locked. Heroes made here have a save drawer of their own (js/save.js).
// Test: &at=wreck, pool, crab or butterfly starts later, with &cls=mage and so on.
export const PLACES = {
  wake: [-7.0, 16.9], fire: [-3.4, 14.6], minnow: [-5.16, 15.06], minnowFace: -.95, weed: [.235, .055]/* seaweed above the head bone, above the shoulder */, seat: .36,
  rack: { x: [-18.4, -13.6], z: 16.9, eye: [-16, 21.0] },
  pool: { at: [-9.8, 18.1], r: [1.72, 1.16], stand: [-9.8, 19.65] },
  crab: { hops: [[-12.6, 26.2], [-12.1, 24.6], [-11.6, 23.3], [-11.25, 22.25]]/* a rock that is nearer every time you look */, fight: [-5.0, 18.8], hero: [-1.0, 18.5]/* side by side: seen from the south, neither hides the other */, sea: [-4.6, 26.4], scale: 1.8, solid: 1.3, tint: [1.22, 1.12, 1.12], glow: [.13, .022, .016]/* so the shade on him is deep red, not black */ },
  trail: [[-5.75, 7.4], [-.2, .6], [12.4, 4.4], [16.6, 14.8], [17.4, 22.4]],
};
export const MINNOW = {
  id: 'minnow', name: 'Minnow', color: '#1f8f8a',
  look: { model: 'minnow' }, body: { url: 'assets/models/minnow.glb', height: 1.74, glow: 0x2e2e2e, inkBack: .03 },   // a grown woman, about as tall as the hero
};
export const WORDS = {
  question: { lines: ['One question, before you wake.', 'What do you want most?'],
    answers: [['home', 'To go home.'], ['strong', 'To be strong.'], ['together', 'To not be alone.']],
    after: { home: 'Then remember the way.', strong: 'Then get up.', together: 'Then open your eyes.' } },
  wake: [['minnow', 'Oh! You’re awake. I was starting to think I was alone out here.'], ['hero', 'Where are we?'], ['minnow', 'I was hoping you’d know. I can’t remember anything. Just my name.'], ['minnow', 'Minnow. What’s yours?']],
  named: [['minnow', 'I like that. So that’s two names and one fire. We’re practically a town.'], ['minnow', 'There are weapons in that wreck. You should grab one. Things crawl out of the water here.']],
  took: {
    warrior: 'A sword. Good. I was hoping you’d be the kind that stands in front.',
    ranger: 'A bow. Good. Then nothing gets close enough to ask us questions.',
    rogue: 'Two knives. You didn’t even look at the other ones, did you?',
    mage: 'It lit up when you touched it. It didn’t do that for me.',
    summoner: 'That one hums at night. I think it was waiting for somebody.',
  },
  seaweed: 'Oh, and you’ve got seaweed all over you. There’s a pool by the water, if you want to see how bad it is.',
  face: 'There you are. It’s nice to finally see your face.',
  rock: ['Um … is that rock walking?', 'So that’s … not actually a rock. Oh no.'],
  fight: {
    swing: { warrior: 'Okay, don’t think about it, just swing!', ranger: 'Okay, don’t think about it, just shoot!', rogue: 'Okay, don’t think about it, just stab it!', mage: 'Okay, don’t think about it, just point that thing at it!', summoner: 'Okay, don’t think about it, just point that thing at it!' },
    claw: 'The big claw! Get out from under it!', again: 'It’s doing it again! Roll!', stuck: 'It’s stuck! Hit it with everything you’ve got!', remind: 'Now! While it’s stuck!',
  },
  won: [['minnow', 'You did it! Oh, wow. Are you hurt?'], ['hero', 'I’m okay.']],
  butterfly: [['minnow', 'Look at that. I think it wants you to follow it.'], ['hero', 'You’re not coming?'], ['minnow', 'I can’t. I keep feeling like somebody’s coming back here, and I’m supposed to keep the light on.'], ['hero', 'Then I’ll come back too.'], ['minnow', 'Okay. And if you meet anybody who’s missing a Minnow, tell them I’m down here.']],
  back: ['You came back! I kept the light on.', 'Still here. Still two names and one fire.'],
};
export const HINTS = { wreck: 'Click the wreck', weapon: 'Pick a weapon. It is your class.', pool: 'Click the tide pool', crab: 'Click the crab to attack', dodge: k => `Press [${k}] to dodge`, first: (k, name) => `Press [${k}] for ${name}`, follow: 'Follow the butterfly' };
export const CLASS_ORDER = ['warrior', 'rogue', 'ranger', 'mage', 'summoner'];
