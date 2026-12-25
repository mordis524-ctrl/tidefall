// WHAT A STATUS LOOKS LIKE ON A BODY, every frame: hero, friend, enemies and bosses the same way. Colors: BODY in js/data/statuses.js.
// js/status/bodies.js paints the body, js/status/pieces.js draws flames, bubbles, frost, stars, ice and glass. Switch: `statusLooks`.
import { status, HERO, FRIEND } from '../status/store.js';
import { createBodies } from '../status/bodies.js';
import { createPieces } from '../status/pieces.js';
import { createShine } from '../status/shineThrough.js';
import { BODY, STATUSES } from '../data/statuses.js';
import { NEW } from '../data/newLooks.js';
import { graphics } from '../graphics/preferences.js';
import { MODELS } from '../models.js';
import { modelOf } from '../enemyPool.js';
import { camera, scene } from '../core.js';
import { groundY } from '../world.js';
import { coop } from '../coop/state.js';   // CO-OP
import { heldPivot } from '../stones/weaponLooks.js';
import * as THREE from 'three';
import { skillWorld, vineHands } from '../fx/skillFx.js';   // SKILLS
import { G, visuals, bossScene, enemies, flashOn, heroMark, heroModel, st, player, stage, tipHeight } from './index.js';

export const bodies = NEW.statusLooks ? createBodies({ flashOf: flashOn }) : null, pieces = NEW.statusLooks ? createPieces(scene) : null, shine = NEW.statusLooks && !NEW.heroMark /* HERO MARK does it for every crowd */ ? createShine([.35, 1.25, 1.3]) : null;
const FAR = 25;   // metres from the camera (the hero stands at 16) after which only the tint is left
const CROWD = { from: 4, full: 10, size: .6 };   // this many bodies with a status and the enemies' pieces start to shrink, from `full` on only the main ones are left; the hero's and a boss's never do
const seen = new WeakMap(), iced = new Map(); let busy = 0, crowd = 0, seeds = 0, hidden = 0;
// how many enemies stand between the hero and the camera
const inFront = () => { const p = player.position; let n = 0; for (const e of enemies) { if (e.dead) continue; const x = e.g.position.x - p.x, z = e.g.position.z - p.z; if (Math.abs(x) < 1.1 && z > -.2 && z < 2.6) n++; } return n; };

// SKILLS: Bone Armor. When the shield comes up a rib cage snaps shut around the body, when it is gone bones burst off. Your friend's the same.
const caged = new Map();   // who -> { left, at, f }
vineHands({ me: () => heroModel.body, friend: () => coop.friend && coop.friendBody?.() });   // Briar Lash cracks out of the hand that threw it
skillWorld({ ground: groundY, foes: () => enemies.filter(e => !e.dead && !e.away && e.spawn >= 1).map(e => ({ x: e.g.position.x, z: e.g.position.z, r: .45 * (e.def?.size || 1) })) });   // Pack Signal: he leaps at the first enemy in his way
function cageOf(who, b, left) {
  let c = caged.get(who); const at = who === HERO ? player : b.root.parent;
  if (!c || left > c.left + 1.5) visuals.play('boneCage', { origin: at.position, actor: at });   // new, or cast again
  if (!c) caged.set(who, c = {}); c.left = left; c.f = G.t; c.at = at;
}

// where its head and hands are, found once per body
function partsOf(root) {
  let p = seen.get(root); if (p) return p; p = { head: null, hands: [], at: new THREE.Vector3(), hand: [new THREE.Vector3(), new THREE.Vector3()], arm: [new THREE.Vector3(), new THREE.Vector3()], blade: [new THREE.Vector3(), new THREE.Vector3()], seed: (seeds = (seeds + 2.4) % 40) };
  root.traverse(o => { if (!o.isBone) return; const n = o.name.replace(/^mixamorig:?/i, '').toLowerCase(); if (!p.head && (n === 'head' || n === 'mask' || n === 'crown')) p.head = o; if (/^(hand[lr]|(left|right)hand|claw-?1)$/.test(n) && p.hands.length < 2) p.hands.push(o); });
  seen.set(root, p); return p;
}
// where the held weapon is: its grip and its tip (measured once per weapon, js/game/heroCombo.js)
function bladeOf(root, [grip, tip]) { const v = heldPivot(root), y = v && tipHeight(v); if (!y) return null; v.localToWorld(grip.set(0, 0, 0)); v.localToWorld(tip.set(0, y, 0)); return [grip, tip]; }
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
  return { root, plain, starsUp: who.def?.starsUp, x: at.x, y: at.y, z: at.z, yaw, h, w, seed: p.seed, head: p.head && place(p.head, p.at), hands: p.hands.map((o, i) => place(o, p.hand[i])), arms: p.hands.map((o, i) => o.parent?.isBone ? place(o.parent, p.arm[i]) : null), weapon: who === HERO || who === FRIEND ? bladeOf(root, p.blade) : null };
}
// Called once a frame after every body has moved (js/game/start.js)
export function updateStatusLooks(dt) {
  if (!bodies) return; const calm = graphics.reduceFlash, wearing = new Set(); let now = 0;
  pieces.begin(dt, calm); bodies.tick(G.t, calm); pieces.keepClear(player.position.x, player.position.y + .95, player.position.z);
  crowd += (Math.min(1, Math.max(0, (busy - CROWD.from) / (CROWD.full - CROWD.from))) - crowd) * Math.min(1, dt * 4);
  const calmNow = !bossScene.active && !stage.on;
  if (calmNow) for (const who of status.everyone()) {
    if (who.dead) continue; const list = status.list(who).filter(s => s.def.body && s.look); if (!list.length) continue;
    const b = bodyOf(who); if (!b) continue;
    let top = null; for (const s of list) { const L = BODY[s.def.body]; if (L.rim && (!top || L.rank > BODY[top].rank)) top = s.def.body; }
    if (who === HERO && heroMark.pile > .35 && top !== 'boneArmor' /* SKILLS: his armor always shows */) top = null;   // HERO MARK: in a pile he keeps his own colors; the row over his bar still says it
    bodies.wear(b.root, top, b.plain); if (top) wearing.add(b.root);
    if (Math.hypot(b.x - camera.position.x, b.y - camera.position.y, b.z - camera.position.z) > FAR && !who.def?.boss) continue;
    const mine = who === HERO, big = mine || who.def?.boss, k = mine ? heroMark.pile * .7 /* HERO MARK: in a pile his own flames and frost don't hide him either */ : big ? 0 : crowd; now++; b.few = 1 - .7 * k; b.size = 1 - (1 - CROWD.size) * k; let shell = false;
    // in a crowd an enemy shows the one that counts most, not three on top of each other
    const main = k > .5 ? list.filter(s => BODY[s.def.body].pieces).sort((a, c) => BODY[c.def.body].rank - BODY[a.def.body].rank)[0] : null;
    for (const s of list) {
      const L = BODY[s.def.body]; b.age = s.age; b.slow = s.n.slow;
      if (L.ice) { pieces.ice(b); iced.set(who, { x: b.x, y: b.y, z: b.z, h: b.h, seed: b.seed, f: G.t }); }
      if (L.cage) cageOf(who, b, s.left);   // SKILLS
      if (L.shell && !shell) { shell = true; pieces.shell(b, s.def.shell); }
      if (L.pieces && (!main || main === s)) pieces.show(L.pieces, b, mine);
    }
  }
  busy = now; if (shine) { hidden += ((crowd > .2 && !st.dead && inFront() >= 1 ? 1 : 0) - hidden) * Math.min(1, dt * 6); shine.show(heroModel.body, bossScene.active || stage.on ? 0 : hidden * .95); }
  for (const [who, b] of iced) if (b.f !== G.t) { iced.delete(who); if (dt > 0) pieces.shatter(b); }
  for (const [who, c] of caged) if (c.f !== G.t && dt > 0) { caged.delete(who); if (calmNow && c.at && !(who === HERO ? st.dead : coop.friend?.dead)) visuals.play('boneBurst', { origin: c.at.position }); }   // SKILLS: broken, or run out
  bodies.keep(wearing); pieces.end();
}
// A body goes back to its own paint at once: before it dies, before it goes back to the pool, before a new run
export const bareBody = e => { status.forget(e); bodies?.wear(e.g, null); };
export function clearStatusLooks() { bodies?.clear(); pieces?.clear(); iced.clear(); caged.clear(); }
// Drawn once behind the loading screen (js/game/warmFight.js)
export const statusSamples = () => pieces ? pieces.samples() : [];
export const tryOn = (roots, on) => { shine?.show(heroModel.body, on ? 1 : 0); if (bodies) for (const r of roots) if (r) bodies.wear(r, on ? 'chill' : null); };
globalThis.tfStatus.looks = { bodies, pieces, shine, STATUSES };
