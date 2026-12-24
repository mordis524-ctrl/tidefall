// The sounds of the Dandledown, made in code: the wind on the hills, the hum that comes out of the hollow, and small notes for the finds.
// They go through the same way as Bellwake's birds (softOut in js/audio.js), so the Volume slider holds.
import { audioContext, softOut } from '../../audio.js';

export function note(f, { dur = .6, peak = .12, type = 'sine', delay = 0, slide = 1, soft = .012 } = {}) {
  const ctx = audioContext(), out = softOut(); if (!ctx || !out) return; const t = ctx.currentTime + delay;
  for (const [k, p] of [[1, peak], [2.01, peak * .28], [3.02, peak * .10]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f * k, t); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * k * slide, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + dur / k ** .4); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05); }
}
export function puff({ dur = .5, peak = .12, from = 900, to = 300, delay = 0 } = {}) {
  const ctx = audioContext(), out = softOut(); if (!ctx || !out) return; const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise(ctx); s.loop = true; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .05);
}
let buf = null; function noise(ctx) { if (buf?.sampleRate === ctx.sampleRate) return buf; const n = ctx.sampleRate * 3; buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return buf; }
// two beds that never stop: wind (stronger the higher you stand) and the hum (louder the closer you come)
export function createBeds() {
  let on = null, t = 0;
  function start(ctx, out) {
    const w = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), wind = ctx.createGain(); w.buffer = noise(ctx); w.loop = true; lp.type = 'lowpass'; lp.frequency.value = 520; hp.type = 'highpass'; hp.frequency.value = 90; wind.gain.value = 0; w.connect(lp).connect(hp).connect(wind).connect(out); w.start();
    const v = ctx.createBufferSource(), vf = ctx.createBiquadFilter(), water = ctx.createGain(); v.buffer = noise(ctx); v.loop = true; vf.type = 'bandpass'; vf.frequency.value = 1500; vf.Q.value = .45; water.gain.value = 0; v.connect(vf).connect(water).connect(out); v.start(0, 1);
    const hum = ctx.createGain(); hum.gain.value = 0; hum.connect(out); const parts = [[110, .5], [164.8, .32], [220.6, .22], [329.9, .10], [554, .045]].map(([f, a], i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = f; g.gain.value = a; o.connect(g).connect(hum); o.start(); return g; });
    on = { ctx, out, lp, wind, water, hum, parts };
  }
  return { update(dt, high, close, wet = 0) {
    const ctx = audioContext(), out = softOut(); if (!ctx || !out) return; if (!on || on.ctx !== ctx) start(ctx, out); t += dt;
    const gust = .55 + .45 * Math.sin(t * .23) * Math.sin(t * .37 + 1), now = ctx.currentTime; on.wind.gain.setTargetAtTime((.035 + .06 * high) * gust, now, .5); on.lp.frequency.setTargetAtTime(330 + 420 * gust * (.5 + high), now, .5);
    on.water.gain.setTargetAtTime(.11 * wet * wet * (.9 + .1 * Math.sin(t * 3)), now, .4); on.hum.gain.setTargetAtTime(.16 * close * close, now, .4); on.parts.forEach((g, i) => g.gain.setTargetAtTime([.5, .32, .22, .10, .045][i] * (.65 + .35 * Math.sin(t * (.5 + i * .21) + i * 2)), now, .2));
  }, quiet() { if (on) { on.wind.gain.setTargetAtTime(0, on.ctx.currentTime, .2); on.hum.gain.setTargetAtTime(0, on.ctx.currentTime, .2); } } };
}
