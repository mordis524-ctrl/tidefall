// THE TOLLKEEPER, final boss of the Drowned Keep: his model, his moves, his numbers, his room and his colors, all in one place.
// The fight: js/boss/tollkeeper.js. Room: js/boss/tollProps.js. Looks: js/fx/tollFx.js (settings in js/data/animations.js) and
// js/fx/tollSkin.js (the light in his crack). Scenes: js/boss/acts/tollkeeper.js. He is met only by ?bossTest=tollkeeper for now.
const B = 'assets/models/blender/bosses/';

// ---------- model (made by tools/atelier/tollkeeper) ----------
export const TOLL_MODEL = { url: B + 'tollkeeper.glb', height: 5.7, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'toll', edge: .22, inkBack: .14, glowMap: B + 'tollkeeper_glow.webp', props: [
  { name: 'club', url: B + 'tollkeeper_club.glb', bone: 'weapon', length: 1.24, grip: -.27, dir: [0, 0, 1], face: [1, 0, 0], ink: .0045 }] };   // ink = how thick the club's outline is, in its own units
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js. The seconds come from tools/atelier/tollkeeper/moves.py
export const TOLL_BODY = { model: 'bossTollkeeper', rig: 'sculpt', ownMoves: true, sculpt: { roar: 2.2, stride: 2.05, melee: { reach: 3.2 }, head: 'club', moves: {
  roar: ['toll', 1.34], melee: ['strike1', .6], melee2: ['strike2', .5], melee3: ['strike3', .7], Q: ['slam', 1.12], W: ['toll', 1.34], E: ['chain', .9], tug: ['tug', 1.55, { rate: 1 }], R: ['bells', 4.55, { rate: 1 }],
  bow: ['bow', 1.15, { rate: 1 }], rise: ['rise', 3.28, { rate: 1 }], riseLate: ['rise', 0, { rate: 1, from: 2.5 }], fall: ['fall', 2.42, { rate: 1 }] } } };

// ---------- his room ----------
// stones = the dry places, columns = one beside each, toward the middle and never in front of the stone as the camera sees it. A zone may bring its own as ZONE.tollRoom.
export const TOLL_ROOM = { stones: [[-8.6, -6.2], [8.6, -6.2], [-8.6, 6.4], [8.6, 6.4]], columns: [[-5.1, -7.7], [5.1, -7.7], [-5.1, 4.2], [5.1, 4.2]] };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
// Shares of the health of a Warrior of his level: a plain blow 7%, the third 13%, slam and ring 17%, the chain 21%, the bells 33%, the tide 35%.
export const TOLL_KIT = {
  name: 'The Tollkeeper',
  colors: { danger: [.02, .42, .44], edge: [1.4, 1.15, .5], safe: [1.45, 1.1, .35] },
  phases: { at: [.66, .33], banners: ['', 'The bell cracks wider', 'The tide will not leave'] },
  speed: [1, 1.08, 1.2], cooldownScale: [1, .88, .76], pause: [.75, .62, .5], rest: [1.5, 1.35, 1.2],
  firstUse: { Q: 2.5, W: 7, E: 5 },
  arena: { x: 0, z: 0, half: 16.5 },
  // the plain chain of three: right to left, back again, and down over his head. windup / again: seconds of warning
  melee: { reach: 3.4, damage: 16, cooldown: 1.2, windup: .7, again: .55, arcDeg: 150, range: 4.7, step: 1.7, look: 'tollTelegraph', sweep: 'tollSweep',
    third: { windup: .75, damage: 28, radiusM: 2.5, ahead: 3.3, near: 2.7, aside: .85, look: { warn: 'tollTelegraph', land: 'tollCrash', splash: 'tollCrown', ripple: 'tollWave' } } },   // aside = metres beside the hero, so the club never hides him
  strings: [
    { melee: [['melee', 'melee3'], ['melee'], ['melee', 'melee3']], Q: [[], ['melee']], E: [['melee', 'melee3']], W: [['melee']] },
    { melee: [['melee', 'melee3'], ['melee', 'Q']], Q: [['melee', 'melee3'], ['E']], E: [['melee', 'melee', 'melee3'], ['Q']], W: [['E'], ['melee', 'melee']] },
    { melee: [['melee', 'melee3', 'Q'], ['melee', 'Q']], Q: [['Q'], ['E', 'melee']], E: [['Q'], ['melee', 'melee3']], W: [['Q', 'melee'], ['E']] },
  ],
  // Q: the club comes down on the spot, a ring of water runs out from it (outrun it, roll through it, jump it or stand high)
  Q: { name: 'Clapper Slam', cooldown: 7, range: 8, windup: 1.5, reachM: 3.6, nearM: 2.9, radiusM: 3.2, aside: 1.05, damage: 42, stuckSeconds: 1.4, dread: .30,   // dread = how dark the sky gets while the club is up
    ring: { from: 1.6, speed: 6.2, maxRadius: 9.5, width: .7, damage: 38 }, look: { warn: 'tollTelegraph', land: 'tollCrash', ring: 'tollWave', splash: 'tollCrown', mood: 'arenaTint' } },
  // FAR: his answer to a hero who stays out of his way. After `after` seconds farther off than `metres` he comes faster, throws the chain sooner
  // and a second time when it missed, and his slam starts from farther away and sends `waves` rings that run farther. It fades when the hero is near.
  // bite = the chain and the rings of water hurt that much more then; hurry = his rests are that much shorter meanwhile: an opening is for the one who stands beside him
  far: { metres: 7.3, after: .3, fade: .35, stride: 1.9, hurry: 2.2, chain: 3, slam: 3.2, slamRange: 12.5, ringRadius: 14, waves: 2, waveGap: .8, bite: 1.3 },
  // W: he strikes his own bell, and the water is here after `rise` seconds. Whoever stands low then is swept away. No roll helps.
  W: { name: 'Toll', cooldown: 19, windup: 1.75, rise: 3, highSeconds: [5, 5.5, 6], drain: 1.4, damage: 78, knockback: 4, hurry: 1.12,
    look: { blaze: 'tollBlaze', ring: 'tollRing', safe: 'tollSafe', mood: 'arenaTint', splash: 'tollCrown', surge: 'tollSurge' } },
  // E: a loop of anchor chain down a lane. It drags you to him, unless a column stands between: then he is the one who is caught
  E: { name: 'Chain Drag', cooldown: 11, range: 14, minRange: 4.5, windup: .9, lengthM: 14.5, widthM: 1.7, flight: .34, damage: 50, pullSeconds: .55, pullTo: 2.7, tugSeconds: 2, look: { warn: 'tollTelegraph', caught: 'tollCatch' } },
  // R: eleven circles light up in order and ring in the same order. Stand where it has already rung.
  // lightAt/lightEvery and beatAt/beatEvery are the times of the clip `bells` (tools/atelier/tollkeeper/moves.py): change both.
  R: { name: 'Eleven Bells', castAtPhase: [2, 3], cooldown: 38, count: 11, radiusM: 2.5, outer: 5.9, inner: 2.1, lightAt: 1.1, lightEvery: .27, beatAt: 4.55, beatEvery: .46, damage: 72, grace: .8, tiredSeconds: 3.2,
    look: { thread: 'tollThread', mark: 'tollMark', burst: 'tollBurst', note: 'tollNote', mood: 'arenaTint' } },
  tide: { ankle: .22, waterHeightM: .62, stoneRadiusM: 2.35, stoneHeightM: .72, columnRadiusM: .82, low: .66, wade: .88, fromPhase: 3 },   // low / wade = your speed in high water and in the ankle-deep water of phase 3
  freeHits: { damageTaken: 1.5, look: 'freeHitShine' },
  // Signature trick: his club hits a column while the water is high, and the bell will not stop ringing
  clang: { seconds: 3, dizzy: 'bossDizzy' },
  bow: { seconds: 2.5 },
  extraMoves: [{ key: 'melee', name: 'Three blows' }, { key: 'clang', name: 'Hits a column' }, { key: 'tug', name: 'Chain caught' }, { key: 'bow', name: 'Bow' }],
};

// what the phases do to his body (js/boss/tollWounds.js): size of the light behind him and around his club, metres above the head bone,
// drops of water in phase 3 (two thirds of all this in phase 2), clubLift = how much bigger the light at the club gets before a slam, and how far the light reaches out of the holes in his bell
export const TOLL_WOUND = { shine: 3.0, up: .75, clubGlow: 1.15, clubLift: 1.0, drops: 150, beam: .52 };
// what is missing from his bell (js/fx/tollSkin.js), in the model's own space: heights .55 (rim) to .93 (crown).
// crack = [height, where its middle runs (x), half its width in phase 3]; rim = [angle from the front, half width in radians, height, from, to (of the wound)]
export const TOLL_BITES = {
  crack: [[.55, 0, .046], [.60, .002, .034], [.655, .004, .026], [.70, .009, .030], [.745, -.001, .046], [.775, -.003, .048], [.81, -.004, .028], [.86, 0, .014], [.92, 0, -.004]],
  rim: [[.62, .36, .135, .10, .60], [-1.02, .46, .175, .70, 1.0]],
};

export const TOLL_LOOK = {
  stone: { light: '#b9b3c9', mid: '#7f7a9c', dark: '#4d4a70', ink: '#201f3c', wet: '#2c3a5c', brass: '#c9934a', gleam: '#ffe3a0', old: '#7c4f2c', verdigris: '#3f9c8c', moss: '#2f7d63', mossLight: '#63b487', shell: '#e9e2cf' },
  water: { deep: [.008, .10, .20], mid: [.02, .27, .36], bright: [.16, .66, .66], foam: [.80, 1, .95] },
  chain: { iron: '#8a5f3c', rust: '#a8683a', dark: '#4f3a35', worn: '#c89a62' },
  crack: { core: [.62, 1.15, 1.02], light: [.05, .72, .62], seam: [.06, .62, .55] },
};
