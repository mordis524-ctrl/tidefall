// THE PEOPLE WHO BATTLE WITH PETS. One entry each: who they are, their three pets (own names, own coats), and what they say while they play.
// Nobody explains the rules. Whoever listens to them for one round knows them anyway: `first` lines come once, when the thing really happens.
// {me} = the hero's name, {mine} / {hers} = the pets in front, {a} beats {b} = the two colors that just met.
export const HANDLERS = {
  winnie: {
    name: 'Winnie Hollis', job: 'Has never won', place: 'harbor', bold: .25,
    team: [{ id: 'zip', name: 'Mrs. Fuss', coat: 150 }, { id: 'kip', name: 'Duchess', coat: 215 }, { id: 'bud', name: 'Gerald', coat: -62 }],
    lends: [{ id: 'pip', name: 'Pip' }, { id: 'bud', name: 'Bud' }, { id: 'kip', name: 'Kip' }, { id: 'zip', name: 'Zip' }],
    voice: { pitch: 228, sway: .3, pace: 7.8, size: 1.02, breath: .16, buzz: 'round', bounce: .16 },
    lines: {
      open: ['Eleven years, and I haven’t won once. You wouldn’t believe the people you meet.', 'Another one? Oh, good. I put the kettle on for nothing.', 'Gerald’s been practicing. Mostly lying down.'],
      lend: ['No pets with you? Take three of mine. Pip’s vain, Bud’s asleep, and Kip loves you already.', 'Take whoever you like. They don’t know which side they’re on. It’s very restful.'],
      fill: ['You’re a pet short. Take one of mine, it’ll think it was its own idea.', 'That’s not three. Here, borrow one. They like getting out.'],
      first: {
        mood: '{hers} can’t keep a thing to herself. Whatever’s in that bubble is what’s coming. Well. Nine times out of ten.',
        strong: '{a} beats {b}! It’s sewn into the mat. I sewed it in so I’d stop forgetting.',
        strongMe: '{a} beats {b}. That one was on the mat, dear. I’m so sorry. It was very good, though.',
        again: 'Twice in a row? They saw that one coming.',
        lantern: 'Oh, they lit a lantern for you! They like clever better than hard. Fill all ten, and your pet gets to do the big one.',
        lanternMe: 'A lantern! For us! They like clever better than hard, you know. Whoever fills the last one gets to do the big one.',
        star: 'All ten! Well, go on. I want to see it as much as you do.',
        starMe: 'All ten? Us? {hers}. {hers}, look at me. This is it.',
        nap: 'And good night. No harm done, they’re only tired. Three naps, and it’s bedtime for everybody.',
        napMe: 'There goes {hers}. Look at that. Out like a candle. Three naps, and I’ve lost again.',
        wave: 'That’ll be the wave. It always gets the sleepy one. I think it does it on purpose.',
        late: 'It’s getting late. They all get tired faster now.', swap: 'Good idea. A fresh pair of eyes.', snack: 'You’ve got two of those. I always eat one of mine before we start.',
        caught: 'Caught him right in the middle of being clever!', shield: 'Under the cap! Nothing gets through that. The next one will, though.', bounce: 'He just sits there! And it comes right BACK!',
      },
      cheer: ['Oh, that was lovely. Do your pets do birthdays?', 'I didn’t even see it. Do it to me again sometime.', 'Don’t go easy on us. Gerald can tell.', 'I had a plan. It was a good plan. I’ve forgotten it.', 'Look at {mine}! Who’s a good, good… sorry. I’m on the other side.', 'My mother always said, “Winnie, stop clapping for the wrong team.”', 'I should be writing this down.'],
      ours: ['Did you see that? {hers} did that!', 'Good, {hers}! Good! Sorry. Good, though!', 'I don’t know who taught them that. It wasn’t me.'],
      won: ['Eleven years and one day. Thank you, that was my favorite one.', 'Lost again! Did you see Gerald, though? Did you SEE him?', 'You won! I’m so happy for you. I mean it. I’ve had a lot of practice.'],
      lost: ['I… won? No. Count again. …Oh. Oh no. What do I do now?', 'Did we just… don’t tell anybody. Please. I’ve got a name to keep up.'],
      stop: 'Any time. We’re here every night. Gerald can’t remember the way home.',
    },
  },
};
// ---------- where they stand in the land, and the short talk before a battle (js/battles/corner.js) ----------
export const CORNERS = { winnie: { land: 'redmoon', at: [-9.6, 92.6], mat: [-12.4, 91.4], face: -.35 } };
export const PEOPLE = [{ id: 'winnie', name: 'Winnie Hollis', job: 'Has never won', at: CORNERS.winnie.at, face: CORNERS.winnie.face, look: { model: 'heroFRobe', hair: '#e4dccb', dye: { main: 'violet', trim: 'sunflower', metal: 'slate' }, scale: 1.02 }, voice: HANDLERS.winnie.voice,
  lines: [{ id: 'winnie.new', once: true, text: 'Mind the mat, dear. Gerald’s on it.' }, { id: 'winnie.a', text: 'Any time. We’re here every night.' }] }];
export const DRESS = { winnie: { wear: [['bun', '#e4dccb'], ['shawl', '#d9577c'], ['glasses', '#7a3a5a']], build: [.95, 1.12, 1.06], idle: .9 } };
export const SCENES = [
  { id: 'pets.winnie.first', lines: [{ who: 'winnie', text: 'Mind the mat, dear. Gerald’s on it.' }, { who: 'winnie', text: 'You don’t happen to battle, do you? Pets, I mean. Nobody gets hurt. They get tired, and then they nap. It’s the nicest evening you can have standing up.' }], choices: [{ text: 'Unroll the mat, then.', do: { signal: 'pets.winnie' } }, { text: 'Who’s Gerald?', to: 'pets.winnie.gerald' }, { text: 'Not tonight.' }] },
  { id: 'pets.winnie.gerald', lines: [{ who: 'winnie', text: 'The frog. He’s asleep. That’s Duchess with the crown, and that’s Mrs. Fuss, she’ll be through your pockets in a minute.' }, { who: 'winnie', text: 'I’ve lost with them every night for eleven years. I wouldn’t trade them for anybody who wins.' }], choices: [{ text: 'Then let’s see it.', do: { signal: 'pets.winnie' } }, { text: 'Maybe later.' }] },
  { id: 'pets.winnie.again', lines: [{ who: 'winnie', text: 'There you are! I told Gerald you’d come back. He opened an eye.' }], choices: [{ text: 'Another one?', do: { signal: 'pets.winnie' } }, { text: 'Just saying hello.' }] },
  { id: 'pets.winnie.lost', lines: [{ who: 'winnie', text: 'I won. I still can’t get over it. I haven’t told a soul. Well. The Fish Man. And his brother. And the boat.' }], choices: [{ text: 'I want a rematch.', do: { signal: 'pets.winnie' } }, { text: 'Your secret’s safe with me.' }] },
];
