// NEW SCREENS: the sign on whoever he is locked on to: four sea green corners around the whole enemy, a boss too. One flat picture that always
// faces the camera, one draw, made behind the loading screen. js/openCamera/fight.js calls step(). Numbers: LOCK in js/data/newScreens.js.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { graphics } from '../graphics/preferences.js';
import { LOCK as L } from '../data/newScreens.js';

function picture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  for (const [color, w] of [[L.ink, 26], [L.color, 13], ['#ffffff', 4]]) for (let i = 0; i < 4; i++) {
    g.save(); g.translate(128, 128); g.rotate(i * Math.PI / 2); g.strokeStyle = color; g.lineWidth = w; g.globalAlpha = color === '#ffffff' ? .8 : 1;
    g.beginPath(); g.moveTo(-108, -58); g.lineTo(-108, -92); g.quadraticCurveTo(-108, -108, -92, -108); g.lineTo(-58, -108); g.stroke(); g.restore();
  }
  return c;
}
export function createLockFrame(scene) {
  const tex = new THREE.CanvasTexture(picture()); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false }), s = new THREE.Sprite(mat);
  s.name = 'lockFrame'; s.renderOrder = 952; s.userData.painted = s.userData.keep = s.userData.company = true; s.position.y = -60; s.frustumCulled = false; scene.add(uiOnly(s));
  let who = null, t = 0, high = 2, wide = 2;
  return {
    sprite: s,
    step(foe, dt, eye) {
      if (foe && foe !== who) { t = 0; high = Math.max(L.least, Math.min(L.most, foe.def?.tall ? foe.def.tall * foe.g.scale.x : foe.fg?.position.y || 2)) * L.k; wide = high * L.share + (foe.def?.size || 1) * .3; }
      who = foe || null; t += dt; mat.opacity += ((foe ? 1 : 0) - mat.opacity) * Math.min(1, dt * 14);
      if (!foe) { if (mat.opacity < .02) s.position.y = -60; return; }
      const p = foe.g.position, d = Math.hypot(p.x - eye.position.x, p.z - eye.position.z), least = d * Math.tan(eye.fov * Math.PI / 360) * 2 * L.screen;
      const calm = graphics.reduceFlash, k = Math.max(1, least / high) * (1 + (calm ? 0 : .55 * Math.max(0, 1 - t / .18) + L.pulse * Math.sin(t * 5)));          // it closes in on him quickly, then breathes
      s.position.set(p.x, high * .5, p.z); s.scale.set(wide * k, high * k, 1);
    },
  };
}
