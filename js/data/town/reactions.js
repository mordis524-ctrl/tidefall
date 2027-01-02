// WHAT ANY TOWN SAYS WHEN YOU DO SOMETHING IN FRONT OF IT (js/town/react.js). Pure data, the same for every town of the game. What they have HEARD about you is in js/data/fame.js.
// A line is a text, or { m: manner, t: text } for people of that manner. Manners: warm, sour, shy, loud, old, kid. {crew} = what they call you here, {name} = the hero.
// chance = how often it happens at all, rest = seconds until this one can happen again, near = meters.
import { NEW } from '../newLooks.js';   // DEMO: he came on a boat of his own
const m = (who, t) => ({ m: who, t });
export const REACTIONS = {
  hurt: { chance: 1, rest: 70, near: 6, lines: ['You’re bleeding. You know that, right?', m('warm', 'Oh, honey. Sit down before you fall down.'), m('sour', 'Don’t drip on the stones, I just washed them.'), m('loud', 'HEY! Somebody get a bandage over here!'), m('shy', 'Are you okay? You don’t look okay.'), m('old', 'I’ve buried people who looked better than you.'), m('kid', 'Whoa. Can I see it?')] },
  wet: { chance: 1, rest: 60, near: 6, lines: ['You’re soaked.', m('warm', 'You’ll catch your death. Go stand by Patty’s fire.'), m('sour', 'We’ve got stairs. And you went with the water.'), m('loud', 'How’s the water?'), m('old', 'In my day we took our boots off first.'), m('kid', 'You smell like a fish!')] },
  splash: { chance: 1, rest: 25, near: 16, lines: ['Did you see that?', m('loud', 'Ha! Did you SEE that?'), m('sour', 'Scared off every fish in the harbor. Thanks.'), m('warm', 'Are you all right down there?'), m('old', 'One of these days somebody’s going to miss.'), m('kid', 'DO IT AGAIN!')] },
  bump: { chance: 1, rest: 14, near: 2, lines: ['Hey, easy.', 'Watch it.', m('warm', 'Oop! Sorry, hon.'), m('sour', 'I’m standing here.'), m('loud', 'Whoa! Where’s the fire?'), m('shy', 'Sorry! Sorry. My fault.'), m('old', 'I break easy, you know.'), m('kid', 'Hey!')] },
  rush: { chance: .3, rest: 40, near: 2.4, lines: ['Slow down!', m('sour', 'No running on the stairs!'), m('loud', 'Go, go, go!'), m('old', 'Everybody’s in a hurry until they’re my age.'), m('kid', 'I’m faster!')] },
  hop: { chance: .5, rest: 45, near: 5, lines: ['What are you jumping at?', m('sour', 'You’ll come through my floor.'), m('loud', 'Higher!'), m('warm', 'Somebody’s got energy today.'), m('old', 'My knees hurt just watching you.')] },
  climb: { chance: 1, rest: 40, near: 9, lines: ['Get down from there!', m('warm', 'You’re making me nervous up there.'), m('sour', 'That’s not a ladder. That’s somebody’s property.'), m('loud', 'What’s the view like?'), m('kid', 'I’m not allowed up there!')] },
  stare: { chance: 1, rest: 50, near: 2.6, lines: ['Did you want something?', 'Is there something on my face?', m('warm', 'You okay, hon? You’ve been standing there a while.'), m('sour', 'Take a picture. Or don’t. Go away.'), m('shy', 'Um. Hi. Still here?'), m('loud', 'Are we having a contest? I’m winning.'), m('old', 'Either say something or sit down.')] },
  late: { chance: .35, rest: 120, near: 5, lines: ['You should be inside by now.', m('old', 'Don’t stand near the water at this hour.'), m('sour', 'It’s late. Go to bed.'), m('shy', 'I don’t like it out here after dark.')] },
  inHouse: { chance: .4, rest: 200, near: 4, lines: ['Shut the door, you’re letting the cold in.', m('warm', 'Come on in, come on in.'), m('loud', 'Look who it is!')] },
  blade: { chance: .6, rest: 300, near: 5, lines: ['Is that a new one? On your back?', m('loud', 'Look at the SIZE of that thing!'), m('old', 'Nice weapon. What happened to the last one?'), m('kid', 'Can I hold it?')] },
  grown: { chance: .5, rest: 400, near: 5, lines: ['You look different. Bigger. Did you get bigger?', m('old', 'You stand differently than when you got here.'), m('loud', 'Look at those arms!'), m('shy', 'I wouldn’t want to be a crab right now.')] },
  risen: { chance: 1, rest: 300, near: 6, lines: ['You’re alive? Stan said you were dead.', m('warm', 'You scared me half to death. Come here.'), m('sour', 'So you’re not dead. All right.'), m('loud', 'PAY UP! I told you! I told you they’d be back!'), m('old', 'Back again. You’re worse than the tide.'), m('kid', 'Are you a ghost? Say something ghosts can’t say.')] },
  back: { chance: 1, rest: 900, near: 6, lines: ['Haven’t seen you in a while.', m('warm', 'There you are! I was starting to wonder.'), m('sour', 'Oh. You’re back.'), m('loud', 'Look who remembered us!')] },
  hello: { chance: .5, rest: 9, near: 5, by: { 0: ['Hi.', m('sour', 'What.'), m('shy', '…'), m('warm', 'You need anything, you ask, okay?')], 1: ['Hey there.', m('warm', 'Hi, hon.'), m('loud', 'Hey! HEY! How are you!'), m('shy', 'Hi.'), m('old', 'Good to see you walking around.')], 2: ['Hey, {name}.', m('warm', 'You eating enough, {name}?'), m('loud', '{name}! Get over here!'), m('sour', '{name}. Fine. Good to see you.'), m('shy', 'Hi, {name}.')], 3: ['There goes {crew}.', m('loud', 'Make way! It’s {crew}!'), m('warm', 'I tell everybody I know you.'), m('old', NEW.evershore && !NEW.threeDays ? 'I remember when you first got here.' : 'I remember when you washed up here with one boot.')], 4: ['That’s {crew}. In person.', m('loud', '{crew}! IN OUR STREET!'), m('shy', 'I can’t believe I know you.')] } },
  away: { chance: .8, rest: 16, near: 5, lines: ['…', 'I’ve got things to do.', m('sour', 'Keep walking.'), m('shy', 'I should go in.'), m('old', 'I’m not in the mood today.')] },          // after something dark: they don't want to talk
  street: { chance: 1, rest: 100, near: 14, lines: [m('loud', 'STREET’S GOING UP! Get your feet off it!'), m('sour', 'Push! It’s not going to lift itself!')] },
  streetDown: { chance: 1, rest: 100, near: 14, lines: [m('loud', 'She’s down! Go on, get to work!'), m('sour', 'Easy. EASY. Let her down slow.')] },
};
// two people who talk to each other: [who, text], who = 0 or 1. They stop when you come close
// After these last words the other one laughs (js/town/react.js, switch `moreMotions`). Jokes only
export const FUNNY = ['He had a fish.', 'That’s how she makes it.', 'It’s a big door.', 'That’s Ike talking.', 'With a knife?'];
export const SMALLTALK = [
  [[0, 'My cousin says it rained fish over there last week.'], [1, 'Your cousin says a lot of things.'], [0, 'He had a fish.']],
  [[0, 'Did you sleep?'], [1, 'Some. You?'], [0, 'Some.']],
  [[0, 'You owe me for the nets.'], [1, 'I know I owe you for the nets.'], [0, 'I’m just saying it so you know I know.']],
  [[0, 'Smell that? Nora’s burning something.'], [1, 'That’s how she makes it.']],
  [[0, 'I’m thinking of painting the door.'], [1, 'You’ve been thinking about it since spring.'], [0, 'It’s a big door.']],
  [[0, 'The kids are up on the roof again.'], [1, 'Whose kids?'], [0, 'Everybody’s.']],
];
