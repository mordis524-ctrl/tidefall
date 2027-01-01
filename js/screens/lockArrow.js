// THE ARROW over whoever he is locked on to (switch `lockArrow`, the owner, Jan 1, 2027: no more big square, "a little blue arrow above their head"). Small ones, elites, giants and bosses alike. Before: js/screens/lockFrame.js (`&old=lockArrow`).
// One flat picture that always faces the camera, one draw, made behind the loading screen. It hangs over his name or his level, and when a giant's head is out of the picture it stays below the upper edge. js/openCamera/fight.js calls step(). Numbers: ARROW in js/data/newScreens.js.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { ARROW as A } from '../data/newScreens.js';
import { raise } from '../land/lift.js';          // the land is flat for the rules and raised in the picture

function picture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineJoin = 'round';
  const shape = () => { g.beginPath(); g.moveTo(128, 206); g.quadraticCurveTo(118, 200, 62, 112); g.quadraticCurveTo(52, 88, 76, 84); g.quadraticCurveTo(128, 116, 180, 84); g.quadraticCurveTo(204, 88, 194, 112); g.quadraticCurveTo(138, 200, 128, 206); g.closePath(); };
  const glow = g.createRadialGradient(128, 136, 10, 128, 136, 120); glow.addColorStop(0, A.color + 'b0'); glow.addColorStop(.45, A.color + '50'); glow.addColorStop(1, A.color + '00'); g.fillStyle = glow; g.fillRect(0, 0, 256, 256);
  shape(); g.strokeStyle = A.ink; g.lineWidth = 26; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.stroke();
  const fill = g.createLinearGradient(0, 84, 0, 206); fill.addColorStop(0, A.light); fill.addColorStop(.5, A.color); fill.addColorStop(1, A.deep); shape(); g.fillStyle = fill; g.fill();
  return c;
}
export function createLockArrow(scene) {
  const tex = new THREE.CanvasTexture(picture()); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false }), s = new THREE.Sprite(mat), v = new THREE.Vector3();
  s.name = 'lockArrow'; s.center.set(.5, .2); s.renderOrder = 952; s.userData.painted = s.userData.keep = s.userData.company = true; s.position.y = -60; s.frustumCulled = false; scene.add(uiOnly(s));
  let who = null, t = 0, top = 2;
  // over his head, and over whatever is written there. `tall` is in js/data of every creature; names and levels know their own height
  const head = e => { const k = e.g.scale.x, tags = [e.fg?.visible !== false && e.fg?.position.y, e.nameTag?.position.y, e.levelLine?.half > 0 && e.levelLine.tag.position.y].filter(y => y > 0); return Math.max((e.def?.tall || 0) * (e.def?.tall ? k : 0), tags.length ? Math.max(...tags) * k + A.over : 0, e.def?.giant || e.def?.boss ? A.boss : A.least); };
  return {
    sprite: s,
    step(foe, dt, eye) {
      if (foe && document.documentElement.classList.contains('landFilmOn')) { s.position.y = -60; who = null; mat.opacity = 0; return; }          // not in a film
      const now = foe ? head(foe) : top; if (foe && foe !== who) { t = 0; top = now; } who = foe || null; t += dt; mat.opacity += ((foe ? 1 : 0) - mat.opacity) * Math.min(1, dt * 14); if (!foe) { if (mat.opacity < .02) s.position.y = -60; return; }
      top += (now - top) * Math.min(1, dt * 8); const p = foe.g.position, calm = graphics.reduceFlash, half = Math.tan(eye.fov * Math.PI / 360);
      const m = eye.matrixWorldInverse.elements; v.set(p.x, p.y + raise(p.x, p.z) + top, p.z).applyMatrix4(eye.matrixWorldInverse); const deep = Math.max(1, -v.z), size = 2 * deep * half * (foe.def?.giant || foe.def?.boss ? A.bigShare : A.share) * (1 + (calm ? 0 : .9 * Math.max(0, 1 - t / .2)));          // it lands on him quickly, then it hovers
      let y = size * (calm ? .1 : .1 + A.bob * Math.sin(t * A.beat)); if (-v.z > .5) { const k = half * A.edge, most = (-v.z * k - v.y) / Math.max(.2, m[5] + m[6] * k); if (y > most) y = most - (calm ? 0 : size * .1 * Math.sin(t * A.beat)); }          // he is taller than the picture: it stays in it
      s.position.set(p.x, p.y + top + y, p.z); s.scale.setScalar(size);
    },
  };
}
