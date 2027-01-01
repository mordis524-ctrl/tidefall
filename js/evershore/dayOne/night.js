// EVENING AND NIGHT ON THE ISLAND (switch `threeDays`): the light goes from the day it always has there to a sunset and to the night of the village (DAY in js/data/land/hoist/look.js).
//   night.want = 0 day | 1 sunset | 2 night     night.pace = seconds for one of them     night.set(v) at once     night.frame(dt)     night.fire = how high the fire's light is, 0..1
import * as THREE from 'three';
import { sun, hemi } from '../../core.js';
import { DAY } from '../../data/land/hoist/look.js';
const HOURS = [18.7, 21.4], BRIGHT = [1.02, 1.16], DOME = ['top', 'mid', 'low', 'rose', 'warm', 'veil'], CLOUD = ['haze', 'rose', 'shade', 'lit', 'warm'], SEA = ['deep', 'body', 'near', 'light', 'foam', 'sky', 'high', 'sunC'];
export function createNight({ scene, air, sea, root, fireAt }) {
  const mix = (h, f) => { const i = DAY.findLastIndex(d => d.h <= h), a = DAY[i], b = DAY[i + 1] || a, k = a === b ? 0 : (h - a.h) / (b.h - a.h); return typeof f(a) === 'number' ? f(a) + (f(b) - f(a)) * k : new THREE.Color(f(a)).lerp(new THREE.Color(f(b)), k); };
  const lamp = new THREE.PointLight('#ff9a4a', .001, 11, 1.5); lamp.position.set(...fireAt); root.add(lamp); let sets = null, level = 0, shown = -1, t = 0;          // the lamp is there from the first picture on, or every paint would be built again
  function learn() {
    const S = sea ? SEA.filter(k => sea[k]?.value?.isColor) : [], now = { sun: sun.color.clone(), sunK: sun.intensity, sky: hemi.color.clone(), ground: hemi.groundColor.clone(), fill: hemi.intensity, fog: scene.fog?.color.clone(), dome: DOME.map(k => air.dome[k].value.clone()), clouds: CLOUD.map(k => air.clouds[k].value.clone()), sea: S.map(k => sea[k].value.clone()), murk: sea?.murk?.value || 0, S };
    sets = [now, ...HOURS.map((h, n) => { const tint = mix(h, d => d.sea[0]).multiplyScalar(mix(h, d => d.sea[1])); return { sun: mix(h, d => d.sun[0]), sunK: now.sunK * mix(h, d => d.sun[1]) / 2.6 * BRIGHT[n], sky: mix(h, d => d.sky), ground: mix(h, d => d.ground), fill: now.fill * mix(h, d => d.fill) / 1.18 * BRIGHT[n], fog: mix(h, d => d.fog), dome: DOME.map((_, i) => mix(h, d => d.dome[i])), clouds: CLOUD.map((_, i) => mix(h, d => d.clouds[i])), sea: now.sea.map(c => c.clone().multiply(tint)), murk: n ? 1 : .5 }; })];
  }
  const me = {
    want: 0, pace: 9, fire: 0, lamp, home: fireAt, dim: 1, get level() { return level; }, set(v) { me.want = level = v; },
    frame(dt) {
      t += dt; if (!sets) learn(); const step = dt / me.pace; level += Math.max(-step, Math.min(step, me.want - level)); const beat = .88 + .10 * Math.sin(t * 9.1) + .06 * Math.sin(t * 14.7); lamp.intensity = Math.max(.001, me.fire * Math.min(1, level) * 26 * me.dim * beat);
      if (Math.abs(level - shown) < 1e-4) return; shown = level; const n = Math.min(1, Math.floor(level)), u = level - n, k = u * u * (3 - 2 * u), A = sets[n], B = sets[n + 1], c = (to, a, b) => to.lerpColors(a, b, k), v = (a, b) => a + (b - a) * k;
      c(sun.color, A.sun, B.sun); sun.intensity = v(A.sunK, B.sunK); c(hemi.color, A.sky, B.sky); c(hemi.groundColor, A.ground, B.ground); hemi.intensity = v(A.fill, B.fill); if (scene.fog) c(scene.fog.color, A.fog, B.fog);
      DOME.forEach((n, i) => c(air.dome[n].value, A.dome[i], B.dome[i])); CLOUD.forEach((n, i) => c(air.clouds[n].value, A.clouds[i], B.clouds[i])); sets[0].S.forEach((n, i) => c(sea[n].value, A.sea[i], B.sea[i])); if (sea?.murk) sea.murk.value = v(A.murk, B.murk);
    },
  }; return me;
}
