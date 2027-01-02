// THE FAR DOCK OF HALFSTORM, the morning after Wendell's boat (switch `dayThree`, scene 8 of the owner's script): every word, place and number. The lines are his, word for word (locked in Jan 1, 2027). Nobody changes or adds one without his yes.
// Nothing of it is recorded: the mouths go by the letters (js/talk/stage/textMouth.js). Code: js/evershore/dayThree/farDock.js. Meters: x east, z south (the sea). Pure, imports nothing.
export const WHO = { hero: { name: 'Nolan', color: '#2f6fb5' }, minnow: { name: 'Minnow', color: '#1f8f8a' }, wendell: { name: 'Wendell', color: '#9a5a3c' } };
const N = (text, mood) => ({ who: 'hero', text, mood }), M = (text, mood) => ({ who: 'minnow', text, mood }), W = text => ({ who: 'wendell', text });
export const LINES = {
  far: [W('This is as far as I can take you. They’re not letting anybody new in through the harbor right now, because something keeps coming out of the water at night and taking people.')],
  crabs: [
    N('Is it crabs?', 'worried'),
    W('Crabs? No, I wish it was crabs. Just follow the road to the village and ask for Ike. He’s the loud guy by the big wheel. And make sure you’re inside before it gets dark.'),
    M('Okay, we will. Thank you for the ride, Wendell!', 'happy'),
  ],
  blue: [
    N('Blue! I didn’t think we were gonna find you this fast.', 'happy'),
    M('Hi, Blue! Were you waiting for us?', 'happy'),
    N('I knew there was something out here, but I never thought it would look like this. Come on, let’s go find that village.', 'happy'),
  ],
};
// who stands on which side, where the small ones stand in the picture behind them (their backs to us: [x, z, yaw]), and its camera: [x, true height, z]
const THREE = { left: ['minnow', 'hero'], right: 'wendell' };
export const BIG = {
  far: { stage: THREE, stand: { hero: [31.7, 217.9, -.34], minnow: [30.5, 218.1, -.28] }, from: [32.2, 8.3, 210.6], at: [29.6, 1.0, 221.4] },
  crabs: { stage: THREE, stand: { hero: [31.7, 217.9, -.34], minnow: [30.5, 218.1, -.28] }, from: [32.2, 8.3, 210.6], at: [29.6, 1.0, 221.4] },
  blue: { stage: { left: 'hero', right: 'minnow' }, stand: { hero: [29.3, 216.2, 3.14], minnow: [30.8, 216.5, 3.14] }, from: [25.5, 5.25, 224.0], at: [28.3, 4.35, 210] },
};
export const AT = {
  water: 0, boat: { from: [38.5, 225.2], to: [28.3, 222.7], yaw: -Math.PI / 2, seconds: 4.2 },          // his boat comes from the east and lies across the end of the pier, its bow to the west: to the village
  away: [[28.3, 222.7], [20, 223.4], [8, 227], [-4, 231.5], [-16, 236.5], [-27, 238], [-38, 233]],          // the way he rows home, around the rocks
  rocks: [[-14.5, 229, 8, .4], [-21.5, 230.5, 12, 2.2], [-28.5, 227.5, 7, 4.1]],                         // x, z, height, turn. Three stacks of rock in the sea
  perch: [26.6, 4.62, 220],                                                                                  // where the butterfly of the opening lands (js/land/newvale/arrival.js)
  minnow: [28.2, 211.4, 2.6],                                                                                // where she stood before this scene was built: for a hero who is past it
};
// After the scene she walks along behind him, Blue with her. When the village comes into view she runs ahead and is gone around the bend: Nell only ever meets Nolan (scene 9 of the script, its new lines aren't in the game yet)
export const AHEAD = { near: [-62.5, 174.4], within: 46, way: [[-52, 181], [-66, 183], [-80, 184], [-96, 183]], gone: 30, pace: 5.4 };
