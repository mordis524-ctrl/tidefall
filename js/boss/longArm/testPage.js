// long-arm-test.html (without ?look): an empty field at night, the real game on it, and the Long Arm. Made like js/boss/giantsTestPage.js: a tiny "land" that only hosts him.
import { PRESETS } from '../../zoneStore.js';
const R = 46, ring = Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.283) * R, Math.sin(i / 40 * 6.283) * R].map(v => +v.toFixed(2)));
PRESETS.longArmField = { id: 'longArmField', look: 'bellwake', name: 'A field at night', kind: 'combat', size: R, shape: 'cave', playerStart: [0, 7.5], bossSpawn: [0, 0], enemySpawns: [[0, -40]], walk: ring, pieces: [] };
await (await import("../../lock.js")).door();   // LOCK
const { BOSS_BARS } = await import('../../data/bossBars.js'), { LONG_ARM_BAR } = await import('../../data/bossBarLongArm.js'); BOSS_BARS.longArm = LONG_ARM_BAR;
await import('../../world.js'); await import('../../game/start.js');
const T = await import('three'), game = await import('../../game/index.js'), core = await import('../../core.js'), world = await import('../../world.js'), { bareFoe } = await import('../giantKit.js'), { LONG_ARM } = await import('../../data/longArm.js');
const { longArmBody } = await import('./body.js'), { nightField } = await import('./ground.js'), { createLongArm } = await import('./fight.js');
const { G, st, player, enemies, banner, toast, hurtPlayer, killEnemy, saveNow } = game, { sfx } = await import('../../audio.js'), P = new URLSearchParams(location.search), S = LONG_ARM;
const night = await nightField(core, R + 34); if (core.sky) core.sky.visible = false; core.scene.background = new T.Color('#0d1030'); core.scene.fog = new T.Fog('#141743', 34, 85); night.floor.userData.painted = true; const near = new T.PointLight('#a9b8ff', 9, 8, 1.5); core.scene.add(near);
const canStand = (x, z) => { const p = { x, z }; world.collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && world.walkable(x, z); };
const env = { scene: core.scene, player, camera: core.camera, circles: world.circles, st, enemies, banner, toast, sfx, hero: () => G.hero, save: saveNow, canStand, kill: killEnemy, hurt: d => { tfArm.hurts.push(Math.round(d)); hurtPlayer(d); }, shake: v => { G.shake = Math.max(G.shake, v); },
  bar(e, name, at = []) { G.barFoe = e || null; const b = core.$('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = name; b.querySelectorAll('b').forEach((m, i) => { m.style.left = (at[i] ?? 2) * 100 + '%'; }); } };
let him = null, busy = false; const posts = [];
async function make() {
  busy = true; const b = await longArmBody(core.scene, core.renderer), acts = b.acts, e = bareFoe(env, S.base, { name: S.name, hp: S.hp, xp: S.xp, size: -9, level: S.level, giant: true, bar: 'longArm' }, 'boss:longArm'); e.g.position.set(S.at[0], 0, S.at[1] - 15); e.g.add(b.root);
  const g = createLongArm(env, S, e, { body: b.root, mixer: b.mixer, acts }, b.info, b, night); e.valeThink = (p, dt) => globalThis.__hold ? false : g.think(p, dt);   // __hold: a still for a picture
  e.brain = g; b.root.updateMatrixWorld(true); clipsReady(g, b); him = g; busy = false; setTimeout(() => g.state === 'asleep' && g.wake(), 1200);
  for (const q of g.posts.all) { const c = { x: q.x, z: q.z, r: q.r }; world.circles.push(c); posts.push([q, c]); }
  g.fell = () => { banner('That was the test. Reload for another round.'); };
  if (P.has('phase') || P.has('hp')) g.early = true;
}
function clipsReady(g, b) { g.clips.update(.001); b.settle([[-2.0, -1.6], [-2.4, -2.8], [-2.2, -4.0]], [-1.9, .5, -4.6], [0, 0, -1]); }
for (const e of enemies) e.dead ||= .001; G.toSpawn = 0; G.waveTimer = 1e9; G.godMode = P.has('god');
G.vale = { people: [], fall() { return false; }, vista() {}, restore() {}, pollDoors() {}, cull() {}, covered: () => true, reset() { if (him) { him.dispose(); him = null; for (const [, c] of posts) { const i = world.circles.indexOf(c); if (i >= 0) world.circles.splice(i, 1); } posts.length = 0; } },
  lookout() { if (!him) return 0; const up = player.position.z - him.g.position.z; return him.cam().north * T.MathUtils.clamp(up / 9, -.9, 1); }, frameScale: z => him ? Math.max(z, him.cam().zoom) / z : 1,
  update(dt) { G.toSpawn = 0; night.set(); if (!him) { if (!busy && G.hero) make(); return; } near.position.set(player.position.x, 3.2, player.position.z + 1.5); if (!globalThis.__hold) him.update(dt); for (const [q, c] of posts) if (!q.up && c.r) { c.r = 0; const i = world.circles.indexOf(c); if (i >= 0) world.circles.splice(i, 1); }
    if (him.early && him.state === 'fight') { him.early = false; const k = P.has('hp') ? P.get('hp') / 100 : .5; him.hp = S.hp * k; him.e.hp = him.hp; } } };
globalThis.tfArm = { hurts: [], get him() { return him; }, st, player, enemies, G, T, camera: core.camera, core, game, night, canStand };
