// TESS'S SWORD (switch `tessSword`, off; the owner's story of Dec 30, 2026, docs/EVERSHORE.md "Tess's sword"): every word, place and number.
// His first sword breaks on the last blow against the Hauler. Until Tess has made him a new one he has nothing but his fists. Only her sword cuts the chain on the Keep's door.
// Rules: js/evershore/swordRules.js. Remembered in hero.story.done: BROKE, MADE, CUT, SEEN (Hank has seen the sword).
export const FACTS = { broke: 'hoist.swordBroke', made: 'hoist.sword', cut: 'hoist.chain', seen: 'hoist.hankCell' };

// the sword: "Tess's First" out of ChatGPT's ten (js/data/newLooks.js tessFirst), steel in the colors of the crystal cavern in the Dandledown. Given by the forge now, not by the beach
export const SWORD = { from: 'raid', level: 5, rarity: 'rare' };
// always 1 damage (js/game/combat.js). gap = how close he steps up, hit = what differs from the sword's hits (SWINGS in js/data/openCombat.js)
export const FISTS = { gap: .72, hit: { reach: 1.7, wide: 50, others: 1, knock: .7, feel: 'light' } };

// the front half of the old blade: how it flies off (m, m/s), and its steel
export const SNAP = { long: .55, out: 2.6, up: 5.2, side: .9, steel: '#c9d3de', shine: '#3a4452', chips: ['#ffffff', '#dfe9f4', '#9fb4c8', '#ffd98a'] };

export const WORDS = {
  broke: 'Your sword broke', bare: 'All you have left is your fists', later: 'You don’t have a sword right now. Tess at the forge might be able to help.',
  chest: 'It’s locked tight. You’d need a good sword to get it open.', got: 'Tess gave you a new sword', note: 'Go see Tess at the forge about a new sword.',
};

// the chain: at = the middle of the door (x, z), out = the way toward the sea, strands [side, height] in m above the ground there
export const CHAIN = { at: [-178.79, -135.80], out: [-.677, -.736], link: [.15, .048], step: .285, turn: .6, floor: .86, blow: .24, far: 2.3, colors: ['#8d8496', '#9c8f98', '#a5796a', '#7c7890', '#b08468'],
  strands: [{ from: [-1.98, 4.5], to: [1.98, 1.9], sag: .32, d: .12 }, { from: [1.98, 4.5], to: [-1.98, 1.9], sag: .32, d: .22 }, { from: [-1.98, 3.0], to: [1.98, 3.0], sag: .42, d: .3 }] };
export const DOOR = { cut: 'Cut the chain', done: 'The chain is gone', said: 'There’s a heavy chain across the door. You can’t get it to move.' };
// the ore beside Tess, in the crystal cavern's colors, one side burned and dented by Hank. taps = seconds between her small hammer blows
export const QUEST = 'hoist.welcome';
export const FORGE = { size: .25, up: .2, side: 1.05, turn: -1.1, glow: '#1c1240', colors: ['#8a7bff', '#7465e0', '#9ff2ff', '#6a5cc8', '#a99bff'], burnt: ['#3a3038', '#51404a'], taps: [.42, .42, .3, .5, .38, .38, .3, .55] };
export const NOTES = {
  tale: 'A supper, a dream, a boat with nothing on it, and an empty chair.', party: 'Go to Patty’s for supper.', tess: 'Tess wanted you to come see her at the forge.', sword: 'Tess is working at the forge.',
  arlo: 'Arlo builds boats. He’s at the west end of the quay from seven in the morning. A bench is a good place to wait.', keep: 'Hank is in the Keep at the north end of Halfstorm. Cut the chain on the door with your new sword and bring him home.',
  waits: 'Did you get into the Keep yet? I keep thinking I hear him coming up the street.',
};

// Hank in the middle of his cell: at = from its middle (m), face = toward the door
export const HANK = { at: [2.15, 1.35], wide: .26, face: -2.2, view: 141, far: 2.8, head: 1.62, text: 'Talk to Hank',
  crate: { back: .62, size: .585, y: .5, r: .5, up: 6.5, down: 10 } /* he waits on a crate behind him (switch `townMotions`) and gets up when Nolan is `up` meters away, sits again beyond `down` */ };

// ---------- what they say. The owner reads every line before the switch goes on (docs/WRITING.md) ----------
export const GATE = {          // out by the drawbridge, after the fight (the first two are his since Dec 29)
  scene: ['That thing had a rope on me and I couldn’t get it off. You got there just in time, so thank you. I’m Tess, my dad’s the blacksmith here.',
    'You should go inside, because everybody’s going to want to meet you. Just cross the drawbridge and find Ike. He’s the loud guy standing by the big wheel.',
    'I saw your sword break, too, and that’s kind of my fault. Get something to eat first, and then come find me at the forge. I might have something for you.'],
  after: 'Go on in, Ike’s right by the big wheel. I’ll be over at the forge when you’re done eating.',
};
export const IKE = [
  'There they are! Watch the boards, the street’s still got sand all over it.',
  'Listen. We stood on that beach and you stood there with us, and you didn’t run. So you don’t pay for anything tonight, and if somebody tries to let you, you send them to me.',
  'Patty’s got supper on, so go on over there and eat something. I’ve got to pull this street up in a while, and I’d like you to be on this side of it when I do.',
];
export const PATTY = [
  'Come in and sit down. You can have any seat you want except the one over there with the plate in front of it. That’s Hank’s chair. He’s our blacksmith, and they took him a week ago.',
  'His daughter hasn’t eaten in here since. That’s Tess, the girl you saved down on the beach tonight. If you see her, tell her she needs to eat something.',
  'And go say hi to Trudy over by the fire before you leave. She’s been asking about you since Wendell brought you in.',
];
export const ARLO = ['Gus cuts wood out by the forest, and Bev up at the mill has the only sailcloth on Halfstorm.', 'The iron always came from Hank, so I can’t finish her until you bring him home.'];          // the second half only while Hank is gone
export const TESS = [
  'You found me. Sorry it’s so cold in here. I’ve lit this forge every morning since I was seven, and ever since they took my dad, I can’t get it to stay lit.',
  'He heard them coming that night, so he put me in the coal bin and sat on the lid. They didn’t even hurt him. They had a chair with them, and they pulled it out for him like he was coming over for dinner.',
  'They’ve got him in the old Keep, up at the north end of the island. I went up there by myself to get him, but there’s a big chain on the door, and I couldn’t even put a scratch in it.',
  'So here’s what I wanted to show you. This fell out of the sky when I was little, and my dad found it. He never made anything out of it. I always figured he was just sentimental about it.',
  'It’s all burned and dented on this side, so I guess he dropped it a few times. But look at it up close. It’s got a grain in it, like wood does.',
  'If I use the small hammer and follow the lines, I don’t think I’m going to need a fire. Give me a little while, okay?',
];
export const DONE = [
  'I can’t believe how easy that was. It pretty much came apart where I wanted it to. I don’t know why he let it sit there all this time.',
  'It’s yours, go ahead. It’s the first sword I ever made without him standing behind me, so if anything’s wrong with it, don’t tell me until you get back.',
  'If it’s as hard as I think it is, it’ll go right through that chain. So please, go get my dad. He’s got red hair and he talks too much. And tell him I’m not mad about the coal bin.',
];
export const CELL = [          // Hank in the Keep, after the Captain has fallen
  'Hey, over here! Please tell me you’re alive. I’ve been having supper with dead people for a week, and not one of them knows how to hold a conversation.',
  'Wait a minute. Where did you get that sword? That’s my ore. I worked on that thing for years. I burned it, I beat on it with every hammer I own, and all I ever did was dent it.',
  'Tess made that, didn’t she? And I bet it didn’t even take her the whole night. Actually, don’t tell me, because I don’t think I want to know.',
  'You go on ahead. There’s one more of them down by the big gate, and he’s worse than the Captain. As soon as it gets quiet down there, I’ll be right behind you.',
];
export const HOME = [          // Hank at the lit forge
  { who: 'hank', text: 'There you are! I’ve been telling everybody about you all morning. I think Patty’s ready to throw me back in the ocean.' },
  { who: 'hank', text: 'I don’t know how to thank somebody for something like that, so I’m going to do what I know how to do. If anything you carry gets dull or bent, you bring it to me.' },
  { who: 'tess', text: 'Arlo’s got his nails, by the way. I made all of them last night. I put a match to the forge and it lit on the first try.' },
  { who: 'hank', text: 'She did. I was going to help her with them, but by the time I found my apron, she was finished.' },
];
