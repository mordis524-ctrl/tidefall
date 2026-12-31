// THE SOUL BOARD, its sounds, all made in code, nothing to download. Every soul has a note of its own, and two who work together make a chord.
//   const s = createSounds({ context: () => ctx, out: () => node, volume: () => 0..1 })     in the game: audioContext, mixOut and getVolume of js/audio.js
const SCALE = [0, 2, 4, 7, 9], D3 = 146.83, hz = n => D3 * 2 ** (n / 12);
export const noteOf = i => SCALE[i * 3 % 5] + 12 * [1, 1, 2, 1, 2, 0, 1][i % 7];
export function createSounds({ context, out, volume = () => 1 }) {
  let c = null, dry, wet, hiss, gap = {};
  function ready() {
    const now = context(); if (!now || volume() <= 0) return false; if (c === now) { dry.gain.value = volume() * 1.7; return now.state !== 'suspended' || now.resume() && true; } c = now;
    const room = c.createConvolver(), n = c.sampleRate * 3.2 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let low = 0; for (let i = 0; i < n; i++) { const t = i / n; low += ((Math.random() * 2 - 1) - low) * (.55 - .42 * t); d[i] = low * (1 - t) ** 2.6 * (i < 900 ? i / 900 : 1); } } room.buffer = b;          // a wide, dark, wet room
    const lid = c.createDynamicsCompressor(); lid.threshold.value = -12; lid.ratio.value = 4; dry = c.createGain(); dry.gain.value = volume() * 1.7; wet = c.createGain(); wet.gain.value = .85; dry.connect(lid); wet.connect(room); room.connect(dry); lid.connect(out() || c.destination);
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const h = hiss.getChannelData(0); for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1; return true;
  }
  const env = (t, a, peak, dur) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); return g; };
  const send = (g, echo, pan = 0) => { let e = g; if (pan) { e = c.createStereoPanner(); e.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(e); } e.connect(dry); if (echo) { const w = c.createGain(); w.gain.value = echo; e.connect(w); w.connect(wet); } };
  const tone = (f, { at = 0, dur = .5, a = .005, peak = .1, type = 'sine', to, echo = .5, pan, det = 0 } = {}) => { const t = c.currentTime + at, o = c.createOscillator(), g = env(t, a, peak, dur); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * .8); o.detune.value = det; o.connect(g); send(g, echo, pan); o.start(t); o.stop(t + dur + .05); };
  const air = ({ at = 0, dur = .5, a = .02, peak = .1, type = 'bandpass', f = 1000, to, q = .8, echo = .4, pan } = {}) => { const t = c.currentTime + at, s = c.createBufferSource(), l = c.createBiquadFilter(), g = env(t, a, peak, dur); s.buffer = hiss; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + dur); s.connect(l); l.connect(g); send(g, echo, pan); s.start(t, Math.random()); s.stop(t + dur + .05); };
  // a struck glass bowl on water: a clear note, softer notes over it that die sooner
  const bowl = (n, { at = 0, peak = .1, long = 2.4, pan } = {}) => { const f = hz(n); tone(f, { at, dur: long, a: .006, peak, echo: .7, pan }); tone(f * 2.004, { at, dur: long * .55, a: .004, peak: peak * .34, echo: .7, pan }); tone(f * 4.16, { at, dur: long * .2, a: .002, peak: peak * .13, echo: .5, pan }); };
  const swell = (ns, { at = 0, dur = 3, peak = .05 } = {}) => { for (const n of ns) for (const d of [-7, 6]) tone(hz(n), { at, dur, a: dur * .35, peak: peak / ns.length ** .5, type: 'triangle', det: d, echo: .6, pan: d / 14 }); };
  const plop = (at, k = 1, pan) => { tone(330 * k, { at, dur: .16, a: .002, peak: .24, to: 1150 * k, echo: .8, pan }); tone(190 * k, { at: at + .03, dur: .22, a: .003, peak: .13, to: 420 * k, echo: .6, pan }); air({ at, dur: .10, a: .001, peak: .07, f: 3200, echo: .5, pan }); };
  const table = {
    move: ({ n, pan }) => bowl(n, { peak: .055, long: 1.5, pan }), spot: ({ n }) => { bowl(n + 12, { peak: .022, long: .5 }); }, no: () => { tone(150, { dur: .2, a: .004, peak: .12, to: 118, echo: .2 }); tone(100, { dur: .24, a: .004, peak: .10, echo: .2 }); },
    open: ({ n }) => { air({ dur: 1.1, a: .3, peak: .05, type: 'lowpass', f: 300, to: 1300, echo: .7 }); bowl(n - 12, { peak: .07 }); bowl(n - 5, { peak: .035, at: .08 }); }, back: ({ n }) => { air({ dur: .8, a: .1, peak: .04, type: 'lowpass', f: 1200, to: 260 }); bowl(n - 12, { peak: .04, long: 1.2 }); },
    take: ({ n, m, fused }) => { air({ dur: .5, a: .02, peak: .13, type: 'lowpass', f: 500, to: 2600, echo: .5 }); tone(82, { dur: .5, a: .004, peak: .26, to: 58 }); bowl(n, { peak: .09 }); if (m != null) bowl(m, { peak: .07, at: .09 }); if (fused) { bowl(n + 12, { peak: .05, at: .26, long: 3 }); bowl(m + 12, { peak: .05, at: .36, long: 3 }); swell([n - 12, m - 12], { at: .05, dur: 3.2, peak: .07 }); } }, down: ({ n }) => { air({ dur: .5, a: .01, peak: .08, type: 'lowpass', f: 1500, to: 200 }); bowl(n - 12, { peak: .04, long: .9 }); },
    // a memory: it is lifted, it falls, the person hears it
    lift: ({ k, of }) => { bowl(12 + SCALE[Math.min(4, k)] + 12, { peak: .05, long: .9 }); air({ dur: .35, a: .1, peak: .025, f: 2500, to: 5000 }); void of; },
    drop: ({ k }) => plop(0, 1 + k * .16), 
    memory: ({ n, level }) => { tone(73.4, { dur: 1.3, a: .006, peak: .30, to: 55, echo: .3 }); air({ dur: 1.6, a: .05, peak: .10, type: 'lowpass', f: 500, to: 3400, echo: .8 }); air({ at: .5, dur: 1.8, a: .2, peak: .05, type: 'lowpass', f: 3000, to: 300, echo: .8 });
      const b = n % 12, chord = level === 1 ? [b, b + 7] : level === 2 ? [b, b + 7, b + 16] : [b, b + 7, b + 12, b + 16, b + 19]; chord.forEach((x, i) => bowl(x + 12, { at: .06 + i * .085, peak: .085, long: 2.6 + level * .5, pan: (i - 1.5) * .22 })); swell(chord.slice(0, 3), { at: .05, dur: 2.4 + level * .7, peak: .05 + level * .02 });
      if (level === 3) { [24, 28, 31, 36, 31, 36, 40].forEach((x, i) => bowl(b + x, { at: .75 + i * .095, peak: .036, long: 1.7, pan: Math.sin(i * 2) * .6 })); tone(hz(b - 12), { at: .1, dur: 4, a: .5, peak: .11, type: 'triangle' }); } },
    // out again: the drops leave the water, one note higher each
    out: ({ n, k }) => { air({ dur: .7, a: .12, peak: .07, type: 'lowpass', f: 400, to: 2600, echo: .7 }); for (let i = 0; i < Math.min(4, k); i++) plop(i * .12, 1.3 + i * .14); [0, 4, 7].forEach((x, i) => bowl(n % 12 + 24 - x, { at: .5 + i * .1, peak: .04, long: 1.4 })); },
    // a soul joins: the night holds its breath, a star falls, the water takes it, the flame is there
    hold: () => { swell([-12, -5], { dur: 3, peak: .10 }); air({ dur: 2.2, a: 1.4, peak: .03, type: 'lowpass', f: 180, to: 500 }); },
    fall: ({ pan }) => { air({ dur: 1.25, a: .95, peak: .34, f: 5200, to: 700, q: 1.6, echo: .8, pan }); tone(2100, { dur: 1.2, a: .8, peak: .06, to: 480, echo: .9, pan }); },
    light: ({ n, m, pan }) => { tone(64, { dur: 1.6, a: .004, peak: .5, to: 34, echo: .3 }); tone(130, { dur: .4, a: .002, peak: .24, to: 60, echo: .3 }); plop(.01, .8, pan); air({ dur: 1.5, a: .01, peak: .22, type: 'lowpass', f: 5200, to: 300, echo: .8, pan }); air({ at: .12, dur: 1.6, a: .3, peak: .10, type: 'lowpass', f: 400, to: 2400, echo: .6, pan });
      const b = n % 12; [b, b + 7, b + 12, b + 16, b + 19, b + 24].forEach((x, i) => bowl(x + 12, { at: .14 + i * .11, peak: .075, long: 3.2, pan: (pan || 0) * .5 + (i - 2.5) * .14 })); swell([b - 12, b, b + 7], { at: .1, dur: 4.4, peak: .12 }); if (m != null) { bowl(m + 12, { at: 1.55, peak: .08, long: 3 }); bowl(m + 24, { at: 1.68, peak: .045, long: 3 }); } },
    thread: ({ m }) => { [0, 1, 2, 3, 4].forEach(i => tone(hz(m + 12 + SCALE[i]), { at: i * .10, dur: .35, a: .005, peak: .022, type: 'triangle', echo: .9 })); },
  };
  return { play(name, o = {}) { try { if (!ready()) return; const t = c.currentTime; if (t - (gap[name] ?? -9) < .04) return; gap[name] = t; table[name]?.(o); } catch { /* a sound never breaks the board */ } }, ready };
}
