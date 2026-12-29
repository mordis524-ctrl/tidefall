// THE GROTTO, the sound of its water, made in code like the other quiet sounds (js/audio/ambience.js): a deep steady rush, and a hiss of spray that only comes out when one stands near (fallNoise.js). Louder and clearer the closer the hero is, from the side where the water is.
// The two loops have lengths that hardly ever meet, so nothing repeats. Numbers: SOUND. It follows the Volume slider. The noise is made behind the loading screen.
import { audioContext, softOut } from '../../audio.js';
import { RATE, fallNoise } from './fallNoise.js';
import { HITS } from '../../data/land/newvale/grottoCaps.js';

export const SOUND = { full: 5, gone: 85, rush: .34, splash: .30, dull: 500, clear: 4200 };          // meters: full up to the first, nothing from the second. How loud. How muffled far away and close by
const [A, B] = HITS.at(-1), X = (A[0] + B[0]) / 2, Z = (A[2] + B[2]) / 2;
function noise(seconds, spray) { const [l, r] = fallNoise(seconds, spray), b = new AudioBuffer({ length: l.length, numberOfChannels: 2, sampleRate: RATE }); b.copyToChannel(l, 0); b.copyToChannel(r, 1); return b; }
export function createFallSound() {
  if (typeof AudioBuffer !== 'function') return { update() {}, level: () => 0 }; const rush = noise(7.3, false), splash = noise(9.1, true); let bed = null, tick = 0, level = 0, gone = false;
  const make = (ctx, out) => { const all = ctx.createGain(), pan = ctx.createStereoPanner(), low = ctx.createBiquadFilter(), layer = (buffer, ...F) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer; s.loop = true; g.gain.value = 0; let e = s; for (const [type, f] of F) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = .5; e.connect(n); e = n; } e.connect(g); g.connect(low); s.start(); return g.gain; }; low.type = 'lowpass'; low.frequency.value = SOUND.dull; low.connect(pan); pan.connect(all); all.connect(out); return { all: all.gain, pan: pan.pan, low: low.frequency, rush: layer(rush, ['highpass', 120], ['lowpass', 2600]), splash: layer(splash, ['highpass', 700]) }; };
  const quiet = () => { if (bed) { bed.all.setTargetAtTime(0, audioContext().currentTime, .15); level = 0; } }; addEventListener('tf-leave', () => { gone = true; quiet(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
  return { level: () => level, update(dt, here, hero, cam) { if ((tick -= dt) > 0) return; tick = .12; const ctx = audioContext(), out = softOut(); if (!ctx || !out || gone || document.hidden) return; if (!bed) { if (!here) return; bed = make(ctx, out); }
    const dx = X - hero.x, dz = Z - hero.z, d = Math.hypot(dx, dz), k = here ? Math.max(0, Math.min(1, (SOUND.gone - d) / (SOUND.gone - SOUND.full))) : 0, t = ctx.currentTime, e = cam.matrixWorld.elements; level = k * k; bed.all.setTargetAtTime(1, t, .2); bed.rush.setTargetAtTime(SOUND.rush * level, t, .25); bed.splash.setTargetAtTime(SOUND.splash * level * k * k, t, .25); bed.low.setTargetAtTime(SOUND.dull + (SOUND.clear - SOUND.dull) * k ** 2.5, t, .25); bed.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, (dx * e[0] + dz * e[2]) / Math.max(d, 1) * Math.min(1, d / 8))), t, .15); } };
}
