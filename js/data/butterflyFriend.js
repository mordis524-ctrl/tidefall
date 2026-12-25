// THE BLUE BUTTERFLY COMES ALONG (switch `butterflyFriend`): where it flies, whom it warns about, what it says. Code: js/butterfly/.
// The rules of a warning (js/butterfly/warnRules.js):
//   Only a boss who would get the red mark right now (js/data/bossMarks.js: 6 levels above the hero or more). Once per boss and hero.
//   Never a secret boss, and never somebody who still looks like a part of the land: it would give them away.
//   Never at a spot where the boss notices the hero, or where an ability of the hero could reach him. Check: node tools/check-butterfly.mjs
export const FLUTTER = {
  size: .62,
  beside: [1.3, 2.05, .3],       // meters from the hero: right, up, toward the camera
  drift: [.5, .28, .4],          // how far it wanders about that point
  fight: { at: [-.5, 2.75, -.35], drift: [.1, .07, .1], size: .5, glow: .3, near: 13, after: 2.5 },   // in a fight: small, dim and right over his head. near = an enemy this close who is up for it
  speed: 9, pull: 3.2,           // meters a second at most, how hard it steers
  lost: 17,                      // farther than this from the hero: it fades and comes in again beside him
  rest: { after: 7, seconds: [4, 8], out: 1.5 },   // he stands still: it sits down on the ground next to him
  away: 9,                       // it stays this far from the spots in KEEPS_AWAY, and waits for him at the edge
};
// Places it doesn't go near, per zone. (Wendell's boat: js/data/boat.js adds the ones where it lies today.)
export const KEEPS_AWAY = { redmoon: [[20.5, 117]] };

export const WARN = {
  at: 25,                        // meters to the boss: just before his feet come into the picture
  special: { orren: 32 },        // the camera opens on the last road to him, so you see him earlier
  late: 17,                      // the hero was busy fighting: closer than this it doesn't wait any longer
  out: 5.5, up: 2.5,             // how far it flies toward him, how high
  seconds: 2.6,                  // a short warning
  blink: 6,                      // seconds the spot blinks on the small map
};
// What it says. `voice` = the name of the line in assets/audio/voices/butterfly/lines.json: { "first.0": ["first.mp3", 5.2] } makes it speak.
export const SAYS = {
  first: { voice: 'first', parts: ['This one’s far too tough for you right now.', 'I’ll keep an eye out for more like it.'] },
  short: [
    { voice: 'watchOut', parts: ['Watch out.'] },
    { voice: 'danger', parts: ['Danger!'] },
    { voice: 'notYet', parts: ['Not this one. Not yet.'] },
    { voice: 'careful', parts: ['Careful. That’s a big one.'] },
  ],
};
