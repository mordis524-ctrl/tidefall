// The light changes a little with the place: deeper and greener under the tall dandelions, a held breath on the bare hill, everywhere else the clear morning.
// Numbers: MOODS in js/data/land/bloomColors.js. sun, sky = how strong, tint = laid over the sun's color, fog = the color of the air.
import * as THREE from 'three';
import { hemi, sun } from '../../core.js';
import { MOODS } from '../../data/land/bloomColors.js';
export function createMood({ land, scene }) {
  let was = null; const now = { sun: 1, sky: 1, tint: new THREE.Color('#ffffff'), fog: null }, goal = new THREE.Color(), C = Object.fromEntries(Object.entries(MOODS).map(([k, m]) => [k, { ...m, tint: new THREE.Color(m.tint), fog: new THREE.Color(m.fog) }]));
  return { update(dt, t, p) {
    if (!was) { was = { sun: sun.intensity, sky: hemi.intensity, color: sun.color.clone() }; now.fog = scene.fog ? scene.fog.color.clone() : null; }
    const m = C[land.paintAt(p.x, p.z)] || C.open, k = now.set ? 1 - Math.exp(-dt * .9) : 1; now.set = true;
    now.sun += (m.sun - now.sun) * k; now.sky += (m.sky - now.sky) * k; now.tint.lerp(m.tint, k); if (now.fog) { now.fog.lerp(m.fog, k); scene.fog.color.copy(now.fog); }
    sun.intensity = was.sun * now.sun; hemi.intensity = was.sky * now.sky; sun.color.copy(goal.copy(was.color).multiply(now.tint));
  } };
}
