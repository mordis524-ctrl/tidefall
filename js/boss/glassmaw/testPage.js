// The test page of Glassmaw (glassmaw-test.html): every move, three places to stand in, the hero beside him for size.
// Two bodies: the owner's Meshy one (glassmaw2.glb) and ChatGPT's (glassmaw.glb), one at a time or side by side.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clearGlass } from './glass.js';

const MOVES = { Idle: 'Stand', Walk: 'Walk', Attack1: 'Bite', Attack2: 'Tail swipe', Attack3: 'Crystal slam', Hit: 'Hurt', Hidden: 'Lie in wait', Entrance: 'Wake up and roar', Death: 'Death' };
const LOOPS = new Set(['Idle', 'Walk', 'Hidden']), STAYS = new Set(['Death']), HERO = 1.75;
const BODIES = {   // walk: meters he covers in a second at his own size, so the feet don't slide. fire: how bright his glow is
  new: { title: 'New body', file: 'glassmaw2', walk: 1.1, fire: { hide: 1.35, glass: .85 }, belly: 7 },
  old: { title: 'Old body', file: 'glassmaw', walk: .86 },
};
// the new body's fire over each move: [second, how bright]. Dark while he lies in wait, it flares up when he wakes and when he slams
const FLARE = { Hidden: [[0, .22]], Entrance: [[0, .22], [.45, .22], [.62, 1.3], [1, .8], [2.3, 1], [2.65, 1.6], [3.4, 1.45], [4.2, 1]], Attack1: [[.3, 1], [.8, 1.5], [1.1, 1]], Attack3: [[.3, 1], [1, 1.5], [1.16, 1.3], [1.24, 2.1], [1.6, 1.5], [2.3, 1]], Hit: [[0, 1], [.1, 1.5], [.5, 1]], Death: [[0, 1], [.8, 1.5], [1.4, .8], [2.7, .8], [4.6, .03]] };
const flare = (k, t) => { const l = FLARE[k]; if (!l) return 1; if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) return T.MathUtils.lerp(l[i - 1][1], l[i][1], (t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l.at(-1)[1]; };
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

const state = { move: 'Idle', place: PLACES[Q.get('place')] ? Q.get('place') : 'cave', big: Q.has('big'), body: BODIES[Q.get('body')] || Q.get('body') === 'both' ? Q.get('body') : 'new', hero: true, slow: false, pause: false };
function setPlace() {
  const p = PLACES[state.place]; floor.material.map = p.map; floor.material.needsUpdate = true; skyMat.uniforms.a.value.set(p.sky[0]); skyMat.uniforms.b.value.set(p.sky[1]); scene.fog = new T.Fog(p.sky[1], 24, 58); scene.environmentIntensity = p.env;
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2]; sun.color.set(p.sun[0]); sun.intensity = p.sun[1]; rim.color.set(p.rim[0]); rim.intensity = p.rim[1];
}

const loader = new GLTFLoader(), boss = new T.Group(), hero = new T.Group(); scene.add(boss, hero);
const [fresh, prior, man] = await Promise.all([...Object.values(BODIES).map(b => loader.loadAsync(`assets/models/blender/bosses/${b.file}.glb`)), loader.loadAsync('assets/models/hero_nolan.glb').catch(() => null)]);
let heroMixer = null;
function beast(key, file) {   // one body with its own moves and its own fire (the fire goes out when he dies)
  const B = { key, ...BODIES[key], root: file.scene, glow: [], acts: {}, now: null, level: 1, mixer: new T.AnimationMixer(file.scene) }; boss.add(file.scene);
  file.scene.traverse(o => { if (!o.isMesh) return; o.frustumCulled = false; o.castShadow = !o.material.transparent; o.receiveShadow = true; const m = o.material; if (m.name === 'Clear glass') { clearGlass(m); o.renderOrder = 2; } if (B.fire) m.emissiveIntensity = /glass/i.test(m.name) ? B.fire.glass : B.fire.hide; if (m.emissiveMap) B.glow.push({ m, full: m.emissiveIntensity, gold: /gold$/i.test(m.name) && key === 'old', mouth: /firelight/i.test(m.name) }); });
  if (B.belly) { B.light = new T.PointLight('#ff7a2c', B.belly, 5, 1.6); B.light.position.set(0, .5, .7); file.scene.add(B.light); }
  for (const c of file.animations) { const a = B.acts[c.name] = B.mixer.clipAction(c); if (!LOOPS.has(c.name)) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } }
  B.mixer.addEventListener('finished', e => { if (STAYS.has(e.action.getClip().name) || SHOTS) return; if (B.now === e.action) { B.play('Idle', .25); if (B === lead()) { state.move = 'Idle'; buttons(); } } });
  B.play = (name, fade = .18) => {
    const a = B.acts[name]; if (!a || B.now === a && LOOPS.has(name)) return; const old = B.now === a ? null : B.now;
    if (STAYS.has(old?.getClip().name)) { old.stop(); fade = 0; } else old?.fadeOut(fade);
    a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1); if (old && fade) a.fadeIn(fade); a.play(); B.now = a;
  };
  B.burn = dt => {
    const name = B.now.getClip().name, t = B.now.time;
    if (B.fire) { const want = flare(name, t); B.level = dt ? T.MathUtils.damp(B.level, want, 22, dt) : want; const ash = name === 'Death' ? 1 - .42 * T.MathUtils.smoothstep(t, 2.6, 4.6) : 1; for (const g of B.glow) { g.m.emissiveIntensity = g.full * B.level; g.m.color.setScalar(ash); } if (B.light) B.light.intensity = B.belly * B.level; return; }
    const dead = name === 'Death' ? T.MathUtils.smoothstep(t, 2.7, 4.7) : 0, fire = 1 - dead * .93; for (const g of B.glow) { g.m.emissiveIntensity = g.full * (g.gold ? 1 - dead * .5 : fire); if (g.mouth) g.m.color.setScalar(1 - dead * .72); }
  };
  return B;
}
const beasts = [beast('new', fresh), beast('old', prior)], lead = () => beasts[state.body === 'old' ? 1 : 0];
const play = (name, fade) => beasts.forEach(b => b.play(name, fade));
if (man) {
  hero.add(man.scene); man.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const stand = man.animations.find(c => /^idle/i.test(c.name)) || man.animations.find(c => /idle|stand/i.test(c.name)); if (stand) { heroMixer = new T.AnimationMixer(man.scene); heroMixer.clipAction(stand).play(); heroMixer.update(.01); }
  man.scene.updateMatrixWorld(true); const b = new T.Box3().setFromObject(man.scene, true); if (b.max.y - b.min.y > .1) { const k = HERO / (b.max.y - b.min.y); man.scene.scale.multiplyScalar(k); man.scene.position.y -= b.min.y * k; }
}
const go = name => { state.move = name; if (name === 'Walk') hero.position.x = (state.body === 'both' ? 4.6 : 3) * boss.scale.x; else if (hero.position.x > 1) sizeHim(); play(name); buttons(); };
function sizeHim() { const two = state.body === 'both'; beasts.forEach((b, i) => { b.root.visible = two || b === lead(); b.root.position.x = two ? (i ? -2.5 : 2.5) : 0; }); const k = state.big ? 1.6 : 1; boss.scale.setScalar(k); hero.position.set((two ? 0 : .5) * k, 0, 5.4 * k); hero.rotation.y = Math.PI; hero.visible = state.hero; }
function look() { const k = state.big ? 1.6 : 1, far = Math.max(1, 1.5 / camera.aspect); if (state.body === 'both') { camera.position.set(4.5 * k * far, 4.4 * k * far, 11.5 * k * far); orbit.target.set(0, .9 * k, 0); return; } camera.position.set(7.2 * k * far, 3 * k * far, 7.6 * k * far); orbit.target.set(0, 1.05 * k, -.2 * k); }
const row = (el, list) => el.replaceChildren(...list.map(b => { if (!b) { const s = document.createElement('span'); s.className = 'sep'; return s; } const e = document.createElement('button'); e.textContent = b[0]; e.setAttribute('aria-pressed', !!b[1]); e.onclick = b[2]; return e; }));
const flip = (key, then) => () => { state[key] = !state[key]; then?.(); buttons(); };
function buttons() {
  row($('moves'), Object.entries(MOVES).map(([k, t]) => [t, state.move === k, () => go(k)]));
  row($('opts'), [...[...Object.keys(BODIES), 'both'].map(k => [BODIES[k]?.title || 'Side by side', state.body === k, () => { state.body = k; sizeHim(); if (state.move === 'Walk') hero.position.x = 3.4 * boss.scale.x; look(); buttons(); }]), 0, ...Object.keys(PLACES).map(k => [PLACES[k].title, state.place === k, () => { state.place = k; setPlace(); buttons(); }]), 0, ['Much bigger', state.big, flip('big', () => { sizeHim(); look(); })], ['Hero beside him', state.hero, flip('hero', sizeHim)], 0, ['Slow motion', state.slow, flip('slow')], ['Pause', state.pause, flip('pause')]]);
}
function size() { const h = innerHeight - (SHOTS ? 0 : document.querySelector('nav').offsetHeight - 30); camera.aspect = innerWidth / h; camera.setViewOffset(innerWidth, h, 0, 0, innerWidth, innerHeight); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', size);
let walked = 0;
function draw(dt = 0) {
  for (const b of beasts) b.burn(dt);
  sun.position.set(7, 14, 9); rim.position.set(-8, 6, -9); sky.position.copy(camera.position);
  const m = floor.material.map; m.offset.set(0, (walked / 6) % 1); renderer.render(scene, camera);   // he walks on the spot, the floor runs under him
}
const clock = new T.Clock();
function tick() {
  let dt = Math.min(clock.getDelta(), .05); if (state.pause) dt = 0; if (state.slow) dt *= .25;
  for (const b of beasts) b.mixer.update(dt); heroMixer?.update(dt); const L = lead(); if (L.now === L.acts.Walk) { const w = L.now.getEffectiveWeight() * L.walk * boss.scale.x * dt; walked -= w; if (hero.visible) { hero.position.z -= w; if (hero.position.z < -12 * boss.scale.x) hero.position.z = 12 * boss.scale.x; } }
  orbit.update(); draw(dt);
}
$('wait').remove(); buttons(); size(); sizeHim(); setPlace(); look(); go(MOVES[Q.get('move')] ? Q.get('move') : 'Idle');
if (SHOTS) {   // for pictures by script: one frozen moment
  window.show = (move, t, pos, at) => { for (const b of beasts) { b.mixer.stopAllAction(); b.now = null; b.play(move, 0); b.now.time = t * b.now.getClip().duration; b.now.paused = true; b.mixer.update(0); } camera.position.set(...pos); camera.lookAt(...at); draw(); return renderer.domElement.toDataURL(); }; window.ready = true;
} else renderer.setAnimationLoop(tick);
