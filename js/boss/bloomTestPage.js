// The test page of the Dandledown's giants (bloomland-giants-test.html), made like js/boss/giantsTestPage.js: an empty field in the list of zones,
// the real game on it, and a tiny "land" (G.vale) that only hosts the giants. Plus a panel with a button for every move and every phase.
import { PRESETS } from '../zoneStore.js';
const R = 96, ring = Array.from({ length: 40 }, (_, i) => [Math.cos(i / 40 * 6.283) * R, Math.sin(i / 40 * 6.283) * R].map(v => +v.toFixed(2)));
PRESETS.bloomField = { id: 'bloomField', look: 'bellwake', name: 'A field for giants', kind: 'combat', size: R, shape: 'cave', playerStart: [0, 20], bossSpawn: [0, 0], enemySpawns: [[0, -80]], walk: ring, pieces: [] };
await (await import('../lock.js')).door();   // LOCK
await import('../world.js'); await import('../game/start.js');
const T = await import('three'), game = await import('../game/index.js'), core = await import('../core.js'), world = await import('../world.js'), { bloomGiants } = await import('./bloomGiants.js');
const { G, st, player, enemies, banner, toast, hurtPlayer, killEnemy, saveNow } = game, { sfx } = await import('../audio.js'), $ = core.$;
const P = new URLSearchParams(location.search), id = P.get('boss') === 'pickmenot' ? 'pickmenot' : 'clockmane', dead = id === 'pickmenot';

// the ground: the land's bright grass for the lion, bare ash for the flower
const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d'), rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(); c.fillStyle = dead ? '#8a8078' : '#9fd65a'; c.fillRect(0, 0, 512, 512);
for (let i = 0; i < 260; i++) { c.fillStyle = (dead ? ['#7a706a66', '#9a908655', '#6a605c44'] : ['#8cc84a77', '#f2e27a55', '#b6e06a66'])[i % 3]; c.beginPath(); c.ellipse(rnd() * 512, rnd() * 512, 8 + rnd() * 34, 6 + rnd() * 16, rnd() * 3, 0, 7); c.fill(); }
for (let i = 0; i < 900; i++) { const x = rnd() * 512, y = rnd() * 512; c.strokeStyle = (dead ? ['#5e544f88', '#a89e9466'] : ['#6fb03c99', '#c8ec7a99'])[i % 2]; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd() - .5) * 5, y - 5 - rnd() * 6); c.stroke(); }
if (!dead) for (let i = 0; i < 60; i++) { c.fillStyle = ['#ffffff', '#ffd428', '#ff9a3c'][i % 3]; c.beginPath(); c.arc(rnd() * 512, rnd() * 512, 2.2, 0, 7); c.fill(); }
const map = new T.CanvasTexture(cv); map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(20, 20); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
const floor = new T.Mesh(new T.CircleGeometry(R + 30, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map })); floor.material = core.toonOf(floor.material); floor.receiveShadow = true; core.scene.add(floor);

const canStand = (x, z) => { const p = { x, z }; world.collide(p, .45); return Math.abs(p.x - x) < 1e-3 && Math.abs(p.z - z) < 1e-3 && world.walkable(x, z); };
const env = { scene: core.scene, player, camera: core.camera, circles: world.circles, st, enemies, banner, toast, sfx, hero: () => G.hero, save: saveNow, canStand, kill: killEnemy, again: true,
  hurt: d => hurtPlayer(d), shake: v => { G.shake = Math.max(G.shake, v); }, paid: f => { G.runFoe = f; }, reward: game.runTreasure, weapon() {},
  bar(e, name, marks = []) { G.barFoe = e || null; const b = $('bossBar'); b.style.display = e ? 'block' : 'none'; if (!e) return; b.querySelector('.nm').textContent = name; b.querySelector('i').style.width = Math.max(0, e.hp / e.max) * 100 + '%'; b.querySelectorAll('b').forEach((m, i) => { m.style.left = (marks[i] ?? 2) * 100 + '%'; }); } };
const giants = bloomGiants(env, { only: [id], at: [0, 0] }), get = () => giants.get(id); let early = P.has('awake') || P.has('phase'), ai = true, think = null, start = +P.get('phase') || 0;
for (const e of enemies) { e.dead ||= .001; } G.toSpawn = 0; G.waveTimer = 1e9; G.godMode = P.has('god');
G.vale = { people: [], fall() { return false; }, vista() {}, restore() {}, pollDoors() {}, cull() {}, covered: () => true, lookout: giants.lookout, frameScale: giants.frameScale, reset() { giants.reset(); },
  update(dt) { G.toSpawn = 0; giants.update(dt); const g = get(); if (g?.wake && early) { early = false; g.wake(true); } if (g && P.has('hp') && !g.set) { g.set = 1; g.hp = g.spec.hp * P.get('hp') / 100; g.e.hp = g.hp; st.hp = st.maxHp; } if (g && start > 1 && g.state === 'fight') { g.setPhase(start); start = 0; } if (g && !g.tamed) { g.tamed = true; const own = g.think1; g.think1 = () => { if (ai) own(); }; } } };
const fire = k => { const g = get(); if (!g) return; if (g.state === 'asleep') { g.wake(true); return; } if (g.state !== 'fight') return; g.stop(); g.run(g.moves[k](), k); };
globalThis.tfGiants = { giants, get, st, player, enemies, G, T, camera: core.camera, core, game, canStand, fire, ai(on) { ai = on; }, phase(n) { get()?.setPhase(n); }, step(seconds, dt = 1 / 30) { for (let t = 0; t < seconds; t += dt) { game.updateEnemies(dt); giants.update(dt); } } };

if (P.get('panel') !== '0') {
  const NAMES = dead ? { Q: 'Drum', W: 'The Hold', E: 'Root Whip', S: 'Thorns', P: 'Pollen', R: 'Bloom', shriek: 'Shriek' } : { Q: 'Swat', W: 'Pounce', E: 'Big Breath', R: 'Roar', T: 'Tail', D: 'Stampede', seed: 'Goes to seed', hour: 'The Hour', bald: 'Goes bald', tired: 'Out of breath' };
  const box = document.createElement('div'); box.id = 'giantPanel'; box.style.cssText = 'position:fixed;left:10px;top:120px;z-index:50;display:flex;flex-direction:column;gap:4px;font:600 14px Georgia;'; document.body.append(box);
  const button = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.style.cssText = 'padding:5px 10px;border-radius:8px;border:2px solid #2a1040;background:#fff3cf;color:#2a1040;font:inherit;text-align:left;cursor:pointer'; for (const ev of ['pointerdown', 'mousedown', 'click']) b.addEventListener(ev, x => { x.stopPropagation(); if (ev === 'click') fn(b); }); box.append(b); return b; };
  button('Wake up', () => get()?.wake(true)); for (const k in NAMES) button(NAMES[k], () => fire(k)); for (const n of [1, 2, 3]) button('Phase ' + n, () => get()?.setPhase(n)); button('He thinks: yes', b => { ai = !ai; b.textContent = 'He thinks: ' + (ai ? 'yes' : 'no'); }); button("Can't be hurt: " + (G.godMode ? 'yes' : 'no'), b => { G.godMode = !G.godMode; b.textContent = "Can't be hurt: " + (G.godMode ? 'yes' : 'no'); }); button('Heal me', () => { st.hp = st.maxHp; }); button('Start over', () => { giants.reset(); early = false; });
}
