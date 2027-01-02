// TEST PAGE (carry-test.html): the Hauler's new moves, and how he picks Tess up, carries her and lets her go, on a plain floor, from every side. The same bodies, clips and code as the game: js/land/foes/valeBodies.js, js/land/newvale/raid/carry.js.
import * as T from 'three';
import { renderer, scene, camera, sun, hemi } from '../core.js';
import { gamePost } from '../graphics/post.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { fetchVale, valeBody } from '../land/foes/valeBodies.js';
import { createPackPeople } from '../packs/people.js';
import { createCarry } from '../land/newvale/raid/carry.js';
import { RAIDER_BODIES } from '../data/raiders.js';
import { CARRY, TAKE } from '../data/land/newvale/raid.js';

const $ = id => document.getElementById(id), look = ZONE_LOOKS.drownedKeep;
sun.color.set(look.sun.color); sun.intensity = look.sun.strength; sun.position.set(-4, 9, 7); hemi.color.set(look.fill.sky); hemi.groundColor.set(look.fill.ground); hemi.intensity = look.fill.strength * 1.25;
scene.background = new T.Color('#2a3158'); scene.fog = null; const post = gamePost(renderer, scene, camera, look);
const floor = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#596184' })); floor.receiveShadow = true; floor.position.y = -.002; scene.add(floor); const grid = new T.GridHelper(60, 120, '#9aa3c9', '#808ab2'); grid.position.y = .001; scene.add(grid);          // lines, so a sliding foot shows

// one line = [what he does (a state of js/data/raiders.js), seconds, meters a second]. her: 'lies' | 'held' | 'falls' | nothing
const ALL = { 'All of it': [['walk', 1.6, 1.9, 'lies'], ['take', CARRY.lift, 0, 'held'], ['carry', 5.8, TAKE.speed, 'held'], ['carry', 1.5, 0, 'held'], ['letgo', 1.9, 0, 'falls'], ['stand', .9, 0]],
  'Lift': [['stand', .5, 0, 'lies'], ['take', CARRY.lift, 0, 'held'], ['carry', .8, 0, 'held']], 'Carry': [['carry', 1e9, TAKE.speed, 'held']], 'Stand with her': [['carry', 1e9, 0, 'held']], 'Let go': [['carry', 1, TAKE.speed, 'held'], ['letgo', 1.9, 0, 'falls'], ['stand', .9, 0]],
  'Stand': [['stand', 1e9, 0]], 'Walk': [['walk', 1e9, 1.6]], 'Roar': [['roar', 3.9, 0], ['stand', .8, 0]], 'Slam': [['stand', .5, 0], ['wind', 1.25, 0], ['slam', .22, 0], ['spent', 1.5, 0], ['up', .4, 0]] };
const VIEWS = { Front: [0, .1], Corner: [.7, .12], 'Other corner': [-.7, .12], Side: [1.57, .08], Back: [Math.PI, .16], 'In the game': [Math.PI + .25, .34, 9.5] };
let turn = .7, tilt = .12, far = 7.6, list = [], n = 0, t = 0, clock = 0, run = true, speed = 1, drag = null;
const press = (id, label) => { for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === label); }, button = (id, label, f) => { const b = document.createElement('button'); b.textContent = label; b.onclick = f; $(id).append(b, ' '); };
const view = k => { [turn, tilt, far = 7.6] = VIEWS[k]; press('views', k); }; for (const k in VIEWS) button('views', k, () => view(k)); for (const [k, v] of [['Normal', 1], ['Slow', .3]]) button('speeds', k, () => { speed = v; press('speeds', k); }); press('speeds', 'Normal'); view('Corner');
$('toggle').onclick = () => { run = !run; $('toggle').textContent = run ? 'Pause' : 'Play'; };
const canvas = renderer.domElement; canvas.onpointerdown = e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => drag = null;
canvas.onpointermove = e => { if (!drag) return; turn -= (e.clientX - drag[0]) * .008; tilt = Math.max(-.02, Math.min(1.3, tilt + (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY]; press('views', ''); }; canvas.onwheel = e => { far = Math.max(1.5, Math.min(14, far * (1 + Math.sign(e.deltaY) * .1))); };
const size = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = 32; camera.updateProjectionMatrix(); post.setSize(); }; addEventListener('resize', size); size();

await fetchVale('hauler'); const B = valeBody('hauler'), g = B.root; scene.add(g); const f = { state: 'stand', face: 0, mps: 0, way: 0, B }, e = { g, face: 0 };
const { list: [her] } = await createPackPeople({ scene, ink: false, motions: true, people: [{ look: 'townswoman', set: 13, alive: true }] }), carry = createCarry({ rec: () => f, groundAt: () => 0, heightOn: () => 0 }); await carry.load(); carry.her(her); her.light = false;
if (!RAIDER_BODIES.hauler.moves.take) $('status').textContent = 'This needs the switch haulerBack';
function begin(name) { list = ALL[name]; press('moves', name); n = -1; t = 1e9; carry.off(); g.position.set(0, 0, 0); her.root.visible = list.some(l => l[3]); }
for (const k in ALL) button('moves', k, () => begin(k)); begin('All of it');
function step(dt) {
  clock += dt; t += dt; carry.before(); her.update(dt);
  if (n < 0 || t >= list[n][1]) {
    n++; t = 0; if (n >= list.length) { begin([...$('moves').children].find(b => b.getAttribute('aria-pressed') === 'true').textContent); n = 0; t = 0; } const [s, , v, with_] = list[n]; f.state = s; if (s === 'walk' && with_ === 'lies') g.position.z = -list[n][1] * v;
    if (with_ === 'lies') carry.lies(0, 0, 0); else if (with_ === 'held') carry.held(e); else if (with_ === 'falls') carry.falls(e, ([x, z], yaw) => { her.root.position.set(x, 0, z); her.root.rotation.y = yaw; her.play('stand', 0); });
  }
  const [s, long, v] = list[n]; f.mps += (v - f.mps) * Math.min(1, dt * 14); g.position.z += v * dt; if (g.position.z > 20) { g.position.z -= 20; } B.pose(s, Math.min(1, t / long), v ? 1 : 0, clock, f); g.updateMatrixWorld(true); carry.frame(dt);
  const at = g.position; camera.position.set(at.x + Math.sin(turn) * Math.cos(tilt) * far, 1.3 + Math.sin(tilt) * far, at.z + .35 + Math.cos(turn) * Math.cos(tilt) * far); camera.lookAt(at.x, 1.3, at.z + .35); sun.position.set(at.x - 4, 9, at.z + 7); sun.target.position.copy(at); sun.target.updateMatrixWorld();
}
window.carryTest = { step, begin, view, draw: () => post.composer?.render?.() ?? post.render(), f, B, her, carry, g }; $('status').remove(); const time = new T.Clock(); let hold = new URLSearchParams(location.search).has('hold');
renderer.setAnimationLoop(() => { const dt = Math.min(.05, time.getDelta()); if (hold) return; if (run) step(dt * speed); else step(0); post.render(); });
