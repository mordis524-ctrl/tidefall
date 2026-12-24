// The test page of the Redmoon giants (redmoon-giants-test.html): puts an empty field in the list of zones, starts the real game on it,
// and hands it a tiny "land" (G.vale) that only hosts the giants.
import { PRESETS } from '../zoneStore.js';
const R = 62, ring = Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.283) * R, Math.sin(i / 40 * 6.283) * R].map(v => +v.toFixed(2)));
PRESETS.redmoonField = { id: 'redmoonField', look: 'bellwake', name: 'A field for giants', kind: 'combat', size: R, shape: 'cave', playerStart: [0, new URLSearchParams(location.search).get('boss') === 'hitch' ? 8 : 20], bossSpawn: [0, 0], enemySpawns: [[0, -50]], walk: ring, pieces: [] };
await (await import("../lock.js")).door();   // LOCK
await import('../world.js'); await import('../game/start.js');
const T = await import('three'), game = await import('../game/index.js'), core = await import('../core.js'), world = await import('../world.js'), { redmoonGiants } = await import('./redmoonGiants.js');
const { G, st, player, enemies, banner, toast, hurtPlayer, killEnemy, dropItem, saveNow } = game, { sfx } = await import('../audio.js'), $ = core.$;
const P = new URLSearchParams(location.search), id = { arch: 'longlegs', vinegar: 'vinegar', shepherd: 'shepherd', hitch: 'hitch' }[P.get('boss')] || 'longlegs';

// the field: warm paving with worn joints and grass, light enough for every warning to read
const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'), rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(); c.fillStyle = '#6a4a5e'; c.fillRect(0, 0, 512, 512);
for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const o = y % 2 * 48, h = 28 + rnd() * 12; c.fillStyle = `hsl(${h} ${26 + rnd() * 14}% ${50 + rnd() * 9}%)`; c.beginPath(); c.roundRect(x * 96 + o + 3, y * 64 + 3, 90, 58, 12); c.fill(); c.fillStyle = '#ffffff14'; c.beginPath(); c.roundRect(x * 96 + o + 8, y * 64 + 6, 78, 16, 8); c.fill(); }
for (let i = 0; i < 90; i++) { c.fillStyle = ['#5d8a4a55', '#7fb04544', '#8a5a7033'][i % 3]; c.beginPath(); c.ellipse(rnd() * 512, rnd() * 512, 5 + rnd() * 20, 4 + rnd() * 9, rnd() * 3, 0, 7); c.fill(); }
const map = new T.CanvasTexture(cv); map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(16, 16); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
const floor = new T.Mesh(new T.CircleGeometry(R + 30, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map })); floor.material = core.toonOf(floor.material); floor.receiveShadow = true; core.scene.add(floor);

const canStand = (x, z) => { const p = { x, z }; world.collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && world.walkable(x, z); };
const env = { scene: core.scene, player, camera: core.camera, circles: world.circles, st, enemies, banner, toast, sfx, hero: () => G.hero, save: saveNow, canStand, kill: killEnemy, again: true,
  hurt: d => hurtPlayer(d), shake: v => { G.shake = Math.max(G.shake, v); }, paid: f => { G.runFoe = f; }, reward: game.runTreasure, weapon() {},
  bar(e, name, marks = []) { G.barFoe = e || null; const b = $('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = name; b.querySelector('i').style.width = Math.max(0, e.hp / e.max) * 100 + '%'; b.querySelectorAll('b').forEach((m, i) => { m.style.left = (marks[i] ?? 2) * 100 + '%'; }); } };
if (id === 'hitch') globalThis.tfHitchEnv = env;
const giants = id === 'hitch' ? await hitchRing() : redmoonGiants(env, { only: [id], at: [0, 0] }); let wasDead = false, early = P.has('awake');
for (const e of enemies) { e.dead ||= .001; } G.toSpawn = 0; G.waveTimer = 1e9; G.godMode = P.has('god');
G.vale = { people: [], fall() { if (id !== 'hitch') return false; st.hp = 1; return true; }, vista() {}, restore() {}, pollDoors() {}, cull() {}, covered: () => true, lookout: giants.lookout, frameScale: giants.frameScale, reset() { giants.reset(); },
  update(dt) { G.toSpawn = 0; giants.update(dt); const g = giants.get(id); if (g?.wake && early) { early = false; g.wake(true); } if (g && P.has('hp') && !g.set) { g.set = 1; g.hp = g.spec.hp * P.get('hp') / 100; g.e.hp = g.hp; st.hp = st.maxHp; } if (st.dead !== wasDead) wasDead = st.dead; } };
globalThis.tfGiants = { giants, get: () => giants.get(id), st, player, enemies, G, T, camera: core.camera, core, game, canStand };

// The Hitch is a story fight, not a roaming giant: he comes up at once, and a fallen hero gets him again in the phase he reached, as js/land/duels.js does it.
async function hitchRing() {
  const { createHitch } = await import('./hitch.js'); let h = null, won = null;
  const start = () => { h = createHitch(env, { at: [0, 0], mode: P.get('mode') || 'normal', done(w) { won = w; toast(w ? 'He has let go' : w === false ? 'Again, from here' : 'You walked away'); if (!w) setTimeout(start, 1500); else setTimeout(() => h.undo(), 5000); } }); if (P.has('phase')) { h.phase = +P.get('phase'); h.hp = h.spec.hp * h.spec.phases[h.phase - 2]; } };
  return { get: () => h, get won() { return won; }, brains: () => [h], reset() { h?.dispose(); start(); }, lookout: () => h?.lookout() ?? 0, frameScale: z => h?.frameScale(z) ?? 1,
    update(dt) { if (!h) { if (G.hero) start(); return; } if (st.hp <= st.maxHp * .02 && !h.over && !G.godMode) { st.hp = st.maxHp * .6; st.invuln = 2; h.end(false, 1200); } h.update(dt); } };
}
