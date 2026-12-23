// FAVORS, the test page (favors-test.html): the real favors on a small stone square, with dummies that walk at you, fall over and get up.
import * as T from 'three';
import { camera, renderer, scene, sun, sunDir, makeTex } from '../core.js';
import { gamePost } from '../graphics/post.js';
import { graphics } from '../graphics/preferences.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { actorLight } from '../graphics/actors.js';
import { impactCamera } from '../graphics/impactCamera.js';
import { needModel, spawnModel, MODELS } from '../models.js';
import { createPuppet } from '../looks/puppet.js';
import { FAVORS, RULES } from '../data/favors.js';
import { createFavors } from './favors.js';
import { sfx } from '../audio.js';

const q = new URLSearchParams(location.search), [id, ans] = (q.get('favor') || 'goodEvening').split(':'), look = ZONE_LOOKS[q.get('look') || 'drownedKeep'], zoom = +(q.get('zoom') || 1);
if (q.has('calm')) graphics.reduceFlash = graphics.reduceShake = true;
document.getElementById('pickOne').innerHTML = q.has('hold') ? '' : Object.entries(FAVORS).map(([k, F]) => `<a class="${k === id ? 'on' : ''}" href="?favor=${k}">${F.name}</a>`).join('') + FAVORS[id].answers.map(a => `<a class="${a.id === ans ? 'on' : ''}" href="?favor=${id}:${a.id}">${a.id}</a>`).join('');
const cob = makeTex(1024, (g, s) => { g.fillStyle = '#3d3a5c'; g.fillRect(0, 0, s, s); let y = 0, k = 7; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; while (y < s) { const h = 70 + R() * 40; let x = -R() * 60; while (x < s) { const w = 80 + R() * 90; g.fillStyle = `hsl(${226 + R() * 26} ${16 + R() * 12}% ${46 + R() * 15}%)`; g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, 12); g.fill(); g.fillStyle = 'rgba(255,240,235,.16)'; g.beginPath(); g.roundRect(x + 8, y + 6, w - 22, h * .3, 9); g.fill(); x += w; } y += h; } }, 6);
const ground = new T.Mesh(new T.CircleGeometry(46, 48).rotateX(-Math.PI / 2), new T.MeshToonMaterial({ map: cob, color: '#c9c2e4' })); ground.receiveShadow = true; scene.add(ground);
const player = new T.Group(); scene.add(player); player.rotation.y = .3; const hero = createPuppet({ model: 'heroWarrior', weapon: 'oathblade' }); player.add(hero.root);
const st = { hp: 300, maxHp: 300, dmg: 40, cd: { Q: 3, W: 8, E: 10, R: 50, S: 2 }, dead: false, invuln: 0, xp: 0, gold: 0, petMul: 1 };
const enemies = [], KINDS = [['sailor', 'drownedSailor', 80], ['skeleton', 'rattlingSkeleton', 70], ['sailor', 'drownedSailor', 80], ['crab', 'barrelCrab', 160], ['skeleton', 'rattlingSkeleton', 70], ['sailor', 'drownedSailor', 80], ['archer', 'drownedGunner', 60]];
for (const k of KINDS) needModel(k[1]); const nums = [];
function dummies() {
  for (const e of enemies) scene.remove(e.g); enemies.length = 0; const n = +(q.get('foes') || 5);
  for (let i = 0; i < n; i++) { const [type, model, max] = KINDS[i % KINDS.length], mdl = spawnModel(model); if (!mdl) continue; const g = new T.Group(); g.add(mdl.body); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); const a = .3 + (i - (n - 1) / 2) * .62, r = 3.5 + (i % 3) * 1.1; g.position.set(Math.sin(a) * r, 0, Math.cos(a) * r * (Math.cos(a) > 0 ? .8 : 1)); if (q.has('north')) g.position.z *= -1; scene.add(g);
    mdl.mixer.stopAllAction(); enemies.push({ g, mdl, type, hp: max, max, def: { size: 1, dmg: 10, reach: 1.6, atkCd: 1.4, ...(type === 'crab' ? { frontArmor: .4 } : {}) }, spawn: 1, stun: 0, atk: 1, swing: 0, hold: 0, spd: 1.5, kb: new T.Vector3(), ph: i * 1.7, now: '' }); }
}
function clip(e, name, rate = 1) { if (e.now === name) return; const A = e.mdl.acts, n = A[name] || A.idle, o = A[e.now]; o?.fadeOut(.12); n.reset().fadeIn(.12).play(); n.timeScale = rate; e.now = name; }
function step(dt) {
  for (const e of enemies) { const g = e.g, p = { x: g.position.x + e.kb.x * dt, z: g.position.z + e.kb.z * dt }; e.kb.multiplyScalar(Math.max(0, 1 - dt * 6)); e.stun = Math.max(0, e.stun - dt); e.atk = Math.max(0, e.atk - dt); let mv = false; const dx = player.position.x - p.x, dz = player.position.z - p.z, d = Math.hypot(dx, dz);
    if (e.calm) mv = e.calm.step(e, p, dt); else if (e.stun <= 0) { if (d > 1.7) { p.x += dx / d * e.spd * dt; p.z += dz / d * e.spd * dt; mv = true; } else if (e.atk <= 0) e.atk = 1.4; g.rotation.y = Math.atan2(dx, dz); } g.position.x = p.x; g.position.z = p.z; g.position.y = e.lift || 0; e.mv = mv; clip(e, mv ? 'running' : 'idle', mv && e.calm ? 1.9 : 1); e.mdl.mixer.update(dt); }
}
const lens = impactCamera(scene, player), G = { running: true, paused: false, quickHero: true, hero: { name: 'Tester', story: { picks: {} }, playTime: 0, guilds: {} }, wards: {}, run: {}, saveSoon: false }; let shake = 0;
const toast = t => { document.getElementById('toast').textContent = t; };
const favors = createFavors({ G, st, player, enemies, toast, PARAMS: q, IS_TOWN: false, ZONE: { id: 'test' }, groundY: () => 0, collide() {}, walkable: () => true, still: q.has('hold'), painted: !!look, num() {}, visuals: { impact(s, at) { shake = Math.max(shake, graphics.reduceShake ? 0 : s.shake); lens.impact(s, at); } },
  damageEnemy(e, d, from, push, stun) { e.hp -= d; e.stun = Math.max(e.stun, stun || 0); if (from && push) e.kb.add(new T.Vector3(e.g.position.x - from.x, 0, e.g.position.z - from.z).normalize().multiplyScalar(push)); return true; } });
RULES.freshAfter = 0; const composer = gamePost(renderer, scene, camera, look); composer.setSize(innerWidth, innerHeight); if (look) { scene.fog = null; actorLight(look, true); }
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });
camera.position.set(0, 12.5 * zoom, 9.5 * zoom); const off = new T.Vector3(0, 12.5 * zoom, 9.5 * zoom), pos = new T.Vector3();
let since = 99, called = null;
function again() { favors.reset(); dummies(); favors.clock.clear(); G.hero.favors.rest = {}; player.position.set(0, 0, 0); player.rotation.set(0, .3, 0); st.hp = 300; if (id === 'notTonight') { st.dead = true; st.hp = 0; } else favors.call(0); since = 0; called = favors.runs[0]; }
function frame(dt, draw = true) {
  G.hero.playTime += dt; step(dt); hero.update(dt); since += dt; if (st.dead || st.hp < st.maxHp) st.hp = Math.min(st.maxHp, st.hp + (st.dead ? 0 : 20 * dt));
  camera.position.lerp(pos.copy(player.position).setY(0).add(off), 1 - Math.exp(-dt * 6)); camera.lookAt(camera.position.x, camera.position.y - off.y + 1, camera.position.z - off.z); if (shake > 0) { camera.position.x += (Math.random() - .5) * shake * .5; camera.position.y += (Math.random() - .5) * shake * .5; shake = Math.max(0, shake - dt * 1.5); } camera.updateMatrixWorld();
  favors.update(dt); sun.position.copy(player.position).addScaledVector(sunDir, 70); sun.target.position.copy(player.position); lens.render(camera, dt, () => { if (draw) composer.render(); });
}
const okay = () => KINDS.every(k => MODELS[k[1]].ready || MODELS[k[1]].failed) && hero.ready && favors.shows.get(id)?.state === 'ready';
globalThis.tfFav = { favors, enemies, st, player, renderer, get ready() { return okay(); }, again, frame, get t() { return since; },
  to(t, dt = 1 / 30) { while (since < t - 1e-6) { const d = Math.min(dt, t - since); frame(d, false); } composer.render(); this.dark = undefined; return since; },
  // n whole frames with the favor's picture (on) or without it, for tools that count processor time from outside
  many(n, on) { const gl = renderer.getContext(), px = new Uint8Array(4), K = favors.runs[0].s.K, sheet = scene.children.find(o => o.renderOrder === 2.1 && o.isMesh && !o.material.depthTest), dark = this.dark ??= sheet.visible; K.group.visible = on; sheet.visible = on && dark; for (let i = 0; i < n; i++) { composer.render(); gl.readPixels(0, 0, 1, 1, 6408, 5121, px); } K.group.visible = true; sheet.visible = dark; return [renderer.info.render.calls]; },
  // What the picture alone costs, in milliseconds: only the favor is drawn (shadows too), and an empty scene is taken off. The quietest of n tries,
  // because other jobs on the machine only ever make it slower. parts = each piece by itself.
  cost(n = 14, parts = false) {
    const gl = renderer.getContext(), px = new Uint8Array(4), K = favors.runs[0]?.s.K; if (!K) return null; const was = scene.children.map(o => [o, o.visible]), draw = () => { const t0 = performance.now(); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, 6408, 5121, px); return performance.now() - t0; }, best = () => { let b = 1e9; for (let i = 0; i < n; i++) b = Math.min(b, draw()); return b; };
    const sheet = scene.children.find(o => o.renderOrder === 2.1 && o.isMesh && !o.material.depthTest), dark = sheet?.visible; for (const [o] of was) o.visible = o.isLight || false; const none = best(); K.group.visible = true; if (sheet) sheet.visible = dark; const all = best(), r = { ms: +(all - none).toFixed(1), draws: renderer.info.render.calls, tris: renderer.info.render.triangles };
    if (parts) { if (sheet) sheet.visible = false; const kids = K.group.children.filter(o => o.visible); for (const o of kids) o.visible = false; if (sheet) { sheet.visible = dark; r.sheet = +(best() - none).toFixed(1); sheet.visible = false; } kids.forEach((o, i) => { o.visible = true; r[(o.isPoints ? 'dots' : o.isInstancedMesh ? 'many' + o.count : o.material?.uniforms?.size ? 'mark' : o.info ? 'piece' : o.children.some(c => c.userData.modelKey) ? 'person' : 'thing') + i] = +(best() - none).toFixed(1); o.visible = false; }); for (const o of kids) o.visible = true; }
    for (const [o, v] of was) o.visible = v; return r;
  },
  time(n = 6) { const a = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); composer.render(); renderer.getContext().finish(); const px = new Uint8Array(4); renderer.getContext().readPixels(0, 0, 1, 1, 6408, 5121, px); a.push(performance.now() - t0); } return a.sort((x, y) => x - y)[n >> 1]; } };
const clock = new T.Clock(); (function loop() { const dt = Math.min(.05, clock.getDelta()); if (!q.has('hold') || !okay()) { frame(dt); if (okay() && !q.has('hold') && since > (called?.f.seconds || 3) + 2) again(); } requestAnimationFrame(loop); })();
