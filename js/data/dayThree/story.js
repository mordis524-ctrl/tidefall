// DAY THREE ON NOLAN'S ISLAND (switch `dayThree`, docs/NORTHLAND.md "Day three"): every word, step, place and number. The owner's approved lines, word for word. Nobody changes or adds one without his yes.
// Code: js/evershore/dayThree/. Meters: x east, z south, yaw 0 = looking south. Pure, imports nothing.
export const ID = 'dayThree';          // hero.story.done['dayThree.step' ...]: see `keep` in js/evershore/dayThree/index.js
export const STEPS = ['morning', 'follow', 'gift', 'night'];          // where he can be when the game is closed. After the last one he stands on Halfstorm's pier
export const NEXT = { zone: 'newBellwake', name: 'Halfstorm' };
export const SIGN = { follow: 'Follow Blue', glass: 'Pick it up' };          // the only words on the screen that nobody says
export const WHO = { hero: { name: 'Nolan', color: '#2f6fb5' }, minnow: { name: 'Minnow', color: '#1f8f8a' }, wendell: { name: 'Wendell', color: '#9a5a3c' } };

// ---------- the lines. sound = its recording (assets/audio/voices/threeDays/). on = it goes on by itself after the one before it, as one speech ----------
const L = (who, sound, text, more) => ({ who, sound, text, ...more }), on = { on: true };
export const LINES = {
  morning: [L('hero', 's7_nolan_1a', 'The storm took all of our food, and those crabs are gonna come back as soon as it gets dark.', { mood: 'worried' }), L('hero', 's7_nolan_1b', 'We can’t stay here another night.', { ...on, mood: 'worried' })],
  blue: [L('minnow', 's7_minnow_1', 'I think Blue wants us to follow him.', { mood: 'surprised' })],
  pretty: [L('minnow', 's7_minnow_2a', 'That’s really pretty. Hold still a second.', { mood: 'happy' })],
  gives: [L('minnow', 's7_minnow_2b', 'I want you to have my bracelet, and this way you won’t lose the glass.', { mood: 'happy' })],
  thanks: [L('hero', 's7_nolan_2', 'Thank you, Minnow. I’ll take good care of it.', { mood: 'happy' })],
  gone: [L('hero', 's7_nolan_3a', 'He’s never gone out that way before.', { mood: 'worried' }), L('hero', 's7_nolan_3b', 'As soon as we find a way off this island, we’re going after him.', { ...on, mood: 'calm' })],
  boat: [
    L('wendell', 's7_wendell_1', 'Well, hey there! I saw your fire from way out on the water. I’ve been fishing all day and haven’t caught a thing, so I figured I’d come see who was over here.'),
    L('wendell', 's7_wendell_2', 'Boy, that storm got you good. There’s some bread in the basket, so help yourself. I live over on Halfstorm, and you’re welcome to ride along.'),
    L('hero', 's7_nolan_4', 'We’d really appreciate that. Is there room for both of us?', { mood: 'happy' }),
    L('wendell', 's7_wendell_3', 'It’s gonna be a tight fit, so one of you is gonna have to sit on the bucket. Come on, climb in.')],
};
// BIG PEOPLE ON THE SCREEN (switch `bigTalk`, js/talk/stage/), for every talk of this day. stage = who stands left and right: one name or two, the first nearer to the middle. stand = where the small ones stand with their backs to us [x, z, yaw], the one picture: from [x, meters over the ground, z], at [x, height, z].
// Without `stand` and `from` the talk goes on over the picture that is there already. A line may have left: or right: of its own, those stand there from then on
const TWO = { left: 'hero', right: 'minnow' };
export const BIG = {
  morning: { stage: TWO }, blue: { stage: TWO }, gives: { stage: TWO }, thanks: { stage: TWO }, gone: { stage: TWO },
  pretty: { stage: TWO, stand: { hero: [16.2, 51.5, -.08], minnow: [14.9, 51.7, .14] }, from: [14.9, 2.0, 46.9], at: [15.75, 2.6, 58] },
  boat: { stage: { left: ['minnow', 'hero'], right: 'wendell' }, stand: { hero: [11.3, 58.6, .10], minnow: [10.35, 58.3, .2], wendell: [9.0, 58.5, .40] }, from: [12.5, 2.6, 50.3], at: [10.95, 1.25, 60] },
};
export const VOICES = 'assets/audio/voices/threeDays/', PAUSE = .45;          // seconds between two parts of one speech

// ---------- where ----------
export const AT = {
  morning: { hero: [-7.2, 1.3], minnow: [-5.8, 2.1] },                                             // on the trodden ground between the cook spot and the food store
  way: [[-2.4, 2.6], [1.4, 3.6], [5.2, 3.9], [12.4, 7.2], [16.6, 13.6], [12, 20.6], [4, 24.4], [5.2, 31], [8.6, 39], [12.4, 46.6], [15.6, 51.4]],          // Blue's way down to the beach, along the paths
  glass: [16.2, 53.2], pick: [16.2, 52.79],                                                       // the glass in the sand, and where he bends down for it (the hand of PickUp reaches .4 m ahead)
  gift: { hero: [15.0, 51.4], minnow: [16.5, 51.9] },
  out: [[17, 58], [15, 70], [8, 100], [-6, 160], [-30, 260]],                                      // and Blue's way out to sea
  fire: [10, 51.2], seats: { hero: [8.1, 52.3], minnow: [11.9, 52.3] },                            // the big fire, two logs, and the two who look at the water
  shore: { hero: [8.9, 57.6], minnow: [10.5, 57.3], wendell: [9.9, 60.0] },
  boat: { from: [26, 128], to: [12.3, 63.3], yaw: Math.PI + .25 },                                  // yaw = where its bow points when it has landed
  mess: [['WashedUp_A', 3.2, 47.6, 40, .8], ['BuoyPot', 5.4, 49.3, 20, 1], ['CrabTraps', 15.4, 47.2, 30, .9]],
};
// Blue: near, wait = so many meters ahead of him he flies, and so far behind he lets him fall before he turns around and waits. high = over the ground. Meters, meters a second
export const BLUE = { size: .42, speed: 5.2, near: 4.2, wait: 8.5, high: 2.7, sway: .5 };
// What the storm did to the camp: [piece, x, z, degrees, size, up, pitch, roll]. Each stands in for the whole piece of the same place in js/data/land/northland/camp.js (`GONE`, not drawn there while the switch is on)
export const GONE = ['CookSpot', 'FishRack_Whole', 'FoodStore_Whole', 'Clothesline', 'Washtub', 'HandCart'];
export const WRECK = [
  ['FoodStore_Broken', -12.0, 2.6, 64, 1, -.16, 6, 13], ['FishRack_Broken', -12.6, -6.4, 78, 1, 0, 0, 0], ['Washtub', -9.9, 1.3, 130, 1, .42, 0, 176], ['HandCart', -5.2, -1.6, 60, 1, .34, 0, 98],
  ['Clothesline', 10.4, .9, 22, 1, .10, 84, 0], ['BuoyPot', -7.6, 3.1, 70, .9, .2, 82, 0], ['CrabTraps', -10.3, 4.3, 20, .8, .3, 78, 10], ['BuoyPot', -3.4, .2, 200, .8, .18, 84, 30],
];
// the roof of the cook spot is off: [moved x, z, up (meters), pitch, roll (degrees)] around its own middle
export const ROOF = { at: [-.9, -1.5], up: .62, pitch: -64, roll: 9 };
// loose boards on the grass and the sand: [x, z, degrees, meters long]
export const BOARDS = [[-9.8, 3.1, 20, 1.5], [-10.4, .2, 100, 1.1], [-8.0, 2.6, 62, 1.3], [-11.0, 1.0, 145, 1.5], [-10.6, -4.6, 15, 1.4], [-6.4, -.3, 75, 1.2], [-5.0, .6, 160, 1.6], [-8.7, .9, 8, 1.0], [-7.2, -3.3, 120, 1.5], [-4.2, 2.6, 40, 1.1], [-9.2, 2.0, 82, .8], [-6.9, 3.0, 170, 1.2], [-12.2, .4, 30, 1.2], [-3.3, -1.2, 95, 1.3],
  [5.6, 47.9, 30, 1.3], [7.1, 46.9, 110, 1.0], [12.9, 46.4, 70, 1.5], [14.0, 49.2, 150, .9], [3.2, 50.4, 60, 1.4]];
// the hours (DAY in js/data/land/hoist/look.js)
export const HOUR = { morning: { h: 7.6, bright: 1.04 }, beach: { h: 9.5, bright: 1.02 }, night: { h: 3.6, bright: 1.12 } };
// on the pier of Halfstorm: where Minnow stands. Wendell has gone (scene 8 in the story document: he only drops them off and never leaves his boat; his lines aren't recorded yet)
export const PIER = { minnow: { at: [28.2, 211.4], face: 2.6 } };
