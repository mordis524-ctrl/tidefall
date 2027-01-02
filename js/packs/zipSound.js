// The noise of a zipper, made in code, nothing to load. zip('open' | 'shut', seconds, loud 0 .. 1, deep = 1 or less for a bigger, lower zipper)
// Every tooth is a tiny hard click, so the noise gets higher the faster the slider runs. It goes out through the game's one mixer (js/audio.js): the Volume slider counts for it.
import { audioContext, softOut } from '../audio.js';
export const pullEase = x => x * x * (3 - 2 * x);          // the slider starts slow, runs, and stops slow, also in js/packs/buttonHouses.js
const made = new Map();
export function zipSamples(way, seconds, rate) {
  const open = way === 'open', n = Math.ceil((seconds + .25) * rate), d = new Float32Array(n); let seed = open ? 7 : 11; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const CLICKS = Math.round(seconds * 105); let x = 0, was = 0;
  for (let k = 0; k < CLICKS; k++) {
    const want = (k + .5 + (r() - .5) * .25) / CLICKS; while (pullEase(x) < want && x < 1) x += .0005; const t = x * seconds, run = Math.min(1, 6 * x * (1 - x) / 1.5), high = (open ? .74 + .55 * x : 1.24 - .5 * x) * (.72 + .36 * run), at = Math.floor(t * rate), loud = (.3 + .7 * run) * (.75 + .5 * r());
    const f1 = 2350 * high * (.95 + .1 * r()), f2 = 4700 * high * (.95 + .1 * r()), L = Math.floor(.011 * rate); let low = 0;
    for (let i = 0; i < L && at + i < n; i++) { const s = i / rate, hiss = r() * 2 - 1; low += (hiss - low) * .55; d[at + i] += loud * (Math.sin(6.283 * f1 * s) * .34 * Math.exp(-s * 620) + Math.sin(6.283 * f2 * s) * .2 * Math.exp(-s * 900) + low * .42 * Math.exp(-s * 480)); } was = t;
  }
  let a = 0, b = 0; for (let i = 0; i < n; i++) { const s = i / rate / seconds; if (s < 1) { const h = r() * 2 - 1, run = 4 * s * (1 - s); a += (h - a) * .5; b += (a - b) * .12; d[i] += (a - b) * .05 * run; } }          // cloth rubbing along
  const end = Math.floor((was + .012) * rate), body = open ? 420 : 260; for (let i = 0; i < .12 * rate && end + i < n; i++) { const s = i / rate; d[end + i] += Math.sin(6.283 * body * s) * .34 * Math.exp(-s * 45) + (r() * 2 - 1) * .22 * Math.exp(-s * 240); }          // the slider hits its stop
  let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) d[i] *= .8 / top; return d;
}
export function zip(way, seconds, loud = 1, deep = 1) {
  const c = audioContext(), to = softOut(); if (!c || !to || loud < .02) return; seconds = +(seconds * deep).toFixed(2); const key = way + seconds; let b = made.get(key); if (!b) { const s = zipSamples(way, seconds, c.sampleRate); b = c.createBuffer(1, s.length, c.sampleRate); b.copyToChannel(s, 0); made.set(key, b); }
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = deep; g.gain.value = .55 * loud; s.connect(g); g.connect(to); s.start();
}
