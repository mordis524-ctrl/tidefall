// The page button-houses-test.html: a little square with button houses, villagers who walk about, unzip a door, go home and come out again, Nolan for the size, day and night. Only for that page, the game never loads it.
import { stage, bar, scene, camera, renderer, T } from './stage.js'; import { createButtonHouses, doorSpots, houseWalls, mixHouse, mixStreet } from './buttonHouses.js'; import { createButtonFolk, mixVillage } from './buttonFolk.js'; import { boxDist } from '../land/heights.js'; import { hemi, skyMat, sun } from '../core.js';
const q = new URLSearchParams(location.search), S = stage({ at: [0, 2, 0], far: 30, turn: 0, up: .2, ground: '#86ad62' }), C = S.cam, $ = globalThis.page = { S, scene, camera, renderer };
let seed = +(q.get('seed') || 1), view = q.get('view') || 'square', which = +(q.get('which') || 0), night = q.has('night'), town = null, folk = null, mind = [], solids = [], hero = null, heroUp = null;
const rnd = (a, b) => a + (b - a) * Math.random(), OPEN = 11, COUNT = 22;
// where they stand: a ring around the square with a way in at the front, and a second row behind it
const SPOTS = [...[...Array(9)].map((_, i) => { const a = .95 + i * (Math.PI * 2 - 1.9) / 8; return [Math.sin(a) * 15.5, Math.cos(a) * 15.5]; }), ...[...Array(6)].map((_, i) => { const a = 1.45 + i * (Math.PI * 2 - 2.9) / 5; return [Math.sin(a) * 27, Math.cos(a) * 27]; })];
const paving = new T.Mesh(new T.CircleGeometry(OPEN + .5, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#e3c792', roughness: 1 })); paving.position.y = .015; paving.receiveShadow = true; scene.add(paving);
async function build() {
  town?.dispose(); folk?.dispose(); folk = null; solids = [];
  const houses = view === 'square' ? mixStreet(seed, SPOTS.length).map((h, i) => { const [x, z] = SPOTS[i]; return { ...h, at: [x, z], face: Math.atan2(-x, -z) + (i > 8 ? .2 : 0) }; }) : view === 'row' ? mixStreet(seed, 6).map((h, i) => ({ ...h, at: [(i - 2.5) * 8.6, 0], face: 0 })) : [{ ...mixStreet(seed, 12)[((which % 12) + 12) % 12], at: [0, 0], face: 0 }];
  town = $.town = await createButtonHouses({ scene, houses }); town.night(night ? 1 : 0); solids = houses.flatMap(h => houseWalls(h, h.at, h.face)); paving.visible = view === 'square';
  const n = view === 'square' ? COUNT : 4, people = mixVillage(seed, n); folk = $.folk = await createButtonFolk({ scene, people }); mind = folk.list.map(() => ({ left: rnd(.2, 4), to: null, pal: null, trip: null })); doors = town.list.map((h, i) => ({ h, spots: doorSpots(houses[i], houses[i].at, houses[i].face), busy: false })); nextTrip = view === 'square' ? 1.5 : 3;
  folk.list.forEach((m, i) => { const p = m.root.position; if (view === 'square') { const a = i * 2.4, r = Math.sqrt((i + .5) / n) * OPEN * .9; p.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.root.rotation.y = rnd(0, 6.3); } else p.set(view === 'row' ? (i - 1.5) * 8.6 + 2 : [-2.6, 2.3, 3.4, -3.6][i], 0, view === 'row' ? 5.6 : [4.6, 4.9, 4.2, 4.1][i]); });
  if (hero) stand();
}
// GOING HOME: to the door, unzip it, in, zip it shut from inside, and some time later out again the same way
let doors = [], nextTrip = 2, hands = false;
const turn = (m, want, dt) => { let d = (want - m.root.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; m.root.rotation.y += d * Math.min(1, dt * 7); return Math.abs(d); };
function walkTo(m, [x, z], dt) { const p = m.root.position, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < .08) return true; if (turn(m, Math.atan2(dx, dz), dt) < 1) { const v = Math.min(d, m.speed * 1.15 * dt); p.x += dx / d * v; p.z += dz / d * v; } m.play('walk'); return false; }
function trip(m, o, dt) {
  const t = o.trip, D = t.door, { out, step, inside, face } = D.spots, door = D.h.door; t.wait -= dt;
  const steps = [() => walkTo(m, out, dt), () => walkTo(m, step, dt), () => { m.play('wave'); turn(m, face + Math.PI, dt); door.open(); return door.at > .97; }, () => walkTo(m, inside, dt), () => { m.play('stand'); return turn(m, face, dt) < .15; }, () => { door.shut(); if (door.at > .01) return false; t.wait = rnd(...(view === 'square' ? [3, 9] : [2, 4])); m.root.visible = false; return true; }, () => t.wait < 0, () => { m.root.visible = true; door.open(); return door.at > .97; }, () => walkTo(m, step, dt), () => { door.shut(); return walkTo(m, out, dt); }, () => door.at < .01];
  if (steps[t.at]() && ++t.at === steps.length) { D.busy = false; o.trip = null; o.left = rnd(1, 3); m.play('stand'); }
}
function sendHome(only) {
  const free = doors.filter((d, i) => !d.busy && d.h.door.at < .01 && (view !== 'square' || i < 9) && (!only || d === only)); if (!free.length || doors.filter(d => d.busy).length >= 4) return; const D = free[Math.floor(Math.random() * free.length)], [x, z] = D.spots.out; let best = -1, far = view === 'square' ? 9 : 6;
  folk.list.forEach((m, i) => { const d = Math.hypot(m.root.position.x - x, m.root.position.z - z); if (!mind[i].trip && !mind[i].pal && d < far) { far = d; best = i; } }); if (best >= 0) { D.busy = true; Object.assign(mind[best], { trip: { door: D, at: 0, wait: 0 }, to: null }); }
}
const shut = (x, z) => solids.some(b => boxDist(x, z, b) < .25);
function live(dt) {          // walk somewhere, stop, talk to whoever stands near, wave, now and then jump for joy
  const L = folk.list; if (!hands && (nextTrip -= dt) < 0) { nextTrip = view === 'square' ? rnd(1.5, 4) : rnd(3, 6); sendHome(); } L.forEach((m, i) => {
    const o = mind[i], p = m.root.position; if (o.trip) { trip(m, o, dt); return; } o.left -= dt; let want = null;
    if (o.to) { const dx = o.to.x - p.x, dz = o.to.z - p.z; if (Math.hypot(dx, dz) < .25 || o.left < 0) { o.to = null; o.left = rnd(2, 6); m.play(Math.random() < .14 ? 'wave' : Math.random() < .08 ? 'cheer' : 'stand'); } else want = Math.atan2(dx, dz); }
    else if (o.pal) { const b = o.pal.root.position; want = Math.atan2(b.x - p.x, b.z - p.z); if (o.left < 0) { o.pal = null; o.left = rnd(1, 3); m.play(Math.random() < .5 ? 'wave' : 'stand'); } }
    else if (o.left < 0) { const near = L.findIndex((b, k) => k !== i && !mind[k].to && !mind[k].pal && !mind[k].trip && b.root.position.distanceTo(p) < 2.2); if (near >= 0 && Math.random() < .6) { const long = rnd(4, 9), b = mind[near]; o.pal = L[near]; b.pal = m; o.left = b.left = long; m.play('talk'); L[near].play(Math.random() < .35 ? 'talk' : 'stand'); } else if (view === 'square') { const a = rnd(0, 6.3), r = Math.sqrt(Math.random()) * OPEN * .95; o.to = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r); o.left = 24; m.play('walk'); } else { o.left = rnd(2, 5); m.play(Math.random() < .3 ? 'wave' : 'stand'); } }
    if (want !== null) { let d = (want - m.root.rotation.y) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; m.root.rotation.y += d * Math.min(1, dt * 5); }
    if (m.doing === 'walk') { const v = m.speed * dt, x = p.x + Math.sin(m.root.rotation.y) * v, z = p.z + Math.cos(m.root.rotation.y) * v; if (shut(x, z)) { o.to = null; o.left = .5; m.play('stand'); } else { p.x = x; p.z = z; } }
    for (let k = 0; k < i; k++) { if (mind[k].trip) continue; const b = L[k].root.position, dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz), room = .42 * (m.look.size + L[k].look.size); if (d < room && d > .001) { const f = (room - d) / d * Math.min(1, dt * 6) * .5; p.x += dx * f; p.z += dz * f; b.x -= dx * f; b.z -= dz * f; } }
  });
}
const stand = () => { hero.position.set(view === 'square' ? .6 : view === 'row' ? 0 : 2.5, 0, view === 'square' ? 8 : 4.6); };
async function nolan() {          // for the size
  if (hero) { hero.visible = !hero.visible; return; } const { needModel, spawnModel, MODELS } = await import('../models.js'); hero = new T.Group(); stand(); scene.add(hero); needModel('heroNolan'); while (!MODELS.heroNolan.ready) await new Promise(r => setTimeout(r, 100)); const b = spawnModel('heroNolan'), idle = b.acts.idle || b.acts.stand; hero.add(b.body); if (idle && idle !== b.run) { b.run?.stop(); idle.play(); } b.body.traverse(o => { if (o.isMesh) o.castShadow = true; }); heroUp = b;
}
const NIGHT = { top: '#0d1238', mid: '#1c2560', horizon: '#3b4386', bottom: '#141a3a', sunCol: '#101430' };
const day = { sun: sun.intensity, hemi: hemi.intensity, sunC: sun.color.clone(), hemiC: hemi.color.clone(), sky: Object.fromEntries(Object.entries(NIGHT).map(([k]) => [k, skyMat.uniforms[k].value.clone()])) };
function hour() { sun.intensity = day.sun * (night ? .22 : 1); hemi.intensity = day.hemi * (night ? .3 : 1); sun.color.copy(day.sunC); hemi.color.copy(day.hemiC); if (night) { sun.color.set('#8fa8ff'); hemi.color.set('#6f7fd0'); } for (const k in NIGHT) skyMat.uniforms[k].value.set(night ? NIGHT[k] : day.sky[k]); town?.night(night ? 1 : 0); }
const look = (x, y, z, far, up, turn) => { C.at.set(x, y, z); C.far = far; C.up = up; C.turn = turn; };
async function show(v) { view = v; await build(); if (v === 'square') look(0, 2.4, -3, 27, .2, 0); else if (v === 'row') look(0, 3.6, 0, 29, .05, 0); else look(0, town.list[0].high * .44, 0, 7 + town.list[0].high * 1.15, .06, .25); note(); }
function tryDoor() { const D = doors[0]; if (D.busy) return; D.h.door[D.h.door.wanted ? 'shut' : 'open'](); }
const ui = bar('The button houses', ''), note = () => ui.say(view === 'square' ? 'Fifteen houses, every one mixed by the game. Watch the doors, the villagers go home. Drag to look around, mouse wheel to go nearer.' : view === 'row' ? 'Six of them in a row.' : 'One house. Drag to go all the way around it, mouse wheel to go nearer. Turn your sound on for the zipper.');
ui.row('See', [['The square', () => show('square')], ['Six in a row', () => show('row')], ['One house, next one', () => { which++; show('one'); }], ['From behind', () => { C.turn += Math.PI; }], ['Nolan, on or off', nolan], ['Mix new ones', () => { seed++; show(view); }]], ['square', 'row', 'one'].indexOf(view));
ui.row('Doors', [['Open and close', () => { if (view !== 'one') { show('one').then(tryDoor); } else tryDoor(); }], ['Somebody goes home', () => sendHome()]], null);
ui.row('Light', [['Day', () => { night = false; hour(); }], ['Night', () => { night = true; hour(); }]], night ? 1 : 0);
await show(view); hour(); if (!q.has('alone')) nolan(); for (const k of ['turn', 'far', 'up']) if (q.has(k)) C[k] = +q.get(k);
const fps = document.createElement('div'); fps.style.cssText = 'position:fixed;right:16px;top:14px;color:#ffe3a6;text-shadow:0 2px 6px #07122e;text-align:right;white-space:pre'; document.body.append(fps); let frames = 0, since = performance.now();
Object.assign($, { show, tryDoor, sendHome, doors: () => doors, mind: () => mind, hands(x) { hands = x; }, hour(n) { night = n; hour(); }, mix(s) { seed = s; return show(view); }, next(i) { which = i; return show('one'); }, solids: () => solids, houseWalls, mixHouse, mixStreet });
S.run(dt => { if (folk) { live(dt); folk.update(dt); } town?.update(dt); heroUp?.mixer.update(dt); frames++; const now = performance.now(); if (now - since > 1000) { fps.textContent = `${Math.round(frames * 1000 / (now - since))} FPS\n${renderer.info.render.calls} draws, ${Math.round(renderer.info.render.triangles / 1000)}k triangles`; frames = 0; since = now; } });
