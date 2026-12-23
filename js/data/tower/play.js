// THE TOWER, playing side: every number that somebody may want to turn (js/tower/). The words are in the other files of this folder, the rules in floors.js.
import { ROOM } from './rooms.js';
export const ORDER = [1, 3, 4, 6, 10, 12];              // the floors that can be played (js/tower/floor<N>.js). Add 3, 6, 7 and 9 here when they are built; the doors in between say BACK SOON
export const HATCH = [0, 9.9], ARRIVE = [0, 8], DOOR = [0, -10.9], FADE = ROOM.fade;
export const MARKS = { ink: '#1a1230', danger: '#ff5a4a', edge: '#ffd2a0', safe: '#4ad0b0', safeEdge: '#c9fff0' };

// The shell of the room: tower pieces (js/kit/towerFloor.js) in another paint each time. look a stone, b timber, c night blue. stone / cloth = their colors
const sky = { top: '#160f3a', mid: '#33205e', horizon: '#7a3560', bottom: '#140e34', sunCol: '#ff7a5a' };
const light = (o = {}) => ({ from: [-.35, .86, .42], lamp: 1.55, sky, fog: { color: '#221848', density: .004 }, sun: { color: '#ffdcb0', strength: 1.7 }, fill: { sky: '#cfc4f0', ground: '#80688a', strength: 1.3 }, ...o });
export const LOOKS = {
  1: { shell: 'a', colors: { stone: '#fff3e2', names: '#eef4ff', cloth: '#5f9fb4' }, bricks: [1, 1.22, 1.75], floor: 'tiles', light: light({ lamp: 1.8, sun: { color: '#ffe8c8', strength: 1.85 } }) },
  3: { shell: 'b', colors: { cloth: '#7a2f3c' }, floor: 'court', light: light({ from: [-.75, .62, .25], sun: { color: '#ffe6b8', strength: 2.0 }, fill: { sky: '#b8b4e0', ground: '#6a4a4a', strength: 1.05 } }) },
  4: { shell: 'b', colors: { cloth: '#c0392b' }, floor: 'carpet', light: light({ lamp: 1.7, fog: { color: '#2a1430', density: .004 }, sun: { color: '#ffd8b0', strength: 1.25 }, fill: { sky: '#d0b8d8', ground: '#7a5a60', strength: 1.15 } }) },
  6: { shell: 'a', skip: [1, 2, 3, 4, 5], high: true, colors: { stone: '#f8cf94' }, floor: 'warm', light: light({ from: [.72, .5, .3], fog: { color: '#d88a80', density: .0012 }, sun: { color: '#ffb070', strength: 2.2 }, fill: { sky: '#ffc8b0', ground: '#8a6a9a', strength: 1.25 } }) },
  7: { light: light({ from: [-.2, .95, .25], lamp: 1, fog: { color: '#e8e0ee', density: .002 }, sun: { color: '#fff6e4', strength: 2.0 }, fill: { sky: '#ffffff', ground: '#b8a8c0', strength: 1.35 } }) },
  9: { shell: 'c', colors: { cloth: '#8c1f2e' }, floor: 'stage', light: light({ lamp: 1.3, fog: { color: '#0e0a24', density: .006 }, sun: { color: '#c8b8ff', strength: .75 }, fill: { sky: '#8a80d0', ground: '#4a3060', strength: .85 } }) },
  10: { shell: 'a', colors: { stone: '#a9adba', names: '#8f9ab8', cloth: '#5a6070' }, bricks: [.62, .78, 1.2], floor: 'slabs', light: light({ lamp: .9, fog: { color: '#1c2234', density: .005 }, sun: { color: '#cfdcf4', strength: 1.35 }, fill: { sky: '#b0bcd8', ground: '#5a5a70', strength: 1.15 } }) },
  12: { light: light({ from: [.6, .62, .3], fog: { color: '#c87a86', density: .001 }, sun: { color: '#ffd0a4', strength: 1.75 }, fill: { sky: '#e8d0e0', ground: '#7a68a8', strength: 1.35 } }) },
};
// 1 THE DOORMAT. blow = share of his health that one hit takes · hp = times a sailor's of the hero's level
export const BRISTLE = { steps: 6, stride: .26, hp: 7, blow: .6, wind: 1.05, rest: 1.25, rage: .82, broom: { r: 3.7, half: 1.45 }, shake: { r: 6.4, half: .5, push: 4.2 }, bump: { len: 8.6, width: 1.5, speed: 17 } };
// 3 THE HONEST ROOM. call = seconds between his words and the move · gap = between two people who talk · turns = moves before somebody else gets a turn · unfair = how much
// harder the rest hit for every honest one he has beaten. blow = share of his health. hp = times a sailor's. colors: paper and ink of what they say
export const HONEST = { call: 1.1, gap: .7, turns: 3, rest: [.35, .9], breath: 2.1, pace: 3.3, reach: 3.1, land: 2.3, speed: 14, unfair: .15, blow: { swing: .15, charge: .17, leap: .19, throw: .11 },
  hp: { loud: 6, sorry: 5, bored: 5, keen: 3.6, formal: 5 },
  colors: { loud: ['#ffd2c4', '#8a1f1a'], sorry: ['#d4e8fa', '#24507c'], bored: ['#d6ead8', '#2c5a40'], keen: ['#ffe6a4', '#8a4a0a'], formal: ['#e6d8f8', '#4a2a78'] },
  sulk: { loud: 'I TOLD YOU! LOUDLY!', sorry: 'No, no. My fault. I did say, though.', bored: 'Finally. A chair.', keen: 'But I did it just the way they SHOWED me!', formal: 'I shall now sit. As stated.' } };
// 6 THE LANDING. seconds = how long the sun takes to go down once he sits · lamps = when the first and the last house below has its light on
export const LANDING = { seconds: 90, from: .82, lamps: [46, 86], face: 1.9, bench: [5.0, -.7], alden: -1.0, seat: .35, shout: 3.4 };
// 10 NO. hp = times a sailor's: about two and a half minutes of hitting · wait = seconds of doing nothing at all · every = blows between two "No."
export const NO = { hp: 70, wait: 180, every: 10, board: [['BROKE IT', 212, 'broke'], ['PICKED IT', 60, 'picked'], ['PUSHED', 17, 'pushed'], ['ASKED NICELY', 9, 'minded'], ['WAITED', 4, 'waited'], ['STAYED', 3, 'stayed']] };
// 4 SOMEBODY'S BIRTHDAY. candles burn one after the other · slow = share of his speed with the cake in both hands · brush = how close somebody has to be to say something
export const PARTY = { candles: 8, seconds: 60, slow: .5, brush: 1.25, quiet: 5 };
// 12 THE LAST STAIR. r = how wide a step carries · rise = height of each · grace = seconds in the air before he falls
// gust: every so many seconds, always from the left; leaves show it `warn` seconds before, then it pushes him `push` meters
export const STAIR = { r: 1.2, rise: .3, grace: .2, gust: { every: 7, warn: .55, long: .5, push: 1.05 }, cake: 2.6, no: 3.5, short: 9, wipes: 6 };
