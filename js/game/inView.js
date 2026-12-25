// WHAT A HERO CAN SEE: no enemy starts an attack from outside the picture of the hero it goes for, and an enemy must have had its
// weapon up for a moment before any blow lands (switch `fairFights`, numbers in js/data/bossFair.js).
import { camera } from '../core.js';
import { NEW } from '../data/newLooks.js';
import { FAIR } from '../data/bossFair.js';
import { groundY } from '../world.js';
import * as THREE from 'three';
import { coop } from '../coop/state.js';   // CO-OP
import { G, player } from './index.js';

const p = new THREE.Vector3(), EDGE = .96;
const inside = (cam, x, y, z) => { p.set(x, y, z).project(cam); return p.z < 1 && Math.abs(p.x) < EDGE && Math.abs(p.y) < EDGE; };
// Is this spot (or something `tall` meters high standing on it) in our own picture?
export function onScreen(x, z, tall = 1) { camera.updateMatrixWorld(); const y = groundY(x, z); return inside(camera, x, y + .3, z) || inside(camera, x, y + tall, z); }
// CO-OP: the friend's picture, worked out from where they stand: the normal zoom on a normal wide screen.
const other = new THREE.PerspectiveCamera(camera.fov, 16 / 9, .1, 200);
function friendSees(at, x, z, tall) { other.position.set(at.x, 12.5, at.z + 9.5); other.lookAt(at.x, 1, at.z); other.updateMatrixWorld(); const y = groundY(x, z); return inside(other, x, y + .3, z) || inside(other, x, y + tall, z); }
// Can the hero this enemy goes for see it? e.mt = the minion it is after: minions don't mind.
export function seenBy(e) {
  const { x, z } = e.g.position, tall = e.def?.boss ? 3.5 : 1.4 * (e.def?.size || 1);
  if (e.prey && coop.friend) return friendSees(coop.friend.at, x, z, tall);
  return onScreen(x, z, tall);
}
// Every frame, before its brain: how long its weapon has been up. ready(e) = the blow may land, start(e) = it may start one.
export const FAIR_FIGHTS = !!NEW.fairFights;
export function windUp(e, d, dt) {
  if (!FAIR_FIGHTS) return;
  const lead = Math.max(Math.max(0, d - e.def.reach) / (e.spd || 1), e.atk);   // seconds until the blow could land: the last .36 s show it (js/enemyMotion.js)
  e.up = e.stun > 0 || lead > FAIR.windup ? 0 : (e.up || 0) + dt;
}
export const ready = e => !FAIR_FIGHTS || (e.up || 0) >= FAIR.windup - .02;
export const mayStart = e => !FAIR_FIGHTS || !!G.open/* OPENCAM: from all sides, with a mark on the edge */ || !!e.mt || seenBy(e);
