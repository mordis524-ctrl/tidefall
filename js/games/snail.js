// THE RETIRED SNAIL: the best thing on Merry's shelf (js/games/house.js). Follows the hero everywhere, at the speed of a snail.
// Left far behind, he turns up a little way off a moment later. Nobody has ever seen how.
import * as THREE from 'three';
import { loadPiece } from '../kit/stairwater.js';
const SPEED = .42, STOP = 1.7, LOST = 26, SIZE = 2.3;
export function createSnail({ scene, player, owns, near }) {
  let root = null, asked = false, body = null, clock = 0, gone = 0;
  async function fetchHim() { asked = true; try { const p = await loadPiece('merry_house'), o = p.make().getObjectByName('snail_3'); o.position.set(0, 0, 0); o.scale.setScalar(1); const box = new THREE.Box3().setFromObject(o); body = new THREE.Group(); o.position.y = -box.min.y; body.add(o); body.scale.setScalar(SIZE); root = new THREE.Group(); root.name = 'retiredSnail'; root.add(body); root.visible = false; scene.add(root); o.traverse(q => { if (/^wings/.test(q.name)) q.visible = false; }); } catch { asked = false; } }
  return { update(dt) {
    if (!owns()) { if (root) root.visible = false; return; } if (!asked) fetchHim(); if (!root) return;
    const p = player.position, dx = p.x - root.position.x, dz = p.z - root.position.z, d = Math.hypot(dx, dz); clock += dt;
    if (!root.visible || d > LOST) { gone += dt; if (gone > 2.5) { const s = near(p.x, p.z); if (s) { root.position.set(s[0], 0, s[1]); root.visible = true; gone = 0; } } return; }
    gone = 0; const go = d > STOP, a = Math.atan2(dx, dz) + Math.PI, turn = Math.atan2(Math.sin(a - root.rotation.y), Math.cos(a - root.rotation.y));
    if (go) { root.position.x += dx / d * SPEED * dt; root.position.z += dz / d * SPEED * dt; root.rotation.y += turn * Math.min(1, dt * 1.2); }
    const w = Math.sin(clock * (go ? 5 : 1.4)); body.scale.set(SIZE, SIZE * (1 + .03 * w), SIZE * (1 + (go ? .09 : .02) * w));
  } };
}
