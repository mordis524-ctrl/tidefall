// The test page of the rainbow portal boss (rainbow-boss-test.html): both forms, every move, three places to stand in.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const FORMS = {
  razzmatazz: { title: 'Razzmatazz', place: 'rink', x: -1.9, moves: { idle: 'Stand', skate: 'Skate', turnL: 'Turn left', turnR: 'Turn right', spin: 'Spin', stop: 'Stop', jab: 'Horn jab', kick: 'Skate kick', gum: 'Gum shot', hurt: 'Hurt', death: 'Death' } },
  unwrapped: { title: 'The Unwrapped', place: 'fire', x: 1.9, moves: { idle: 'Stand', skate: 'Skate', turnL: 'Turn left', turnR: 'Turn right', spin: 'Spin', stop: 'Stop', bite: 'Bite', claw: 'Claw', wingslap: 'Wing slap', hurt: 'Hurt', death: 'Death' } },
};
const PAIR = { jab: 'bite', kick: 'claw', gum: 'wingslap' }, BACK = Object.fromEntries(Object.entries(PAIR).map(([a, b]) => [b, a]));   // side by side: his attack and the other one's
const LOOPS = new Set(['idle', 'skate', 'turnL', 'turnR', 'spin']), SIZE = 1.7, SPEED = 3.4;
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);

const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: Q.has('shots') });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.prepend(renderer.domElement);
const scene = new T.Scene(), camera = new T.PerspectiveCamera(38, 1, .1, 200), orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true; orbit.minDistance = 2.2; orbit.maxDistance = 22; orbit.maxPolarAngle = 1.75;
scene.environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .45;
const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight(), rim = new T.DirectionalLight(); scene.add(hemi, sun, sun.target, rim, rim.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -6; sun.shadow.camera.right = sun.shadow.camera.top = 6; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;

// three floors: the bright rink of the first fight, the burning one of the second, and plain gray to judge the paint
function floorPicture(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), put = (x, y, w, h, s) => { g.fillStyle = s; g.fillRect(x, y, w, h); };
  if (kind === 'rink') { put(0, 0, 512, 512, '#ffa9d3'); put(0, 0, 256, 256, '#8fdcf2'); put(256, 256, 256, 256, '#8fdcf2'); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256); }
  else if (kind === 'plain') { put(0, 0, 512, 512, '#8d8f98'); put(0, 0, 256, 256, '#83858e'); put(256, 256, 256, 256, '#83858e'); }
  else {
    put(0, 0, 512, 512, '#ff9a2e'); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, P = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P.push([(i + .1 + rnd() * .8) / 4 * 512, (j + .1 + rnd() * .8) / 4 * 512]);
    const im = g.getImageData(0, 0, 512, 512), D = im.data;
    for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
      let a = 1e9, b = 1e9; for (const p of P) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, 512 - dx); dy = Math.min(dy, 512 - dy); const d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      const e = Math.min(1, Math.max(0, (b - a - 5) / 14)), k = (y * 512 + x) * 4; D[k] = 255 * (1 - e) + 118 * e; D[k + 1] = 170 * (1 - e) + 62 * e; D[k + 2] = 60 * (1 - e) + 52 * e;
    }
    g.putImageData(im, 0, 0);
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.set(20, 20); return t;
}
const PLACES = {
  rink: { title: 'Bright rink', sky: ['#7fc4ff', '#ffe3f3'], hemi: ['#ffffff', '#ffc6e2', .9], sun: ['#fff4dc', 2.5], rim: ['#ff9ad0', 1.2] },
  fire: { title: 'Fire arena', sky: ['#c2371c', '#ffc36a'], hemi: ['#ffcf9a', '#ff7a2a', 1.3], sun: ['#ffe0b8', 2.6], rim: ['#ff7a30', 3] },
  plain: { title: 'Plain gray', sky: ['#aeb2bd', '#c9ccd4'], hemi: ['#ffffff', '#9a9aa2', 1.3], sun: ['#ffffff', 2.8], rim: ['#ffffff', .8] },
};
for (const k in PLACES) PLACES[k].map = floorPicture(k);
const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshStandardMaterial({ roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.02, .55, normalize(p).y)), 1.);\n#include <colorspace_fragment>\n }' });
const sky = new T.Mesh(new T.SphereGeometry(80, 32, 16), skyMat); scene.add(sky);

const actors = {}, state = { form: FORMS[Q.get('form')] || Q.get('form') === 'both' ? Q.get('form') : 'razzmatazz', move: 'idle', place: PLACES[Q.get('place')] ? Q.get('place') : null, slow: false, pause: false, travel: true };
const placeNow = () => state.place || (state.form === 'unwrapped' ? 'fire' : state.form === 'both' ? 'plain' : 'rink');
function setPlace() {
  const p = PLACES[placeNow()]; floor.material.map = p.map; floor.material.needsUpdate = true; skyMat.uniforms.a.value.set(p.sky[0]); skyMat.uniforms.b.value.set(p.sky[1]); scene.fog = new T.Fog(p.sky[1], 14, 42);
  hemi.color.set(p.hemi[0]); hemi.groundColor.set(p.hemi[1]); hemi.intensity = p.hemi[2]; sun.color.set(p.sun[0]); sun.intensity = p.sun[1]; rim.color.set(p.rim[0]); rim.intensity = p.rim[1];
}
async function load(id) {
  const g = await new GLTFLoader().loadAsync(`assets/models/blender/bosses/${id}.glb`), body = new T.Group(); body.add(g.scene); g.scene.scale.setScalar(SIZE);
  g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = !o.material.transparent; o.frustumCulled = false; if (o.material.emissiveMap) o.material.emissiveIntensity = 1.6; } });
  const mixer = new T.AnimationMixer(g.scene), acts = {};
  for (const c of g.animations) { const a = acts[c.name] = mixer.clipAction(c); if (!LOOPS.has(c.name)) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } }
  mixer.addEventListener('finished', e => { if (e.action.getClip().name !== 'death') setTimeout(() => { if (actors[id].now === e.action) play(id, 'idle', .25); if (state.move === e.action.getClip().name) { state.move = 'idle'; buttons(); } }, 250); });
  scene.add(body); actors[id] = { id, body, mixer, acts, now: null, heading: 0 };
}
function play(id, name, fade = .18) {
  const A = actors[id], a = A.acts[name]; if (!a) return; if (A.now && A.now !== a) A.now.fadeOut(fade); if (A.now === a && LOOPS.has(name)) return;
  a.reset().setEffectiveWeight(1).setEffectiveTimeScale(1); if (A.now && A.now !== a) a.fadeIn(fade); a.play(); A.now = a;
}
const shown = () => state.form === 'both' ? Object.keys(FORMS) : [state.form];
function go(name) { state.move = name; for (const id of shown()) play(id, FORMS[id].moves[name] ? name : id === 'unwrapped' ? PAIR[name] : BACK[name]); buttons(); }
function setForm(f) {
  state.form = f; for (const id in actors) { const A = actors[id]; A.body.visible = shown().includes(id); A.body.position.set(f === 'both' ? FORMS[id].x : 0, 0, 0); A.body.rotation.y = A.heading = 0; }
  $('name').textContent = f === 'both' ? 'Razzmatazz and The Unwrapped' : FORMS[f].title; setPlace(); camera.position.set(f === 'both' ? 2 : 4.2, 2.6, f === 'both' ? 10.5 : 6.6); orbit.target.set(0, 1.45, 0); go(FORMS[f === 'both' ? 'razzmatazz' : f].moves[state.move] ? state.move : 'idle');
}
function row(el, list) { el.replaceChildren(...list.map(b => { if (!b) { const s = document.createElement('span'); s.className = 'sep'; return s; } const e = document.createElement('button'); e.textContent = b[0]; e.setAttribute('aria-pressed', !!b[1]); e.onclick = b[2]; return e; })); }
function buttons() {
  const f = state.form === 'both' ? 'razzmatazz' : state.form; row($('moves'), Object.entries(FORMS[f].moves).map(([k, t]) => [state.form === 'both' && PAIR[k] ? `${t} / ${FORMS.unwrapped.moves[PAIR[k]]}` : t, state.move === k, () => go(k)]));
  row($('opts'), [...Object.keys(FORMS).map(k => [FORMS[k].title, state.form === k, () => setForm(k)]), ['Side by side', state.form === 'both', () => setForm('both')], 0, ...Object.keys(PLACES).map(k => [PLACES[k].title, placeNow() === k, () => { state.place = k; setPlace(); buttons(); }]), 0, ['Slow motion', state.slow, () => { state.slow = !state.slow; buttons(); }], ['Pause', state.pause, () => { state.pause = !state.pause; buttons(); }], ['Skate on the spot', !state.travel, () => { state.travel = !state.travel; buttons(); }]]);
}
function size() { const h = innerHeight - (Q.has('shots') ? 0 : document.querySelector('nav').offsetHeight - 30); camera.aspect = innerWidth / h; camera.setViewOffset(innerWidth, h, 0, 0, innerWidth, innerHeight); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', size); size();
const clock = new T.Clock(), step = new T.Vector3(), seen = new T.Vector3();
function tick() {
  let dt = Math.min(clock.getDelta(), .05); if (state.pause) dt = 0; if (state.slow) dt *= .25;
  for (const id of shown()) {
    const A = actors[id], n = A.now?.getClip().name; A.mixer.update(dt);
    if (state.travel && state.form !== 'both') {   // he really moves over the floor, the camera comes along
      const w = A.now?.getEffectiveWeight() ?? 0, v = n === 'skate' ? SPEED : n === 'turnL' || n === 'turnR' ? SPEED * .8 : n === 'stop' ? SPEED * Math.max(0, 1 - A.now.time / (id === 'unwrapped' ? .11 : .75)) : 0;
      if (n === 'turnL') A.heading += dt * 1.15; if (n === 'turnR') A.heading -= dt * 1.15; A.body.rotation.y = A.heading; step.set(Math.sin(A.heading), 0, Math.cos(A.heading)).multiplyScalar(v * w * dt); A.body.position.add(step); camera.position.add(step); orbit.target.add(step);
    }
  }
  orbit.update(); draw();
}
function draw() {
  seen.set(orbit.target.x, 0, orbit.target.z); sun.position.copy(seen).add(step.set(-4, 8, 6)); sun.target.position.copy(seen); rim.position.copy(seen).add(step.set(5, 4, -6)); rim.target.position.copy(seen); sky.position.copy(camera.position);
  floor.position.set(seen.x, 0, seen.z); const m = floor.material.map; m.offset.set((seen.x / 4.5) % 1, (-seen.z / 4.5) % 1); renderer.render(scene, camera);
}
await Promise.all(Object.keys(FORMS).map(load)); $('wait').remove(); state.move = Q.get('move') || 'idle'; setForm(state.form); size();
if (Q.has('shots')) {   // for pictures by script: one frozen moment
  window.show = (form, move, t, yaw = 35, pitch = 8, dist = 7.5, ty = 1.4, tz = 0) => { if (state.form !== form) setForm(form); const id = shown()[0], A = actors[id]; A.mixer.stopAllAction(); A.now = null; play(id, move); A.now.time = t; A.now.paused = true; A.mixer.update(0); const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180; orbit.target.set(0, ty, tz); camera.position.set(Math.sin(a) * Math.cos(b) * dist, ty + Math.sin(b) * dist, tz + Math.cos(a) * Math.cos(b) * dist); camera.lookAt(orbit.target); draw(); };
  window.lengths = Object.fromEntries(Object.entries(actors).map(([k, A]) => [k, Object.fromEntries(Object.entries(A.acts).map(([n, a]) => [n, a.getClip().duration]))])); window.ready = true;
} else renderer.setAnimationLoop(tick);
