// The looks of the ultimates (drawn by js/fx/ultimates.js, timed by js/data/ultimates.js). Same shape as js/data/animations.js,
// which adds this list to its own. Sizes in meters, time in seconds. radius always comes from the ability.
// main / hot / dark are what you see on screen (0 to 1, above 1 glows). `feel` = camera and light at the blow (js/data/hitFeel.js words).
const blow = (glow, more = {}) => ({ paint: { glow, intensity: 1 }, hold: .06, punch: .05, light: 90, flash: .05, shake: .22, shakeDuration: .42, rank: 4, ...more });
const small = glow => blow(glow, { hold: 0, punch: .008, light: 14, flash: 0, shake: .05, shakeDuration: .14, rank: 1 });
const look = (id, name, settings, levels = {}) => ({ id, name, draw: id, settings: { strength: 1, ...settings }, levels });

export const ULTIMATE_ANIMATIONS = [
  look('ultDusk', 'Ultimate: the dark moment', { duration: 1.6, gather: .35, color: [.02, .02, .08], dim: .5, again: 0, clear: .34 }),
  look('ultGather', 'Ultimate: light pulled in', { duration: .47, gather: .35, color: [2.2, 1.2, .3], radius: 4.2, count: 30, height: 2.4 }),

  // WAR CRY, "The banner rises": a gold wall of sound rolls out, a tall banner of light stands up behind him, cracks glow and cool.
  look('ultWarCry', 'War Cry: the banner rises', {
    duration: 2.9, radius: 7.5, main: [1, .56, .1], hot: [1.5, 1.22, .66], dark: [.17, .05, .05], spread: .46, wall: 2.3,
    banner: { width: 3.1, height: 5.8, back: 1.6, cloth: [.72, .1, .1], trim: [1.25, .86, .3], sign: [1.4, 1.12, .55], rise: .42, leave: 1.75 },
    chips: 26, chip: .15, dust: 18, dustSize: 1.9, embers: 46, feel: blow('#ffc45a') },
    { 2: { chips: 30, embers: 54 }, 3: { chips: 36, embers: 64, wall: 2.6 }, 4: { chips: 42, embers: 80, wall: 2.9 } }),

  // STORMFALL, "The sky opens": a ring of storm clouds turns above, every enemy inside is struck by its own bolt, one column ends it.
  look('ultStorm', 'Stormfall: the storm', { duration: 4, every: .5, strikes: 8, lead: .1, radius: 5, height: 3.6, main: [.46, .3, 1], hot: [1.15, 1.05, 1.45], dark: [.05, .025, .15],
    puffs: 18, cloud: [.72, .7, .8], cloudLight: [1.7, 1.55, 1.9], tail: 1.5, rain: 44 }),
  look('stormStrike', 'Stormfall: a bolt for everyone', { duration: .42, radius: 5, lead: .1, height: 5, bend: .5, width: .07, core: [1.05, .95, 1.5], glow: [.24, .1, .95], feel: small('#8f6cff') }),
  look('stormColumn', 'Stormfall: the last strike', { duration: 1.5, radius: 5, lead: .1, height: 13, bend: .5, width: .09, core: [1.05, .95, 1.5], glow: [.24, .1, .95],
    main: [.46, .28, 1], hot: [.95, .88, 1.2], column: .85, feel: blow('#a78aff', { flash: .04, light: 80 }) }),

  // NIGHTFALL, "She is everywhere": the floor goes black under an eclipse, six silver ghosts dash through, all their cuts flash red at once.
  look('ultNight', 'Nightfall: the eclipse', { duration: 1.6, every: .4, strikes: 4, lead: 0, radius: 5, main: [.62, .68, .95], hot: [1.2, 1.24, 1.45], dark: [.016, .012, .06], blood: [1.5, .1, .2], tail: .95,
    ghosts: 6, dash: .27, ghost: [.75, .86, 1.35], ghostSize: 1.65, line: .1 }),
  look('nightCut', 'Nightfall: silver cuts', { duration: .26, radius: 5, size: 1, main: [1.3, 1.4, 1.9], feel: small('#c9d4ff') }),
  look('nightEnd', 'Nightfall: the last cut', { duration: .62, radius: 5, size: 2.5, main: [2.6, .12, .3], hot: [2.6, 2.2, 2.1], sparks: 60, feel: blow('#ff4a68') }),

  // WILDHEART BLOOM: a flower as wide as the spell opens under everyone; its petals come loose and carry the healing back.
  look('ultBloom', 'Wildheart Bloom: the great flower', { duration: 3, radius: 6, open: .6, main: [.42, .95, .4], hot: [1.25, 1.15, .6], dark: [.03, .1, .06],
    leaf: [[.03, .2, .13], [.33, .72, .25]], petal: [[.62, .05, .34], [1.02, .55, .78]], inner: [[.98, .34, .42], [1.12, .9, .66]], loose: 44, pollen: 60, feel: blow('#ffd0e4', { light: 100 }) }),

  // STAR VOLLEY: the falling stars it always had, under a piece of night sky, and one huge star to end it.
  look('ultStars', 'Star Volley: the night sky', { duration: 2, every: .5, strikes: 4, lead: .55, radius: 5, main: [.98, .62, .14], hot: [1.3, .98, .42], dark: [.025, .03, .12], tail: 1.7, rain: { count: 26, size: .52, height: 7.5, color: [1.3, .5, .05], edge: [1.6, 1, .25] } }),
  look('starGiant', 'Star Volley: the last star', { duration: 1.75, radius: 5, lead: .55, size: 1.55, height: 15, slant: .5, color: [1.05, .36, .03], edge: [1.35, .82, .16], glow: 1, main: [1, .54, .08], hot: [1.25, .82, .26],
    burst: 14, feel: blow('#ffe08a') }),

  // ARMY OF THE DEAD: the ground breaks open in a grave rune, ghost fire runs around it, spirits climb out.
  look('ultArmy', 'Army of the Dead: the open grave', { duration: 3, radius: 4.5, main: [.1, .72, .36], hot: [.55, 1.12, .72], dark: [.01, .055, .04], wall: 2.7, spirits: 9, spirit: [.35, 1.05, .65],
    chips: 24, chip: .15, feel: blow('#6dffb0') }),
];
