// FACE TEST ONLY (faces-test.html): Nolan (older, older with stubble, as he was before) and Minnow from close up, moods, shut eyes, a turned head, and their recorded lines with the mouths that follow (js/looks/face.js, js/data/lips.js). No part of the game reads this.
import * as T from 'three';
import { renderer, scene, camera, sun, hemi } from '../core.js';
import { gamePost } from '../graphics/post.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { MODELS, needModel, spawnModel } from '../models.js';
import { dyeMap, dyeReady, lookMaterial, markHead } from '../looks/dye.js';
import { actorMaterial } from '../graphics/actors.js';
import { faceOf } from '../looks/face.js';
import { createMinnowBody } from '../looks/minnowBody.js';
import { LIPS } from '../data/lips.js';

const $ = id => document.getElementById(id), look = ZONE_LOOKS.drownedKeep, V = () => new T.Vector3(), wait = () => new Promise(r => setTimeout(r, 60));
sun.color.set(look.sun.color); sun.intensity = look.sun.strength; sun.position.set(-4, 9, 7); hemi.color.set(look.fill.sky); hemi.groundColor.set(look.fill.ground); hemi.intensity = look.fill.strength * 1.25;
scene.background = new T.Color('#2a3158'); scene.fog = null; const post = gamePost(renderer, scene, camera, look);
const press = (id, label) => { for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === label); };
const button = (id, label, f) => { const b = document.createElement('button'); b.textContent = label; b.onclick = f; $(id).append(b, ' '); return b; };
const VIEWS = { Front: [.1, .03, 1.25], Corner: [.75, .03, 1.25], Side: [Math.PI / 2, .03, 1.25] }, MOODS = { Calm: 'calm', Happy: 'happy', Sad: 'sad', Worried: 'worried', Surprised: 'surprised' };
let turn = .1, tilt = .03, far = 1.25, drag = null, who = 'stubble', head = 0, headOn = false, shut = false, mood = 'calm', at = { nolan: -1, minnow: -1 };          // the three Nolans share their lines
const NAME = { minnow: 'Minnow' }, voice = n => n === 'minnow' ? n : 'nolan';
const P = {}, sound = new Audio(), lines = n => Object.keys(LIPS).filter(k => k.includes('_' + n + '_'));
const view = n => { [turn, tilt, far] = VIEWS[n]; press('views', n); }, face = () => P[who].face;
const calmDown = () => { shut = false; for (const k in P) { P[k].face.closed = 0; P[k].face.hush(); P[k].face.talk = false; } sound.pause(); };
const show = n => { calmDown(); who = n; for (const k in P) P[k].root.visible = k === n; press('who', NAME[n]); face().mood = mood; if ($('count')) $('count').textContent = 'Press Next line'; };
function play(step) { const v = voice(who), L = lines(v); at[v] = (at[v] + step + L.length) % L.length; const n = L[at[v]], f = face(); shut = false; f.closed = 0; sound.src = `assets/audio/voices/threeDays/${n}.mp3`; f.say(n, () => sound.currentTime); sound.onended = () => f.hush(); sound.play().catch(() => f.say(n)); $('count').textContent = `Line ${at[v] + 1} of ${L.length}`; }

async function start() {
  // three Nolans beside each other (docs/NOLAN.md, "Older"): the two older ones and the one before. The picked one is whatever the switches say, the others are copies of his entry with another file
  const M = MODELS.heroNolan, NOLANS = { stubble: ['Stubble', 'hero_nolan3s', 'nolan3'], nolan: ['Clean-shaven', 'hero_nolan3', 'nolan3'], before: ['Before', 'hero_nolan2', 'nolan'] };
  for (const k in NOLANS) { const key = 'faceTest_' + k, [, file, face] = NOLANS[k]; MODELS[key] = { ...M, url: `assets/models/${file}.glb`, face }; needModel(key); }
  for (const k in NOLANS) { const key = 'faceTest_' + k; while (!MODELS[key].ready) { if (MODELS[key].failed) throw new Error('no Nolan'); await wait(); } dyeMap(key); while (!dyeReady(key)) await wait(); markHead(MODELS[key]);
  const n = spawnModel(key), root = new T.Group(); n.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } if (o.isMesh) o.frustumCulled = false; }); root.add(n.body); scene.add(root); P[k] = { root, face: faceOf(n.body), update: d => n.mixer.update(d), body: n.body }; }
  const m = createMinnowBody({ scene }); while (!m.ready()) await wait(); P.minnow = { root: m.root, face: m.face, update: d => m.update(d), get body() { return m.body; } };
  for (const k in P) P[k].body.traverse(o => { if (o.isBone && /Head$/.test(o.name)) P[k].head = o; });
  for (const k in NOLANS) { NAME[k] = NOLANS[k][0]; button('who', NAME[k], () => show(k)); } button('who', 'Minnow', () => show('minnow')); for (const l in MOODS) button('moods', l, () => { mood = MOODS[l]; shut = false; face().closed = 0; face().mood = mood; press('moods', l); });
  button('moods', 'Eyes shut', () => { shut = !shut; face().closed = shut ? 1 : 0; }); button('moods', 'Turn the head', () => { headOn = !headOn; });
  button('lines', 'Line before', () => play(-1)); button('lines', 'Again', () => play(at[voice(who)] < 0 ? 1 : 0)); button('lines', 'Next line', () => play(1)); const c = document.createElement('span'); c.id = 'count'; c.textContent = 'Press Next line'; $('lines').append(c);
  for (const v in VIEWS) button('views', v, () => view(v)); view('Front'); show('stubble'); press('moods', 'Calm');
  const canvas = renderer.domElement; canvas.onpointerdown = e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => drag = null;
  canvas.onpointermove = e => { if (!drag) return; turn -= (e.clientX - drag[0]) * .008; tilt = Math.max(-.6, Math.min(1.1, tilt + (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY]; press('views', ''); }; canvas.onwheel = e => { far = Math.max(.6, Math.min(5, far * (1 + Math.sign(e.deltaY) * .1))); };
  const size = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = 28; camera.updateProjectionMatrix(); post.setSize(); }; addEventListener('resize', size); size(); $('status').hidden = true;
  const q = new T.Quaternion(), q2 = new T.Quaternion(), up = new T.Vector3(0, 1, 0), h = V(); let before = performance.now(), t = 0; window.faces = { P, show, play, get who() { return who; }, turnHead(on) { headOn = on; } };
  (function draw() {
    const now = performance.now(), d = Math.min(.075, (now - before) / 1000); before = now; t += d; const p = P[who]; p.update(d); p.root.updateMatrixWorld(true);
    head += ((headOn ? Math.sin(t * .9) : 0) - head) * Math.min(1, d * 4); if (Math.abs(head) > .002) { const b = p.head; b.getWorldQuaternion(q).premultiply(q2.setFromAxisAngle(up, head * 1.0)); b.quaternion.copy(b.parent.getWorldQuaternion(q2).invert().multiply(q)); b.updateMatrixWorld(true); }          // up to 57 degrees to each side
    p.head.getWorldPosition(h); h.y += .07; camera.position.set(h.x + Math.sin(turn) * Math.cos(tilt) * far, Math.max(.06, h.y + Math.sin(tilt) * far), h.z + Math.cos(turn) * Math.cos(tilt) * far); camera.lookAt(h); p.face.look = camera; p.face.lookUp = 0; post.render(); requestAnimationFrame(draw);
  })();
}
start().catch(e => { $('status').textContent = 'Could not load: ' + e.message; console.error(e); });
