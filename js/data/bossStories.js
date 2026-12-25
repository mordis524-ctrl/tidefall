// THE STORIES OF THE BIG BOSSES (switch `bossStories`), told once after the first win. The words are the owner's: never change one without asking him.
// Not every boss has one. More are written and stay out of the repo until their bosses are here.
//   id = the enemy's type · parts = the words, cut where a new line comes onto the screen. Together they are the whole story.
//   A VOICE LATER: one file per story, assets/audio/voices/bossStories/lines.json: { "captain.0": ["captain.mp3", 19.5] }
// Code: js/stories/. Check: node tools/check-stories.mjs. Test: &bossStory=captain on a game link with &new=bossStories.
export const BOSS_STORIES = {
  captain: { name: 'The Drowned Captain', parts: ['He could have saved himself. He had a boat, and there was still time.', 'But his crew was below deck, so he went back down for them.', 'That was a hundred years ago. Every night, he still sets the table for thirty.', 'He never understood why nobody ate.'] },
  tollkeeper: { name: 'The Tollkeeper', parts: ['His job was to ring the bell if the sea ever came. One night, it did.', 'He rang it until it cracked, and hundreds of people got out because of him.', 'But nobody came back to tell him he could stop.', 'So he’s still ringing.'] },
  hush: { name: 'The Hush', parts: ['She wasn’t born. Somebody made her, and the first thing she ever did was laugh.', 'He didn’t like that. So he took her voice and gave her a blade instead.', 'One night, she slaughtered a village.', 'They never heard her coming.'] },
  unfinished: { name: 'The Unfinished', parts: ['Somebody ordered a suit of armor, and wouldn’t say who it was for. The smith worked on it for years.', 'One night, before it was done, it stood up on its own. There was nobody inside.', 'It’s been watching people ever since, trying to learn how to be one.'] },
  orren: { name: 'Orren, Keeper of Dusk', parts: ['The king had one perfect evening, and he told Orren to make it last.', 'So Orren stole the songs of the birds that wake up the sun. No songs, no morning.', 'He’s been holding that evening in place ever since.', 'The king never even thanked him.'] },
};
export const TELLING = {
  wait: 4.6,               // seconds after the win: the big "Victory!" goes first
  later: { orren: 9.5 },   // his gate has something to say before that
  arrive: 3,               // he left in the middle of it, or before: it starts over this long after he arrives somewhere
  inDemo: false,           // the demo gets the Captain's story once its voice is found (the owner, Dec 24)
};
