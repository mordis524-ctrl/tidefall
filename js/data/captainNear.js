// THE CAPTAIN FROM BEHIND THE HERO (switch `captainNear`, off): every number of his fight for the camera behind the hero. Rules: js/boss/captainNear.js.
// The idea: four blows, four answers, and his body says which one it is. Seconds, meters, degrees. Damage at boss level 1, like js/data/bossKits.js.
//   wind    from the first movement to the blow. The first time he shows a blow it takes `SLOW_FIRST` times as long
//   follow  he turns after you this long, then he has made up his mind and only goes through with it
//   open    the opening behind it: he can't do anything, and takes `freeHits` damage (js/data/bossKits.js)       after = he only stands there
export const SLOW_FIRST = 1.4;
export const NEAR = {
  // ---------- the four blows ----------
  sweep: { clip: 'sweep', wind: [1.05, .95], follow: .62, reach: 5.2, half: 112, damage: 40, knock: 2.6, after: [1.1, .9], cooldown: 1.6, again: .85 /* second half: and back again */, twist: 62, step: 1.5, say: 'He swings wide! Dodge through it' },
  chop: { clip: 'chop', wind: [1.35, 1.2], follow: .72, long: 6.4, wide: 2.3, damage: 66, knock: 1.4, open: [2.5, 2.1], cooldown: 7, step: 1.2, wave: [false, true], say: 'Step aside! His anchor gets stuck' },
  turn: { clip: 'turn', wind: [1.1, 1], reach: 4.9, low: true /* one can jump over it */, damage: 46, knock: 3.4, after: [1.2, 1], cooldown: 6, wave: [false, true], say: 'Get away from him, or jump over it' },
  leap: { clip: 'rise', wind: [0, 1.75], crouch: .62, high: 5.2, follow: .70, reach: 3.5, damage: 70, knock: 3.6, open: [0, 1.9], cooldown: 13, first: 5, wave: [false, true], say: 'He jumps! Get out from under him' },
  // ---------- the ring that runs over the water in the second half: jump ----------
  wave: { speed: 7.2, from: 1.6, to: 15, thick: .5, high: .75, damage: 30, knock: 1.6, clear: .30 /* so high off the ground and it runs through below */, say: 'Jump over the wave!' },
  // ---------- when he picks what ----------
  back: { angle: 95, near: 4.6, limit: [2.0, 1.4] },              // so long at his back (or right beside him) and he turns around with the anchor
  hug: { near: 3.6, limit: [6, 4.4] },                            // the same for whoever never leaves him
  far: 7.4,                                                       // beyond that he throws
  turnRate: 150, walkTurn: 200,                                   // degrees a second: he is big, one can get behind him
  strings: [{ sweep: [.35, 'chop'] }, { sweep: [.45, 'chop'], turn: [.35, 'sweep'] }],       // [how often, what follows]
  gap: [.55, .4],                                                 // between two blows
  grace: .9,                                                      // after a blow that hurt, nothing of his can hurt for this long: no death out of two at once
  mark: { danger: '#ff4a26', edge: '#ffd08a', ink: '#2a0f1c', safe: '#6fe6dc', safeEdge: '#ffffff', bed: .30, sign: 'sea' /* BOSS SIGNS */, wall: ['#3b7fd0', '#f4fbff'] },
  water: { body: '#3fc9c4', top: '#eafff8' },
};
// what changes in his kit while the switch is on (js/data/bossKits.js, `captain`)
export const STAND = [3.4, 1.6];          // where the hero stands when his entrance is over: in the middle of the yard, not squeezed in between the door and the wall
export const KIT = {
  phases: { at: [.5, -1], banners: ['', 'The tide rises!', ''] },
  flood: { fromPhase: 2, rise: 2.2, playerSpeed: .92 },
  firstUse: { Q: 6, W: 15, E: 22, R: 99 },
  Q: { windup: 1.2, cooldown: 9, damage: 50, yankDamage: 40, wrenchSeconds: 2.3 },
  W: { cooldown: 26, waves: [1, 1, 1], columns: [4, 4, 4], columnLinger: 20, waveDelay: 2.8, damage: 46 },
  E: { count: [0, 2, 2], maxAlive: 2, cooldown: 45 },
  R: { castAtPhase: [2], cooldown: 999, salvos: 3, shotsPerSalvo: 6, gaps: 3, warnSeconds: 1.6, damage: 50, saluteSeconds: 3.2 },
};
export const HEALTH = 1.6;          // instead of `health` in js/data/bossMoves.js
export const HURT = 1.22;            // and instead of `hurt`
