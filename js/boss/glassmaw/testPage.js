// The test page of Glassmaw (glassmaw-test.html): every move, three places to stand in, the hero beside him for size.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const MOVES = { Idle: 'Stand', Walk: 'Walk', Attack1: 'Bite', Attack2: 'Tail swipe', Attack3: 'Crystal slam', Hit: 'Hurt', Hidden: 'Lie in wait', Entrance: 'Wake up and roar', Death: 'Death' };
const LOOPS = new Set(['Idle', 'Walk', 'Hidden']), STAYS = new Set(['Death']), HERO = 1.75;
const WALK = .86;   // meters he covers in a second at his own size, so the feet don't slide
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), SHOTS = Q.has('shots');

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: SHOTS });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .1, 300), orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true; orbit.minDistance = 3; orbit.maxDistance = 34; orbit.maxPolarAngle = 1.6;
scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(), rim = new T.DirectionalLight(); scene.add(hemi, sun, sun.target, rim, rim.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 60 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;

// the floors: cracked black rock with fire below, a bright meadow, plain gray to judge the paint
function floorPicture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), im = g.getImageData(0, 0, 512, 512), D = im.data; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, P = [];
  const n = kind === 'cave' ? 5 : 9; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P.push([(i + .1 + rnd() * .8) / n * 512, (j + .1 + rnd() * .8) / n * 512, rnd()]);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    let a = 1e9, b = 1e9, v = 0; for (const p of P) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, 512 - dx); dy = Math.min(dy, 512 - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; v = p[2]; } else if (d < b) b = d; }
    const e = b - a, k = (y * 512 + x) * 4; let r, q, s;
    if (kind === 'cave') { const l = Math.max(0, 1 - e / 5), h = Math.max(0, 1 - e / 34) * .35; r = 44 + v * 16 + 150 * l + 60 * h; q = 38 + v * 13 + 34 * l + 12 * h; s = 50 + v * 16 - 22 * l; }
    else if (kind === 'day') { r = 118 + v * 26; q = 168 + v * 24; s = 84 + v * 18; }
    else r = q = s = 134 + ((x >> 8) ^ (y >> 8)) * 8;
    D[k] = r; D[k + 1] = q; D[k + 2] = s; D[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.set(20, 20); return t;
}
const PLACES = {
  cave: { title: 'Fire cave', sky: ['#1d1428', '#7d3b3a'], hemi: ['#d9b8e0', '#ff8a4a', 1.15], sun: ['#ffe6cf', 2.5], rim: ['#ff8a40', 2.6], env: .5 },
  day: { title: 'Bright day', sky: ['#6db8f2', '#dff1fb'], hemi: ['#ffffff', '#b9d8a0', 1.1], sun: ['#fff3da', 2.9], rim: ['#d7b8ff', 1.1], env: .55 },
  plain: { title: 'Plain gray', sky: ['#aeb2bd', '#c9ccd4'], hemi: ['#ffffff', '#9a9aa2', 1.2], sun: ['#ffffff', 2.8], rim: ['#ffffff', .8], env: .5 },
};
for (const k in PLACES) PLACES[k].map = floorPicture(k);
const floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ roughness: .85 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.02, .5, normalize(p).y)), 1.);\n#include <colorspace_fragment>\n }' });
const sky = new T.Mesh(new T.SphereGeometry(120, 32, 16), skyMat); scene.add(sky);

const state = { move: 'Idle', place: PLACES[Q.get('place')] ? Q.get('place') : 'cave', big: Q.has('big'), hero: true, slow: false, pause: false };
function setPlace() {
  const p = PLACES[state.place]; floor.material.map = p.map; floor.material.needsUpdate = true; skyMat.uniforms.a.value.set(p.sky[0]); skyMat.uniforms.b.value.set(p.sky[1]); scene.fog = new T.Fog(p.sky[1], 24, 58); scene.environmentIntensity = p.env;
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2]; sun.color.set(p.sun[0]); sun.intensity = p.sun[1]; rim.color.set(p.rim[0]); rim.intensity = p.rim[1];
}

const loader = new GLTFLoader(), boss = new T.Group(), hero = new T.Group(); scene.add(boss, hero);
const [file, man] = await Promise.all([loader.loadAsync('assets/models/blender/bosses/glassmaw.glb'), loader.loadAsync('assets/models/hero_nolan.glb').catch(() => null)]);
const glow = [];   // his fire, it goes out when he dies
boss.add(file.scene); file.scene.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = !o.material.transparent; o.receiveShadow = true; if (o.material.emissiveMap) glow.push({ m: o.material, full: o.material.emissiveIntensity, gold: /gold/i.test(o.material.name), mouth: /firelight/i.test(o.material.name) }); });
const mixer = new T.AnimationMixer(file.scene), acts = {}; let now = null, heroMixer = null;
for (const c of file.animations) { const a = acts[c.name] = mixer.clipAction(c); if (!LOOPS.has(c.name)) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } }
mixer.addEventListener('finished', e => { if (STAYS.has(e.action.getClip().name) || SHOTS) return; if (now === e.action) { play('Idle', .25); state.move = 'Idle'; buttons(); } });
if (man) {
  hero.add(man.scene); man.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const stand = man.animations.find(c => /^idle/i.test(c.name)) || man.animations.find(c => /idle|stand/i.test(c.name)); if (stand) { heroMixer = new T.AnimationMixer(man.scene); heroMixer.clipAction(stand).play(); heroMixer.update(.01); }
  man.scene.updateMatrixWorld(true); const b = new T.Box3().setFromObject(man.scene, true); if (b.max.y - b.min.y > .1) { const k = HERO / (b.max.y - b.min.y); man.scene.scale.multiplyScalar(k); man.scene.position.y -= b.min.y * k; }
}
function play(name, fade = .18) {
  const a = acts[name]; if (!a || now === a && LOOPS.has(name)) return; const old = now === a ? null : now;
  if (STAYS.has(old?.getClip().name)) { old.stop(); fade = 0; } else old?.fadeOut(fade);
  a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1); if (old && fade) a.fadeIn(fade); a.play(); now = a;
}
const go = name => { state.move = name; if (name === 'Walk') hero.position.x = 3 * boss.scale.x; else if (hero.position.x > 1) sizeHim(); play(name); buttons(); };
function sizeHim() { const k = state.big ? 1.6 : 1; boss.scale.setScalar(k); hero.position.set(.4 * k, 0, 4.7 * k); hero.rotation.y = Math.PI; hero.visible = state.hero; }
function look() { const k = state.big ? 1.6 : 1, far = Math.max(1, 1.5 / camera.aspect); camera.position.set(7.2 * k * far, 3 * k * far, 7.6 * k * far); orbit.target.set(0, 1.05 * k, -.2 * k); }
const row = (el, list) => el.replaceChildren(...list.map(b => { if (!b) { const s = document.createElement('span'); s.className = 'sep'; return s; } const e = document.createElement('button'); e.textContent = b[0]; e.setAttribute('aria-pressed', !!b[1]); e.onclick = b[2]; return e; }));
const flip = (key, then) => () => { state[key] = !state[key]; then?.(); buttons(); };
function buttons() {
  row($('moves'), Object.entries(MOVES).map(([k, t]) => [t, state.move === k, () => go(k)]));
  row($('opts'), [...Object.keys(PLACES).map(k => [PLACES[k].title, state.place === k, () => { state.place = k; setPlace(); buttons(); }]), 0, ['Much bigger', state.big, flip('big', () => { sizeHim(); look(); })], ['Hero beside him', state.hero, flip('hero', sizeHim)], 0, ['Slow motion', state.slow, flip('slow')], ['Pause', state.pause, flip('pause')]]);
}
function size() { const h = innerHeight - (SHOTS ? 0 : document.querySelector('nav').offsetHeight - 30); camera.aspect = innerWidth / h; camera.setViewOffset(innerWidth, h, 0, 0, innerWidth, innerHeight); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', size);
let walked = 0, fire = 1;
function draw() {
  const dead = now === acts.Death ? T.MathUtils.smoothstep(now.time, 2.7, 4.7) : 0; fire = 1 - dead * .93; for (const g of glow) { g.m.emissiveIntensity = g.full * (g.gold ? 1 - dead * .5 : fire); if (g.mouth) g.m.color.setScalar(1 - dead * .72); }
  sun.position.set(7, 14, 9); rim.position.set(-8, 6, -9); sky.position.copy(camera.position);
  const m = floor.material.map; m.offset.set(0, (walked / 6) % 1); renderer.render(scene, camera);   // he walks on the spot, the floor runs under him
}
const clock = new T.Clock();
function tick() {
  let dt = Math.min(clock.getDelta(), .05); if (state.pause) dt = 0; if (state.slow) dt *= .25;
  mixer.update(dt); heroMixer?.update(dt); if (now === acts.Walk) { const w = now.getEffectiveWeight() * WALK * boss.scale.x * dt; walked -= w; if (hero.visible) { hero.position.z -= w; if (hero.position.z < -12 * boss.scale.x) hero.position.z = 12 * boss.scale.x; } }
  orbit.update(); draw();
}
$('wait').remove(); buttons(); size(); sizeHim(); setPlace(); look(); go(MOVES[Q.get('move')] ? Q.get('move') : 'Idle');
if (SHOTS) {   // for pictures by script: one frozen moment
  window.show = (move, t, pos, at) => { mixer.stopAllAction(); now = null; play(move, 0); now.time = t * now.getClip().duration; now.paused = true; mixer.update(0); camera.position.set(...pos); camera.lookAt(...at); draw(); return renderer.domElement.toDataURL(); }; window.ready = true;
} else renderer.setAnimationLoop(tick);
