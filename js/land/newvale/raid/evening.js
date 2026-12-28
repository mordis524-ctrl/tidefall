// THE EVENING OF THE ATTACK. gloom.js sets the light of the land anew in every picture; this file then leans it over toward the village's own evening (DAY in js/data/land/hoist/look.js), so the two never fight.
//   evening.want = 0 | 1      evening.frame(dt) after gloom.frame      evening.level = how far it is
import * as THREE from 'three';
import { sun, hemi } from '../../../core.js';
import { DAY } from '../../../data/land/hoist/look.js';
import { DUSK } from '../../../data/land/newvale/raid.js';
export function createEvening({ scene, air, sea }) {
  const at = n => { const i = DAY.findLastIndex(d => d.h <= DUSK.h), a = DAY[i], b = DAY[i + 1] || a, k = b === a ? 0 : (DUSK.h - a.h) / (b.h - a.h); return n(a, b, k); }, mixC = f => at((a, b, k) => new THREE.Color(f(a)).lerp(new THREE.Color(f(b)), k)), mixN = f => at((a, b, k) => f(a) + (f(b) - f(a)) * k);
  const D = ['top', 'mid', 'low', 'rose', 'warm', 'veil'].map((k, i) => [air.dome[k].value, mixC(d => d.dome[i])]), C = ['haze', 'rose', 'shade', 'lit', 'warm'].map((k, i) => [air.clouds[k].value, mixC(d => d.clouds[i])]), seaC = mixC(d => d.sea[0]).multiplyScalar(mixN(d => d.sea[1]));
  const S = sea ? ['deep', 'body', 'near', 'light', 'foam', 'sky', 'high', 'sunC'].filter(k => sea[k]).map(k => ({ u: sea[k].value, was: sea[k].value.clone(), to: sea[k].value.clone().multiply(seaC) })) : [], N = { sun: mixC(d => d.sun[0]), sunK: mixN(d => d.sun[1]) / 2.6 * DUSK.light, sky: mixC(d => d.sky), ground: mixC(d => d.ground), fill: mixN(d => d.fill) / 1.18 * DUSK.light, fog: mixC(d => d.fog) }; let set = -1;
  const me = { want: 0, level: 0, frame(dt) {
    const step = dt / DUSK.seconds; me.level += Math.max(-step, Math.min(step, me.want - me.level)); const l = me.level, k = l * l * (3 - 2 * l); if (!k && set <= 0) return;
    sun.color.lerp(N.sun, k); sun.intensity *= 1 + (N.sunK - 1) * k; hemi.color.lerp(N.sky, k); hemi.groundColor.lerp(N.ground, k); hemi.intensity *= 1 + (N.fill - 1) * k; for (const [u, c] of D) u.lerp(c, k); for (const [u, c] of C) u.lerp(c, k); if (scene.fog) scene.fog.color.lerp(N.fog, k); if (set !== k && sea?.murk) sea.murk.value = k; if (set !== k) for (const s of S) s.u.lerpColors(s.was, s.to, k); set = k;
  } }; return me;
}
