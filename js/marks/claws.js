// THE RED CLAW (the owner, Dec 27): a small mark over every monster that attacks as soon as it sees you. Peaceful ones have none, neither do those who lie in hiding
// until they jump out,
// nor those far below you, who leave you alone. It goes out when the fight begins. Only from about as close as a level is shown, never through a hill (js/marks/sight.js).
//   const claws = createClaws({ G, scene, camera, player, enemies, raise });   claws.update(dt)
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { createSight } from './sight.js';
export const CLAW = { most: 14, size: .40, least: .027, over: .42, below: 4, color: '#ff4a38', ink: '#2a0a18', ease: 7, ambush: 1.5 /* seconds it shows over somebody who jumps out of hiding */ };
function picture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.lineJoin = 'round';
  const cut = (x, bend) => { g.beginPath(); g.moveTo(x + 20, 12); g.quadraticCurveTo(x + 14 + bend, 58, x - 20, 116); g.quadraticCurveTo(x - 10 + bend, 54, x + 4, 15); g.closePath(); };
  for (const [w, col] of [[15, CLAW.ink], [0, CLAW.color]]) for (const x of [32, 66, 98]) { cut(x, 4); if (w) { g.lineWidth = w; g.strokeStyle = col; g.stroke(); } g.fillStyle = col; g.fill(); }
  g.globalAlpha = .55; g.fillStyle = '#ffd0b8'; for (const x of [32, 66, 98]) { g.beginPath(); g.moveTo(x + 15, 18); g.quadraticCurveTo(x + 9, 48, x - 4, 76); g.quadraticCurveTo(x + 2, 46, x + 9, 19); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function createClaws({ G, scene, camera, player, enemies, raise }) {
  const map = picture(), pool = [], sight = createSight({ G, camera, player, raise });
  for (let i = 0; i < CLAW.most; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, opacity: .01 })); s.renderOrder = 16; s.userData.painted = s.userData.noOutline = s.userData.rareFx = true; s.position.y = -60; scene.add(uiOnly(s)); pool.push(s); }
  return {
    update(dt, level) {
      let n = 0; const hide = G.film || document.body.classList.contains('led');
      if (!hide) for (const e of enemies) {
        if (n >= CLAW.most) break; if (e.dead || !e.g || e.def?.boss || e.valeThink) continue; const q = e.claw ??= { g: e.g, k: 0, tag: { plain: true, position: { y: 0 } }, jump: 0 };
        // whoever lay in hiding shows it in the moment he jumps out: the claw pops up big over him and goes again
        if (e.lurks) { if (e.calm) q.hid = true; else if (q.hid) { q.hid = false; q.jump = CLAW.ambush; q.k = 1; } } if (q.jump > 0) q.jump = Math.max(0, q.jump - dt);
        const angry = q.jump > .25 || e.calm && !e.peace && !e.lurks && (e.def.level || 1) > level - CLAW.below; if (!angry && q.k < .02) continue;
        const plain = !(e.elite || e.rare), high = plain ? sight.over(e) : (e.def.tall || 1.8) * e.g.scale.x + CLAW.over + .95; q.tag.position.y = high; q.k += ((angry ? 1 : 0) - q.k) * Math.min(1, dt * CLAW.ease); const seen = (q.jump > 0 ? 1 : sight.of(q, q.tag, false, dt)) * q.k; if (seen < .02) continue;
        const s = pool[n++], p = e.g.position, d = Math.hypot(camera.position.x - p.x, camera.position.z - p.z), u = 1 - q.jump / CLAW.ambush, z = Math.max(CLAW.size, d * CLAW.least) * (q.jump > 0 ? 1 + 1.3 * Math.max(0, 1 - Math.abs(u - .12) / .28) : 1), half = plain ? G.levels?.half(e) || 0 : 0;
        s.position.set(p.x, p.y + high, p.z); s.scale.set(z, z, 1); s.center.set(half ? .5 - half / z - .42 : .5, .5); s.material.opacity = seen;          // LEVELS: to the right of the number
      }
      for (let i = n; i < pool.length; i++) if (pool[i].position.y > -50) pool[i].position.y = -60;
    },
  };
}
