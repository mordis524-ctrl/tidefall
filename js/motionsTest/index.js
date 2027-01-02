// MOTION TEST ONLY (motions-test.html): Mixamo motions on our own people. No part of the game reads this. Files: tools/films/motions.py makes them, docs/MOTIONS.md tells how.
// A new body = run the tool with his .glb and add a line to BODIES. ?body=<name> shows him.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { renderer, scene, camera, sun, hemi } from '../core.js';
import { gamePost } from '../graphics/post.js';
import { ZONE_LOOKS } from '../data/zoneLooks.js';
import { SOUL_BODIES } from '../data/soulBodies.js';
import { createSoulPaint } from '../soulDemo/soulPaint.js';
import { handAt } from '../data/handPoses.js';
import { handsOf } from '../looks/handPose.js';
import { usualName } from '../data/boneNames.js';
import { TURNS, turnPart } from '../data/townMotions.js'; import { motionFiles } from '../packs/motions.js';

const BODIES = { nell: { file: SOUL_BODIES.nell.file, moves: 'nell', def: SOUL_BODIES.nell },
  nolan: { moves: 'nolan', hero: 'heroNolan' }, minnow: { moves: 'minnow_more', minnow: true },
  townsman: { folk: ['townsman2', 6] }, townswoman: { folk: ['townswoman', 11] }, pants: { folk: ['townswoman', 12] }, wendell: { folk: ['wendell', 0] } };          // folk: a villager out of js/packs/people.js, his file is found through js/data/townMotions.js          // a hero comes as the game dresses him: paint, hair and collar (motions-test.html adds the switches to the link)
// a hero's body, the way js/looks/castShow.js stands him up
async function heroBody(key) {
  const [{ MODELS, needModel, spawnModel }, { dyeMap, dyeReady, lookMaterial, markHead }, { actorMaterial }] = await Promise.all([import('../models.js'), import('../looks/dye.js'), import('../graphics/actors.js')]), wait = () => new Promise(r => setTimeout(r, 60));
  needModel(key); while (!MODELS[key].ready) { if (MODELS[key].failed) throw new Error('no body ' + key); await wait(); } dyeMap(key); while (!dyeReady(key)) await wait(); markHead(MODELS[key]);
  const b = spawnModel(key); b.mixer.stopAllAction(); b.body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) { o.material = lookMaterial(o.material, {}, dyeMap(key)); actorMaterial(o.material, 'hero'); } }); return b.body;
}
// what a button plays: [clip, times, backwards?]. prop = what stands there. walk = meters a second the floor runs
const MOVES = {
  'Sit': { play: [['SitDown'], ['SitIdle', 2], ['StandUp']], prop: 'seat' },
  'Kneel': { play: [['KneelDown'], ['KneelIdle', 1], ['KneelDown', 1, true]] },
  'Sleep': { play: [['Sleep', 1, false, 7.6], ['GetUp']], far: 1.15 },
  'Talk': { play: [['Talk', 2]] }, 'Pick up': { play: [['PickUp']] }, 'Terrified': { play: [['Terrified']] },
  'Talk 2': { play: [['Talk2', 2]] }, 'Laugh': { play: [['Laugh']] }, 'Wave': { play: [['Wave']] }, 'Cheer': { play: [['Cheer']] }, 'Thanks': { play: [['Thanks']] }, 'Point': { play: [['Point']] }, 'React': { play: [['React']] }, 'Sad': { play: [['Sad', 2]] },
  'Sit and talk': { play: [['SitTalk']], prop: 'seat' }, 'Sit and drink': { play: [['SitDrink', 2]], prop: 'seat' }, 'Lean': { play: [['Lean', 2]], prop: 'wall' }, 'Tend bar': { play: [['Bartend']] }, 'Dance': { play: [['Dance', 2]] }, 'Dig': { play: [['Dig', 2]] }, 'Take it': { play: [['TakeItem']] }, 'Hostage': { play: [['Hostage']] },
  'Turn left': { play: [['TurnLeft']] }, 'Turn right': { play: [['TurnRight']] }, 'Turn back': { play: [['TurnBack']] }, 'Stop walking': { play: [['StopWalk']] },
  'Walk back': { play: [['WalkBack', 4]], walk: true },
};
const VIEWS = { Front: [0, .05, 4.2, .85], Corner: [.75, .08, 4.2, .85], Side: [Math.PI / 2, .05, 4.2, .85], Back: [2.6, .1, 4.2, .85], 'Left hand': [.9, .2, .8, 0, 'LeftHand'], 'Right hand': [-.5, .2, .8, 0, 'RightHand'], Feet: [1.1, .28, 1.8, .15, 'feet'] };
const CLEAR = [.12, .42];          // how far the rope's end stays off her thigh (radians): always, and more when she sits
const HOLD = .6;          // seconds she stays in the last picture before it starts again

const $ = id => document.getElementById(id), look = ZONE_LOOKS.drownedKeep, V = () => new T.Vector3();
sun.color.set(look.sun.color); sun.intensity = look.sun.strength; sun.position.set(-4, 9, 7); hemi.color.set(look.fill.sky); hemi.groundColor.set(look.fill.ground); hemi.intensity = look.fill.strength * 1.25;
scene.background = new T.Color('#2a3158'); scene.fog = null; const post = gamePost(renderer, scene, camera, look);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ color: '#596184' })); floor.receiveShadow = true; floor.position.y = -.002; scene.add(floor);
const grid = new T.GridHelper(40, 160, '#9aa3c9', '#808ab2'); grid.position.y = .001; scene.add(grid);          // lines, so a sliding foot shows
const box = color => { const m = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color })); m.visible = false; m.receiveShadow = m.castShadow = true; scene.add(m); return m; }, seat = box('#8a6a4a'), wall = box('#7c6a78');

let turn = VIEWS.Corner[0], tilt = .08, far = 4.2, mid = .85, aim = null, playing = true, speed = 1, at = 0, line = null, drag = null;
const press = (id, label) => { for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed', b.textContent === label); };
const button = (id, label, f) => { const b = document.createElement('button'); b.textContent = label; b.onclick = f; $(id).append(b, ' '); };
const view = n => { [turn, tilt, far, mid, aim] = VIEWS[n]; press('views', n); }, stop = on => { playing = !on; $('toggle').textContent = on ? 'Play' : 'Pause'; };
const WHO = { nell: 'Nell', nolan: 'Nolan', minnow: 'Minnow', townsman: 'Hank', townswoman: 'Doreen', pants: 'Joan', wendell: 'Wendell' }; for (const n in WHO) button('who', WHO[n], () => { location.search = '?body=' + n; }); press('who', WHO[new URLSearchParams(location.search).get('body')] || 'Nell');
for (const n in VIEWS) button('views', n, () => view(n)); for (const [n, v] of [['Normal', 1], ['Slow', .3]]) button('speeds', n, () => { speed = v; press('speeds', n); }); press('speeds', 'Normal'); view('Corner'); $('toggle').onclick = () => stop(playing);
const canvas = renderer.domElement; canvas.onpointerdown = e => { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => drag = null;
canvas.onpointermove = e => { if (!drag) return; turn -= (e.clientX - drag[0]) * .008; tilt = Math.max(-.02, Math.min(1.3, tilt + (e.clientY - drag[1]) * .005)); drag = [e.clientX, e.clientY]; press('views', ''); };
canvas.onwheel = e => { far = Math.max(.5, Math.min(8, far * (1 + Math.sign(e.deltaY) * .1))); };
const size = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.fov = 32; camera.updateProjectionMatrix(); post.setSize(); }; addEventListener('resize', size);

// a villager comes with his mixer, his skirt or rope, and his hands already laid into the motions
async function villager([look, set]) { const { createPackPeople } = await import('../packs/people.js'), { list } = await createPackPeople({ scene, ink: false, motions: true, people: [{ look, set, alive: true }] }), me = list[0]; me.light = false; return me; }
async function minnowBody() { const { createMinnowBody } = await import('../looks/minnowBody.js'), her = createMinnowBody({ scene }); while (!her.ready()) await new Promise(r => setTimeout(r, 60)); her.update(0); return her; }
async function start() {
  const who = BODIES[new URLSearchParams(location.search).get('body')] || BODIES.nell, load = new GLTFLoader(), folk = who.folk && await villager(who.folk), her = who.minnow && await minnowBody(), [body, m] = folk ? [folk.body, { animations: [] }] : await Promise.all([her ? her.body : who.hero ? heroBody(who.hero) : load.loadAsync(who.file).then(g => g.scene), Promise.all([motionFiles(who.moves)[0], motionFiles(who.moves.replace('_more', ''))[1]].map(f => load.loadAsync(f).then(g => g.animations, () => []))).then(l => ({ animations: l.flat() }))]), bones = {}, paint = who.def && createSoulPaint(who.def.paint, who.def.hair), calm = who.def?.paint.calm;
  if (paint) { paint.u.sRim.value.set(calm.rim); paint.u.sK.value = calm.rimK; } body.traverse(o => { if (o.isBone) bones[usualName(o.name)] = o; if (o.isMesh) { if (paint) o.material = paint.skin(o.material.map, true); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); if (!folk && !her) scene.add(body);
  const clips = Object.fromEntries(m.animations.map(c => [c.name, { long: c.duration, tracks: c.tracks.map(t => { const p = T.PropertyBinding.parseTrackName(t.name); return [body.getObjectByName(p.nodeName), p.propertyName === 'position' ? 'position' : 'quaternion', t.createInterpolant()]; }) }]));
  if (folk) for (const n of new Set(Object.values(MOVES).flatMap(M => M.play.map(p => p[0])))) if (folk.has(n)) clips[n] = { long: folk.long(n) };
  const set = (name, t) => { if (folk) { folk.play(name, 0, { once: true }); folk.action.paused = true; folk.action.time = Math.min(t, clips[name].long - .001); folk.update(0); return; } for (const [b, what, track] of clips[name].tracks) b[what].fromArray(track.evaluate(t)); };
  const hands = folk ? {} : handsOf(body);          // the motions have no fingers: our own poses go on top of every picture
  const rope = { a: !!bones.x_rope0 && !folk }, q = new T.Quaternion(), q2 = new T.Quaternion(), A = V(), X = V(), UP = new T.Vector3(0, 1, 0); body.updateMatrixWorld(true);
  // the loose end of her rope hangs straight down; a thigh that comes up takes it along, lying on top of it
  const R = new T.Quaternion(), H = new T.Quaternion(), F = new T.Quaternion(), down = V(), side = V(), rest = {}, lay = (b, r, from) => { q.copy(r).multiply(from); b.quaternion.copy(b.parent.getWorldQuaternion(q2).invert().multiply(q)); b.updateMatrixWorld(true); };
  if (rope.a) for (const n of ['x_rope0', 'x_rope1', 'LeftUpLeg', 'Hips']) rest[n] = bones[n].getWorldQuaternion(new T.Quaternion());
  const away = (out, n) => out.copy(bones[n].getWorldQuaternion(q2)).multiply(q.copy(rest[n]).invert());          // how a bone has turned since rest
  function hang() {
    body.updateMatrixWorld(true); if (!rope.a) return; away(H, 'Hips'); A.set(0, 0, 1).applyQuaternion(H); F.setFromAxisAngle(UP, Math.atan2(A.x, A.z)); down.set(0, -1, 0).applyQuaternion(away(R, 'LeftUpLeg'));
    side.set(-1, 0, 0).applyQuaternion(F); A.set(0, 0, 1).applyQuaternion(F); const up = Math.atan2(down.dot(A), -down.y), k = T.MathUtils.smoothstep(up, 0, .3), turn_ = k * (up + CLEAR[0] + CLEAR[1] * T.MathUtils.smoothstep(up, .5, 1.3)); R.setFromAxisAngle(side, turn_).multiply(F);
    const lies = 1 - T.MathUtils.smoothstep(A.set(0, 1, 0).applyQuaternion(H).y, .2, .6); R.slerp(H, lies); lay(bones.x_rope0, R, rest.x_rope0); F.slerp(R, .8); lay(bones.x_rope1, F, rest.x_rope1);
  }
  function choose(name) { const M = MOVES[name], parts = []; let t = 0; for (const [clip, times = 1, back = false, until] of M.play) { const c = clips[clip], long = until || c.long * times; parts.push({ clip, back, from: t, long, own: c.long }); t += long; } line = { name, M, parts, long: t, walk: 0 }; at = 0; press('moves', name); seat.visible = M.prop === 'seat'; wall.visible = M.prop === 'wall';
    if (M.walk) { let far_ = 0, used = 0; const c = clips.WalkBack, p = V(), old = V(), n = 72; for (let i = 0; i <= n; i++) { set('WalkBack', c.long * i / n); body.updateMatrixWorld(true); bones.LeftFoot.getWorldPosition(p); const o = bones.RightFoot.getWorldPosition(V()), low = p.y < o.y ? p : o; if (i && old.who === (low === p)) { far_ += low.z - old.z; used += c.long / n; } old.copy(low); old.who = low === p; } line.walk = far_ / used; } }
  const pose = t => { let p = line.parts[0]; for (const x of line.parts) if (t >= x.from) p = x; const u = Math.min(p.long, t - p.from), s = p.back ? p.long - u : u >= p.long ? p.own * (p.long % p.own < 1e-4 ? 1 : (p.long % p.own) / p.own) : u % p.own; const sec = Math.min(s, p.own); set(p.clip, sec); body.rotation.y = TURNS[p.clip] ? TURNS[p.clip].by * Math.PI / 180 * turnPart(p.clip, sec) : 0; for (const side in hands) hands[side].apply(handAt(p.clip, side, sec)); hang(); grid.position.z = line.walk * t % .25; return p; };
  // the seat: under her when she sits still
  const rests = ['SitIdle', 'SitDrink'].find(n => clips[n]); if (rests) { const sk = []; body.traverse(o => { if (o.isSkinnedMesh) sk.push(o); }); set(rests, 0); for (const side in hands) hands[side].apply(handAt(rests, side, 0)); hang(); let low = 9; const h = bones.Hips.getWorldPosition(V()), v = V(); for (const o of sk) { o.skeleton.update(); const n = o.geometry.attributes.position.count; for (let i = 0; i < n; i += 2) { o.getVertexPosition(i, v).applyMatrix4(o.matrixWorld); if (Math.abs(v.x - h.x) < .16 && v.z > h.z - .12 && v.z < h.z + .10 && v.y > h.y - .2) low = Math.min(low, v.y); } } seat.scale.set(.6, low + .012, .40); seat.position.set(h.x, (low + .012) / 2, h.z + .04); }
  if (clips.Lean) { set('Lean', 0); body.updateMatrixWorld(true); const h = bones.Hips.getWorldPosition(V()); wall.scale.set(1.6, 2.1, .2); wall.position.set(h.x, 1.05, h.z - .235); }
  for (const n in MOVES) if (MOVES[n].play.every(([c]) => clips[c])) button('moves', n, () => { choose(n); stop(false); }); choose(Object.keys(MOVES).find(n => MOVES[n].play.every(([c]) => clips[c])));
  $('time').oninput = () => { stop(true); at = $('time').value / 1000 * line.long; };
  window.motions = { at: t => { pose(t); body.updateMatrixWorld(true); }, bones, body, clips, set, seat, MOVES, get line() { return line; }, go(name, t, v, turn_, far__) { if (line.name !== name) choose(name); stop(true); at = t; if (v) view(v); if (turn_ != null) turn = turn_; if (far__) far = far__; } };
  size(); $('status').hidden = true; let before = performance.now();
  (function draw() {
    const now = performance.now(), d = Math.min(.075, (now - before) / 1000); before = now; if (playing) { at += d * speed; if (at > line.long + HOLD) at = 0; } $('time').value = Math.min(1, at / line.long) * 1000;
    pose(at); if (paint) { paint.u.sT.value += d * who.def.hair.speed; paint.u.sDrag.value.set(0, 0, 0); }
    const h = bones.Hips.getWorldPosition(X), look_ = /Hand/.test(aim) ? bones[aim + 'Middle1'].getWorldPosition(V()) : V().set(h.x, mid, h.z), wide = far * (aim ? 1 : line.M.far || 1);
    camera.position.set(look_.x + Math.sin(turn) * Math.cos(tilt) * wide, Math.max(.06, look_.y + Math.sin(tilt) * wide), look_.z + Math.cos(turn) * Math.cos(tilt) * wide); camera.lookAt(look_); post.render(); requestAnimationFrame(draw);
  })();
}
start().catch(e => { $('status').textContent = 'Could not load: ' + e.message; console.error(e); });
