// THE HOUR OF THE CRAB FIGHT (switch `rockCrab`): from the dark before sunrise to the morning. The hours and their colors are the village's (DAY in js/data/land/hoist/look.js).
//   light.set({ h, bright }) at once      light.to({ h, bright }, seconds)      light.frame(dt)      light.fire = how high the camp fire shines, 0..1
import * as THREE from 'three';
import { sun, hemi } from '../../core.js'; import { DAY } from '../../data/land/hoist/look.js';
const DOME = ['top', 'mid', 'low', 'rose', 'warm', 'veil'], CLOUD = ['haze', 'rose', 'shade', 'lit', 'warm'], SEA = ['deep', 'body', 'near', 'light', 'foam', 'sky', 'high', 'sunC'];
export function createLight({ scene, air, sea, root, fireAt }) {
  const lamp = new THREE.PointLight('#ff9a4a', .001, 12, 1.5); lamp.position.set(...fireAt); root.add(lamp);          // there from the first picture on, or every paint would be built again
  let was = null, now = { h: 9, bright: 1 }, from = null, goal = null, t = 0, long = 1, shown = '', clock = 0; const a = new THREE.Color(), tint = new THREE.Color();
  const learn = () => { const S = sea ? SEA.filter(k => sea[k]?.value?.isColor) : []; was = { sunK: sun.intensity, fill: hemi.intensity, S, sea: S.map(k => sea[k].value.clone()), murk: sea?.murk?.value || 0 }; };
  function paint({ h, bright }) {
    const i = Math.max(0, DAY.findLastIndex(d => d.h <= h)), A = DAY[i], B = DAY[i + 1] || A, k = A === B ? 0 : (h - A.h) / (B.h - A.h), num = f => f(A) + (f(B) - f(A)) * k, col = (to, f) => to.set(f(A)).lerp(a.set(f(B)), k);
    col(sun.color, d => d.sun[0]); sun.intensity = was.sunK * num(d => d.sun[1]) / 2.6 * bright; col(hemi.color, d => d.sky); col(hemi.groundColor, d => d.ground); hemi.intensity = was.fill * num(d => d.fill) / 1.18 * bright; if (scene.fog) col(scene.fog.color, d => d.fog);
    DOME.forEach((n, j) => col(air.dome[n].value, d => d.dome[j])); CLOUD.forEach((n, j) => col(air.clouds[n].value, d => d.clouds[j])); col(tint, d => d.sea[0]).multiplyScalar(num(d => d.sea[1])); was.S.forEach((n, j) => sea[n].value.copy(was.sea[j]).multiply(tint)); if (sea?.murk) sea.murk.value = num(d => d.night);
  }
  return {
    fire: 1, get h() { return now.h; }, set(o) { now = { ...o }; goal = null; }, to(o, s) { from = { ...now }; goal = o; t = 0; long = s; },
    frame(dt) {
      if (!was) learn(); clock += dt; if (goal) { t += dt; const k = Math.min(1, t / long); now = { h: from.h + (goal.h - from.h) * k, bright: from.bright + (goal.bright - from.bright) * k }; if (k >= 1) goal = null; }
      const dark = Math.max(0, Math.min(1, (7 - now.h) / 1.4)); lamp.intensity = Math.max(.001, this.fire * dark * 24 * (.88 + .10 * Math.sin(clock * 9.1) + .06 * Math.sin(clock * 14.7)));
      const id = now.h.toFixed(3) + now.bright.toFixed(3); if (id !== shown) { shown = id; paint(now); }
    },
  };
}
