// THE SOUL FIGHT, one more soul flame: a spark of his own soul that floats in the middle of the arena once the crabs are beaten. He walks into it and can hold one more from then on.
// Whoever leaves it there gets it anyway, after a moment it comes to him. Numbers: GIFT in js/data/soulDemo.js. One small picture and one glow, both drawn behind the loading screen.
import * as THREE from 'three';
import { GIFT as K, ORDER, WORDS } from '../data/soulDemo.js';
import { FLAME } from './flameShape.js';

function picture() {
  const w = 128, h = 192, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), p = new Path2D(FLAME.path); g.scale(w / FLAME.w, h / FLAME.h);
  const body = g.createLinearGradient(0, 0, 0, FLAME.h); body.addColorStop(0, '#ffffff'); body.addColorStop(.55, '#cddcff'); body.addColorStop(1, '#7f97d8'); g.fillStyle = body; g.fill(p);
  g.clip(p); const heart = g.createRadialGradient(32, 70, 2, 32, 66, 30); heart.addColorStop(0, '#ffffff'); heart.addColorStop(.5, '#ffffffaa'); heart.addColorStop(1, '#ffffff00'); g.fillStyle = heart; g.fillRect(0, 0, FLAME.w, FLAME.h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function createGift(D) {
  const { P, bits, game } = D, glow = D.looks.sprite('glow', K.color), body = new THREE.Sprite(new THREE.SpriteMaterial({ map: picture(), transparent: true, depthWrite: false, toneMapped: false, fog: false }));
  body.renderOrder = ORDER.effect + 1; body.frustumCulled = false; body.userData.painted = body.userData.keep = body.userData.company = true; body.raycast = () => {}; body.position.y = -60; D.scene.add(body);
  let on = false, had = false, t = 0, x = 0, z = 0; const away = () => { on = false; body.visible = glow.visible = false; body.position.y = glow.position.y = -60; };
  return {
    get on() { return on; }, get had() { return had; },
    come() { on = had = true; t = 0; [x, z] = K.at; body.visible = glow.visible = true; game.sfx('comboReady', { volume: .6 }); },
    step(dt) {
      if (!on) return; t += dt; const dx = P.x - x, dz = P.z - z, d = Math.hypot(dx, dz) || 1; if (t > K.wait) { const go = Math.min(d, K.pull * dt); x += dx / d * go; z += dz / d * go; }
      const born = Math.min(1, t / .5), k = born * (2 - born), y = K.high + .10 * Math.sin(t * 2.1), lick = 1 + .05 * Math.sin(t * 9) + .03 * Math.sin(t * 15.3); body.position.set(x, y, z); body.scale.set(K.size * .667 * k * (2 - lick), K.size * k * lick, 1); glow.position.set(x, y - .1, z); glow.scale.setScalar(K.size * 2.1 * k * (1 + .06 * Math.sin(t * 5))); glow.material.opacity = .55;
      if (Math.random() < dt * 9) bits.spray('wisp', x, y, z, 1, ['#ffffff', K.color], { speed: .5, up: 1.1, size: .10, life: .9, pull: -.4 });
      if (d < K.near && t > .5) { away(); bits.spray('wisp', P.x, 1.1, P.z, 22, ['#ffffff', K.color], { speed: 3.4, up: 3, size: .16, life: .8, pull: 1 }); if (D.hero.marks.grow()) { D.hud.grew(); game.banner(WORDS.more.replace('{n}', D.hero.marks.most), '', 2.2); } game.sfx('ultGather', { volume: .5 }); }
    },
    clear() { away(); had = false; t = 0; },
  };
}
