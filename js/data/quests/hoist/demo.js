// WORDS THAT ARE DIFFERENT IN THE DEMO (the owner, Dec 31, 6:59 pm). In the full story Old Wendell finds the hero shipwrecked and brings him to Halfstorm. The demo leaves Nolan's three days out: he takes the boat there himself, so nobody found him.
// The full story's lines stay untouched in their own files (Trudy's are the owner's own) and come back by themselves with the three days. Pure, imports nothing.
const WORDS = [
  ['since Wendell brought you in', 'since you got here'],
  ['You’re the one Wendell found, aren’t you? He told us you got shipwrecked on that little island out there. So what are you going to do now?', 'You’re the one who came in on that little boat, aren’t you? So what are you going to do now?'],
  ['Trudy told me. Then she came back and told me again.', 'Trudy told me. Then she came back and told me again. That little boat you came in on won’t make it across open water.'],          // why he needs Arlo's boat (his go, Dec 31, 7:30 pm)
];
const say = text => WORDS.reduce((t, [was, now]) => t.replace(was, now), text);
export const demoWords = m => ({ ...m, SCENES: m.SCENES.map(s => ({ ...s, lines: s.lines.map(l => l.text ? { ...l, text: say(l.text) } : l) })) });
