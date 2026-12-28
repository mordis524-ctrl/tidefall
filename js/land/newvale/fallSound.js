// THE GROTTO, the sound of its water, made in code like the other quiet sounds (js/audio/ambience.js): a soft rush, and a brighter splashing that only comes out when one stands near. Louder and clearer the closer the hero is, from the side where the water is.
// Numbers: SOUND. It follows the Volume slider. The noise is made behind the loading screen.
import { audioContext, softOut } from '../../audio.js';
import { HITS } from '../../data/land/newvale/grottoCaps.js';

export const SOUND = { full: 5, gone: 85, rush: .34, splash: .30, dull: 500, clear: 4200 };          // meters: full up to the first, nothing from the second. How loud. How muffled far away and close by
const RATE = 32000, [A, B] = HITS.at(-1), X = (A[0] + B[0]) / 2, Z = (A[2] + B[2]) / 2;
function noise(seconds, bubbles) {
  const n = seconds * RATE, over = RATE >> 1, b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: RATE });
  for (let ch = 0; ch < 2; ch++) { const d = new Float32Array(n + over), o = b.getChannelData(ch); let p = 0, q = 0, r = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; p = .996 * p + .03 * w; q = .96 * q + .05 * w; r += (w - r) * .35; d[i] = bubbles ? (w - r) * .10 : p + q + w * .05; }
    if (bubbles) for (let k = seconds * 70; k > 0; k--) { const at = Math.floor(Math.random() * n), f = 500 * 2 ** (Math.random() * 2), long = .012 + Math.random() * .035, len = Math.min(d.length - at, Math.floor(long * 5 * RATE)), v = .04 + .25 * Math.random() ** 3; let ph = 0; for (let i = 0; i < len; i++) { const t = i / RATE; ph += 6.28318 * f * (1 + t * 4) / RATE; d[at + i] += Math.sin(ph) * v * Math.exp(-t / long) * Math.min(1, t / .002); } }
    let sum = 0; for (let i = 0; i < n; i++) { const k = i / over; o[i] = k < 1 ? d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k) : d[i]; sum += o[i] * o[i]; } const g = .25 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) o[i] *= g; }
  return b;
}
export function createFallSound() {
  if (typeof AudioBuffer !== 'function') return { update() {}, level: () => 0 }; const rush = noise(5, false), splash = noise(6, true); let bed = null, tick = 0, level = 0, gone = false;
  const make = (ctx, out) => { const all = ctx.createGain(), pan = ctx.createStereoPanner(), low = ctx.createBiquadFilter(), layer = (buffer, ...F) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = 0; let e = s; for (const [type, f] of F) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = .5; e.connect(n); e = n; } e.connect(g); g.connect(low); s.start(); return g.gain; }; low.type = 'lowpass'; low.frequency.value = SOUND.dull; low.connect(pan); pan.connect(all); all.connect(out); return { all: all.gain, pan: pan.pan, low: low.frequency, rush: layer(rush, ['highpass', 120], ['lowpass', 1800]), splash: layer(splash, ['highpass', 700]) }; };
  const quiet = () => { if (bed) { bed.all.setTargetAtTime(0, audioContext().currentTime, .15); level = 0; } }; addEventListener('tf-leave', () => { gone = true; quiet(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
  return { level: () => level, update(dt, here, hero, cam) { if ((tick -= dt) > 0) return; tick = .12; const ctx = audioContext(), out = softOut(); if (!ctx || !out || gone || document.hidden) return; if (!bed) { if (!here) return; bed = make(ctx, out); }
    const dx = X - hero.x, dz = Z - hero.z, d = Math.hypot(dx, dz), k = here ? Math.max(0, Math.min(1, (SOUND.gone - d) / (SOUND.gone - SOUND.full))) : 0, t = ctx.currentTime, e = cam.matrixWorld.elements; level = k * k; bed.all.setTargetAtTime(1, t, .2); bed.rush.setTargetAtTime(SOUND.rush * level, t, .25); bed.splash.setTargetAtTime(SOUND.splash * level * k * k, t, .25); bed.low.setTargetAtTime(SOUND.dull + (SOUND.clear - SOUND.dull) * k ** 2.5, t, .25); bed.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, (dx * e[0] + dz * e[2]) / Math.max(d, 1) * Math.min(1, d / 8))), t, .15); } };
}
