// seraph-test.html (without ?look): an empty field at night, the real game on it, and the Winged One. Made like js/boss/longArm/testPage.js: a tiny "land" that only hosts her.
import { PRESETS } from '../../zoneStore.js';
const R = 21, ring = Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.283) * R, Math.sin(i / 40 * 6.283) * R].map(v => +v.toFixed(2)));
PRESETS.seraphField = { id: 'seraphField', look: 'bellwake', name: 'A field under the moon', kind: 'combat', size: 34, shape: 'cave', playerStart: [0, 8], bossSpawn: [0, 0], enemySpawns: [[0, -18]], walk: ring, pieces: [] };
await (await import('../../lock.js')).door();   // LOCK
const { BOSS_BARS } = await import('../../data/bossBars.js'), { SERAPH_BAR } = await import('../../data/bossBarSeraph.js'); BOSS_BARS.seraph = SERAPH_BAR;
await import('../../world.js'); await import('../../game/start.js');
const T = await import('three'), game = await import('../../game/index.js'), core = await import('../../core.js'), world = await import('../../world.js'), { bareFoe } = await import('../giantKit.js'), { SERAPH: S } = await import('../../data/seraph.js');
const { seraphBody } = await import('./body.js'), { stoneFeathers } = await import('./field.js'), { nightField } = await import('../longArm/ground.js'), { createSeraph } = await import('./fight.js');
const { G, st, player, enemies, banner, toast, hurtPlayer, killEnemy, saveNow } = game, { sfx } = await import('../../audio.js'), P = new URLSearchParams(location.search);
const field = await nightField(core, 74), night = { floor: field.floor, set: field.set, light(v) { field.light(v); const c = field.floor.material.color, t = S.look.floor; c.setRGB(c.r * t[0], c.g * t[1], c.b * t[2]); } }; if (core.sky) core.sky.visible = false; core.scene.background = new T.Color('#0f1238'); core.scene.fog = new T.Fog('#171a48', 34, 85); night.floor.userData.painted = true; const near = new T.PointLight('#b8c0ff', 9, 8, 1.5); core.scene.add(near);
stoneFeathers(core.scene, R, S.look.stones);
const canStand = (x, z) => { const p = { x, z }; world.collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && world.walkable(x, z); };
// no single hit takes more than S.cap of your own full health, whatever you wear
const env = { scene: core.scene, player, camera: core.camera, circles: world.circles, st, enemies, banner, toast, sfx, hero: () => G.hero, save: saveNow, canStand, kill: killEnemy, hurt: d => { d = Math.min(d, Math.floor(st.maxHp * S.cap)); tfWing.hurts.push([+tfWing.time.toFixed(2), d, +(d / st.maxHp).toFixed(3), her?.act?.name]); hurtPlayer(d); }, shake: v => { G.shake = Math.max(G.shake, v); },
  bar(e, name, at = []) { G.barFoe = e || null; const b = core.$('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = name; b.querySelectorAll('b').forEach((m, i) => { m.style.left = (at[i] ?? 2) * 100 + '%'; }); } };
let her = null, busy = false;
async function make() {
  busy = true; const b = await seraphBody(core.scene, core.renderer, S.size), e = bareFoe(env, S.base, { name: S.name, hp: S.hp, xp: S.xp, size: -9, level: S.level, giant: true, bar: 'seraph' }, 'boss:seraph'); e.g.position.set(S.at[0], 0, S.at[1]); e.g.add(b.root);
  const g = createSeraph(env, S, e, { body: b.root, mixer: b.mixer, acts: b.acts }, b.info, b, night); e.valeThink = (p, dt) => globalThis.__hold ? false : g.think(p, dt);   // __hold: a still for a picture
  e.brain = g; g.clips.play('idle'); g.clips.update(.001); b.root.updateMatrixWorld(true); b.settle(); g.hide(); her = g; busy = false; setTimeout(() => g.state === 'asleep' && g.wake(), 900); g.fell = () => { banner('That was the test. Reload for another round.'); }; if (P.has('phase') || P.has('hp')) g.early = true;
}
for (const e of enemies) e.dead ||= .001; G.toSpawn = 0; G.waveTimer = 1e9; G.godMode = P.has('god');
G.vale = { people: [], fall() { return false; }, vista() {}, restore() {}, pollDoors() {}, cull() {}, covered: () => true, reset() { if (her) { her.dispose(); her = null; } },
  lookout() { if (!her) return 0; const up = player.position.z - her.g.position.z; return her.cam().north * T.MathUtils.clamp(up / 9, -.9, 1); }, frameScale: z => her ? Math.max(z, her.cam().zoom) / z : 1,
  update(dt) { tfWing.time += dt; G.toSpawn = 0; night.set(); if (!her) { if (!busy && G.hero) make(); return; } near.position.set(player.position.x, 3.2, player.position.z + 1.5); if (!globalThis.__hold) her.update(dt);
    if (her.early && her.state === 'fight') { her.early = false; const k = P.has('hp') ? P.get('hp') / 100 : P.get('phase') > 2 ? .32 : .65; her.hp = S.hp * k; her.e.hp = her.hp; } } };
globalThis.tfWing = { hurts: [], time: 0, get her() { return her; }, st, player, enemies, G, T, camera: core.camera, core, game, night, canStand, env };
