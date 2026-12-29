// THE SOUL FIGHT (switch `soulDemo`, off): every number, key, color and word of the small demo with two souls at the hero's side (the owner, Dec 27, 2026).
// Code: js/soulDemo/. Notes: docs/SOUL_DEMO.md. Nothing of it loads without ?zone=soulArena&new=soulDemo. Meters, seconds, radians where nothing else is said.
// Damage is told in "hits": times the hero's normal damage (st.dmg), so the fight feels the same at any level.

export const ARENA = {
  id: 'soulArena', name: 'Low Tide', r: 15.2,          // how far from the middle one may walk
  start: [0, 7], ogre: [0, -9.5], crabs: [[-6, -7], [0, -10], [6, -7], [-12, -1], [12, -1]],
  potions: 3,
};

// ---------- the two souls ----------
// side: -1 = left of the hero, 1 = right, always as the camera sees it. look, set, size: js/data/packPeople.js (a stand-in, for whoever has no body of his own yet)
export const SOULS = {
  nell: { name: 'Nell', body: 'nell', side: -1, ranged: true, heals: true, wary: .75, bigOnly: true, hurt: 2.4,          // how SHE fights: RANGED, HEAL. wary = 3 out of 4 warnings she steps out of. bigOnly = only blows with a big warning on the ground hurt her, hurt = and then so many times the share of his
             // body = one of her own (js/data/soulBodies.js), nothing of the stand-in is loaded then
    face: 'assets/ui/souls/nell.webp', flame: ['#0a4fa6', '#3fb4ff', '#dff6ff'],          // flame = the color their ultimate fills with on the screen: dark, light, heart. Two souls may share one
    paint: { deep: '#063f73', light: '#5fe3ea', rim: '#b8fff6' }, power: { id: 'wave', name: 'Wave Push' }, ultimate: { id: 'surge', name: 'Tidal Surge' }, number: { color: '#a8f4ff', outline: '#0b3a5c', size: 17 } },
  wick: { name: 'Wick', look: 'oldman', set: 1, side: 1, size: .98, face: 'assets/ui/souls/wick.webp', flame: ['#b4560a', '#ffb52e', '#fff3c4'],
    paint: { deep: '#7a3606', light: '#ffc445', rim: '#fff3c4' }, power: { id: 'ray', name: 'Golden Ray' }, ultimate: { id: 'beacon', name: 'Beacon' }, number: { color: '#ffe79a', outline: '#5a3208', size: 17 } },
};
export const PLACE = {
  aside: 2.35, ahead: 1.0,          // where they float beside him
  up: .16, bob: .07,                // over the ground, and how much they rise and sink
  follow: 5.5, most: 10,            // how quickly they come along, never faster than this (m/s)
  turn: 3.2,                        // how quickly their side follows the camera: a quick look around doesn't whirl them about
  step: 1.1,                        // a small step toward the enemy with each blow
  alpha: .90, near: [2.2, 4.6],     // how solid they are; closer to the camera than this they fade away: they never block the view
  dim: .45,                         // while a giant effect is on
  hurt: 4.0,                        // a blow takes this many times the share of their life that it would take of his
  down: 8, rise: .9, back: .6,      // at zero one lies down for so long, gets up in so long, with this share of life. Nobody has to help
  rest: 4, heals: .025, healsBack: .09,      // this long without a blow and life comes back, so much of it a second; told to back off: much quicker
  wary: .55, quick: 6.5, early: .55,          // so often one sees a warning under their feet in time, how fast they slip out of it, how long before it lands
  safe: 1.6,                        // after getting up nothing can hit them for a moment
};
export const FIGHT = {
  every: { nell: 2.0, wick: 1.35 }, reach: 12, bolt: { hits: .88, speed: 17 },          // their own small blows
  ball: { hits: 1.45, speed: 20, r: .27, toss: .62, from: [.62, .16], up: [4.1, 3.2] },          // Nell's water ball: it jumps up out of a small splash, `toss` seconds later her oar hits it. from = ahead of her, over the ground; up = how it rises and falls
  share: { want: 1 / 3, pull: 2.4, least: .6, most: 1.9, from: 25 },          // together they do about a third: if it drifts, their blows get a little weaker or stronger (from = after so many hits of damage)
};

// ---------- the powers ----------
export const POWERS = {
  wave: { own: 12, close: [4.2, 3.0], hits: 1.1, reach: 6.2, half: 1.05, seconds: .55, knock: 15, ogreKnock: 3.4, stun: .8, high: 1.35 },          // own = how long hers rests
  ray: { own: 12, hits: .8, seconds: .62, reach: 15, more: 1.35, lasts: 6, splash: 2.4 },          // more = everybody's damage on whoever is lit
  heal: { name: 'Healing Wave', share: .15, own: 20, alone: .30, r: 10.5, seconds: 1.5, high: .62, not: 1.6, asked: 3, colors: ['#0f8f7a', '#5df0c0', '#f2fff0'], light: '#8dffd2' },          // share = of everybody's health, own = one timer for all who can heal, alone = below this share of his health she does it by herself, not = "Not yet!" at most this often
  soulShare: .85,          // a power a soul uses on its own does this much of it
};
export const ULTIMATES = {
  surge: { lead: 1.15, rush: .30, ahead: 2.3, aside: 1.15, drip: .62, shade: [7.5, 8.5], stop: .12, fly: [2.6, .75], rain: 2.8, slow: 2.4, hits: 7, seconds: 1.7, from: .7, run: 20, wide: 17, high: 4.6, knock: 20, ogreKnock: 5, stun: 1.2 },
  beacon: { hits: 8.5, seconds: 2.0, warn: .35, beats: 5, r: 3.6, high: 26, reach: 13 },
  harbor: { name: 'Safe Harbor', more: 1.12, seconds: 3.0, rise: .85, sweep: [.70, 1.75], go: 1.75, r: [4.3, 21], high: [4.7, 2.4], stun: 3.6 },          // more = this much stronger than both ultimates together
};
export const TRIGGERS = { wait: .12, pulling: .12, pulled: .10, rest: .30 };          // L1 and R1: one waits this long for the other, so a combo never costs an ultimate by accident

// ---------- the orders on the D-pad ----------
// Nell stays at range (RANGED) and heals when he asks for help; what follows is how a soul at his side does it, today Wick.
// attack: they stand beside whoever he is fighting. guard: they stay close, strike whoever comes near him, and take a part of every blow for him. back: they leave the fight and heal
export const ORDERS = {
  first: 'attack',
  attack: { at: 3.3, around: 1.15, most: 6.5 },          // so far from the target's edge, this far around to their side (radians), never farther from him than this
  guard: { aside: 1.35, ahead: .55, reach: 5.5, takes: .3, cost: .6, near: 3.2 },          // takes = this share of a blow never reaches him, cost = and this part of that share is what it costs her or him
  back: { aside: 4.4, ahead: -1.6, away: 5 },          // and this far from every enemy
};
// how a soul who fights from far away stands: so far from the target's edge, this far around to her side, never farther from him than `most`, this far from every enemy. She stays where she is until the place she wants is `go` meters off, so she stands still to swing
export const RANGED = { at: 5.6, around: 1.0, most: 7.5, away: 4.4, go: 1.4, there: .3, back: { aside: 6.5, ahead: -2.5, away: 9.5, wary: 1, early: .85 } };

// ---------- the hero's own three abilities, and the soul flames that pay for them (the owner, Dec 28: small flames, no gems) ----------
// The flames are sparks of Nolan's OWN soul, never of the souls he collects. In the code they are still called marks
export const MARKS = { most: 3, start: 3, limit: 8, light: .30, big: .60, dodge: 1 };          // most = how many he can hold at the beginning, limit = ever. A whole combo that lands lights a bit more than one, a dodge in the last moment one
export const GIFT = { after: 1, at: [0, -2], high: 1.15, size: 1.5, near: 1.5, wait: 5, pull: 7, color: '#dfe9ff' };          // the one more flame he can find: after the second pack of crabs (waves count from 0). wait = then it comes to him by itself
export const HERO = {
  rest: .22,                         // from the end of one ability to the next
  stop: { small: .06, big: .11 },    // the fight stands still this long when it lands. The camera never does
  leap: { name: 'Breaker', cost: 2, range: 7.5, gap: .5, up: .30, hang: .09, fall: .13, high: 3.1, stay: .20, hits: 4.4, r: 3.7, knock: 9, stun: 1.0, high2: 1.5, seconds2: .55, crack: 3.6, lasts: 2.6 },          // high2 = how high small ones fly
  dash: { name: 'Late Cut', cost: 1, long: 7.5, past: 3.2, most: 10, seconds: .20, wide: 1.35, wait: .42, hits: 2.7, knock: 3, stun: .6, safe: .34 },          // past = so far behind the one he means; wait = then all the cuts land at once
  hang: { name: 'Hanging Blades', cost: 3, at: [.10, .23, .37], aside: 1.15, ahead: 2.6, nick: .35, hits: 2.3, r: 2.3, lasts: 7, one: .075, last: .7, knock: 5, stun: .5, size: 3.1 },          // three slashes; nick = what each does when it is drawn; one after the other when he sets them off. last = they go off alone, this much of it
};

// ---------- the rings ----------
export const RINGS = { hit: .0085, big: .014, skill: .011, dodge: .10, ogre: .5 };          // the third hit counts as big, a power or the slash as skill. ogre = at least this full when he comes
export const SPARK = { every: 1.25, seconds: .38, thin: .16, jumps: 18 };          // the combo is ready: lightning between the two jumps every so often, for so long; in between only a thin thread is left

// ---------- the enemies ----------
export const CRAB = {
  type: 'soulCrab', name: 'Plunder Crab', health: 13, hurts: .095, sides: [0, 1.25, -1.25], size: 1.25, tall: 1.6, speed: 2.7, kbMul: .85, scale: .82,
  pinch: { from: 2.5, wind: .72, r: 2.75, half: .62, after: 1.2 },
  dash: { from: [3.6, 7.5], wind: .95, len: 7, width: 1.7, run: .38, after: 2.1, share: 1.2, odds: .45 },
};
// whom they go for: him, or one of the souls. Asked again after every blow
export const GOALS = { soulCrab: .55, soulOgre: .30, near: 5 };          // how much one soul weighs next to him (1). Whoever is farther from the enemy than `near` weighs less
export const OGRE = {
  type: 'soulOgre', name: 'Grubbart', health: 330, size: 2.3, tall: 4.4, speed: 2.5, turn: 3.4, scale: .86, skin: '#d8b56a',
  hurts: { smash: .21, sweep: .18, charge: .23, ring: .18 },
  smash: { wind: 1.05, r: 3.0, reach: 3.7, after: 1.15 }, sweep: { wind: .95, r: 5.4, half: 1.15, after: .95 }, charge: { wind: 1.15, len: 13, width: 3.2, run: .62, after: 1.7, from: 5.5 }, ring: { wind: 1.35, inner: 3.0, r: 8.4, after: 1.2 },
  pause: [.60, 1.10], lane: 3.4, aside: 4.2, angry: .5,          // rest between two blows; below this share of his health he also stamps and rests less
  shield: { cracks: 3, takes: .35, wide: .84, back: 13, dizzy: 3.0, rise: 1.3 },          // the leap breaks it. takes = what goes through from the front. back = seconds until he has a new one
};
export const WAVES = [{ crabs: [0, 1, 2] }, { crabs: [3, 1, 4, 0] }, { ogre: true }];          // numbers = places in ARENA.crabs
export const TELL = {          // rows for js/data/blows.js: how a crab leans back, and how it gives way
  wind: { wind: { back: 13, pull: .28, low: .05, swell: .05, up: .85 }, coil: { back: 9, pull: .42, low: .14, swell: .03, up: .85 } },
  strike: { hit: [.13, 15, .3] }, give: .8,
};

// ---------- what is drawn over what ----------
// Warnings of enemies lie on top of every effect of ours. Our effects are see-through, and even more so while a warning is on
export const ORDER = { effect: 1, marks: 14, walls: 15 };
export const CLEAR = { giant: .78, harbor: .95, small: .92, warned: .62 };          // how solid they are at most; warned = times this while an enemy winds up
export const COLORS = { sea: ['#0a4f8c', '#2fb7d9', '#e6ffff'], gold: ['#c4761a', '#ffc64a', '#fff6d0'], light: '#ffd873', hero: ['#2a1050', '#b06bff', '#ffffff'], sand: ['#e6c9a0', '#b98f6a', '#7d5a58'], warn: { ink: '#1a1230', danger: '#ff4a3c', edge: '#ffd2a0', safe: '#4ad0b0', safeEdge: '#c9fff0', bed: .42 } };

// ---------- the buttons (the owner's list, Dec 27, 9:12 pm) ----------
export const KEYS = { Mouse0: 'light', Mouse1: 'lock', Mouse2: 'leap', KeyE: 'dash', KeyQ: 'hang', Space: 'jump', ShiftLeft: 'dodge', Digit1: 'nellUlt', Digit2: 'wickUlt', Digit3: 'combo', KeyF: 'potion', KeyZ: 'attack', KeyX: 'guard', KeyC: 'back' };
export const PAD = { west: 'light', south: 'jump', east: 'dodge', north: 'leap', r2: 'dash', l2: 'hang', l1: 'nellUlt', r1: 'wickUlt', r3: 'lock', l3: 'zoom', up: 'attack', down: 'guard', left: 'back', right: 'potion', start: 'pause' };          // the orders as he says them out loud (the owner, Dec 28): up "attack with me", down "I need some help"
export const ACTIONS = [['light', 'Attack'], ['leap', HERO.leap.name], ['dash', HERO.dash.name], ['hang', HERO.hang.name], ['nellUlt', 'Nell: Tidal Surge'], ['wickUlt', 'Wick: Beacon'], ['combo', 'Safe Harbor', 'keys'], ['attack', 'Souls: attack with me'], ['guard', 'Souls: help me'], ['back', 'Souls: get back'], ['dodge', 'Dash'], ['jump', 'Jump'], ['potion', 'Potion'], ['lock', 'Lock on to an enemy'], ['zoom', 'Camera distance', 'pad']];

export const WORDS = {
  start: 'Here they come', ogre: 'Grubbart', shield: `${HERO.leap.name} smashes his shield`, cracked: 'Crack!', broken: 'Shield broken!', again: 'He has a new shield',
  won: 'You won', lost: 'You fell', button: 'Fight again', time: 'Time', you: 'Your damage', souls: 'Nell and Wick', combo: 'Safe Harbor', more: 'You can hold {n} flames now',
};
// what he says when he gives an order. Words on the screen until his voice is picked, then three takes of each (the owner's plan, Dec 28)
export const SPOKEN = { attack: 'Attack with me!', guard: 'I need some help!', back: 'Get back!', seconds: 1.5 };
// what Nell says (the owner's words, Dec 29). Words on the screen until she has a voice
export const NELL_SAYS = { notYet: 'Not yet!', surge: 'Get behind me!' };

// ---------- the fight screen (hud.js). Only what one needs: his abilities and flames on the right, his health and the two souls on the left ----------
export const SCREEN = { rest: 2.5, hurt: .999 };          // it goes away this long after the last enemy. While he is hurt his health stays a little longer: below this share of it
export const ABILITIES = ['dash', 'leap', 'hang'];          // from left to right: the cheapest first

// ---------- the lessons of the first fight (the owner, Dec 28). The game stands still while he reads, then he does it for real; the next one waits until he has ----------
// Nell tells them. {light} = the sign of the button that does it. goal = the few words that stay while he tries. needs: foes = somebody to hit, ultimate = a flame that is full
export const LESSON = {
  saved: 'tf_soul_lesson2', wait: 1.6, gap: 1.3, good: 1.0, calm: 3, safe: 1.0, hush: .35,          // seconds: before the first, between two, how long the goal stays green, how long it waits for a moment without a warning, nothing can hit him right after, the button sleeps so nobody skips by accident
  who: 'nell',
  steps: [
    { done: 'flame', needs: 'foes', title: 'Light your flames', text: ['See those little silver flames? They’re sparks of your own soul, and every hit you land wakes them up.', 'Go hit something with {light} until one is lit.'], goal: '{light} Light a flame' },
    { done: 'ability', needs: 'foes', title: 'Spend them', text: ['Your flames pay for your big moves. {dash} costs one, {leap} costs two, and {hang} costs three.', 'You’ve got enough for {dash}. Try it on one of them.'], goal: '{dash} Use an ability' },
    { done: 'order', needs: 'foes', title: 'Tell us what you need', text: ['Wick and I are listening. {attack} and we attack with you, {guard} and I’ll heal us, {back} and we get out of there until you call us again.', 'Give us an order.'], goal: '{attack} {guard} {back} Give an order' },
    { done: 'ultimate', needs: 'ultimate', title: 'Let us loose', text: ['Look at the flames around our pictures. They’re full, and that means we’ve got something big ready.', '{nellUlt} is mine and {wickUlt} is Wick’s. Press both at once and we’ll do it together.'], goal: '{nellUlt} {wickUlt} Use an ultimate' },
  ],
  go: 'Got it', skip: 'Skip the lessons', again: 'Show the lessons again', end: 'You’ve got it!',
};
