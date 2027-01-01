// A PRACTICE TALK, only with &talkPractice in a test link: Old Wendell on the long jetty in Hoist. It shows in one talk what Hoist itself doesn't have yet: recorded lines, one line without a
// recording, and an answer that is locked. Every word and every recording is one the game already has (redmoon/index.js, data/town/hoist.js). Goes away when the owner has picked his look.
const VOICE = 'assets/audio/voices/redmoon/', who = 'hoist.wendell';
export const PRACTICE = new URLSearchParams(globalThis.location?.search || '').has('talkPractice') ? {
  greet: p => p.id === who ? 'practice.talk' : null,
  scenes: [
    { id: 'practice.talk', lines: [
      { who, text: 'There you are. Watch your step, it’s wet. …So. How did it go?', sound: VOICE + 'way.wendell.1.mp3' },
      { who, text: 'Weather’s holding. When you want to go somewhere, you know where I am.' }],
      choices: [{ text: 'Aren’t you coming up?', to: 'practice.up' }, { text: 'Ask me tomorrow.', do: { stay: true } }, { text: '“Good evening. Local 13.”', when: { member: 'monsters' }, do: { stay: true } }] },
    { id: 'practice.up', lines: [
      { who, text: 'Me? Four hundred steps? No. Somebody has to watch the boat, and I’ve got a line in the water.', sound: VOICE + 'steps.boat.you.0.mp3' },
      { who, text: 'Nothing yet. But it’s a big bay. Go on, before your legs hear about it.', sound: VOICE + 'steps.boat.you.1.mp3' }] },
  ],
} : null;
