// START ISLAND: what moves on the water. The boat rides the same swell the sea is drawn with and stays dry; now and then a sea
// creature swims past, one at a time. Nobody here speaks.
import * as T from 'three';
import { PLAN } from '../data/startIsland.js';
import { SHORE_MODELS, SWIMMERS } from '../data/shoreModels.js';
import { swell, boatHull } from './sea.js';
import { loadModel, play, baked, mixers } from './props.js';
import { track, hero } from './paint.js';

const FLOAT = .12, boat = { at: new T.Vector3(), root: null };
export function makeBoat(ctx, { x, z, yaw = 0 }) {
  const root = new T.Group(); root.rotation.order = 'YXZ'; root.rotation.y = yaw; root.position.set(x, PLAN.water, z); ctx.scene.add(root); boat.root = root; boat.at.set(x, PLAN.water, z);
  boatHull.value.set(x + .0, z, .98, 2.42);
  track(loadModel(SHORE_MODELS.boat.file).then(({ root: m, clips }) => {
    root.add(m); play(m, clips, SHORE_MODELS.boat.clip);
    const rider = baked({ scene: root }, 'wendell', { hole: true }); let deck = null; m.traverse(o => { if (o.isBone && !deck) deck = o; });   // he sits on the deck, so he leans with it
    if (deck) { m.updateMatrixWorld(true); deck.attach(rider); }
  }));
  return t => { const h = (a, b) => swell(x + a, z + b, t), mid = (h(0, 0) + h(0, 2) + h(0, -2)) / 3; root.position.y = PLAN.water + FLOAT + mid; root.rotation.x = -(h(0, 2) - h(0, -2)) / 4 * .8; root.rotation.z = (h(1, 0) - h(-1, 0)) / 2 * .8; };
}
// Is this click (a ray from the camera) on the boat?
const a = new T.Vector3(), b = new T.Vector3(), p = new T.Vector3(), q = new T.Vector3();
export function touchesBoat(ray) {
  if (!boat.root) return false; const { x, y, z } = boat.at;
  for (const [h, r, l] of [[.5, .85, 2.2], [1.6, .55, .7], [2.7, .8, .3]]) { a.set(x, y + h, z - l - (h > 2 ? 1.1 : 0)); b.set(x, y + h, z + l - (h > 2 ? 1.1 : 0)); if (ray.distanceSqToSegment(a, b, p, q) < r * r) return true; }
  return false;
}

// ---------- creatures ----------
// Each way: from, by, to. All of them stay out where the water is deep.
const WAYS = [[[-31,21],[-21,26],[-9,25.4]], [[1.5,23.2],[9,24.4],[13.2,22.6]], [[3,27],[14,30.6],[29,28.5]], [[32,22],[29.4,11],[36,-4]], [[36,-7],[32.5,5],[29.5,18]], [[-30.5,22],[-31,11],[-39,1]], [[-34,-12],[-39,2],[-31,17]], [[-24,-27],[-8,-28],[4,-30.5]]];
export function makeSwimmers(ctx) {
  const ids = Object.keys(SWIMMERS), kept = {}; let now = null, wait = 9, last = '', then = 0, turn = 0;
  const path = (W, t) => { const s = 1 - t; return [0, 1].map(i => s * s * W[0][i] + 2 * s * t * W[1][i] + t * t * W[2][i]); };
  async function send(id, w) {
    const D = SWIMMERS[id]; now = { id, on: false };
    if (!kept[id]) { const { root, clips } = await loadModel(D.file, { cast: false, hole: false }), g = new T.Group(); g.add(root); g.scale.setScalar(D.scale); const m = play(root, clips, 'swim'), c = clips.find(k => k.name === D.once), trick = m.clipAction(c); trick.setLoop(T.LoopOnce); trick.clampWhenFinished = true; m.addEventListener('finished', () => { trick.crossFadeTo(m.clipAction(clips.find(k => k.name === 'swim')).reset().play(), .4); }); kept[id] = { g, m, trick, swim: m.clipAction(clips.find(k => k.name === 'swim')) }; }
    const W = WAYS[w], len = Math.hypot(W[1][0] - W[0][0], W[1][1] - W[0][1]) + Math.hypot(W[2][0] - W[1][0], W[2][1] - W[1][1]); now = { id, on: true, W, len, t: 0, did: false, ...kept[id] }; ctx.scene.add(now.g);
  }
  const nearest = () => { const h = hero.value, d = WAYS.map((W, i) => [Math.hypot(W[1][0] - h.x, W[1][1] - h.z - 3) + (i === turn ? 6 : 0), i]).sort((x, y) => x[0] - y[0]); return d[0][1]; };
  const api = { send, get now() { return now; } };
  api.tick = t => {
    const dt = Math.min(.1, Math.max(0, t - then)); then = t;
    if (!now) { wait -= dt; if (wait <= 0) { const pick = ids.filter(i => i !== last), w = nearest(); last = pick[Math.floor(Math.random() * pick.length)]; turn = w; send(last, w).catch(e => { console.warn('Swimmer', e.message); now = null; wait = 40; }); } return; }
    if (!now.on) return; const D = SWIMMERS[now.id]; now.t += dt * D.speed / now.len;
    if (now.t >= 1) { ctx.scene.remove(now.g); now = null; wait = 14 + Math.random() * 16; return; }
    const [x, z] = path(now.W, now.t), [x2, z2] = path(now.W, Math.min(1, now.t + .01)), k = Math.min(1, now.t / .14, (1 - now.t) / .14), dive = (1 - k * k * (3 - 2 * k)) * 2.6;   // rises out of the deep, sinks back into it
    now.g.position.set(x, PLAN.water + D.y * D.scale + swell(x, z, t) - dive, z); if (now.t < .985) now.g.rotation.y = Math.atan2(x2 - x, z2 - z);
    if (!now.did && now.t > .42) { now.did = true; now.trick.reset().play(); now.swim.crossFadeTo(now.trick, .4); }
  };
  return api;
}
export { mixers };
