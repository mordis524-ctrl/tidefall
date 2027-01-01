// NELL JOINS, AND COMES WHEN HE CALLS (switch `nellCall`, on since Dec 31; docs/SOUL_CALL.md). Every place, word, second and number of it that isn't on the soul board. Pure, imports nothing.
// Code: js/nellCall/. What her powers do in percent stands in js/data/soulBoard.js, where players read it: the fight asks numbersOf('nell', ...).n. Never write one of those numbers here too.

// ---------- where she waits: on an old upside-down rowboat beside the road from the pier to Hoist ----------
// boat = [x, z], turn = where its bow points (0 = +z), seat = where her hips are: meters from the middle of the boat, and how high over the ground. face = where she looks: at whoever comes up the road
export const PLACE = { zone: 'newBellwake', boat: { file: 'assets/models/blender/shore/upturned_boat.glb', at: [-62.5, 174.4], turn: 1.42, box: [2.5, 3.5], top: .85 }, face: 2.62, seat: .70, sit: [-62.05, 173.55], real: { at: [-62.175, 173.767], seat: .61 } /* with the recorded motion (switch `benchSit`) she really sits on the planks: 25 cm farther back, where they are 50 cm high */, step: [-61.7, 172.3] };
export const NAME = 'Nolan';          // in the demo everybody plays Nolan (the owner, Dec 30): no name to type, no character maker

// ---------- the lines. The owner's, locked in on Dec 30, letter for letter. Nobody changes one without his yes ----------
export const PERSON = { id: 'nell', name: 'Nell', color: '#1d6fb8', voice: { pitch: 236, sway: .17, pace: 7.6, size: .98, breath: .14, buzz: 'soft', bounce: .07 }, guest: true, unnamed: true, lines: [] };
export const SCENE = { id: 'nell.meet', lines: [
  { who: 'nell', text: 'Wait, are you looking at me? You can see me?' },
  { who: 'hero', text: 'Yeah. Why wouldn’t I?' },
  { who: 'nell', text: 'Because nobody can. I drowned out here a really long time ago. I’ve said hi to everybody who’s come down this road since then, and you’re the first one who stopped.' },
  { who: 'hero', text: 'I’m Nolan. I’m heading to the village, and after that I want to see everything else that’s out there.' },
  { who: 'nell', text: 'I’m Nell. Take me with you, okay? I’ve been stuck on this road forever, and I know how to fight. If you get in trouble, just call me and I’ll be there.' },
] };
// The first page is the owner's too. The second one only says which buttons do it: {ult} and {heal} = the signs of his buttons
export const POPUP = [
  { title: 'Souls', text: 'Nolan can see the souls of people who died. You’ll find them all over the world, and some of them will join you. Look for the flame over their heads.' },
  { title: 'Call Nell', rows: [['heal', 'Healing Wave', 'She heals you. After that she needs a little time.'], ['ult', 'Tidal Surge', 'Her big wave. Your hits fill the flame around her picture. When it’s full, she’s ready.']] },
];
export const GO = 'Got it';
// the line in the corner while she waits, and what stays in the journal
export const NOTE = 'Somebody is sitting on an old rowboat beside the road. Go see who it is.';
export const DONE = 'soul.nell';          // remembered in hero.story.done

// ---------- the flame over the head of a soul who can join ----------
export const FLAME = { up: .66, size: .52, bob: .05, light: 1.7, glow: '#39b4ff' };
export const JOINS = { wait: .35, rise: .8, stands: 1.6 /* the same with the recorded motion, switch `benchSit` */, go: .55, fly: 1.15, pop: .5 };          // seconds: she gets up, turns into light, flies to him, and then the pop-up

// ---------- the buttons. L1 and left on the cross were free, so no old button moves ----------
export const BUTTONS = { pad: { l1: 'soulUlt', left: 'soulHeal' }, keys: { Digit4: 'soulUlt', Digit3: 'soulHeal' }, actions: [['soulUlt', 'Nell: Tidal Surge'], ['soulHeal', 'Nell: Healing Wave']] };

// ---------- how her flame fills: his own hits, and a dodge in the last moment. 1 = full. About three camps of Halfstorm ----------
export const FILL = { hit: .021, big: .036, air: .024, skill: .028, dodge: .14 };
export const SAVED = 'tf_soul_full';          // so it isn't gone when he walks through a door (this visit only)

// ---------- her powers: seconds and meters ----------
export const HEAL = { rest: 20, alone: .30, seconds: 1.5, r: 9.5, high: .7, out: 1.9, aside: 1.35, ahead: .75, full: .995, colors: ['#0f8f7a', '#5df0c0', '#f2fff0'], light: '#8dffd2', knock: 5, stun: .35 };          // alone = once in a fight she comes by herself when he is below this share of his health
export const SURGE = {
  lead: 1.15, rush: .50, behind: 2.4, past: .95, ahead: 1.75, aside: .75, throws: .30, drip: .62, shade: [7.5, 8.5], seconds: 1.7, from: .7, run: 20, wide: 17, high: 4.6, knock: 20, stun: 1.2, fly: [2.6, .75], rain: 2.8, slow: .22, safe: .35,          // she comes from so far behind him, runs past his shoulder (past = so far beside him) in `rush` seconds and stops `ahead` of him, half a step to the side (aside), or his body would hide her from the camera. throws = when her arms begin. slow = how fast he may walk while she winds up, safe = nothing hits him from the button until so long after the wave has started
  back: { wait: .25, seconds: 1.15, high: 2.7, knock: 12, stun: .5, drag: [4.2, .55] },          // Undertow: it comes back in. drag = to so far in front of him they are pulled, and how strongly
  // the moment it reaches the first enemy. stop = the fight stands still this long, the camera never does. crawl = what is left of the speed meanwhile. dip = degrees the view gives way
  land: { stop: .12, crawl: .04, shake: .62, dip: 3.2, rumble: { strong: 1, weak: 1, ms: 620 }, drops: 26, column: 14, more: 520 },          // drops, column = water on each enemy, out to the sides and straight up. more = the most drops in the air at once
  out: 1.5,          // she stays so long after the wave, then she is gone
};
export const WET = { reach: 7.5, half: 1.5, seconds: .55, high: 1.25, knock: 9, stun: .35, sec: 6 };          // the small waves of a soaked sword. sec = without the upgrade (its `was`)
export const SPLASH = { r: 2.7, crown: 1.15, wide: 2, every: 3, quick: 2, high: 1.6, seconds: .72, stun: .75, most: 1.25, big: 2.4 };          // wide = times as far with Wide Splash. most = how big an enemy may be to be thrown, big = with Heavy Splash (never a boss)
export const SAYS = { surge: 'Get behind me!', wait: ['Not yet!', 'Hang on, I’m not ready!', 'Give me a second!', 'I need a little more time!'] };          // the owner's words, Dec 29, and his yes to the last three, Dec 31, 7:25 pm. wait = one of them, never the same twice in a row. On the screen until she has a voice
export const NUMBER = { color: '#a8f4ff', outline: '#0b3a5c', size: 17 };
export const COMES = { in: .22, out: .38 };          // seconds
