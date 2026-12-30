// The new Orren on a dark floor, for a look at his body, his cage and his moves (orren-new-test.html). Not part of the game.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { NEW } from '../data/newLooks.js';
NEW.newOrren = true;
const { renderer, scene, camera, hemi, sun } = await import('../core.js'), { spawnModel, MODELS, needModel } = await import('../models.js'), { orrenLight } = await import('../fx/orrenCage.js');
const P = new URLSearchParams(location.search), num = (k, d) => P.has(k) ? +P.get(k) : d;
document.body.prepend(renderer.domElement); renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(1); scene.fog = null; scene.background = new THREE.Color('#2a2744'); hemi.intensity = num('sky', .9); sun.intensity = num('light', 1.1);
const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#4a4460' })); ground.receiveShadow = true; scene.add(ground); camera.near = .1; camera.far = 200; camera.fov = 50;
needModel('bossOrrenDusk'); while (!MODELS.bossOrrenDusk.ready) await new Promise(r => setTimeout(r, 60));
const m = spawnModel('bossOrrenDusk'); scene.add(m.body); const ctl = new OrbitControls(camera, renderer.domElement); let cur = null;
const view = (yaw, far, up, at) => { const a = yaw * Math.PI / 180; ctl.target.set(0, at, 0); camera.position.set(Math.sin(a) * far, up, Math.cos(a) * far); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); ctl.update(); };
const play = (n, at = null) => { m.mixer.stopAllAction(); cur = m.acts[n.toLowerCase()]; cur.reset().play(); cur.paused = at !== null; if (at !== null) cur.time = at; };
view(num('yaw', 20), num('far', 11), num('up', 2.4), num('at', 3.6)); play(P.get('clip') || 'idle'); orrenLight.phase(num('phase', 1));
for (const n of Object.keys(m.acts).filter(n => !['walking', 'running', 'run'].includes(n))) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => play(n); document.querySelector('#b').append(b); }
for (const n of [1, 2, 3]) { const b = document.createElement('button'); b.textContent = 'Phase ' + n; b.onclick = () => orrenLight.phase(n); document.querySelector('#b').append(b); } { const b = document.createElement('button'); b.textContent = 'Open the cage'; b.onclick = () => orrenLight.stop(4); document.querySelector('#b').append(b); } { let on = true; const b = document.createElement('button'); b.textContent = 'Night in him'; b.onclick = () => orrenLight.force((on = !on) ? null : .1); document.querySelector('#b').append(b); }
let last = performance.now(); (function loop() { requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; m.mixer.update(dt); orrenLight.update(dt); renderer.render(scene, camera); })();
globalThis.look = { m, play, view, light: orrenLight, camera, THREE }; document.title = 'ready';
