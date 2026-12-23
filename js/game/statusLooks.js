// WHAT A STATUS LOOKS LIKE ON A BODY, every frame: hero, friend, enemies and bosses the same way. Colors: BODY in js/data/statuses.js.
// js/status/bodies.js paints the body, js/status/pieces.js draws flames, bubbles, frost, stars, ice and glass. Switch: `statusLooks`.
import { status, HERO, FRIEND } from '../status/store.js';
import { createBodies } from '../status/bodies.js';
import { createPieces } from '../status/pieces.js';
import { BODY, STATUSES } from '../data/statuses.js';
import { NEW } from '../data/newLooks.js';
import { graphics } from '../graphics/preferences.js';
import { MODELS } from '../models.js';
import { modelOf } from '../enemyPool.js';
import { camera, scene } from '../core.js';
import { coop } from '../coop/state.js';   // CO-OP
import * as THREE from 'three';
import { G, bossScene, flashOn, heroModel, player, stage } from './index.js';

export const bodies = NEW.statusLooks ? createBodies({ flashOf: flashOn }) : null, pieces = NEW.statusLooks ? createPieces(scene) : null;
const FAR = 25, CROWD = 9;   // metres from the camera (the hero stands at 16) after which only the tint is left; more bodies than this draw half of everything
const seen = new WeakMap(), iced = new Map(); let busy = 0, seeds = 0;

// where its head and hands are, found once per body
function partsOf(root) {
  let p = seen.get(root); if (p) return p; p = { head: null, hands: [], at: new THREE.Vector3(), hand: [new THREE.Vector3(), new THREE.Vector3()], seed: (seeds = (seeds + 2.4) % 40) };
  root.traverse(o => { if (!o.isBone) return; const n = o.name.replace(/^mixamorig:?/i, '').toLowerCase(); if (!p.head && (n === 'head' || n === 'mask' || n === 'crown')) p.head = o; if (/^(hand[lr]|(left|right)hand|claw-?1)$/.test(n) && p.hands.length < 2) p.hands.push(o); });
  seen.set(root, p); return p;
}
const place = (o, v) => v.setFromMatrixPosition(o.matrixWorld);
function bodyOf(who) {
  let root, at, yaw, h = 1.8, w = 1, plain = true;
  if (who === HERO) { root = heroModel.body; at = player.position; yaw = player.rotation.y; }
  else if (who === FRIEND) { root = coop.friendBody?.(); if (!root?.parent) return null; at = root.parent.position; yaw = root.parent.rotation.y; }
  else {
    if (who.dying || who.staged || who.entering || who.spawn < .6) return null;
    root = who.g; at = root.position; yaw = root.rotation.y; plain = !who.elite && !who.rare; const m = who.mdl || who.crabMdl;
    h = m ? (MODELS[modelOf(who.type, who.def)]?.height || 1.8) * (m.body.scale.y || 1) : 1.8 * (who.def.size || 1); w = Math.min(1.7, Math.max(.8, (who.def.size || 1) * 1.8 / h));
  }
  if (!root) return null; const p = partsOf(root);
  return { root, plain, x: at.x, y: at.y, z: at.z, yaw, h, w, seed: p.seed, head: p.head && place(p.head, p.at), hands: p.hands.map((o, i) => place(o, p.hand[i])) };
}
// Called once a frame after every body has moved (js/game/start.js)
export function updateStatusLooks(dt) {
  if (!bodies) return; const calm = graphics.reduceFlash, wearing = new Set(); let now = 0;
  pieces.begin(dt, calm); bodies.tick(G.t, calm);
  if (!bossScene.active && !stage.on) for (const who of status.everyone()) {
    if (who.dead) continue; const list = status.list(who).filter(s => s.def.body && s.look); if (!list.length) continue;
    const b = bodyOf(who); if (!b) continue;
    let top = null; for (const s of list) { const L = BODY[s.def.body]; if (L.rim && (!top || L.rank > BODY[top].rank)) top = s.def.body; }
    bodies.wear(b.root, top, b.plain); if (top) wearing.add(b.root);
    if (Math.hypot(b.x - camera.position.x, b.y - camera.position.y, b.z - camera.position.z) > FAR && !who.def?.boss) continue;
    now++; b.few = busy > CROWD && who !== HERO ? .5 : 1; let shell = false;
    for (const s of list) {
      const L = BODY[s.def.body]; b.age = s.age; b.slow = s.n.slow;
      if (L.ice) { pieces.ice(b); iced.set(who, { x: b.x, y: b.y, z: b.z, h: b.h, seed: b.seed, f: G.t }); }
      if (L.shell && !shell) { shell = true; pieces.shell(b, s.def.shell); }
      if (L.pieces) pieces.show(L.pieces, b);
    }
  }
  busy = now;
  for (const [who, b] of iced) if (b.f !== G.t) { iced.delete(who); if (dt > 0) pieces.shatter(b); }
  bodies.keep(wearing); pieces.end();
}
// A body goes back to its own paint at once: before it dies, before it goes back to the pool, before a new run
export const bareBody = e => { status.forget(e); bodies?.wear(e.g, null); };
export function clearStatusLooks() { bodies?.clear(); pieces?.clear(); iced.clear(); }
// Drawn once behind the loading screen (js/game/warmFight.js)
export const statusSamples = () => pieces ? pieces.samples() : [];
export const tryOn = (roots, on) => { if (bodies) for (const r of roots) if (r) bodies.wear(r, on ? 'chill' : null); };
globalThis.tfStatus.looks = { bodies, pieces, STATUSES };
