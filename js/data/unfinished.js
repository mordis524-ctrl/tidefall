// THE UNFINISHED, final boss of the Ember Depths: his model, his moves, his numbers, his room and his colors, all in one place.
// The fight: js/boss/unfinished.js. Room: js/boss/unfinishedProps.js. Looks: js/fx/unfinishedFx.js (settings in js/data/animations.js),
// js/fx/unfinishedSkin.js (the heat in his armor, cape and furnace) and js/boss/unfinishedBlaze.js (every living flame on him and on the floor).
// Scenes: js/boss/acts/unfinished.js. He is met only by ?bossTest=unfinished for now.
const B = 'assets/models/blender/bosses/';

// ---------- model (made by tools/atelier/unfinished) ----------
export const UNFIN_MODEL = { url: B + 'unfinished.glb', height: 5.9, alias: { walking: 'walk', running: 'walk', run: 'idle' }, dress: 'unfin', edge: .30, inkBack: .14, glowMap: B + 'unfinished_glow.webp', swordMap: B + 'unfinished_sword_glow.webp', props: [
  { name: 'sword', url: B + 'unfinished_sword.glb', bone: 'weapon', length: 1.72, grip: -.262, dir: [0, 0, 1], face: [1, 0, 0], ink: .0036 }] };   // ink = how thick the sword's outline is, in its own units
// moves[name] = [clip, second its blow lands, options]: see js/data/newLooks.js. The seconds come from tools/atelier/unfinished/moves.py
// He is learning: raw = phase 1, cut = later. stances = idle and walk per phase (js/boss/sculptMotion.js, e.stance)
export const UNFIN_BODY = { model: 'bossUnfinished', rig: 'sculpt', ownMoves: true, sculpt: { roar: 2.0, stride: 2.2, stances: 3, melee: { reach: 3.6 }, head: 'sword', moves: {
  roar: ['raw3', .9], melee: ['raw1', .85], raw1: ['raw1', .85], raw2: ['raw2', .62], raw3: ['raw3', .9], cut1: ['cut1', .6], cut2: ['cut2', .5], cut3: ['cut3', .7],
  Q: ['rough', 2.0], Q2: ['rough2', 1.5], W: ['quench', 1.9], E: ['throw', 1.05], catch: ['catch', .1, { rate: 1 }], R: ['blow', 3.2, { rate: 1 }], R2: ['blow', 3.2, { rate: 1, from: 1.15 }],
  rise: ['rise', 4.36, { rate: 1 }], riseLate: ['rise', 4.36, { rate: 1, from: 3.75 }], fall: ['fall', 1.6, { rate: 1 }] } } };

// ---------- his room ----------
// anvils = the four great anvils to hide behind. floor = the round casting floor of dark tiles (r = its radius). A zone may bring its own places
// as ZONE.forgeRoom = { anvils: [[x, z, turn?]], floor: { x, z, r } }. hex = one side of a tile: the fire of Quench runs between them.
export const UNFIN_ROOM = { anvils: [[-7.4, -4.6, .5], [7.4, -4.6, -.5], [-7.6, 5.4, -.45], [7.6, 5.4, .45]], floor: { x: 0, z: 0, r: 14.6 } };

// ---------- the fight. Damage at boss level 1; seconds and metres. Lists = [phase 1, phase 2, phase 3] ----------
export const UNFIN_KIT = {
  name: 'The Unfinished',
  colors: { danger: [.62, .03, .10], edge: [1.35, .30, .38], safe: [.45, .95, 1.4] },
  phases: { at: [.66, .33], banners: ['', 'He has watched you long enough', 'Every piece is where it belongs'] },
  speed: [1, 1.12, 1.25], cooldownScale: [.94, .82, .70], pause: [.7, .5, .36], rest: [1.5, 1.2, 1.0],
  firstUse: { Q: 2.5, W: 6, E: 8 },
  arena: { half: 14 },
  // the plain chain of three: right to left, back again, and down over his head. windup / again: seconds of warning
  melee: { reach: 3.6, damage: 83, cooldown: 1.2, windup: .85, again: .54, arcDeg: 150, range: 5.2, step: 1.6, look: 'unfinTelegraph', sweep: 'unfinSweep',
    third: { windup: .8, damage: 88, radiusM: 2.8, ahead: 4.1, near: 3.0, aside: 1.0, look: { warn: 'unfinTelegraph', land: 'unfinCleave', splash: 'unfinGush' } } },   // aside = metres beside the hero, so the sword never hides him
  // nobody shoots at him from the far side of the room: he comes running and brings the third blow down where you stand
  rush: { from: 5.6, windup: [1.25, 1.1, 1.0], cooldown: [5, 3.8, 3], damage: 76, stop: 3.4, far: 9 },
  // black iron: an arrow does only this much of its damage, until he is open (free hits). Everything else goes through
  arrows: .45,
  // his three huge attacks (Q, W, R) are never followed by another blow: whoever got out of the way has a real opening (recover, stuckSeconds, tiredSeconds)
  strings: [
    { melee: [['melee', 'melee3'], ['melee'], ['melee', 'melee3']], E: [['melee', 'melee3']], rush: [[], ['melee']] },
    { melee: [['melee', 'melee3'], ['melee', 'Q']], E: [['melee', 'melee', 'melee3'], ['Q']], rush: [['melee'], ['melee', 'melee']] },
    { melee: [['melee', 'melee3', 'Q'], ['melee', 'Q']], E: [['Q'], ['melee', 'melee3']], rush: [['melee', 'melee3'], ['Q']] },
  ],
  // Q: wide swings that leave fire on the floor. He hauls the sword back and hangs there: walk out of its reach, or around behind him.
  // Phase 1: one huge haul. Later: there and back, clean. recover = how long he is open after it
  Q: { name: 'Rough Cut', cooldown: 7.5, range: 7, reachM: 3.4, windup: 2.0, windup2: 1.5, second: .70, damage: 86, damage2: 66, arcDeg: [225, 200, 210], rangeM: 6.6, recover: [2.2, 1.5, 1.4],
    fire: { seconds: [3.6, 4.2, 5], from: 3.8, tick: .5, damage: 20 }, look: { warn: 'unfinTelegraph', sweep: 'unfinSweep', burn: 'unfinScorch' } },
  // W: the sword goes into the floor, and fire runs out between the tiles. lines = how many ways, sets = one after another, the next between the last
  W: { name: 'Quench', cooldown: 15, range: 12, windup: 1.9, lines: [5, 6, 6], sets: [1, 2, 3], gap: 1.0, lengthM: 15, speed: 13, width: .85, damage: 79, burnSeconds: 1.5, tick: .5, tickDamage: 15, stuckSeconds: 2.0, look: { path: 'unfinSeams', land: 'unfinCleave' } },
  // E: he tears the rough plate off his shoulder and hurls it. It comes back to him. bulge = how far out the way back swings
  E: { name: 'Missing Piece', cooldown: 11, range: 13, minRange: 4, windup: 1.05, lengthM: 11.5, bulge: [0, 3.4, 5.2], widthM: 1.9, out: .72, hang: .22, back: .82, damage: 81, knockback: 1.6, stuckSeconds: 2.3, look: { warn: 'unfinPath', caught: 'unfinClang' } },
  // R: the furnace in his chest opens and fills the room with heat. Only the shadow of an anvil is cold. The clip `blow` has the same times.
  // choke = hit him from the front that often while the doors stand open, and he swallows his own fire
  R: { name: 'The Last Blow', castAtPhase: [2, 3], cooldown: 36, open: 1.0, blast: 3.2, speed: 30, damage: 82, coverM: 1.45, burnSeconds: 2, tickDamage: 9, again: { fromPhase: 3, stride: .85, metres: 5.5, blast: 2.05 }, tiredSeconds: 2.8,
    choke: { hits: 5, frontDeg: 170, seconds: 3.6 }, look: { mood: 'arenaTint', wave: 'unfinBlast', cough: 'unfinCough' } },
  freeHits: { damageTaken: 1.5, look: 'unfinShine' },
  extraMoves: [{ key: 'melee', name: 'Three blows' }, { key: 'choke', name: 'He chokes' }, { key: 'stuck', name: 'Plate in the anvil' }],
};

// what the phases do to him. [phase 1, 2, 3]. heat = the edges of his plates, chest = the furnace, cape = how far the fire has eaten the cape
// and how high it burns, crown = flames on helmet and shoulder, doors = how far the furnace stands open (degrees), raw = the gray plate gets hot
export const UNFIN_HEAT = { heat: [.10, .62, 1.0], chest: [.55, .85, 1.15], cape: [.22, .62, 1.0], blade: [.5, .75, 1.0], crown: [0, .32, 1.0], doors: [0, 16, 74], raw: [0, .5, 1.0] };

export const UNFIN_LOOK = {
  fire: { deep: [.17, .008, .022], low: [.76, .055, .012], mid: [1.0, .265, .020], hot: [1.02, .60, .105], core: [1.06, .78, .26] },   // core = the heart of a flame
  steel: { ink: '#120b22', dark: '#262042', mid: '#4a4372', light: '#8580b4', worn: '#c3c2e6', brass: '#c98a3c', gleam: '#ffd98f', rust: '#7c3a2c' },
  floor: { ink: '#0d0a1c', tile: ['#1b1a30', '#201e38', '#252342', '#1a192f'], light: '#433f66', worn: '#5b577e', seam: '#120d22', brass: '#8a5f3a', char: '#1a1024' },
};
