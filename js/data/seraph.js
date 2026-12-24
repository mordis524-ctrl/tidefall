// THE WINGED ONE (a test, no name and no place yet): every number and color of her. Body js/boss/seraph/body.js, cloak js/boss/seraph/cloak.js, how she was made tools/atelier/seraph/README.md.
// Fight js/boss/seraph/fight.js, feathers js/boss/seraph/feathers.js, her shadow js/boss/seraph/shadow.js. Metres and seconds. Lists of three = one number per phase.
//   share = damage as a part of the full health of a WARRIOR of her level. A Mage has 590 at level 30, a Warrior 925: .30 is 47% of a Mage. Never go over .31
//   cap   = and whatever happens, no single hit takes more than this part of the hero's own full health
//   wind  = how long the mark is on the floor before it lands. Later phases are faster, they never hit harder
export const SERAPH = {
  id: 'seraph', name: 'The Winged One', base: 'basaltBrute', level: 30, at: [0, 0], face: 0, hp: 30000, xp: 2400, tag: 6, size: 1.42, zoom: 1.68, north: 6.1,
  phases: [.66, .33], leash: 60, wake: 13, mend: .10, pace: 6.4, turn: 7, unit: 1, mercy: .45, cap: .48, slip: { grip: 1, share: 0 }, window: { from: 2.2, open: 1.7 },
  body: { size: 2.9, height: 3.5 },
  rate: [1, 1.1, 1.2], gap: [.42, .32, .24],                       // how fast her blades are, and the pause between two quick attacks
  cut2: { blows: [{ share: .12, wind: .72, r: 5.6, half: .62, step: 2.6 }, { share: .12, wind: .72, r: 5.6, half: .80, step: 2.0 }], rest: .35 },
  cut3: { blows: [{ share: .12, wind: .72, r: 5.6, half: .62, step: 2.6 }, { share: .12, wind: .72, r: 5.6, half: .80, step: 2.0 }, { share: .22, wind: .84, r: 3.5, circle: true, step: 5.5 }], rest: .75 },
  // lag: the mark lies this much (radians) toward the side the blade comes from
  sweep: { blows: [{ share: .24, wind: 1.18, r: 5.7, half: 1.6, lag: .2, step: 3.6 }], rest: .45 },
  plant: 1.72,                                                       // where her swords go into the floor: this far in front of her. The marks of her landings lie around that point
  chop: 1.8,                                                         // the same for the jump at the end of cut3
  dive: { share: .30, r: [4.0, 3.3], wind: [[1.25, 1.2, 1.12], [1.05, 1.0, 1.0]], lock: .92, stuck: [3.0, 2.7, 2.4], mul: 1.5, times: [1, 2, 2] },        // lock: this long before she lands the mark stops following you. r, wind: the first dive, the second one right after it. A hero walks 6.5 m a second: every mark leaves a quarter second to react and the time to WALK out
  rain: { share: .12, r: .95, lines: [7, 9, 11], each: 2, first: .95, every: .055, near: 4.4, far: 13, wait: .55, rip: .20, tight: [1.2, 1.1, 1.05], width: .95, halves: .5, winded: [2.6, 2.3, 2.1] },   // halves: in the last phase every second line goes first, the others this much later
  shadow: { share: .30, gaps: 5, wide: 1.45, bend: .045, body: 2.3, first: 2.3, beats: [3, 3, 4], wind: [1.35, 1.25, 1.15], slide: .5, turn: [.50, .62], fall: 1.35, hang: [4.2, 3.8, 3.4], every: 48 },   // wide: half the width of a gap
  cycles: [   // what she does, one row after another. The last word of a row ends in a real opening
    [['cut2', 'sweep', 'dive'], ['sweep', 'cut2', 'rain'], ['cut2', 'cut2', 'dive']],
    [['cut3', 'sweep', 'rain'], ['cut2', 'cut3', 'dive'], ['sweep', 'cut2', 'rain']],
    [['cut3', 'sweep', 'dive'], ['cut2', 'cut3', 'sweep', 'rain'], ['sweep', 'cut3', 'dive']],
  ],
  // colors run from the darkest place to the lightest. The pictures only say how light a place is, so one line here repaints her
  colors: {
    armor: ['#0a0d28', '#1c3264', '#4d79ab', '#d6ecfb'],
    gold: ['#3a1624', '#8a4a24', '#e0a848', '#fff0b8'],
    feather: [['#0a0a30', '#1c1c66', '#4a4ab8'], ['#1a1050', '#3b2496', '#7f62e0'], ['#360848', '#7c1468', '#c83a78'], ['#5a0a28', '#c81c40', '#ff6a50']],   // from the arm out to the tips: dark, middle, light
    fury: [['#0c0312', '#2c0a34', '#74204e'], ['#1e0420', '#6a0e3c', '#cc2e58'], ['#4a0626', '#b81640', '#ff5a54'], ['#8a0a24', '#ff3a3c', '#ffb488']],   // the same wings in the last phase
    cloth: ['#0d0826', '#2a1656', '#5c3a9c', '#c05aa8'], hem: '#ff6a9c',
    glow: '#ff3664', white: '#ffe6d8', rim: '#86a8ff', sky: ['#1a1c52', '#5a62c0', '#5a1f58'],
  },
  cloak: { wind: [0, .4, -2.2] },
  look: {
    marks: { ink: '#0a0524', danger: '#c8123e', edge: '#ffb4c4', safe: '#d69a1e', safeEdge: '#fff0b0' }, pools: { deep: '#0a0524', body: '#2a1050', foam: '#ff7aa8' },
    dust: ['#3f4066', '#2e2d52', '#565a86'], stone: ['#6a6f9a', '#4a4a78', '#383560', '#8088b0'], wisp: ['#ff5f9c', '#ffc2d0', '#b04cff'],
    trail: { edge: '#ffe4e0', body: '#ff2c58', tail: '#4a1ab0' }, wingTrail: { edge: '#ff7a90', body: '#6a24c8', tail: '#1c1060' },
    floor: [1.04, 1.20, .84],                                          // the stone of the test field: grayer than her wings, so that she stands out
    moon: { disc: '#e9ecff', shade: '#aab0dc', glow: '#6f7ce0' },
    stones: ['#7280b4', '#59639a', '#444c80', '#8c9ac8'],                  // the old stone feathers around the field
    shadow: { ink: '#04030f', vein: '#e01a5c', edge: '#ff7aa8', moon: '#5c9cff', silhouette: '#000004' }, lamp: ['#b040ff', '#ff2438'], halo: { eyes: '#ff5a50', gem: '#ff2c50' }, scar: { hot: '#ff3f7a', deep: '#0a0620' },
  },
  nameFor: 3,                                                        // seconds her name stays on the screen
  words: { rise: 'The Winged One', bored: 'She loses interest.', rain: 'Feathers! Stand between the lines', shadow: 'Her shadow. Follow the light!', stuck: 'Her swords are stuck. Hit her!', winded: 'She is out of breath. Hit her!', phase: ['', 'Every feather is awake now.', 'Nothing holds her back.'], fall: 'The wings close.' },
};
