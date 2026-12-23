// THE LONG ARM: every number of his fight. Rules js/boss/longArm/fight.js, body js/boss/longArm/body.js, plan docs/design/long-arm.md. Metres and seconds.
//   share = damage as a part of the full health of a Warrior of his level (.25 = a quarter)     wind = warning before it lands
export const LONG_ARM = {
  id: 'longArm', name: 'The Long Arm', base: 'basaltBrute', level: 30, at: [0, 0], face: 0, hp: 30000, xp: 2400, tag: 6, near: 60, zoom: 1.4, north: 3.6,
  phases: [.5], leash: 60, wake: 13, mend: .10, pace: 1.35, turn: 1.15, unit: 1, mercy: .55, slip: { grip: 1, share: 0 }, window: { from: 2.2, open: 2.2 },
  body: { size: 2.5, height: 2.4 }, fist: { size: 2.6, height: 1, mul: 1.5 }, heart: { size: 3.2, height: 2, mul: 2 },
  rest: [1.0, .75],                                                                           // the breath he takes after a move, per phase
  overdue: { share: .42, wind: 1.1, fly: .267, len: 11.4, width: 2.7, r: 3.2, stuck: [3, 2.6], spread: .34 },   // spread: phase 2, two hooks, this far apart (radians)
  house: { share: .27, wind: .9, rounds: [[8, 1.1], [5, .9]], fist: 1.25, links: [3.3, 2.5] },    // [how far out, seconds a round]; links: from this far out the chain is low enough to hurt
  come: { share: .22, wind: .967, len: 14, width: 2.1, fly: .26, back: .34, to: 3, every: 9, spread: .30 },
  paid: { share: .34, wind: 2.5, gap: .62, waves: 4, speed: 10.5, r: 17, holes: [2, 2, 3, 2], half: .42, turn: .60, hang: 6, every: 44, from: .8 },   // half: half a gap, in radians. turn: how far the gaps move from wave to wave
  pillar: { r: .85, spots: [[-8.5, 7], [8.5, 7.5], [-10, -5.5], [9.5, -6.5], [5.5, -13]], stun: 4.6, mul: 1.5, hurts: .045 },   // pulled over onto himself; hurts = this share of his health
  look: { marks: { ink: '#0d0620', danger: '#d8200e', edge: '#ffb08a', safe: '#d69a1e', safeEdge: '#fff0b0' }, pools: { deep: '#200408', body: '#5a0c08', foam: '#ff7a3a' }, spark: ['#ffd9a0', '#ff8a3a', '#ff4a1a'], stone: ['#6a6f9a', '#4a4a78', '#383560', '#8088b0'], dust: ['#6b6796', '#4d4a78', '#8a86b4'] },
  words: { rise: 'The Long Arm', bored: 'He has time.', overdue: 'Overdue', house: 'Around the House', come: 'Come Here', paid: 'Paid in Full. Find the gap!', heart: 'His heart hangs open. Hit it!', stuck: 'The fist is stuck. Hit it!', hooks: 'Both hooks are stuck. Hit them!', pillar: 'He pulled a pillar over, onto himself!', phase: ['', 'He tears it off. Now he has both hands free.'], fall: 'Nobody owes anybody anything.' },
};
