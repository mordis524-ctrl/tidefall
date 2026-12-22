// NEW LOOKS (Dec 22): the models made in Blender, and the switch for each one.
// TO SWITCH ONE BACK TO ITS OLD MODEL: change its `true` to `false` in NEW. That is the only line to touch.
// To compare without changing anything: add &old=captain,crab (or &old=all) to a game link.
export const NEW = {
  // bosses
  captain: true,        // The Drowned Captain, his anchor and lantern
  iceTroll: true,       // The Frost Troll and his hammer
  emberTyrant: true,    // The Forge Tyrant and his hammer
  brasscap: true,       // world boss
  mistralune: true,     // world boss
  orren: true,          // Orren, Keeper of Dusk (castle)
  // enemies
  sailor: true,         // Drowned Sailor
  archer: true,         // Drowned Archer (fires a water ball)
  crab: true,           // Crimson Crab (the barrel crab)
  skeleton: true,       // Rattling Skeleton
  frostTitan: true,     // Frost Titan
  basaltBrute: true,    // Basalt Hammer Brute
  iceMobs: true,        // Ice Caverns: Snowglobe Imps and Icicle Lobbers instead of sailors, skeletons and archers
  castleGuards: true,   // Lacquer Guard, Gilt Rattler, Roseglass Bow
};
{
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('old') : null;
  if (q) for (const k of q === 'all' ? Object.keys(NEW) : q.split(',')) if (k in NEW) NEW[k] = false;
}

const B = 'assets/models/blender/bosses/', E = 'assets/models/blender/enemies/';
const off = { tint: undefined, fire: undefined, weapon: undefined, tauntOnSpawn: false, slamEvery: 0, idleSpeed: 0 };   // painted models: no recolor, no extra weapon

// ---- the models (added to MODELS in js/models.js). height = metres in the game, lean = small glowing parts drawn without shadow and ink line,
// props = things held in their own files:
// bone, length, grip height, shaft direction and striking side, all in the resting pose (from the .json beside each file).
const walk = { walking: 'walk', running: 'walk', run: 'idle' };
export const NEW_MODELS = {
  bossCaptain: { url: B + 'drowned_captain.glb', height: 5, alias: walk, props: [
    { name: 'anchor', url: B + 'drowned_captain_anchor.glb', bone: 'weapon', length: 2.9, grip: -.18, dir: [-.3813, .8228, -.4214], face: [-.9, -.2, .35] },
    { name: 'lantern', url: B + 'drowned_captain_lantern.glb', bone: 'lantern', length: 1.05, grip: .455, dir: [0, 1, 0], face: [1, 0, 0] }] },
  bossTroll: { url: B + 'frost_troll.glb', height: 4.8, alias: walk, props: [
    { name: 'hammer', url: B + 'frost_troll_hammer.glb', bone: 'weapon', length: 3.2, grip: -.259, dir: [-.3404, .891, .3003], face: [-.25, -.3, 1] }] },
  bossTyrant: { url: B + 'forge_tyrant.glb', height: 5, alias: walk, props: [
    { name: 'hammer', url: B + 'forge_tyrant_hammer.glb', bone: 'weapon', length: 3.15, grip: -.265, dir: [-.3005, .9116, .2805], face: [-.2, -.25, 1] }] },
  bossBrasscap: { url: B + 'brasscap.glb', height: 4.8, alias: walk },
  bossMistralune: { url: B + 'mistralune.glb', height: 7.4, alias: walk },
  bossOrren: { url: B + 'orren.glb', height: 5, alias: walk },
  drownedSailor: { url: E + 'drowned_sailor.glb', height: 1.75, alias: { run: 'running' }, lean: true },
  drownedGunner: { url: E + 'drowned_gunner.glb', height: 1.95, alias: { run: 'running' }, lean: true },
  barrelCrab: { url: E + 'barrel_crab.glb', height: 1.85, alias: { run: 'running' }, lean: true },
  rattlingSkeleton: { url: E + 'rattling_skeleton.glb', height: 1.8, alias: { run: 'running' }, lean: true },
  frostTitan2: { url: E + 'frost_titan.glb', height: 3.7, alias: { run: 'running' }, lean: true },
  basaltBrute2: { url: E + 'basalt_brute.glb', height: 2.5, alias: { run: 'running' }, lean: true },
  snowglobeImp: { url: E + 'snowglobe_imp.glb', height: 1.45, alias: { run: 'running' }, lean: true },
  icicleLobber: { url: E + 'icicle_lobber.glb', height: 1.85, alias: { run: 'running' }, lean: true },
  lacquerGuard: { url: E + 'lacquer_guard.glb', height: 1.95, alias: { run: 'running' }, lean: true },
  giltRattler: { url: E + 'gilt_rattler.glb', height: 1.75, alias: { run: 'running' }, lean: true },
  roseglassBow: { url: E + 'roseglass_bow.glb', height: 1.85, alias: { run: 'running' }, lean: true },
};

// ---- bosses: rig 'sculpt' (js/boss/sculptMotion.js). The fight says "this move, its hit lands in N seconds" (e.cue) and
// the clip below is sped up or slowed so its own hit second lands right then.
//   moves[name] = [clip, second the hit lands in the clip, { rate: speed when the fight gives no time, from: start second,
//                  walks: true = keep playing while the boss moves }]
//   stride = metres per second the walk clip covers at normal speed; melee.reach = how close he swings from
const sculpt = (model, o) => ({ ...off, model, rig: 'sculpt', ownMoves: true, sculpt: { roar: 1.5, ...o } });
export const NEW_BOSS = {
  captain: sculpt('bossCaptain', { stride: 1.2, melee: { reach: 2.8 }, moves: {
    roar: ['roar', 1], melee: ['attack', .57], Q: ['anchor_throw', .8], yank: ['anchor_yank', 0, { walks: true }], wrench: ['anchor_wrench', 1.8, { rate: 1 }],
    W: ['tide_surge', 2.4], E: ['call_the_crew', .53], R: ['broadside', 1.8], salute: ['salute', 0] } }),
  iceTroll: sculpt('bossTroll', { stride: 1.3, melee: { reach: 3.3 }, head: 'hammer', moves: {
    roar: ['roar', 1], melee: ['attack', .6], Q: ['spike_trail', .9], W: ['hammer_slam', 1.2], E: ['icefall', .8], R: ['avalanche', 2.8], charge: ['charge', .73, { walks: true }] } }),
  emberTyrant: sculpt('bossTyrant', { stride: 1.2, melee: { reach: 3.2 }, mouth: [2.5, 1.5], moves: {
    roar: ['roar', 1], melee: ['attack', .6], Q: ['magma_lob', .33, { from: .22, rate: 1.3 }], W: ['flame_sweep', 1.07], E: ['floor_eruption', .67], R: ['cataclysm', 1.17], overheat: ['overheat', .2] } }),
  brasscap: sculpt('bossBrasscap', { stride: 1.2, ownLift: true, under: .45, moves: {
    roar: ['roar', 1], Groundbreak: ['groundbreak', 1.3], Burrow: ['burrow', 1.47, { walks: true }], Aftershock: ['aftershock', 1.37] } }),
  mistralune: sculpt('bossMistralune', { stride: 1.5, moves: {
    roar: ['roar', 1], Starfall: ['starfall', 1.1], 'Moon halo': ['moon_halo', 1.4], 'Falling stars': ['falling_stars', 1] } }),
  orren: sculpt('bossOrren', { stride: 2.2, melee: { reach: 2.2 }, square: true, moves: {   // square: his swords point along the painted hands
    roar: ['roar', 1], melee: ['attack', .53], 'Minute hands': ['minute_hands', 1.4], 'Caged chorus': ['caged_chorus', 1.67], 'Broken hour': ['broken_hour', 1.17] } }),
};
// embers from the crown and sparks where the hammer lands (js/fire/fireLooks.js)
NEW_BOSS.emberTyrant.fire = { sparksOnHit: 30, emit: [{ kind: 'embers', bone: 'crown', at: [0, .5, 0], rate: 12, spread: .5 }, { kind: 'embers', bone: '@weapon', at: [0, 0, 0], rate: 5, spread: .3 }] };

// ---- enemies: play their own clips (js/enemyMotion.js). stride = metres per second the run clip covers.
const mob = (model, stride, o = {}) => ({ ...off, model, rig: 'clips', ownMoves: true, stride, finish: true, ...o });
const shooter = (model, stride, shot, o = {}) => mob(model, stride, { noBow: true, releaseAt: 1, shot, ...o });
export const NEW_ENEMY = {
  sailor: mob('drownedSailor', 2.2),
  archer: shooter('drownedGunner', 2.4, 'water'),
  crab: mob('barrelCrab', 1.5, { flipY: 1.6 }),
  skeleton: mob('rattlingSkeleton', 2.4),
  frostTitan: mob('frostTitan2', 1.9),
  basaltBrute: mob('basaltBrute2', 1.9, { tauntOnSpawn: true, fire: { sparksOnHit: 26, emit: [{ kind: 'embers', bone: 'chest', at: [0, .5, 0], rate: 7, spread: .35 }] } }),
};
export const ICE_MOBS = {
  imp: mob('snowglobeImp', 2.85),
  lobber: shooter('icicleLobber', 1.9, 'icicle'),
};
export const NEW_GUARD = {
  sailor: mob('lacquerGuard', 2),
  skeleton: mob('giltRattler', 2.6),
  archer: shooter('roseglassBow', 2, 'rose'),
};
// Who stands in for whom in a zone. The rooms (js/data/runs.js) keep asking for sailors, skeletons and archers.
export const STAND_INS = NEW.iceMobs ? { iceCaverns: { sailor: 'snowglobeImp', skeleton: 'snowglobeImp', archer: 'icicleLobber' } } : {};
export const standIn = (type, zone) => STAND_INS[zone]?.[type] || type;
