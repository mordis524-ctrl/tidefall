// THE HITCH, boss of main quest 7 "Say When": every number of his fight. Rules js/boss/hitch.js, looks js/fx/hitch*.js, story docs/design/redmoon-stories.md.
//   share = damage as a part of the full health of a Warrior of the fight's level · wind = seconds of warning · three numbers = phase 1, 2, 3
// Where it is fought in the city: `createHitch(env, { ...HITCH_COURT, done })`
export const HITCH_COURT = { at: [0, -41], rope: [[-4.05, -28.6], [-1.2, -49.4]], bell: [-.2, 26, -50.6] };
export const HITCH = {
  name: 'The Hitch', level: 24, hp: 21500, at: [0, -41], radius: 13,
  phases: [.65, .30], pace: [1.9, 2.4, 0], rest: [1.25, 1, .8], gentle: { casts: 2, slower: 1.35 },     // the first two casts of every move come slower
  loop: { size: 3.2, height: 2.2, deep: .62 }, mercy: .55, keep: 2.35,                                                        // deep: the loop sits deep in the knot while he stands, so a hit counts this much · mercy: seconds after a blow in which he can't land another · keep: nobody gets nearer to his middle than this while he stands
  posts: { ring: 8.4, angles: [.55, 1.75, 2.75, 3.75, 5.4], cracked: 4, back: 16 },                     // back: seconds until he has tied a broken post together again
  things: [['bench', 7.6, .05], ['street_lamp', 9.6, 1.18], ['crates_and_fish', 8.6, 2.28], ['planter', 7.8, 4.55]],   // piece, how far out, angle
  line: { long: 6, reach: 6.5, cuts: 3, rest: .17, turns: .7, pole: .62 },                              // reach: how near a post must be to tie you to it · turns: how often he wound you round it
  slip: { r: 1.75, share: .05, fly: .45, wind: [1.15, 1.05, 1], count: [1, 2, 2], gap: .55 },
  shadow: { late: 2, long: 5, lasts: [9, 10, 9], share: .15, reach: 2, wind: .9, hurtsHim: .013, enough: 3 }, friends: { apart: 8, share: .16, lasts: 9 },
  cinch: { wind: [1.35, 1.25, 1.2], share: .30, fly: .34, post: .025, down: 4, mul: 1.6, thing: .22, lane: 14, width: 1.9 },   // post: the share of his health a post that hits him takes
  fast: { share: .42, lines: 12, r: [6.2, 4.9, 3.6], draw: 1.5, beat: 1.35, cuts: 2, up: .85, every: 34 },
  whip: { share: .17, len: 11.5, width: 1.8, wind: 1.15, count: 3, spread: .62, chain: 2, gap: .55 },
  loose: { wait: 3, life: 14, every: 7, busy: 2.5, mul: 1.5, near: 2.1 },                               // a loose end: how long he can stand it, and how long he is busy with it
  haul: { every: 15, beat: 1.15, open: 2.2, perCut: .95, onRope: 3, holds: 4, mul: 1.95, ring: 5.4 }, ropeWide: 1.15,
  modes: { story: { cinch: 2, share: .6 }, normal: {}, hard: { shadows: 2, share: 1.2 } },
  zoom: 1.65, north: 4.4,
  look: { marks: { ink: '#22061e', danger: '#e02a48', edge: '#ffd9b8', safe: '#e0a030', safeEdge: '#fff0b8' }, chips: ['#e6bd83', '#c08a62', '#8d74a0', '#7f4a58'], dust: ['#d9b48e', '#c78f8a', '#efd6b4'], fluff: ['#d8283c', '#ff8a64', '#8e1838', '#f0d9ae'] },
  words: { rise: 'The Hitch', tied: 'You’re tied! Hit the line three times, or run around the post the way the arrow goes.', tiedHim: 'You’re tied to him! Hit the line three times.', cinch: 'He pulls every line tight. Keep a stone post between you and him.', demo: 'He’s tied to that cracked post. Watch.', hit: 'The post hit him! He’s down!',
    loose: 'A loose end. He can’t stand it. Hit him while he’s busy!', shadow: 'That’s you, two seconds ago. Walk in a circle, so your swing hits him.', friends: 'You two are tied together. Stay close.', fast: 'All Fast. Cut two lines side by side, or stand on the red rope.', safe: 'The whole city holds you down', grab: 'He holds the court', city: 'He holds the city. Cut the lines that tie him down.', haul: 'Three stamps. Stand on the red rope and lean back with them.', open: 'Now! The loop is open!', rest: 'He lets go.' }
};
