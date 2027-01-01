// The page button-villagers-test.html: a crowd of button villagers who live a little, a row to look at, one face to face. Only for that page, the game never loads it.
import { stage, bar, scene, camera, renderer, T } from './stage.js'; import { createButtonFolk, mixVillage } from './buttonFolk.js'; import { BUTTON_KIT } from '../data/buttonFolk.js';
const q = new URLSearchParams(location.search), COUNT = Math.min(120, +(q.get('count') || 40)), ROW = 12, S = stage({ at: [0, .8, 0], far: 11, turn: 0, up: .22 }), $ = globalThis.page = { S, scene, camera, renderer };
let seed = +(q.get('seed') || 1), view = q.get('view') || 'life', doing = q.get('do') || 'stand', mood = q.get('feel') || '', folk = null, mind = [], who = 0, hero = null, heroUp = null;
const RING = 7.5, rnd = (a, b) => a + (b - a) * Math.random(), GAP = 1.02;
async function people(n) {          // a new crowd
  const mix = mixVillage(seed, n), next = await createButtonFolk({ scene, people: mix }); folk?.dispose(); folk = $.folk = next; mind = [];
  next.list.forEach((m, i) => { if (view === 'life') { const a = i * 2.4, r = Math.sqrt((i + .5) / n) * RING; m.root.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.root.rotation.y = rnd(0, 6.3); mind.push({ left: rnd(.2, 4), to: null, pal: null }); } else { m.root.position.set((i - (n - 1) / 2) * GAP, 0, 0); m.play(doing); } m.feel(mood); });
}
// VILLAGE LIFE: walk somewhere, stop, look around, talk to whoever stands near, wave, now and then jump for joy
function live(dt) {
  const L = folk.list; L.forEach((m, i) => {
    const o = mind[i], p = m.root.position; o.left -= dt; let want = null;
    if (o.to) { const dx = o.to.x - p.x, dz = o.to.z - p.z, d = Math.hypot(dx, dz); if (d < .25 || o.left < 0) { o.to = null; o.left = rnd(2, 6); m.play(Math.random() < .14 ? 'wave' : Math.random() < .08 ? 'cheer' : 'stand'); } else want = Math.atan2(dx, dz); }
    else if (o.pal) { const b = o.pal.root.position; want = Math.atan2(b.x - p.x, b.z - p.z); if (o.left < 0) { o.pal = null; o.left = rnd(1, 3); m.play(Math.random() < .5 ? 'wave' : 'stand'); } }
    else if (o.left < 0) { const near = L.findIndex((b, k) => k !== i && !mind[k].to && !mind[k].pal && b.root.position.distanceTo(p) < 1.7); if (near >= 0 && Math.random() < .6) { const long = rnd(4, 9), b = mind[near]; o.pal = L[near]; b.pal = m; o.left = long; b.left = long; m.play('talk'); L[near].play(Math.random() < .35 ? 'talk' : 'stand'); } else { const a = rnd(0, 6.3), r = Math.sqrt(Math.random()) * RING; o.to = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r); o.left = 16; m.play('walk'); } }
    if (want !== null) { let d = (want - m.root.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; m.root.rotation.y += d * Math.min(1, dt * 5); }
    if (m.doing === 'walk') { const v = m.speed * dt; p.x += Math.sin(m.root.rotation.y) * v; p.z += Math.cos(m.root.rotation.y) * v; }
    for (let k = 0; k < i; k++) { const b = L[k].root.position, dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), room = .42 * (m.look.size + L[k].look.size); if (d < room && d > .001) { const f = (room - d) / d * Math.min(1, dt * 6) * .5, a = o.to ? 1.6 : .4, c = mind[k].to ? 1.6 : .4; p.x += dx * f * a; p.z += dz * f * a; b.x -= dx * f * c; b.z -= dz * f * c; } }
  });
}
const stand = () => hero.position.set(view === 'life' ? 0 : (ROW / 2 + .1) * GAP, 0, view === 'life' ? 2 : 0);
async function nolan() {          // for the size
  if (hero) { hero.visible = !hero.visible; return; } const { needModel, spawnModel, MODELS } = await import('../models.js'); hero = new T.Group(); stand(); scene.add(hero); needModel('heroNolan'); while (!MODELS.heroNolan.ready) await new Promise(r => setTimeout(r, 100)); const b = spawnModel('heroNolan'), idle = b.acts.idle || b.acts.stand; hero.add(b.body); if (idle && idle !== b.run) { b.run?.stop(); idle.play(); } b.body.traverse(o => { if (o.isMesh) o.castShadow = true; }); heroUp = b;
}
const C = S.cam, look = (x, y, z, far, up, turn) => { C.at.set(x, y, z); C.far = far; C.up = up; C.turn = turn; };
async function show(v, fresh = true) {
  const was = view; view = v; if (fresh || (was === 'life') !== (v === 'life')) await people(v === 'life' ? COUNT : ROW); if (hero) stand();
  if (v === 'life') look(0, .8, 0, 11, .22, 0); else if (v === 'row') look(0, .68, 0, 10.5, .06, 0); else { const m = folk.list[who = ((who % ROW) + ROW) % ROW]; look(m.root.position.x, m.tall * .62, 0, 1.9 * m.tall / 1.2 + .25, .04, .3); } note();
}
const ui = bar('The button villagers', ''), note = () => ui.say(view === 'life' ? `${COUNT} villagers, every one mixed by the game. Drag to look around, mouse wheel to go nearer.` : view === 'row' ? 'Twelve of them in a row. Try the moves and the faces below.' : 'Face to face. Drag to go all the way around.');
ui.row('See', [['Village life', () => show('life')], ['Twelve in a row', () => show('row')], ['Face to face, next one', () => { who++; show('face', view === 'life'); }], ['From behind', () => { C.turn += Math.PI; }], ['Nolan beside them', nolan], ['Mix new ones', () => { seed++; show(view); }]], ['life', 'row', 'face'].indexOf(view));
const all = f => { if (view === 'life') show('row').then(() => folk.list.forEach(f)); else folk.list.forEach(f); };
ui.row('Moves', [['Standing', 'stand'], ['Walking', 'walk'], ['Talking', 'talk'], ['Waving', 'wave'], ['Cheering', 'cheer']].map(([n, k]) => [n, () => { doing = k; all(m => m.play(k)); }]), ['stand', 'walk', 'talk', 'wave', 'cheer'].indexOf(doing));
ui.row('Faces', [['Their own', ''], ['Happy', 'happy'], ['Sad', 'sad'], ['Sly', 'sly'], ['Amazed', 'amazed']].map(([n, k]) => [n, () => { mood = k; all(m => m.feel(k)); }]), ['', 'happy', 'sad', 'sly', 'amazed'].indexOf(mood));
if (q.has('who')) who = +q.get('who'); await show(view); if (q.has('nolan')) await nolan(); for (const k of ['turn', 'far', 'up']) if (q.has(k)) C[k] = +q.get(k);
const fps = document.createElement('div'); fps.style.cssText = 'position:fixed;right:16px;top:14px;color:#ffe3a6;text-shadow:0 2px 6px #07122e;text-align:right;white-space:pre'; document.body.append(fps); let frames = 0, since = performance.now();
Object.assign($, { show, nolan, mix(s) { seed = s; return show(view); }, still: false });
S.run(dt => { if (!$.still) { if (view === 'life') live(dt); folk.update(dt); } heroUp?.mixer.update(dt); frames++; const now = performance.now(); if (now - since > 1000) { fps.textContent = `${Math.round(frames * 1000 / (now - since))} FPS\n${renderer.info.render.calls} draws, ${Math.round(renderer.info.render.triangles / 1000)}k triangles`; frames = 0; since = now; } });
