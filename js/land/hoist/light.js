// HOIST, the light of the day: sun, sky, clouds, sea, windows and glass floats all follow one clock (js/town/clock.js). Colors: DAY in js/data/land/hoist/look.js.
import * as THREE from 'three';
import { sun, hemi } from '../../core.js';
import { DAY } from '../../data/land/hoist/look.js';
const lerp = (a, b, k) => a + (b - a) * k;
const KEYS = DAY.map(d => ({ ...d, sunC: new THREE.Color(d.sun[0]), skyC: new THREE.Color(d.sky), groundC: new THREE.Color(d.ground), domeC: d.dome.map(c => new THREE.Color(c)), cloudC: d.clouds.map(c => new THREE.Color(c)), seaC: new THREE.Color(d.sea[0]), fogC: new THREE.Color(d.fog), leafC: new THREE.Color(d.leaf || '#ffffff') }));
export function createLight({ scene, air, sea, leaves, night }) {
  const D = ['top', 'mid', 'low', 'rose', 'warm', 'veil'].map(k => air.dome[k].value), C = ['haze', 'rose', 'shade', 'lit', 'warm'].map(k => air.clouds[k].value), S = sea ? ['deep', 'body', 'near', 'light', 'foam', 'sky', 'high', 'sunC'].map(k => ({ u: sea[k].value, was: sea[k].value.clone() })) : [], tint = new THREE.Color(); let dark = -1;
  return { get night() { return Math.max(0, dark); }, set(h) {
    h = ((h % 24) + 24) % 24; let i = KEYS.findLastIndex(k => k.h <= h); const a = KEYS[i], b = KEYS[(i + 1) % KEYS.length], end = i + 1 < KEYS.length ? b.h : 24, k = (h - a.h) / (end - a.h);
    sun.color.lerpColors(a.sunC, b.sunC, k); sun.intensity = lerp(a.sun[1], b.sun[1], k); hemi.color.lerpColors(a.skyC, b.skyC, k); hemi.groundColor.lerpColors(a.groundC, b.groundC, k); hemi.intensity = lerp(a.fill, b.fill, k); D.forEach((c, n) => c.lerpColors(a.domeC[n], b.domeC[n], k)); C.forEach((c, n) => c.lerpColors(a.cloudC[n], b.cloudC[n], k)); if (scene.fog) scene.fog.color.lerpColors(a.fogC, b.fogC, k);
    tint.lerpColors(a.seaC, b.seaC, k); const m = lerp(a.sea[1], b.sea[1], k); for (const { u, was } of S) u.copy(was).multiply(tint).multiplyScalar(m); leaves?.lerpColors(a.leafC, b.leafC, k); const n = lerp(a.night, b.night, k); if (Math.abs(n - dark) > .002) { dark = n; night(n); }
  } };
}
