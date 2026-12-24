// WORDS OVER HEADS in the Tower: what somebody calls out in the middle of things. say(text, () => [x, y, z] in the world, { life, big, small, back, ink }) -> { stop() }
import * as THREE from 'three';
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/tower.css', import.meta.url).href;
export function createWords({ top = 8 } = {}) {     // top = how far up a word may be pushed by another one (the Big Ring: not over the health bar)
  document.head.append(css); const box = document.createElement('div'); box.id = 'towerWords'; document.body.append(box); const live = [], v = new THREE.Vector3();
  const drop = w => { w.el.remove(); const i = live.indexOf(w); if (i >= 0) live.splice(i, 1); };
  function say(text, at, { life = 1.8, big = false, small = false, back, ink, key } = {}) {
    if (key) for (const w of [...live]) if (w.key === key) drop(w); const el = document.createElement('div'); el.className = 'tWord' + (big ? ' big' : '') + (small ? ' small' : ''); el.textContent = text; if (back) el.style.background = back; if (ink) el.style.color = ink; box.append(el);
    const w = { el, at, t: 0, life, key, stop: () => { w.life = Math.min(w.life, w.t + .2); } }; live.push(w); return w;
  }
  return { say, box, clear() { while (live.length) drop(live[0]); },
    frame(cam, dt) { const up = typeof top === 'function' ? top() : top, W = innerWidth, H = innerHeight, used = []; for (const w of [...live]) { w.t += dt; if (w.t > w.life + .2) { drop(w); continue; } const [x, y, z] = w.at(); v.set(x, y, z).project(cam); const on = w.t < w.life && v.z < 1; w.el.classList.toggle('on', on); w.w ||= w.el.offsetWidth; w.h ||= w.el.offsetHeight;
      let X = Math.max(8, Math.min(W - w.w - 8, (v.x + 1) / 2 * W - w.w / 2)), Y = Math.max(up > 8 ? up : 70, Math.min(H - w.h - 90, (1 - v.y) / 2 * H - w.h - 12)); for (const [a, b, c, d] of used) if (X < a + c && X + w.w > a && Y < b + d && Y + w.h > b) Y = b - w.h - 6 < up && up > 8 ? b + d + 6 : Math.max(8, b - w.h - 6); used.push([X, Y, w.w, w.h]);
      const pop = Math.min(1, w.t / .16); w.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) scale(${(.6 + .4 * pop * (1 + .25 * Math.sin(pop * Math.PI))).toFixed(3)})`; } } };
}
