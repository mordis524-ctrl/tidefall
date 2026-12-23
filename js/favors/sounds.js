// FAVORS, the sounds. All made in code, nothing to load. One table (FAVOR_SOUNDS): name -> a function that plays it.
//   play('crow')   play('lit', { n: 3 })   A real recording can take a name over later: fill FAVOR_FILES { name: 'assets/audio/...' }.
// They go out through the game's one mixer (js/audio.js), so the volume key and the Sound setting count for them too.
import { audioContext, getVolume, mixOut } from '../audio.js';

export const FAVOR_FILES = {};
let c = null, out = null, bus = null, room = null, air = null, T0 = 0; const files = new Map(), recent = new Map();
function wire() {
  bus = c.createGain(); const lim = c.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 6; lim.attack.value = .003; lim.release.value = .16; bus.connect(lim); lim.connect(mixOut());
  room = c.createGain(); const n = Math.ceil(c.sampleRate * 1.5), b = c.createBuffer(2, n, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let low = 0, sum = 0; for (let i = 0; i < n; i++) { const k = i / n; low += (Math.random() * 2 - 1 - low) * (.55 - .45 * k); d[i] = low * Math.exp(-5.5 * k); sum += d[i] * d[i]; } const g = 1 / Math.sqrt(sum); for (let i = 0; i < n; i++) d[i] *= g; }
  const v = c.createConvolver(); v.normalize = false; v.buffer = b; const w = c.createGain(); w.gain.value = .5; room.connect(v); v.connect(w); w.connect(lim);
  air = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
// ---- building blocks. at = seconds from now; every one makes its own little chain and lets go of it. ----
const env = (g, at, a, peak, dur, hold = 0) => { const t = T0 + at; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a); if (hold) g.gain.setValueAtTime(peak, t + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(dur, a + hold + .02)); };
function tone(f, { at = 0, to = null, dur = .3, a = .005, v = .2, type = 'sine', hold = 0, vib = 0, rate = 6, cut = 0, detune = 0 } = {}) {
  const o = c.createOscillator(), g = c.createGain(), t = T0 + at; o.type = type; o.detune.value = detune; if (Array.isArray(f)) f.forEach(([k, x], i) => i ? o.frequency.linearRampToValueAtTime(x, t + k) : o.frequency.setValueAtTime(x, t + k)); else { o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur); }
  if (vib) { const l = c.createOscillator(), m = c.createGain(); l.frequency.value = rate; m.gain.value = vib; l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
  env(g, at, a, v, dur, hold); let last = o; if (cut) { const p = c.createBiquadFilter(); p.type = 'lowpass'; p.frequency.value = cut; o.connect(p); last = p; } last.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .08); return o;
}
function hiss(f, { at = 0, to = null, dur = .3, a = .005, v = .2, q = 1, type = 'bandpass', hold = 0 } = {}) { const s = c.createBufferSource(), p = c.createBiquadFilter(), g = c.createGain(), t = T0 + at; s.buffer = air; s.loop = true; p.type = type; p.Q.value = q; p.frequency.setValueAtTime(f, t); if (to) p.frequency.exponentialRampToValueAtTime(to, t + dur); env(g, at, a, v, dur, hold); s.connect(p); p.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + .08); }
const bell = (f, at, v, dur = 1.4) => { for (const [m, k, d] of [[1, 1, 1], [2.01, .45, .7], [2.76, .32, .5], [5.4, .16, .28]]) tone(f * m, { at, dur: dur * d, v: v * k, a: .002 }); };
const box = (f, at, v = .13) => { tone(f, { at, dur: .9, v, a: .002 }); tone(f * 3.02, { at, dur: .3, v: v * .35, a: .001 }); tone(f * 6.1, { at, dur: .09, v: v * .3, a: .001 }); };        // a music box pin
const thud = (f, at, v, dur = .28) => { tone(f * 2, { at, to: f, dur: .07, v: v * .6, a: .002 }); tone(f, { at, to: f * .55, dur, v }); hiss(300, { at, to: 90, dur: dur * .6, v: v * .5, type: 'lowpass' }); };
// a mouth: a rough voice through two throat tones. Good for roosters and sixty strangers.
function mouth(f, { at = 0, dur = .5, v = .2, f1 = 700, f2 = 1200, a = .03, rough = 0, type = 'sawtooth', hold } = {}) { const o = c.createOscillator(), g = c.createGain(), t = T0 + at; o.type = type; f.forEach(([k, x], i) => i ? o.frequency.linearRampToValueAtTime(x, t + k * dur) : o.frequency.setValueAtTime(x, t)); if (rough) { const l = c.createOscillator(), m = c.createGain(); l.type = 'square'; l.frequency.value = 38; m.gain.value = rough; l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + dur); } env(g, at, a, v, dur, hold ?? dur * .55); for (const [x, q, k] of [[f1, 5, 1], [f2, 7, .7], [2900, 5, .22]]) { const p = c.createBiquadFilter(), w = c.createGain(); p.type = 'bandpass'; p.frequency.value = x; p.Q.value = q; w.gain.value = k * 2; o.connect(p); p.connect(w); w.connect(g); } g.connect(out); o.start(t); o.stop(t + dur + .1); }
const crowd = (f, at, dur, v, f1, f2, n = 7) => { for (let i = 0; i < n; i++) { const k = 1 + (i / (n - 1) - .5) * .5 + (i % 2) * .02, w = (i * .37 % 1) * .06; mouth(f.map(([x, y]) => [x, y * k]), { at: at + w, dur: dur * (.9 + .2 * (i * .61 % 1)), v: v / Math.sqrt(n), f1: f1 * (.92 + .16 * (i * .43 % 1)), f2, a: .04 }); } hiss(1100, { at, dur, v: v * .22, a: .05, q: .6 }); };
// The tune Seventeen hums: ours, in three. The mended one gets the eleventh note wrong, always the same way.
export const TUNE = [0, 4, 7, 9, 7, 4, 5, 9, 12, 11, 7, 4, 2, 5, 4, 0], TUNE_WRONG = 10; const NOTE = s => 523.25 * 2 ** (s / 12);

export const FAVOR_SOUNDS = {
  hush() { hiss(2600, { to: 240, dur: .8, a: .3, v: .09, q: .7 }); tone(82, { dur: .9, a: .35, v: .1 }); },
  pop() { tone(300, { to: 720, dur: .09, v: .12 }); hiss(1800, { dur: .05, v: .06 }); },
  whoosh() { hiss(500, { to: 2400, dur: .3, a: .12, v: .16, q: .9 }); },
  // Good Evening
  seep() { for (let i = 0; i < 5; i++) tone(190 + i * 40, { at: i * .07, to: 420 + i * 60, dur: .11, v: .06 }); hiss(420, { to: 900, dur: .5, a: .2, v: .08 }); },
  evening() { for (const [f, d] of [[98, 0], [98, 9], [147, -6], [233, 4], [277, 0]]) tone(f, { type: 'sawtooth', dur: 1.1, a: .012, v: .085, cut: 1500, detune: d }); tone(1180, { to: 330, dur: .55, v: .05, vib: 30, rate: 9 }); thud(62, 0, .42, .4); hiss(3200, { dur: .12, v: .1, type: 'highpass' }); },
  scamper() { for (let i = 0; i < 11; i++) { hiss(1500 + (i % 2) * 500, { at: .16 + i * .062, dur: .035, v: .085 * (1 - i / 13), q: 2 }); } tone(520, { to: 1250, dur: .16, v: .07, type: 'triangle' }); },
  // Lights On
  lamp() { thud(105, 0, .26, .2); for (const f of [1210, 1890, 2720]) tone(f, { dur: .22, v: .028 }); },
  lit({ n = 0 } = {}) { const f = 392 * 2 ** ([0, 2, 4, 7, 9, 12][n] / 12); hiss(900, { to: 260, dur: .3, a: .02, v: .14, type: 'lowpass' }); bell(f, .02, .1, 1.1); tone(f / 2, { dur: .7, a: .03, v: .08, type: 'triangle' }); },
  fizz() { for (let i = 0; i < 5; i++) hiss(3400, { at: i * .055 + (i % 2) * .02, dur: .03, v: .1 }); tone(300, { at: .28, to: 120, dur: .22, v: .08, type: 'triangle' }); },
  kick() { thud(170, 0, .3, .12); for (const [f, v] of [[640, .13], [1013, .09], [1720, .07], [2590, .04]]) tone(f, { at: .01, dur: .5, v, a: .001 }); },
  allLit() { [392, 494, 587, 784, 988].forEach((f, i) => { tone(f, { at: i * .035, dur: 1.9, a: .05, v: .062, type: 'triangle' }); bell(f * 2, i * .05, .03, 1.4); }); hiss(700, { to: 1900, dur: .8, a: .2, v: .07, q: .6 }); },
  lampOut({ n = 0 } = {}) { hiss(1400, { to: 300, dur: .18, v: .06, type: 'lowpass' }); tone(520 - n * 40, { to: 240, dur: .2, v: .035 }); },
  // The Ninth Prompt
  flap() { for (let i = 0; i < 4; i++) hiss(620, { at: i * .1, to: 240, dur: .08, a: .02, v: .14, q: .8 }); },
  ahem() { mouth([[0, 250], [.4, 205], [1, 190]], { dur: .16, v: .16, f1: 520, f2: 1000, rough: 22 }); mouth([[0, 300], [.5, 260], [1, 200]], { at: .24, dur: .22, v: .19, f1: 620, f2: 1100, rough: 26 }); },
  inhale() { hiss(700, { to: 2700, dur: .5, a: .4, v: .13, q: 1.3 }); },
  crow() { // er-er-er-ERRR… and there it cracks, and falls down the stairs
    mouth([[0, 420], [.6, 520], [1, 480]], { dur: .15, v: .24, f1: 760, f2: 1500 }); mouth([[0, 500], [.7, 600], [1, 560]], { at: .17, dur: .15, v: .26, f1: 800, f2: 1600 });
    mouth([[0, 640], [.25, 900], [.55, 960], [1, 940]], { at: .34, dur: .5, v: .36, f1: 950, f2: 1800 }); mouth([[0, 1500], [.3, 1420], [.31, 760], [1, 700]], { at: .82, dur: .16, v: .3, f1: 1100, f2: 2300, a: .004 });
    [620, 540, 430, 340, 250].forEach((f, i) => mouth([[0, f], [1, f * .86]], { at: .99 + i * .085, dur: .08, v: .24 - i * .03, f1: 720 - i * 50, f2: 1300, rough: 40 })); },
  dawn() { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, { at: i * .05, dur: 2.2, a: .32, v: .07, type: 'triangle' })); tone(65, { dur: 1.4, a: .1, v: .26 }); hiss(500, { to: 5200, dur: 1.2, a: .3, v: .12, q: .5 }); for (let i = 0; i < 7; i++) tone(2700 + (i * 733 % 900), { at: .5 + i * .13 + (i % 3) * .03, to: 3500 + (i * 211 % 600), dur: .06, v: .035 }); },
  // Nobody Misses It
  roll() { for (let i = 0; i < 26; i++) { const k = i / 26, at = 1.25 * (1 - (1 - k) ** 1.35); hiss(2600 + (i % 3) * 300, { at, dur: .018, v: .05 + .05 * k, q: 5 }); } },
  tink() { let at = 0; for (let i = 0; i < 13; i++) { tone(3150 + (i % 2) * 160, { at, dur: .05, v: .085 * (1 - i / 16), a: .001 }); at += .1 * .82 ** i + .012; } },
  blink() { hiss(1900, { dur: .03, v: .1, q: 3 }); tone(150, { to: 90, dur: .07, v: .14 }); },
  clasp() { tone(2100, { dur: .05, v: .11, a: .001 }); tone(3300, { at: .035, dur: .09, v: .09, a: .001 }); thud(210, 0, .12, .08); },
  polish() { hiss(3800, { dur: .1, v: .05 }); hiss(4200, { at: .13, dur: .1, v: .05 }); [1568, 2093, 2637].forEach((f, i) => bell(f, .24 + i * .06, .04, .8)); },
  // Mind the Step
  grind() { hiss(170, { to: 260, dur: .62, a: .12, v: .36, type: 'lowpass' }); for (let i = 0; i < 9; i++) hiss(620, { at: i * .066, dur: .05, v: .08, q: 2 }); tone(46, { dur: .7, a: .2, v: .24 }); },
  heave() { thud(74, 0, .62, .42); hiss(1400, { to: 220, dur: .3, v: .24 }); tone(170, { to: 560, dur: .24, v: .13, type: 'triangle' }); },
  settle() { thud(88, 0, .4, .25); hiss(420, { dur: .2, v: .14, type: 'lowpass' }); },
  bump({ n = 0 } = {}) { thud(130 - n * 8, 0, .24, .16); hiss(900, { dur: .07, v: .08 }); },
  // As Fresh as It Gets
  tip() { for (let i = 0; i < 4; i++) hiss(700 + i * 90, { at: i * .08, dur: .06, v: .12, q: 3 }); tone(1500, { at: .1, to: 260, dur: .78, a: .1, v: .1, vib: 14, rate: 13 }); },
  splat() { thud(58, 0, .62, .4); hiss(1500, { to: 260, dur: .5, v: .42, q: .5 }); hiss(300, { at: .03, to: 1300, dur: .16, v: .2, q: 2 }); for (let i = 0; i < 9; i++) tone(520 + (i * 271 % 700), { at: .1 + i * .045, to: 1100 + (i * 131 % 500), dur: .05, v: .035 }); },
  slap({ n = 0 } = {}) { hiss(1050 + n * 60, { to: 400, dur: .1, v: .26, q: .8 }); thud(150 + n * 12, 0, .2, .09); tone(700, { at: .02, to: 1250, dur: .05, v: .04 }); },
  skid() { tone(880, { to: 540, dur: .42, a: .05, v: .055, vib: 60, rate: 27, type: 'triangle' }); hiss(2100, { to: 900, dur: .5, v: .1 }); },
  squeak() { tone(900, { to: 1500, dur: .09, v: .08, type: 'triangle' }); tone(1350, { at: .1, to: 820, dur: .12, v: .07, type: 'triangle' }); },
  // Nine
  posts() { thud(120, 0, .28, .14); thud(108, .07, .28, .14); thud(126, .14, .28, .14); thud(98, .21, .32, .2); hiss(500, { at: .3, to: 900, dur: .22, v: .07, q: 6 }); },
  count({ n = 1 } = {}) { thud(82 + n * 3, 0, .3 + n * .02, .22); tone(330 * 2 ** ([0, 0, 2, 0, 4, 2, 5, 4, 7][n - 1] / 12), { dur: .5, v: .06, a: .01, type: 'triangle' }); hiss(420, { at: .02, dur: .16, v: .05 + n * .006, q: .7 }); },
  nine() { thud(64, 0, .6, .5); [392, 494, 587, 784].forEach((f, i) => bell(f, i * .03, .11, 2)); crowd([[0, 180], [.2, 260], [1, 210]], .08, 1.2, .34, 720, 1150, 9); },
  ladle() { for (const [f, v] of [[820, .15], [1330, .1], [2210, .07]]) tone(f, { dur: .55, v, a: .001 }); thud(190, 0, .16, .08); },
  wound() { thud(70, 0, .26, .16); tone(220, { to: 300, dur: .2, v: .06, type: 'triangle' }); },
  // Handle, Then Head
  drawer() { hiss(900, { to: 1500, dur: .22, a: .08, v: .12, q: 2 }); thud(240, .2, .16, .07); for (let i = 0; i < 7; i++) tone(1700, { at: .04 + i * .03, dur: .015, v: .05, a: .001 }); },
  tap({ n = 0 } = {}) { const f = NOTE(TUNE[n]); for (const [m, v] of [[2, .15], [5.1, .06], [8.2, .035]]) tone(f * m, { dur: .5, v, a: .001 }); thud(190, 0, .22, .07); hiss(5200, { dur: .05, v: .1, type: 'highpass' }); },
  mended() { [0, 4, 7, 12, 16].forEach((s, i) => bell(NOTE(s), i * .045, .075, 1.5)); tone(131, { dur: .8, a: .02, v: .18, type: 'triangle' }); hiss(2500, { to: 7000, dur: .5, a: .1, v: .07 }); },
  ratchet() { for (let i = 0; i < 9; i++) { tone(1400 + i * 40, { at: i * .045, dur: .014, v: .06, a: .001 }); hiss(2400, { at: i * .045, dur: .015, v: .06, q: 4 }); } },
  note({ n = 0, last: end } = {}) { const f = NOTE(TUNE[n % TUNE.length]); box(f, 0, .16); box(f / 2, .002, .08); if (n % 3 === 0) { tone(f / 4, { dur: .8, a: .01, v: .1, type: 'triangle' }); } if (end) { [0, 4, 7, 12].forEach((s, i) => box(NOTE(s), .1 + i * .09, .1)); } },
  // Not Tonight
  hushSea() { hiss(260, { to: 520, dur: 2.2, a: .9, v: .22, type: 'lowpass' }); tone(55, { dur: 2, a: .6, v: .16 }); },
  oar() { tone(150, { to: 190, dur: .3, a: .06, v: .05, type: 'sawtooth', cut: 700 }); hiss(800, { at: .22, to: 300, dur: .4, a: .06, v: .13 }); },
  snuff() { hiss(2600, { to: 300, dur: .26, a: .01, v: .13 }); tone(660, { to: 330, dur: .5, v: .06 }); },
  stand() { tone(65, { dur: 1.3, a: .02, v: .34 }); [262, 330, 392, 523, 784].forEach((f, i) => tone(f, { at: .04 + i * .05, dur: 1.7, a: .06, v: .07, type: 'triangle' })); hiss(400, { to: 2600, dur: .7, a: .1, v: .15 }); bell(1047, .16, .06, 1.8); },
  // The Haul
  stamp({ n = 0 } = {}) { thud(52 + n * 4, 0, .5 + n * .1, .34); hiss(240, { dur: .22, v: .24, type: 'lowpass' }); hiss(1500, { at: .01, dur: .05, v: .05 }); },
  lean() { crowd([[0, 120], [.18, 210], [.6, 190], [1, 120]], 0, 1, .55, 560, 1000, 11); tone(74, { to: 96, dur: .9, a: .15, v: .14, type: 'sawtooth', cut: 420 }); for (let i = 0; i < 10; i++) hiss(380 + i * 30, { at: .1 + i * .07, dur: .05, v: .1, q: 6 }); },
  taut() { tone(98, { dur: .9, v: .3, vib: 9, rate: 24, type: 'triangle' }); tone(196, { dur: .5, v: .12, vib: 16, rate: 31, type: 'triangle' }); thud(60, 0, .6, .4); hiss(1900, { to: 400, dur: .16, v: .2 }); },
  cheer() { crowd([[0, 200], [.15, 300], [.5, 330], [1, 240]], 0, 1.3, .32, 780, 1300, 9); },
};
// Asked for once: a missing file simply means the sound made in code.
function file(name) { if (!FAVOR_FILES[name]) return null; if (!files.has(name)) { files.set(name, null); fetch(FAVOR_FILES[name]).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => c.decodeAudioData(b)).then(b => files.set(name, b)).catch(() => {}); } return files.get(name); }
function make(name, o) { const g = c.createGain(), e = c.createGain(); g.gain.value = .8 * (o.volume ?? 1); e.gain.value = o.echo ?? .5; g.connect(bus); g.connect(e); e.connect(room); out = g; const f = file(name); if (f) { const s = c.createBufferSource(); s.buffer = f; s.connect(g); s.start(T0); } else FAVOR_SOUNDS[name](o); return [g, e]; }
export function play(name, o = {}) {
  if (!FAVOR_SOUNDS[name]) { console.warn('Favor sound?', name); return; } const now = audioContext(); if (!now || getVolume() <= 0 || !mixOut()) return; if (now !== c) { c = now; wire(); } T0 = c.currentTime + .005; if (T0 - (recent.get(name) ?? -1) < .03) return; recent.set(name, T0); bus.gain.value = getVolume();
  try { const list = make(name, o); setTimeout(() => { for (const g of list) g.disconnect(); }, 6000); } catch (e) { /* sound never stops the game */ }
}
// CHECK: every sound without speakers: { name: { peak, seconds, loud } } (tools/favors/sounds.mjs)
export async function measure(names = Object.keys(FAVOR_SOUNDS)) {
  const res = {}, keep = [c, bus, room, air]; for (const n of names) { const off = new OfflineAudioContext(1, 44100 * 4, 44100); c = off; const all = off.createGain(); all.connect(off.destination); bus = off.createGain(); bus.connect(all); room = off.createGain(); air = off.createBuffer(1, 44100 * 2, 44100); const d = air.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; T0 = 0; let bad = ''; try { make(n, { n: 1 }); } catch (e) { bad = e.message; } const b = (await off.startRendering()).getChannelData(0); let peak = 0, end = 0, sum = 0; for (let i = 0; i < b.length; i++) { const v = Math.abs(b[i]); peak = Math.max(peak, v); sum += v * v; if (v > .004) end = i; } res[n] = { peak: +peak.toFixed(2), seconds: +(end / 44100).toFixed(2), loud: +Math.sqrt(sum / Math.max(1, end)).toFixed(3), ...(bad ? { bad } : {}) }; } [c, bus, room, air] = keep; return res;
}
