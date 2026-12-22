// ENEMY SHOTS (looks only): what a ranged enemy's shot looks like, chosen by `shot` on the enemy (js/data/newLooks.js).
// Speed, size of the hit and damage are the same for every shot (js/game/enemySpawn.js fireArrow, updateArrows).
// Shapes and paints are made once and shared by every shot, so a volley costs nothing extra to build.
// Each shot also leaves a trail in the shared particle cloud (js/fire/fireLooks.js KIND).
import * as THREE from 'three';
import { glowMat } from '../core.js';

const shell = (color, opacity) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, opacity, depthWrite: false, toneMapped: false });
const ball = new THREE.SphereGeometry(1, 14, 10), dart = new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2), gem = new THREE.OctahedronGeometry(1);

// the dark line every character has: the same shape, a little bigger, seen from inside
const ink = new THREE.MeshBasicMaterial({ color: '#141038', side: THREE.BackSide, toneMapped: false });

export const SHOTS = {
  // Drowned Gunner: a wobbling ball of sea water with a bright heart
  water: { trail: 'water', rate: 55, size: 1, hit: new THREE.Color(.5, 1.7, 2.4), y: 1.15,
    parts: [[ball, glowMat(.9, 2.2, 2.6), [.15, .15, .15]], [ball, shell([.12, .75, 1.5], .62), [.29, .29, .34]], [ball, ink, [.335, .335, .385]]],
    spin(m, dt) { m.userData.t = (m.userData.t || 0) + dt * 26; const k = .12 * Math.sin(m.userData.t); m.scale.set(1 + k, 1 - k, 1 + k * .5); } },
  // Icicle Lobber: a long icicle, tip first, turning as it flies
  icicle: { trail: 'frost', rate: 45, size: 1, hit: new THREE.Color(1.1, 1.8, 2.5), y: 1.15,
    parts: [[dart, glowMat(1.15, 1.9, 2.5), [.13, .13, .85], [0, 0, .3]], [dart, glowMat(.35, .95, 1.9), [.17, .17, -.3], [0, 0, -.27]], [gem, ink, [.21, .21, .68], [0, 0, .14]]],
    spin(m, dt) { m.rotateZ(dt * 14); } },
  // Roseglass Bow: a cut-glass rose dart, petals swept back
  rose: { trail: 'rose', rate: 45, size: 1, hit: new THREE.Color(2.5, .8, 1.4), y: 1.25,
    parts: [[gem, glowMat(2.7, 1.25, 1.6), [.1, .1, .42], [0, 0, .12]],
      ...[0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return [gem, glowMat(2.3, .32, .85), [.13, .045, .26], [Math.cos(a) * .13, Math.sin(a) * .13, -.16], a]; }), [gem, ink, [.3, .3, .5], [0, 0, 0]]],
    spin(m, dt) { m.rotateZ(dt * 9); } },
};

export function makeShot(id) {
  const m = new THREE.Group();
  for (const [geo, mat, scale, at = [0, 0, 0], turn = 0] of SHOTS[id].parts) {
    const p = new THREE.Mesh(geo, mat); p.scale.set(...scale); p.position.set(...at); p.rotation.z = turn; m.add(p);
  }
  return m;
}
