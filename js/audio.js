// Sound effects. Every sound can be made in code with Web Audio (SOUNDS below); a sound listed in js/data/sounds.js with
// a recording plays that instead, and falls back to the code sound when the file is missing.
// Call sfx('name') anywhere. Sounds are throttled so big fights don't turn into noise.
// Volume steps: 1 -> .5 -> 0 (muted), saved in localStorage 'tf_vol'.
//
//   small sounds:  sound -> master -> shared compressor -> speakers
//   big sounds:    sound -> loud   -> a limiter that only stops clipping -> speakers     (big: true in js/data/sounds.js)
//   echo:          a share of any sound -> the room -> speakers, past the shared compressor
//   duck:          the music (js/music.js listens with onDuck) and the small sounds step back for a big moment
import { orrenSounds } from './audio/orrenSounds.js'; import { orrenNewSounds } from './audio/orrenNewSounds.js';
import { butterflySounds } from './audio/butterflySounds.js';   // FLUTTER
import { wanderSounds } from './audio/wanderSounds.js';   // PEACE
import { DUCK, ECHO, SOUNDS_DATA } from './data/sounds.js';

let ctx = null, noiseBuf = null, bus = null, out = null;   // bus = { master, loud, room, dip }; out = where the sound being made goes
let when = 0, test = false;                                 // only for renderSound: a later start, and no speakers
let vol = 1;
try { const v = parseFloat(localStorage.getItem('tf_vol')); if (!isNaN(v)) vol = v; } catch (e) { /* storage blocked */ }

// The echo of a big stone room: a few early knocks off the walls, then noise that fades and gets darker.
function roomSound(c) {
  const n = Math.ceil(c.sampleRate * ECHO.seconds), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let low = 0, sum = 0;
    for (let i = 0; i < n; i++) {
      const k = i / n; low += ((Math.random() * 2 - 1) - low) * Math.max(.04, .75 * Math.exp(-ECHO.dark * k * 2));
      d[i] = low * Math.exp(-5.2 * k) * Math.min(1, i / (c.sampleRate * .012));
    }
    ECHO.early.forEach((s, j) => { d[Math.floor((s + ch * .0045) * c.sampleRate)] += .5 / (j + 1); });
    for (let i = 0; i < n; i++) sum += d[i] * d[i];
    const g = 1 / Math.sqrt(sum); for (let i = 0; i < n; i++) d[i] *= g;   // the same loudness however long it rings
  }
  return b;
}
function wire(c) {
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
  const limit = c.createDynamicsCompressor(); limit.threshold.value = -5; limit.knee.value = 2; limit.ratio.value = 20; limit.attack.value = .001; limit.release.value = .12;
  const trim = c.createGain(); trim.gain.value = .72;   // a compressor turns everything up a little by itself; this takes it back
  const master = c.createGain(), dip = c.createGain(), loud = c.createGain(), room = c.createConvolver(), wet = c.createGain();
  master.gain.value = loud.gain.value = vol * .55; wet.gain.value = ECHO.level;
  room.normalize = false; room.buffer = roomSound(c);
  const all = c.createGain(); all.connect(c.destination);   // everything the player hears passes here once (mixOut: music, voices, the boss video)
  master.connect(dip); dip.connect(comp); comp.connect(all);
  loud.connect(limit); room.connect(wet); wet.connect(limit); limit.connect(trim); trim.connect(all);
  return { master, dip, loud, room, limit, all };
}
function hiss(c) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = probe || new AC(); probe = null; if (ctx.state === 'suspended') ctx.resume(); bus = wire(ctx); noiseBuf = hiss(ctx); if (!recorded.size && !early) loadRecordings(ctx);
}
// Before the first click: is sound allowed already (he came from another place in the game)? Then it is switched on right here.
// `audioContext()` stays empty until sound can really be heard, because many places read it as "there is sound".
let probe = null, early = false, asked = null;
export function soundAllowed() {
  return asked ??= new Promise(done => {
    const AC = window.AudioContext || window.webkitAudioContext; if (ctx || !AC) { done(true); return; }
    try { probe = new AC(); } catch { done(true); return; }
    const p = probe, end = () => { if (!ctx && p.state === 'running') init(); dispatchEvent(new Event('tf-volume')); done(!!ctx || p.state === 'running'); };
    if (p.state === 'running') end(); else { p.onstatechange = () => { if (!ctx && p.state === 'running') init(); }; setTimeout(end, 350); }
  });
}
// The recordings (under 1 MB in all) come while the game loads, so the first sound after the first click is already the right one.
export function fetchSounds() { const AC = window.OfflineAudioContext; if (ctx || early || !AC) return; early = true; loadRecordings(new AC(1, 1, 44100), 'low'); }
// THE HUSH: all sound in the world goes away. quietWorld([[seconds from now, level 0 to 1], ...]): everything (music, voices, sounds) fades to
// that level there. quietWorld(null) = sound is back at once. It always comes back by itself after the last entry says 1.
export function quietWorld(steps) {
  if (!ctx || !bus?.all) return; const g = bus.all.gain, t = ctx.currentTime; g.cancelScheduledValues(t); if (!steps) { g.setTargetAtTime(1, t, .05); return; }
  g.setValueAtTime(g.value, t); for (const [at, level] of steps) g.setTargetAtTime(level, t + Math.max(0, at), level > .5 ? .008 : .09);
}
function setLevel() { if (bus) bus.master.gain.value = bus.loud.gain.value = vol * .55; }

// ---- recordings ----
// Only entries marked `here` are ever asked for. Loaded once, after the first click, in the background.
const recorded = new Map();   // name -> [AudioBuffer]
function loadRecordings(c, priority) {
  recorded.clear(); const all = [];
  for (const [name, s] of Object.entries(SOUNDS_DATA)) if (s.here) for (const f of s.files) {
    all.push(fetch(f, { priority }).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => c.decodeAudioData(b))
      .then(b => { if (s.free) starts.set(b, startOf(b)); if (!recorded.has(name)) recorded.set(name, []); recorded.get(name).push(b); })
      .catch(() => { /* missing or broken file: the code sound plays */ }));
  }
  return all;
}
// FREESOUNDS: some browsers put a moment of silence in front of an MP3, so each file is played from where its sound begins. Never the same take twice in a row
const starts = new WeakMap(), lastTake = {}, crowds = {};
function startOf(b) { const d = b.getChannelData(0); let top = 0; for (let i = 0; i < d.length; i++) top = Math.max(top, Math.abs(d[i])); let i = 0; while (i < d.length && Math.abs(d[i]) < top * .02) i++; return Math.max(0, i / b.sampleRate - .001); }
function playFree(name, list, s, more) {
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === lastTake[name]) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length; lastTake[name] = i;
  const src = ctx.createBufferSource(); src.buffer = list[i]; src.playbackRate.value = vary(1, s.pitch) * (more?.pitch ?? 1); src.connect(out); src.start(ctx.currentTime + when, starts.get(list[i]) || 0);
}
// 'hitNew|hit' = the new sound if it is there, else the old one
const pickName = name => { const i = name.indexOf('|'); return i < 0 ? name : recorded.get(name.slice(0, i))?.length ? name.slice(0, i) : name.slice(i + 1); };
function crowded(s, now) { if (!s?.crowd) return false; const [id, most, within] = s.crowd, L = crowds[id] = (crowds[id] || []).filter(t => now - t < within); if (L.length >= most) return true; L.push(now); return false; }
function playRecording(list, s) {
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = list[Math.floor(Math.random() * list.length)];
  src.playbackRate.value = vary(1, s.pitch ?? 0); g.gain.value = 1; src.connect(g); g.connect(out); src.start(ctx.currentTime + when);
}
// Where one sound goes: its own volume, the small or the loud way, and its share of echo.
function pathFor(s, seconds) {
  if (!s || (!s.big && !s.echo && !s.pan && (s.volume ?? 1) === 1)) return bus.master;
  const g = ctx.createGain(); g.gain.value = s.volume ?? 1;
  if (s.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = s.pan; g.connect(p); p.connect(s.big ? bus.loud : bus.master); } else g.connect(s.big ? bus.loud : bus.master);   // pan: -1 = left, 1 = right
  if (s.echo) { const e = ctx.createGain(); e.gain.value = s.echo * vol * .55; g.connect(e); e.connect(bus.room); }
  if (!test) setTimeout(() => { try { g.disconnect(); } catch (e) { /* already gone */ } }, (seconds + 1.5) * 1000);
  return g;
}

// ---- stepping back for a big moment ----
const listeners = [];
// js/music.js: called with the number of seconds to stay down.
export function onDuck(f) { listeners.push(f); }
function dipOthers() {
  const t = ctx.currentTime + when, p = bus.dip.gain; p.cancelScheduledValues(t);
  p.setTargetAtTime(DUCK.others, t, DUCK.down); p.setTargetAtTime(1, t + DUCK.othersFor, DUCK.up);
}
// Music and small sounds step back for `seconds`. Sounds with a `duck` do this by themselves.
export function duckFor(seconds) { if (!ctx || vol <= 0) return; if (!test) for (const f of listeners) f(seconds); dipOthers(); }

// Browsers only allow sound after the player clicks or presses a key.
for (const t of ['pointerdown', 'pointerup', 'keydown', 'tf-begin']) addEventListener(t, init);   // tf-begin: the click on the loading screen (js/ui/loading.js)

// ---- building blocks ----
function env(g, t, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function tone({ type = 'sine', f = 440, f2 = null, dur = .2, a = .005, peak = .3, delay = 0, detune = 0 }) {
  const t = ctx.currentTime + when + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, a, peak, dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05);
}
// The noise is one second long; long: true lets it run on for a rumble or a tail.
function noise({ long = false, dur = .2, a = .005, peak = .3, delay = 0, type = 'bandpass', f = 1000, f2 = null, q = 1 }) {
  const t = ctx.currentTime + when + delay;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = long;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain(); env(g, t, a, peak, dur);
  s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t, Math.random() * .5); s.stop(t + dur + .05);
}
const vary = (x, amt = .08) => x * (1 + (Math.random() * 2 - 1) * amt);
// a deep blow that falls in pitch, and the sharp first moment on top of it
const boom = (f, f2, dur, peak, delay = 0) => { tone({ f: f * 1.9, f2: f, dur: .07, a: .002, peak: peak * .5, delay }); tone({ f, f2, dur, a: .004, peak, delay }); };
const crack = (peak, f, delay = 0) => { noise({ dur: .045, a: .001, peak, type: 'highpass', f, delay }); noise({ dur: .11, a: .001, peak: peak * .6, f: f * .5, f2: f * .2, q: .6, delay }); };

// ---- the sounds ----
function chime(rank) {
  [523,659,784,1047,1319,1568,2093].slice(0,rank+2).forEach((f,i)=>
    tone({f,dur:.24+rank*.05,delay:i*.053,peak:.085/(1+i*.3)}));
}
let evoStep = 0;   // evolveTick climbs one semitone per flip
const SOUNDS = {
  ribbon(){tone({f:610,f2:340,dur:.07,peak:.065});noise({dur:.045,f:1200,peak:.045});},
  cardTick(){tone({f:930,f2:740,dur:.045,peak:.042});},
  fan(){noise({f:530,f2:3150,dur:.38,a:.08,peak:.13});noise({delay:.1,f:2000,f2:600,dur:.32,peak:.075});},
  turn(){noise({f:900,f2:4200,dur:.14,peak:.11});tone({f:290,f2:160,dur:.1,peak:.07,delay:.12});},
  creak(){[0,.07,.12,.16].forEach((delay,i)=>tone({type:'triangle',f:122+i*18,f2:186+i*12,delay,dur:.16,peak:.07}));noise({f:370,dur:.27,peak:.1});},
  sparkles(){[1568,2093,2637,3136].forEach((f,i)=>tone({f,dur:.32,peak:.032,delay:i*.046}));},
  ...Object.fromEntries(Array.from({length:6},(_,i)=>['reveal'+i,()=>chime(i)])),
  swing: () => noise({ dur: .16, peak: .22, f: vary(900), f2: 2600, q: 1.4 }),
  hit: () => { tone({ type: 'triangle', f: vary(170), f2: 60, dur: .12, peak: .35 }); noise({ dur: .07, peak: .25, f: 2200, q: .8 }); },
  crit: () => { tone({ type: 'triangle', f: vary(220), f2: 70, dur: .16, peak: .42 }); noise({ dur: .1, peak: .3, f: 3200, q: .8 }); tone({ type: 'sine', f: 1320, dur: .18, peak: .08, delay: .01 }); },
  block: () => { tone({ type: 'square', f: vary(880, .03), dur: .14, peak: .07 }); tone({ type: 'sine', f: 1760, dur: .25, peak: .08 }); },
  // COMBO: a soft "ting" when the next hit is the big one, then steel, a deep thump and a bright ring for the hit itself.
  comboReady: () => { tone({ f: 1760, dur: .16, peak: .035 }); tone({ f: 2637, dur: .22, peak: .025, delay: .04 }); },
  comboFinisher: () => {
    noise({ dur: .2, peak: .3, f: 700, f2: 4200, q: 1.1 }); tone({ f: vary(105, .05), f2: 38, dur: .34, peak: .5 });
    noise({ dur: .13, peak: .28, type: 'lowpass', f: 1800, f2: 250, delay: .02 });
    [1175, 1760, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: .42 - i * .06, peak: .075 - i * .015, delay: .02 + i * .025 }));
  },
  cleave: () => { noise({ dur: .28, peak: .32, f: 500, f2: 3000, q: 1.2 }); tone({ type: 'sawtooth', f: 140, f2: 90, dur: .18, peak: .05 }); },
  spin: () => { noise({ dur: .4, peak: .22, f: 500, f2: 2400, q: 1.2 }); tone({ type: 'sawtooth', f: 110, f2: 160, dur: .4, peak: .04 }); },
  jump: () => noise({ dur: .35, peak: .18, f: 400, f2: 1800, q: 1 }),
  land: () => { tone({ type: 'sine', f: 110, f2: 38, dur: .35, peak: .55 }); noise({ dur: .3, peak: .3, type: 'lowpass', f: 900, f2: 200 }); },
  warcry: () => {
    for (const [f, dt] of [[147, 0], [220, 0], [294, .02]]) tone({ type: 'sawtooth', f, f2: f * 1.04, dur: .9, a: .06, peak: .07, delay: dt });
    tone({ type: 'sine', f: 70, f2: 40, dur: .7, peak: .5 }); noise({ dur: .6, peak: .15, type: 'lowpass', f: 700, f2: 150 });
  },
  dodge: () => noise({ dur: .22, peak: .2, f: 1500, f2: 4500, q: 2 }),
  quickDash: () => { noise({ dur: .13, peak: .30, f: 700, f2: 5200, q: 1.3 }); noise({ dur: .26, peak: .12, f: 3800, f2: 900, q: 1.1, delay: .07 }); tone({ type: 'sine', f: vary(210, .05), f2: 74, dur: .16, peak: .20 }); tone({ type: 'triangle', f: vary(1320, .03), f2: 1980, dur: .12, peak: .035, delay: .02 }); },   // DODGE: a snap, then the air closing behind him
  potion: () => {
    for (let i = 0; i < 4; i++) tone({ type: 'sine', f: vary(300 + i * 90, .05), f2: 520 + i * 90, dur: .08, peak: .18, delay: i * .07 });
    tone({ type: 'sine', f: 1046, dur: .5, peak: .1, delay: .3 }); tone({ type: 'sine', f: 1568, dur: .6, peak: .07, delay: .36 });
  },
  levelup: () => { [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .16, delay: i * .09 })); tone({ type: 'sine', f: 2093, dur: .8, peak: .06, delay: .36 }); },
  coin: () => { tone({ type: 'square', f: vary(1318, .02), dur: .07, peak: .05 }); tone({ type: 'square', f: 1760, dur: .16, peak: .05, delay: .06 }); },
  loot: () => { [784, 1175].forEach((f, i) => tone({ type: 'sine', f, dur: .35, peak: .1, delay: i * .08 })); },
  lootRare: () => { [659, 988, 1318, 1760].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .11, delay: i * .07 })); noise({ dur: .6, peak: .06, type: 'highpass', f: 6000 }); },
  pickup: () => { tone({ type: 'triangle', f: 600, f2: 900, dur: .1, peak: .14 }); },
  hurt: () => { tone({ type: 'triangle', f: vary(130), f2: 70, dur: .14, peak: .3 }); noise({ dur: .08, peak: .15, type: 'lowpass', f: 1200 }); },
  poof: () => noise({ dur: .3, peak: .14, type: 'lowpass', f: 1400, f2: 300 }),
  arrow: () => { tone({ type: 'triangle', f: 330, f2: 300, dur: .12, peak: .12 }); noise({ dur: .15, peak: .08, f: 3000, f2: 5000, q: 3, delay: .02 }); },
  telegraph: () => { tone({ type: 'sawtooth', f: 55, f2: 110, dur: .9, a: .2, peak: .09 }); noise({ dur: .9, a: .3, peak: .08, type: 'lowpass', f: 200, f2: 800 }); },
  slam: () => { tone({ type: 'sine', f: 80, f2: 30, dur: .6, peak: .7 }); noise({ dur: .5, peak: .4, type: 'lowpass', f: 1200, f2: 120 }); },
  wave: () => { tone({ type: 'sine', f: 196, dur: 1.4, a: .01, peak: .2 }); tone({ type: 'sine', f: 294, dur: 1.2, peak: .08, delay: .02 }); tone({ type: 'sine', f: 588, dur: .8, peak: .04 }); },
  boss: () => { tone({ type: 'sawtooth', f: 90, f2: 60, dur: 1.2, a: .15, peak: .12 }); tone({ type: 'sawtooth', f: 134, f2: 88, dur: 1.2, a: .15, peak: .08 }); noise({ dur: 1.2, a: .2, peak: .12, type: 'lowpass', f: 500, f2: 150 }); },
  victory: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f, dur: i === 4 ? 1.2 : .3, peak: .17, delay: i * .14 })); },
  death: () => { [392, 330, 262, 196].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .14, delay: i * .22 })); },
  // Ice Giant (js/boss/iceGiant.js): each big boss hit has its own sound.
  iceSpike: () => { noise({ dur: .18, peak: .22, f: 3800, f2: 1600, q: 2 }); tone({ type: 'triangle', f: vary(1400), f2: 700, dur: .14, peak: .07 }); noise({ dur: .12, peak: .12, type: 'lowpass', f: 700, f2: 200, delay: .01 }); },
  iceCrack: () => { tone({ type: 'sine', f: 70, f2: 26, dur: .8, peak: .75 }); noise({ dur: .6, peak: .45, type: 'lowpass', f: 1400, f2: 110 });
    for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .16, f: vary(4200, .25), q: 4, delay: .05 + i * .055 }); },
  frostMist: () => { noise({ dur: 1.1, a: .15, peak: .16, type: 'bandpass', f: 600, f2: 2400, q: .7 }); tone({ type: 'sine', f: 880, f2: 1320, dur: .8, a: .2, peak: .04 }); },
  icicle: () => { tone({ type: 'sine', f: 2200, f2: 500, dur: .35, peak: .05 }); noise({ dur: .22, peak: .26, f: 3200, f2: 900, q: 1.5, delay: .3 }); tone({ type: 'triangle', f: vary(1900), dur: .3, peak: .06, delay: .3 }); },
  glacier: () => { tone({ type: 'sine', f: 52, f2: 20, dur: 1.6, peak: .85 }); tone({ type: 'sawtooth', f: 70, f2: 32, dur: 1.2, a: .01, peak: .1 }); noise({ dur: 1.4, peak: .5, type: 'lowpass', f: 1600, f2: 80 });
    for (let i = 0; i < 7; i++) noise({ dur: .07, peak: .14, f: vary(3600, .3), q: 3, delay: .1 + i * .09 }); },
  freeze: () => { [1760, 1480, 1175, 988].forEach((f, i) => tone({ type: 'triangle', f, dur: .4, peak: .07, delay: i * .05 })); noise({ dur: .4, peak: .12, f: 5000, q: 2 }); },
  shatter: () => { for (let i = 0; i < 6; i++) { noise({ dur: .08, peak: .15, f: vary(3000, .35), q: 3, delay: i * .035 }); tone({ type: 'triangle', f: vary(2400, .3), dur: .12, peak: .04, delay: i * .035 }); } },
  roar: () => { tone({ type: 'sawtooth', f: 110, f2: 55, dur: 1.4, a: .08, peak: .16 }); tone({ type: 'sawtooth', f: 117, f2: 60, dur: 1.4, a: .08, peak: .12 }); noise({ dur: 1.4, a: .1, peak: .2, type: 'bandpass', f: 380, f2: 180, q: .8 }); },
  freeHits: () => { [784, 988, 1175].forEach((f, i) => tone({ f, dur: .3, peak: .07, delay: i * .07 })); },
  // Evolution screen (js/looks/evolution.js): a rising pad, a shimmer per silhouette flip (each one a step higher),
  // a swell near the end, the reveal chord and a soft fall when the player stops it.
  evolveStart: () => { evoStep = 0; tone({ type: 'sine', f: 220, f2: 330, dur: 1.6, a: .5, peak: .09 }); tone({ type: 'triangle', f: 330, f2: 495, dur: 1.6, a: .6, peak: .05 }); noise({ dur: 1.4, a: .6, peak: .06, f: 3000, f2: 7000, q: 1.5 }); },
  evolveTick: () => { const f = 523 * 2 ** (Math.min(evoStep++, 24) / 12); tone({ type: 'triangle', f, dur: .16, peak: .07 }); tone({ type: 'sine', f: f * 2, dur: .1, peak: .025 }); },
  evolveSwell: () => { for (const [f, d] of [[262, 0], [330, .05], [392, .1], [523, .15]]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 2.3, a: 1.8, peak: .035, delay: d }); noise({ dur: 2.3, a: 1.9, peak: .1, f: 800, f2: 6000, q: .8 }); },
  evolveBurst: () => { tone({ type: 'sine', f: 65, f2: 40, dur: 1, peak: .5 }); noise({ dur: .9, peak: .3, type: 'lowpass', f: 3000, f2: 300 });
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.6, peak: .1, delay: .08 + i * .04 })); tone({ type: 'sine', f: 2093, dur: 2, peak: .05, delay: .3 }); },
  evolveStop: () => { [659, 523, 440, 330].forEach((f, i) => tone({ type: 'triangle', f, dur: .3, peak: .08, delay: i * .1 })); },
  heartbeat: () => { tone({ type: 'sine', f: 62, f2: 40, dur: .14, peak: .5 }); tone({ type: 'sine', f: 58, f2: 38, dur: .16, peak: .38, delay: .2 }); },
  // ELITES and SOULS (js/elites.js, js/souls/)
  eliteSpawn: () => { tone({ type: 'sawtooth', f: 98, f2: 196, dur: .55, a: .05, peak: .1 }); tone({ type: 'sawtooth', f: 104, f2: 208, dur: .55, a: .05, peak: .07 });
    tone({ type: 'triangle', f: 880, dur: .18, peak: .07, delay: .42 }); tone({ type: 'triangle', f: 740, dur: .3, peak: .07, delay: .58 }); noise({ dur: .7, a: .1, peak: .12, type: 'lowpass', f: 300, f2: 1800 }); },
  // RARES (js/rares/): a deep two-note "dun, DON" when a rare appears (the second note lower, louder and longer, with a soft
  // bell shimmer), and a bright rising sparkle when its loot drops (higher and longer than lootRare).
  rareSpawn: () => {
    tone({ type: 'sine', f: 98, f2: 94, dur: .5, a: .01, peak: .32 }); tone({ type: 'triangle', f: 196, dur: .4, a: .01, peak: .1 }); tone({ type: 'triangle', f: 294, dur: .3, peak: .035 });
    noise({ dur: .25, peak: .1, type: 'lowpass', f: 700, f2: 150 });
    const d = .42;
    tone({ type: 'sine', f: 73.4, f2: 70, dur: 1.9, a: .012, peak: .48, delay: d }); tone({ type: 'triangle', f: 146.8, dur: 1.5, a: .012, peak: .15, delay: d });
    tone({ type: 'triangle', f: 220, dur: 1.1, peak: .055, delay: d }); tone({ type: 'sine', f: 389, dur: 1.4, a: .02, peak: .035, delay: d, detune: 8 });
    noise({ dur: .4, peak: .16, type: 'lowpass', f: 600, f2: 120, delay: d });
    [1175, 1568].forEach((f, i) => tone({ f, dur: 1.2, a: .08, peak: .018, delay: d + .2 + i * .14 }));
  },
  rareDrop: () => {
    [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone({ type: 'triangle', f, dur: .55, peak: .085, delay: i * .065 }));
    [2093, 2637, 3136].forEach((f, i) => tone({ f, dur: 1.3, a: .03, peak: .035, delay: .36 + i * .05 }));
    tone({ type: 'sine', f: 262, f2: 523, dur: .7, a: .05, peak: .12 }); tone({ type: 'triangle', f: 523, dur: 1.2, a: .1, peak: .05, delay: .3 });
    noise({ dur: 1, a: .2, peak: .06, type: 'highpass', f: 6500 });
  },
  // FAIR FIGHTS: danger from outside the picture (played from that side)
  edgeWarn: () => { tone({ type: 'triangle', f: 620, f2: 880, dur: .13, a: .01, peak: .16 }); tone({ type: 'triangle', f: 620, f2: 940, dur: .16, a: .01, peak: .18, delay: .12 }); noise({ dur: .2, a: .05, peak: .07, f: 1800, f2: 3200, q: 2 }); },
  // BOSS SCENES (js/boss/entrance.js, js/boss/acts/)
  // MARKS: a boss is no longer too strong for you: two halves of glass click together, then two warm bells, the second one higher
  markHeals: () => { crack(.16, 3400); noise({ dur: .05, a: .001, peak: .12, f: 1900, q: 2.5, delay: .05 }); boom(150, 92, .16, .16, .05);
    for (const [f, d, p] of [[523.25, .3, .2], [783.99, .62, .22]]) { tone({ f, dur: 1.7, a: .006, peak: p, delay: d }); tone({ type: 'triangle', f: f * 2, dur: 1.05, a: .004, peak: p * .3, delay: d, detune: 4 }); tone({ f: f * 2.76, dur: .5, a: .003, peak: p * .16, delay: d }); tone({ f: f * 5.4, dur: .16, a: .002, peak: p * .07, delay: d }); } tone({ type: 'triangle', f: 261.63, dur: 1.6, a: .05, peak: .07, delay: .62 }); },
  doorReady: () => { [294, 440, 587].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.1, a: .04, peak: .07, delay: i * .12 })); boom(70, 48, .7, .3); },
  doorHands: () => { boom(96, 52, .3, .4); boom(90, 50, .3, .35, .09); noise({ dur: .25, peak: .12, type: 'lowpass', f: 800, f2: 200 }); },
  doorOpen: () => { boom(52, 34, 1.5, .6); noise({ long: true, dur: 1.5, a: .12, peak: .3, type: 'lowpass', f: 420, f2: 140 }); for (let i = 0; i < 7; i++) tone({ type: 'sawtooth', f: vary(118 + i * 9, .1), f2: 150 + i * 14, dur: .17, a: .05, peak: .035, delay: .1 + i * .13 }); noise({ long: true, dur: 1.2, a: .6, peak: .08, f: 500, f2: 1600, delay: .4 }); },
  bossName: () => { crack(.4, 2400); boom(66, 34, 1.5, .9); boom(132, 66, .8, .3); for (const f of [147, 220, 294]) tone({ type: 'sawtooth', f, dur: 1.4, a: .02, peak: .05, detune: 6 }); },
  bossFall: () => { crack(.5, 1800); boom(74, 30, 1.4, .9); boom(148, 60, .7, .3); noise({ long: true, dur: 1.3, a: .03, peak: .3, type: 'lowpass', f: 900, f2: 120 }); },
  blueAlarm: () => { for (let i = 0; i < 20; i++) noise({ dur: .03, peak: .10, f: vary(1500, .2), q: 1.2, delay: i * .055 }); },
  seaPull: () => { noise({ long: true, dur: 1.25, a: .5, peak: .4, f: 1500, f2: 260, q: .6 }); noise({ long: true, dur: 1.1, a: .3, peak: .22, type: 'lowpass', f: 700, f2: 180 }); for (let i = 0; i < 8; i++) tone({ f: vary(520, .4), f2: 260, dur: .09, peak: .04, delay: .3 + i * .09 }); },
  handSlam: () => { crack(.6, 1500); boom(84, 36, .8, .9); noise({ dur: .3, peak: .35, type: 'lowpass', f: 1600, f2: 200 }); for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .12, f: vary(1500, .4), q: 3, delay: .14 + i * .07 }); },
  climb: () => { for (const d of [0, .3, .62]) noise({ dur: .26, a: .05, peak: .2, f: vary(620, .2), f2: 260, q: 1.4, delay: d }); tone({ type: 'sawtooth', f: 78, f2: 98, dur: .9, a: .25, peak: .13 }); tone({ type: 'sawtooth', f: 81, f2: 95, dur: .9, a: .25, peak: .1 }); },
  // VESPERLOCK: old brass, a heavy lock, stained glass, and three small pairs of feet
  footBell0: () => { tone({ type: 'sine', f: 1319, dur: 1.1, a: .003, peak: .12 }); tone({ type: 'sine', f: 2637, dur: .5, a: .002, peak: .035 }); noise({ dur: .05, peak: .05, f: 3200, q: 3 }); },
  footBell1: () => { tone({ type: 'sine', f: 988, dur: 1.2, a: .003, peak: .13 }); tone({ type: 'sine', f: 1976, dur: .6, a: .002, peak: .04 }); noise({ dur: .05, peak: .05, f: 2700, q: 3 }); },
  footBell2: () => { for (const [f, d] of [[784, 0], [1175, .09], [1568, .18]]) tone({ type: 'sine', f, dur: 1.5, a: .003, peak: .12, delay: d }); },
  smallStep: () => { noise({ dur: .045, peak: .05, f: vary(1700, .15), q: 2 }); tone({ type: 'sine', f: vary(1568, .04), dur: .22, a: .002, peak: .018 }); },
  printsOut: () => { for (const [f, d] of [[988, 0], [784, .1], [587, .2]]) tone({ type: 'sine', f, f2: f * .97, dur: .5, a: .004, peak: .07, delay: d }); },
  latch: () => { crack(.42, 2600); tone({ type: 'square', f: 190, f2: 90, dur: .07, a: .001, peak: .12 }); noise({ dur: .06, peak: .22, f: 1500, q: 4, delay: .045 }); },
  lockGroan: () => { tone({ type: 'sawtooth', f: 58, f2: 74, dur: 1.1, a: .3, peak: .10 }); tone({ type: 'sawtooth', f: 87, f2: 81, dur: 1, a: .2, peak: .07 }); noise({ long: true, dur: 1, a: .3, peak: .10, f: 420, f2: 760, q: 6 }); },
  eyeOpen: () => { noise({ dur: .22, a: .06, peak: .12, f: 700, f2: 2100, q: 3 }); for (const f of [370, 555, 831]) tone({ type: 'sine', f, f2: f * 1.02, dur: 1.4, a: .12, peak: .06 }); },
  eyeFind: () => { tone({ type: 'sine', f: 740, f2: 494, dur: .28, a: .01, peak: .11 }); tone({ type: 'triangle', f: 62, dur: .9, a: .02, peak: .16 }); },
  eyeClose: () => { for (const f of [831, 555, 370]) tone({ type: 'sine', f, f2: f * .94, dur: 1.3, a: .05, peak: .06 }); noise({ dur: .3, a: .08, peak: .07, f: 1700, f2: 500, q: 2 }); },
  lockBreak: () => { crack(.7, 1900); boom(92, 40, .9, .7); for (let i = 0; i < 5; i++) { noise({ dur: .07, peak: .2, f: 1900 + i * 300, q: 4, delay: .05 + i * .06 }); tone({ type: 'triangle', f: vary(520, .2), f2: 260, dur: .1, peak: .07, delay: .05 + i * .06 }); } },
  archSink: () => { noise({ long: true, dur: 1.2, a: .15, peak: .42, type: 'lowpass', f: 420, f2: 110 }); boom(46, 34, 1.2, .5); for (let i = 0; i < 7; i++) noise({ dur: .08, peak: .13, f: vary(900, .4), q: 1.5, delay: .1 + i * .13 }); },
  vesperRoar: () => { for (const [f, g] of [[73, 98], [110, 147], [147, 196]]) tone({ type: 'sawtooth', f, f2: g, dur: 1.5, a: .12, peak: .11 }); for (const f of [587, 880, 1175, 1760]) tone({ type: 'sine', f, dur: 1.8, a: .05, peak: .045, delay: .05 }); noise({ long: true, dur: 1.2, a: .1, peak: .26, f: 700, f2: 1900, q: .7 }); boom(62, 38, 1.3, .7); },
  glassClaw: () => { noise({ dur: .14, peak: .30, f: 1300, f2: 4200, q: 1.3 }); for (const f of [2093, 2794]) tone({ type: 'triangle', f: vary(f, .03), dur: .16, a: .001, peak: .045, delay: .03 }); },
  keyWind: () => { for (let i = 0; i < 7; i++) { noise({ dur: .035, peak: .15, f: 1500 + i * 130, q: 6, delay: i * .13 }); tone({ type: 'square', f: 240 + i * 22, dur: .03, peak: .03, delay: i * .13 }); } },
  keyTurn: () => { noise({ dur: .3, peak: .42, f: 500, f2: 3400, q: .9 }); crack(.45, 2200); boom(98, 46, .6, .6); for (const f of [1397, 1865, 2489]) tone({ type: 'triangle', f, dur: .5, a: .002, peak: .05, delay: .04 }); },
  doorsRise: () => { noise({ long: true, dur: .9, a: .4, peak: .24, f: 260, f2: 900, q: 1.1 }); for (const f of [294, 440, 587]) tone({ type: 'sine', f: f * .98, f2: f, dur: 1.1, a: .5, peak: .06 }); },
  doorsSlam: () => { crack(.8, 1500); boom(76, 30, 1.2, .95); noise({ long: true, dur: .7, a: .005, peak: .3, type: 'lowpass', f: 1500, f2: 180 }); for (let i = 0; i < 6; i++) tone({ type: 'triangle', f: vary(2300, .3), dur: .3, a: .001, peak: .035, delay: .05 + i * .05 }); },
  wingLeap: () => { noise({ long: true, dur: .5, a: .12, peak: .32, f: 260, f2: 1300, q: .8, delay: .4 }); noise({ long: true, dur: .4, a: .1, peak: .2, f: 1300, f2: 400, q: .8, delay: 1 }); tone({ type: 'sawtooth', f: 70, f2: 110, dur: .5, a: .3, peak: .06 }); },
  stampDown: () => { crack(.75, 1500); boom(66, 28, 1.3, 1); noise({ long: true, dur: .8, a: .006, peak: .36, type: 'lowpass', f: 1200, f2: 140 }); for (const f of [392, 588]) tone({ type: 'triangle', f, dur: .9, a: .003, peak: .06 }); },
  threshold: () => { for (const [f, d] of [[392, 0], [523, .07], [784, .14]]) tone({ type: 'sine', f, dur: 1.3, a: .01, peak: .08, delay: d + .15 }); },
  arrowRight: () => { for (const [f, d] of [[587, 0], [880, .07], [1175, .14], [1760, .21]]) tone({ type: 'sine', f, dur: .9, a: .003, peak: .10, delay: d }); noise({ dur: .25, a: .04, peak: .12, f: 900, f2: 2600, q: 1.5 }); },
  arrowWrong: () => { for (const [f, d] of [[587, 0], [466, .1], [349, .2]]) tone({ type: 'triangle', f, dur: .5, a: .003, peak: .09, delay: d }); },
  foldShut: () => { for (const d of [0, .32, .7]) { noise({ dur: .14, peak: .25, f: 700, q: 2, delay: d }); boom(104 - d * 30, 52, .3, .3, d); } noise({ long: true, dur: 1.2, a: .5, peak: .16, f: 900, f2: 260, q: 1 }); crack(.5, 1800, 1.45); boom(80, 40, .7, .6, 1.45); },
  lockAim: () => { for (const f of [147, 220, 294]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 1.2, a: 1, peak: .045 }); noise({ long: true, dur: 1.2, a: 1.05, peak: .2, f: 500, f2: 3200, q: 2 }); },
  wallBurst: () => { crack(.85, 2200); boom(84, 30, 1.4, .95); noise({ long: true, dur: 1.5, a: .02, peak: .36, f: 2800, f2: 420, q: .5 }); for (const f of [587, 880, 1319]) tone({ type: 'sine', f, f2: f * .75, dur: 1.4, a: .004, peak: .06 }); },
  wallThrough: () => { noise({ long: true, dur: .55, a: .35, peak: .34, f: 600, f2: 4200, q: 1.4 }); for (let i = 0; i < 6; i++) tone({ type: 'sine', f: 660 * 2 ** (i / 6), dur: .5, a: .003, peak: .08, delay: i * .05 }); },
  kneel: () => { crack(.9, 1700); boom(70, 26, 1.6, 1); for (let i = 0; i < 12; i++) tone({ type: 'triangle', f: vary(1900, .5), dur: .35, a: .001, peak: .05, delay: .04 + i * .05 }); tone({ type: 'sawtooth', f: 110, f2: 55, dur: 1.2, a: .05, peak: .10 }); },
  // THE HUSH: she makes almost no sound. One dry crack of ice before every strike, then the blade; and the quiet around it
  hushTick: () => { crack(.34, 5200); noise({ dur: .05, a: .001, peak: .30, type: 'highpass', f: 5200 }); for (const [f, d] of [[3120, .02], [4180, .055], [2650, .11]]) tone({ type: 'triangle', f: vary(f, .05), f2: f * .8, dur: .09, a: .001, peak: .09, delay: d }); },
  hushSlice: () => { noise({ dur: .22, a: .02, peak: .34, f: 4200, f2: 1100, q: 1.2 }); tone({ type: 'sine', f: 2350, f2: 1900, dur: .5, a: .004, peak: .05 }); },
  hushChop: () => { crack(.55, 3800); boom(92, 34, .8, .75); noise({ long: true, dur: .7, a: .01, peak: .28, f: 3000, f2: 600, q: .6 }); for (let i = 0; i < 7; i++) tone({ type: 'triangle', f: vary(2300, .5), dur: .22, a: .001, peak: .04, delay: .05 + i * .05 }); },
  hushDraw: () => { noise({ long: true, dur: 1.05, a: .9, peak: .13, type: 'highpass', f: 2600, f2: 5200 }); for (const f of [1174, 1181]) tone({ type: 'sine', f, f2: f * 1.12, dur: 1.05, a: .9, peak: .045 }); },
  hushCut: () => { crack(.6, 5200); noise({ dur: .34, a: .004, peak: .42, f: 6200, f2: 900, q: .9 }); boom(110, 38, .7, .6); for (const [f, p] of [[2093, .08], [2794, .06], [3951, .035]]) tone({ type: 'sine', f, f2: f * .985, dur: 1.5, a: .002, peak: p }); for (let i = 0; i < 9; i++) noise({ dur: .05, peak: .13, f: vary(3400, .4), q: 3, delay: .08 + i * .045 }); },
  hushGreat: () => { crack(.95, 3600); boom(64, 24, 1.9, 1); boom(128, 48, .8, .5); noise({ long: true, dur: 1.3, a: .004, peak: .5, f: 5200, f2: 380, q: .6 }); for (const [f, p] of [[1046, .10], [1568, .08], [2093, .06], [3136, .04]]) tone({ type: 'sine', f, f2: f * .98, dur: 2.1, a: .002, peak: p }); },
  hushStill: () => { noise({ long: true, dur: 1.4, a: 1.1, peak: .22, f: 5200, f2: 240, q: .8 }); tone({ type: 'sine', f: 330, f2: 82, dur: 1.4, a: .9, peak: .10 }); },
  hushBack: () => { noise({ long: true, dur: 1.2, a: .03, peak: .36, f: 300, f2: 4200, q: .7 }); boom(70, 44, 1.2, .5); for (const [f, d] of [[659, .05], [988, .12], [1319, .19]]) tone({ type: 'sine', f, dur: 1.4, a: .01, peak: .07, delay: d }); },
  hushGone: () => { noise({ long: true, dur: .7, a: .04, peak: .22, type: 'highpass', f: 1800, f2: 6400 }); for (let i = 0; i < 5; i++) tone({ type: 'sine', f: 1760 + i * 330, dur: .3, a: .01, peak: .03, delay: i * .05 }); },
  hushStep: () => { for (const [d, p] of [[0, .34], [.035, .24], [.075, .15]]) noise({ dur: .05, a: .002, peak: p, f: vary(1500, .25), q: 1.4, delay: d }); boom(150, 80, .1, .22); },
  hushFeathers: () => { for (let i = 0; i < 14; i++) tone({ type: 'sine', f: 1318 * 2 ** ([0, 2, 5, 7, 9, 12][i % 6] / 12), dur: .7, a: .01, peak: .035, delay: i * .055 }); noise({ long: true, dur: 1.1, a: .3, peak: .15, type: 'highpass', f: 3000 }); },
  hushFeather: () => { crack(.26, 4600); boom(170, 70, .2, .35); tone({ type: 'triangle', f: vary(2637, .06), dur: .5, a: .001, peak: .08 }); },
  hushKick: () => { noise({ dur: .3, a: .02, peak: .3, f: 1200, f2: 5200, q: 1.4 }); for (const [f, d] of [[1319, 0], [1760, .05], [2349, .10]]) tone({ type: 'triangle', f, dur: .35, a: .002, peak: .10, delay: d }); },
  hushMask: () => { crack(.9, 4200); boom(96, 36, .9, .7); for (let i = 0; i < 12; i++) tone({ type: 'triangle', f: vary(2700, .5), dur: .3, a: .001, peak: .06, delay: .02 + i * .035 }); for (const f of [1244, 1251]) tone({ type: 'sine', f, f2: f * .92, dur: 1.4, a: .003, peak: .08 }); },
  hushBreak: () => { crack(.85, 3400); boom(80, 30, 1.3, .8); noise({ long: true, dur: 1.1, a: .01, peak: .3, f: 4200, f2: 500, q: .6 }); for (let i = 0; i < 8; i++) noise({ dur: .06, peak: .2, f: 2400 + i * 380, q: 2, delay: .05 + i * .05 }); },
  hushPillar: () => { crack(.5, 2800); noise({ long: true, dur: .8, a: .3, peak: .22, f: 700, f2: 1800, q: 2.5 }); },
  hushGrow: () => { noise({ long: true, dur: .9, a: .4, peak: .16, f: 1200, f2: 3800, q: 1.2 }); for (let i = 0; i < 10; i++) tone({ type: 'triangle', f: 800 + i * 160, dur: .16, a: .002, peak: .035, delay: i * .06 }); },
  hushWind: () => { noise({ long: true, dur: 3, a: 1.3, peak: .12, f: 420, f2: 700, q: 2.2 }); noise({ long: true, dur: 2.6, a: 1, peak: .05, type: 'highpass', f: 3600 }); },
  hushCry: () => { boom(52, 26, 1.8, .9); noise({ long: true, dur: 1.5, a: .06, peak: .34, f: 6000, f2: 700, q: .7 }); for (const [f, p] of [[1760, .07], [2217, .06], [2637, .05], [3520, .03]]) tone({ type: 'sine', f, f2: f * .7, dur: 1.9, a: .02, peak: p }); },
  // THE UNFINISHED: a furnace that walks. Heavy raw steel, fire that catches, iron on iron
  unfinSwing: () => { noise({ long: true, dur: .5, a: .10, peak: .42, f: 420, f2: 1900, q: .9 }); noise({ long: true, dur: .7, a: .12, peak: .20, type: 'lowpass', f: 1500, f2: 260 }); tone({ type: 'sawtooth', f: 92, f2: 58, dur: .4, a: .06, peak: .07 }); },
  unfinDrag: () => { for (let i = 0; i < 9; i++) noise({ dur: .11, peak: .10 + .012 * i, f: vary(2300, .25), q: 4, delay: i * .10 }); noise({ long: true, dur: 1.1, a: .5, peak: .15, f: 240, f2: 420, q: 1.6 }); },
  unfinLift: () => { noise({ long: true, dur: .8, a: .55, peak: .17, f: 300, f2: 1100, q: 1.2 }); for (const f of [70, 105]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: .8, a: .5, peak: .045 }); },
  unfinHeave: () => { noise({ long: true, dur: 1.5, a: 1.35, peak: .34, type: 'lowpass', f: 180, f2: 1500 }); for (const f of [44, 66, 88.5]) tone({ type: 'sawtooth', f, f2: f * 1.6, dur: 1.5, a: 1.3, peak: .06 }); for (const d of [0, .5, .9, 1.2]) boom(58, 36, .3, .35 + d * .25, d); },   // ends with the blow: four beats that come faster
  unfinSlam: () => { crack(.75, 2100); boom(70, 28, 1.2, 1); for (const [f, p] of [[311, .10], [467, .07], [823, .05], [1247, .03]]) tone({ type: 'triangle', f: vary(f, .02), f2: f * .97, dur: .9, a: .002, peak: p }); noise({ long: true, dur: .9, a: .03, peak: .24, type: 'lowpass', f: 1700, f2: 200, delay: .04 }); },
  unfinQuench: () => { crack(.8, 1700); boom(58, 25, 1.6, 1); noise({ long: true, dur: 1.6, a: .02, peak: .34, type: 'highpass', f: 2400, f2: 5200, delay: .05 }); for (const [f, p] of [[233, .11], [349, .08], [622, .05]]) tone({ type: 'triangle', f, f2: f * .96, dur: 1.4, a: .002, peak: p }); },
  unfinSeams: () => { noise({ long: true, dur: .9, a: .6, peak: .16, f: 700, f2: 2600, q: 1.6 }); tone({ type: 'sine', f: 220, f2: 440, dur: .8, a: .6, peak: .06 }); },
  unfinCrackle: () => { for (let i = 0; i < 16; i++) noise({ dur: .03 + (i % 3) * .02, peak: .10 + (i % 4) * .03, f: vary(2100, .6), q: 2, delay: i * .07 + (i % 5) * .02 }); noise({ long: true, dur: 1.4, a: .1, peak: .13, type: 'lowpass', f: 700, f2: 300 }); },
  unfinHeat: () => { noise({ long: true, dur: 1.5, a: .5, peak: .42, type: 'lowpass', f: 300, f2: 2800 }); boom(60, 44, 1.6, .8); for (const f of [55, 82.5, 110]) tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 1.4, a: .7, peak: .07 }); crack(.5, 2400); },
  unfinTear: () => { for (let i = 0; i < 6; i++) tone({ type: 'square', f: vary(540 - i * 42, .06), f2: 180, dur: .16, a: .002, peak: .05, delay: i * .07 }); noise({ dur: .5, a: .2, peak: .30, f: 900, f2: 3200, q: 1.4 }); crack(.35, 2600); },
  unfinThrow: () => { noise({ long: true, dur: .9, a: .04, peak: .36, f: 900, f2: 340, q: 1 }); for (let i = 0; i < 6; i++) noise({ dur: .09, peak: .16 * (1 - i * .1), f: 700 + i * 60, q: 2.5, delay: i * .12 }); },
  unfinAnvil: () => { crack(.6, 3200); for (const [f, p, d] of [[587, .15, 1.8], [884, .11, 1.5], [1466, .08, 1.1], [2217, .05, .8], [3320, .03, .5]]) for (const w of [1, 1.007]) tone({ type: 'sine', f: f * w, dur: d, a: .001, peak: p * .7 }); boom(110, 50, .5, .5); },
  unfinCatch: () => { crack(.45, 1900); boom(120, 60, .35, .6); for (const f of [392, 587]) tone({ type: 'triangle', f, f2: f * .95, dur: .4, a: .001, peak: .08 }); },
  unfinDoors: () => { for (let i = 0; i < 5; i++) noise({ dur: .10, peak: .16, f: vary(900, .3), q: 5, delay: .25 + i * .09 }); tone({ type: 'sawtooth', f: 165, f2: 98, dur: .8, a: .3, peak: .05, delay: .3 }); crack(.4, 1500); },
  unfinRoar: () => { noise({ long: true, dur: 2.3, a: 1.9, peak: .55, type: 'lowpass', f: 240, f2: 2600 }); for (const f of [49, 73.5, 98.5, 147]) tone({ type: 'sawtooth', f, f2: f * 1.33, dur: 2.2, a: 1.8, peak: .065 }); },
  unfinBlast: () => { crack(.95, 2600); boom(52, 22, 2.4, 1); boom(104, 40, 1.1, .7); noise({ long: true, dur: 2.0, a: .02, peak: .6, type: 'lowpass', f: 5200, f2: 180 }); },
  unfinCough: () => { noise({ dur: .22, a: .02, peak: .34, type: 'lowpass', f: 900, f2: 220 }); crack(.25, 1500); tone({ type: 'sawtooth', f: 98, f2: 60, dur: .22, a: .01, peak: .09 }); },
  unfinChoke: () => { for (const [d, p] of [[0, .5], [.24, .42], [.55, .34], [1.0, .24]]) { noise({ dur: .22, a: .02, peak: p, type: 'lowpass', f: 1100, f2: 160, delay: d }); tone({ type: 'sawtooth', f: 110, f2: 52, dur: .22, a: .01, peak: p * .3, delay: d }); } noise({ long: true, dur: 2, a: .3, peak: .24, type: 'highpass', f: 1800, f2: 700, delay: .2 }); boom(80, 34, 1, .7); },
  unfinWake: () => { crack(.4, 2200); noise({ long: true, dur: 1.2, a: .03, peak: .5, type: 'lowpass', f: 3200, f2: 380 }); boom(66, 40, 1.2, .8); for (const f of [65, 98]) tone({ type: 'sawtooth', f, f2: f * 1.2, dur: 1.2, a: .3, peak: .06 }); },
  unfinHook: () => { for (const [f, p] of [[740, .10], [1108, .07], [1661, .045]]) tone({ type: 'sine', f, f2: f * .99, dur: 1.4, a: .02, peak: p }); noise({ long: true, dur: .7, a: .3, peak: .22, f: 2600, f2: 4300, q: 3 }); },
  unfinPain: () => { crack(.7, 1800); boom(76, 30, 1.5, .9); noise({ long: true, dur: 1.5, a: .05, peak: .42, type: 'lowpass', f: 2600, f2: 300 }); for (const f of [98, 104, 147]) tone({ type: 'sawtooth', f, f2: f * .5, dur: 1.5, a: .04, peak: .07 }); },
  unfinCool: () => { noise({ long: true, dur: 1.9, a: .05, peak: .26, type: 'highpass', f: 3800, f2: 1500 }); for (let i = 0; i < 7; i++) tone({ type: 'triangle', f: vary(1500, .4), dur: .09, a: .001, peak: .05, delay: .2 + i * .2 }); },
  unfinLast: () => { tone({ type: 'sine', f: 330, f2: 110, dur: 1.1, a: .02, peak: .08 }); noise({ dur: .5, a: .02, peak: .10, type: 'highpass', f: 3000 }); },
  // THE TOLLKEEPER: a huge ship's bell with a crack in it. Every partial sounds twice, a hair apart, so it beats; the crack buzzes on top.
  tollBell: () => { crack(.6, 2600); boom(62, 40, 2.2, .8); for (const [r, p, d] of [[.5, .20, 4.6], [1, .22, 4], [1.19, .15, 3.2], [1.5, .11, 2.6], [2, .13, 2.4], [2.52, .07, 1.7], [3.02, .06, 1.2], [4.2, .035, .8]]) for (const w of [1, 1.011]) tone({ type: 'sine', f: 98 * r * w, dur: d, a: .004, peak: p * .62 }); noise({ long: true, dur: 1.1, a: .004, peak: .10, f: 1500, f2: 620, q: 5 }); },
  bellClang: () => { for (let i = 0; i < 6; i++) { tone({ type: 'triangle', f: 196 * (i % 2 ? 1.06 : 1), dur: .5, peak: .12 * (1 - i * .13), delay: i * .16 }); noise({ dur: .12, peak: .14 * (1 - i * .13), f: 2100, q: 3, delay: i * .16 }); } },
  bellDraw: () => { noise({ long: true, dur: 1.25, a: 1, peak: .20, f: 300, f2: 1900, q: 1.6 }); for (const f of [98, 98.9, 196]) tone({ type: 'sine', f, f2: f * 1.03, dur: 1.3, a: 1, peak: .08 }); },
  bellCrack: () => { crack(.7, 3000); boom(120, 46, .9, .5); for (let i = 0; i < 5; i++) noise({ dur: .07, peak: .22, f: 2600 + i * 420, q: 2, delay: .03 + i * .05 }); for (const f of [233, 236]) tone({ type: 'triangle', f, f2: f * .94, dur: 1.3, a: .004, peak: .09 }); },
  bellBow: () => { for (const [f, d] of [[98, 0], [147, .02], [196, .04]]) tone({ type: 'sine', f, dur: 2.6, a: .03, peak: .10, delay: .5 + d }); noise({ long: true, dur: 1.2, a: .3, peak: .06, f: 700, q: 2 }); },
  clubLift: () => { noise({ long: true, dur: .8, a: .5, peak: .16, f: 260, f2: 900, q: 1.2 }); tone({ type: 'sawtooth', f: 62, f2: 96, dur: .8, a: .4, peak: .05 }); },
  clubSlam: () => { crack(.55, 1700); boom(84, 30, 1.1, .95); noise({ long: true, dur: .9, a: .01, peak: .34, type: 'lowpass', f: 1300, f2: 160 }); for (const f of [156, 158]) tone({ type: 'sine', f, dur: .9, a: .003, peak: .09 }); },
  tideRise: () => { noise({ long: true, dur: 3, a: 2.4, peak: .34, type: 'lowpass', f: 240, f2: 1500 }); noise({ long: true, dur: 2.8, a: 2, peak: .14, f: 500, f2: 1700, q: .7 }); },
  tideSlam: () => { boom(70, 32, 1.1, .7); noise({ long: true, dur: 1.4, a: .02, peak: .48, type: 'lowpass', f: 2600, f2: 260 }); noise({ long: true, dur: 1.6, a: .1, peak: .16, type: 'highpass', f: 2600 }); },
  // GIANTS: the world bosses of Bellwake (js/data/valeGiants.js)
  spikesUp: () => { for (let i = 0; i < 4; i++) crack(.55 - i * .08, 1500 + i * 260, i * .055); boom(72, 30, 1.1, .95); noise({ long: true, dur: .9, a: .01, peak: .34, type: 'lowpass', f: 1300, f2: 150 }); for (const f of [330, 494]) tone({ type: 'triangle', f, dur: .7, a: .003, peak: .055, delay: .08 }); },
  digDown: () => { crack(.4, 900); noise({ long: true, dur: 1.2, a: .3, peak: .36, type: 'lowpass', f: 300, f2: 620 }); boom(50, 40, 1.1, .4); for (let i = 0; i < 9; i++) noise({ dur: .07, peak: .15, f: vary(700, .4), q: 1.5, delay: .12 + i * .1 }); },
  digOut: () => { crack(.8, 1300); boom(62, 26, 1.4, 1); noise({ long: true, dur: 1, a: .006, peak: .42, type: 'lowpass', f: 1700, f2: 160 }); for (let i = 0; i < 8; i++) noise({ dur: .08, peak: .15, f: vary(1100, .5), q: 1.6, delay: .3 + i * .07 }); },
  platesUp: () => { for (let i = 0; i < 5; i++) { crack(.4, 1100 + i * 150, i * .05); boom(80 - i * 6, 36, .5, .4, i * .05); } boom(54, 27, 1.5, .9); noise({ long: true, dur: 1.2, a: .02, peak: .36, type: 'lowpass', f: 900, f2: 140 }); crack(.4, 800, .72); boom(66, 34, .7, .5, .72); },
  // SWINGS (js/boss/valeGiants.js): his claws, and antlers that go through the grass
  clawSwing: () => { noise({ dur: .55, a: .4, peak: .13, f: 300, f2: 900, q: 1.3 }); for (let i = 0; i < 3; i++) noise({ dur: .03, peak: .09, f: vary(1500, .2), q: 5, delay: .1 + i * .1 }); },
  clawSwingLands: () => { noise({ dur: .24, a: .02, peak: .34, f: 700, f2: 2600, q: 1 }); for (let i = 0; i < 3; i++) crack(.30, 1500 + i * 300, .03 + i * .03); boom(92, 40, .4, .5); },
  antlerSwing: () => { noise({ long: true, dur: 1.1, a: .8, peak: .13, f: 260, f2: 760, q: 1.2 }); for (const f of [196, 294]) tone({ type: 'sine', f, f2: f * 1.12, dur: 1, a: .6, peak: .045 }); },
  antlerSwingLands: () => { noise({ long: true, dur: .6, a: .08, peak: .38, f: 420, f2: 1900, q: .9 }); noise({ long: true, dur: .7, a: .1, peak: .13, type: 'highpass', f: 2600 }); boom(64, 34, .7, .6); for (const f of [784, 1175]) tone({ type: 'sine', f, dur: .7, a: .02, peak: .045, delay: .05 }); },
  starCall: () => { for (const [f, d] of [[1568, 0], [2093, .06], [2637, .12]]) tone({ type: 'sine', f, dur: .8, a: .004, peak: .07, delay: d }); tone({ type: 'sine', f: 1760, f2: 520, dur: .85, a: .3, peak: .06, delay: .2 }); },
  haloCall: () => { for (const f of [262, 392, 523]) tone({ type: 'sine', f, f2: f * .84, dur: 1.4, a: .5, peak: .075 }); noise({ long: true, dur: 1.35, a: 1.1, peak: .15, f: 2400, f2: 700, q: 1.6 }); },
  tideEbb: () => { noise({ long: true, dur: 1.5, a: .3, peak: .26, f: 1500, f2: 260, q: .7 }); for (let i = 0; i < 7; i++) tone({ f: vary(430, .4), f2: 210, dur: .1, peak: .04, delay: .3 + i * .13 }); },
  // THE NEW CAPTAIN (js/boss/captainOwn.js): silver on silver, thirty guests who run, thirty cups
  clinkHigh: () => { for (const [f, p] of [[2350, .07], [3710, .045], [5280, .02]]) tone({ type: 'sine', f: vary(f, .02), dur: .55, a: .002, peak: p }); noise({ dur: .03, peak: .08, f: 6200, q: 3 }); },
  clinkLow: () => { crack(.22, 3600); for (const [f, p] of [[980, .10], [1610, .07], [2540, .04]]) tone({ type: 'triangle', f: vary(f, .03), dur: .5, a: .002, peak: p }); boom(130, 70, .14, .3); },
  ghostRush: () => { noise({ long: true, dur: 2.4, a: .5, peak: .30, f: 420, f2: 1500, q: .8 }); for (let i = 0; i < 5; i++) tone({ type: 'sawtooth', f: vary(196, .12), f2: vary(150, .1), dur: 1.7, a: .4, peak: .022, delay: i * .06 }); noise({ long: true, dur: 2, a: .6, peak: .10, f: 2600, f2: 900, q: 1.4 }); },
  guestsCheer: () => { for (let i = 0; i < 9; i++) for (const f of [2093, 3136]) tone({ type: 'sine', f: vary(f, .12), dur: .5, a: .002, peak: .028, delay: .45 + i * .06 }); for (let i = 0; i < 7; i++) tone({ type: 'sawtooth', f: vary(165, .1), f2: vary(208, .1), dur: 1.1, a: .12, peak: .026, delay: .2 + i * .03 }); noise({ long: true, dur: 1.2, a: .2, peak: .10, f: 700, f2: 1000, q: 1, delay: .2 }); },
  chainLift: () => { for (let i = 0; i < 7; i++) { noise({ dur: .05, peak: .13, f: vary(2300, .2), q: 5, delay: i * .10 }); tone({ type: 'square', f: vary(520, .2), dur: .04, peak: .02, delay: i * .10 }); } },
  chainThrow: () => { noise({ dur: .4, peak: .30, f: 600, f2: 2800, q: 1.1 }); for (let i = 0; i < 10; i++) noise({ dur: .045, peak: .16, f: vary(2700, .2), q: 5, delay: i * .034 }); },
  chainCatch: () => { crack(.35, 2400); for (let i = 0; i < 5; i++) { tone({ type: 'triangle', f: vary(640, .15), f2: 300, dur: .12, peak: .10, delay: i * .035 }); noise({ dur: .06, peak: .2, f: 2400, q: 3, delay: i * .035 }); } },
  bellSplit: () => { crack(.9, 3200); boom(104, 28, 1.8, .9); for (let i = 0; i < 9; i++) noise({ dur: .09, peak: .26 * (1 - i * .08), f: 1500 + i * 370, q: 2.4, delay: i * .045 }); for (const [f, g] of [[196, 110], [198, 107], [294, 150]]) tone({ type: 'triangle', f, f2: g, dur: 2.2, a: .004, peak: .10 }); },
  bellGrip: () => { noise({ long: true, dur: 1.6, a: .5, peak: .18, type: 'lowpass', f: 300, f2: 1300 }); for (let i = 0; i < 9; i++) tone({ f: vary(520, .4), f2: 250, dur: .1, peak: .045, delay: .2 + i * .14 }); boom(52, 60, 1.4, .3); },
  // Eleven Bells: a note for every circle as it lights, the same note, struck hard, when it rings
  ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['bellNote' + i, () => { const f = 196 * 2 ** ([0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17][i] / 12); tone({ type: 'sine', f, dur: 1.1, a: .003, peak: .16 }); tone({ type: 'sine', f: f * 2.52, dur: .5, a: .003, peak: .05 }); tone({ type: 'triangle', f: f * 1.19, dur: .6, a: .003, peak: .04 }); }])),
  ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => ['bellBeat' + i, () => { const f = 98 * 2 ** ([0, 2, 3, 5, 7, 8, 10, 12, 14, 15, 17][i] / 12); crack(.22, 2300); boom(84, 40, .5, .5); for (const [r, p, d] of [[1, .22, 1.3], [1.19, .10, .9], [2, .14, .9], [2.52, .07, .6], [3.02, .05, .4]]) for (const w of [1, 1.01]) tone({ type: 'sine', f: f * r * w, dur: d, a: .003, peak: p * .6 }); }])),
  // THE LIGHTHOUSE CRAB: old stone, sand, brass and a big claw; his voice is clicking shell over a low grumble
  lampFlick: () => { for (let i = 0; i < 4; i++) noise({ dur: .03, peak: .16, f: vary(4200, .3), q: 4, delay: i * .035 }); tone({ type: 'square', f: 118, dur: .09, peak: .04 }); },
  lampOn: () => { noise({ dur: .25, a: .01, peak: .16, f: 2600, f2: 900, q: 1.2 }); for (const [f, p] of [[118, .07], [236, .05], [593, .035]]) tone({ type: 'triangle', f, f2: f * 1.02, dur: 1.5, a: .08, peak: p }); },
  lampDraw: () => { noise({ long: true, dur: 1.15, a: .95, peak: .20, f: 500, f2: 3400, q: 1.5 }); for (const f of [148, 222, 445]) tone({ type: 'triangle', f, f2: f * 1.5, dur: 1.2, a: 1, peak: .07 }); },
  beamOn: () => { crack(.4, 3200); boom(74, 40, .9, .6); noise({ long: true, dur: .8, a: .01, peak: .34, f: 2600, f2: 700, q: .8 }); for (const f of [220, 223, 440]) tone({ type: 'sawtooth', f, dur: .6, a: .01, peak: .045 }); },
  beamHum: () => { noise({ dur: .42, a: .16, peak: .11, f: 900, q: 1.4 }); for (const f of [110, 111.4, 330]) tone({ type: 'triangle', f, dur: .46, a: .14, peak: .055 }); },
  beamOff: () => { noise({ dur: .5, a: .01, peak: .16, f: 2400, f2: 260, q: 1 }); tone({ type: 'triangle', f: 330, f2: 82, dur: .6, a: .01, peak: .09 }); },
  beamHit: () => { crack(.4, 4200); noise({ dur: .5, a: .005, peak: .3, type: 'highpass', f: 2400 }); tone({ type: 'sawtooth', f: 330, f2: 110, dur: .3, peak: .10 }); },
  clawLift: () => { noise({ dur: .5, a: .28, peak: .13, f: 340, f2: 1100, q: 1.4 }); for (let i = 0; i < 3; i++) noise({ dur: .03, peak: .10, f: vary(1700, .2), q: 5, delay: .08 + i * .09 }); },
  clawOpen: () => { noise({ long: true, dur: .8, a: .4, peak: .15, f: 300, f2: 1300, q: 1.5 }); for (let i = 0; i < 7; i++) { noise({ dur: .035, peak: .15, f: 1300 + i * 170, q: 6, delay: i * .085 }); tone({ type: 'triangle', f: 210 + i * 24, dur: .05, peak: .05, delay: i * .085 }); } },
  clawSnap: () => { crack(.75, 2500); boom(130, 46, .5, .7); noise({ dur: .16, peak: .4, f: 1500, q: 2.2 }); tone({ type: 'square', f: 330, f2: 96, dur: .12, peak: .08 }); noise({ long: true, dur: .7, a: .03, peak: .16, type: 'lowpass', f: 900, f2: 200, delay: .06 }); },
  clawSlam: () => { crack(.5, 1500); boom(88, 30, 1, .9); noise({ long: true, dur: .9, a: .01, peak: .36, type: 'lowpass', f: 1500, f2: 180 }); },
  clawSqueeze: () => { for (let i = 0; i < 9; i++) noise({ dur: .05, peak: .13 + i * .012, f: vary(700 + i * 70, .15), q: 6, delay: .1 + i * .085 }); tone({ type: 'sawtooth', f: 72, f2: 120, dur: .95, a: .5, peak: .09 }); },
  clawThrow: () => { noise({ dur: .4, a: .06, peak: .30, f: 500, f2: 2600, q: 1 }); boom(92, 44, .5, .5); },
  crabTuck: () => { for (let i = 0; i < 8; i++) { noise({ dur: .05, peak: .17, f: vary(1150, .25), q: 4, delay: i * .055 }); tone({ type: 'triangle', f: 300 - i * 16, dur: .05, peak: .06, delay: i * .055 }); } boom(96, 52, .4, .5, .48); noise({ long: true, dur: .7, a: .2, peak: .18, type: 'lowpass', f: 500, f2: 240, delay: .5 }); },
  rollAgain: () => { noise({ long: true, dur: .75, a: .5, peak: .22, type: 'lowpass', f: 260, f2: 900 }); boom(60, 78, .7, .4); },
  crabRoll: () => { for (let i = 0; i < 7; i++) { boom(66 + (i % 2) * 14, 42, .26, .62, i * .16); noise({ dur: .15, peak: .22, type: 'lowpass', f: 1000, f2: 260, delay: i * .16 }); noise({ dur: .04, peak: .12, f: vary(2300, .3), q: 4, delay: .06 + i * .16 }); } noise({ long: true, dur: 1.2, a: .1, peak: .26, type: 'lowpass', f: 620, f2: 420 }); },
  crabThud: () => { boom(72, 32, .9, .85); noise({ dur: .5, peak: .30, type: 'lowpass', f: 800, f2: 140 }); for (let i = 0; i < 4; i++) noise({ dur: .04, peak: .10, f: vary(1900, .3), q: 4, delay: .06 + i * .06 }); },
  shellRise: () => { noise({ long: true, dur: .9, a: .5, peak: .18, type: 'lowpass', f: 420, f2: 1200 }); for (const [f, d] of [[784, .55], [1175, .63], [1568, .71]]) tone({ f, dur: .7, a: .02, peak: .04, delay: d }); },
  shellFill: () => { const f = vary(1175, .02); tone({ f, dur: .4, a: .01, peak: .08 }); tone({ f: f * 1.5, dur: .3, a: .01, peak: .04 }); },
  shellRing: () => { crack(.4, 4600); for (const [f, p, d] of [[784, .15, 1.8], [1175, .11, 1.5], [1568, .09, 1.2], [2349, .06, .9], [3136, .035, .6]]) for (const w of [1, 1.006]) tone({ type: 'sine', f: f * w, dur: d, a: .003, peak: p * .7 }); noise({ long: true, dur: .6, a: .01, peak: .22, f: 3800, f2: 1600, q: 1 }); },
  shellBreak: () => { crack(.55, 3600); for (let i = 0; i < 9; i++) { tone({ type: 'triangle', f: vary(1900, .45), dur: .16, peak: .06, delay: i * .035 }); noise({ dur: .04, peak: .13, f: vary(3200, .4), q: 3, delay: i * .04 }); } },
  blinded: () => { for (let i = 0; i < 5; i++) tone({ type: 'sawtooth', f: 340 - i * 34, f2: 190 - i * 14, dur: .22, a: .01, peak: .09, delay: i * .13 }); for (let i = 0; i < 12; i++) noise({ dur: .03, peak: .15, f: vary(1700, .25), q: 6, delay: i * .055 }); boom(84, 40, .8, .5); },
  lightsOut: () => { tone({ type: 'sawtooth', f: 220, f2: 36, dur: 1.4, a: .05, peak: .12 }); noise({ long: true, dur: 1.5, a: .3, peak: .22, f: 1500, f2: 140, q: .8 }); boom(58, 26, 2, .9, .55); },
  sandRun: () => { noise({ long: true, dur: 1.9, a: .5, peak: .22, type: 'highpass', f: 2300 }); noise({ long: true, dur: 1.6, a: .4, peak: .14, f: 900, f2: 500, q: .7 }); },
  towerTurn: () => { noise({ long: true, dur: .75, a: .12, peak: .30, type: 'lowpass', f: 300, f2: 620 }); boom(44, 62, .7, .5); for (let i = 0; i < 6; i++) noise({ dur: .05, peak: .13, f: vary(760, .3), q: 5, delay: .05 + i * .1 }); tone({ type: 'sawtooth', f: 58, f2: 71, dur: .7, a: .15, peak: .07 }); },
  crabHeave: () => { tone({ type: 'sawtooth', f: 46, f2: 98, dur: 1.5, a: 1.2, peak: .15 }); tone({ type: 'sawtooth', f: 69, f2: 148, dur: 1.5, a: 1.25, peak: .07 }); noise({ long: true, dur: 1.5, a: 1.2, peak: .24, type: 'lowpass', f: 240, f2: 1300 }); for (let i = 0; i < 9; i++) noise({ dur: .04, peak: .07 + i * .014, f: vary(900 + i * 90, .2), q: 5, delay: .1 + 1.3 * (i / 9) ** .7 }); },
  crabRise: () => { boom(48, 74, 1.4, .8); noise({ long: true, dur: 1.5, a: .3, peak: .36, type: 'lowpass', f: 420, f2: 1500 }); for (let i = 0; i < 10; i++) noise({ dur: .05, peak: .15, f: vary(1500, .3), q: 4, delay: .15 + i * .09 }); },
  crabRoar: () => { for (let i = 0; i < 16; i++) { noise({ dur: .035, peak: .20, f: vary(1500 + 60 * i, .15), q: 7, delay: i * .042 }); } tone({ type: 'sawtooth', f: 74, f2: 118, dur: 1, a: .08, peak: .16 }); tone({ type: 'sawtooth', f: 149, f2: 210, dur: .9, a: .1, peak: .07 }); boom(64, 40, 1.2, .7); },
  crabHurt: () => { crack(.6, 2200); for (let i = 0; i < 7; i++) tone({ type: 'sawtooth', f: vary(280 - i * 14, .08), f2: 150, dur: .12, peak: .09, delay: i * .07 }); boom(80, 34, 1, .8); },
  towerCrack: () => { crack(.8, 2600); boom(104, 40, .9, .6); for (let i = 0; i < 8; i++) noise({ dur: .08, peak: .24 * (1 - i * .08), f: vary(1300, .4), q: 2, delay: .03 + i * .06 }); },
  towerFall: () => { crack(.9, 1800); boom(60, 24, 2, 1); noise({ long: true, dur: 1.8, a: .02, peak: .46, type: 'lowpass', f: 1700, f2: 130 }); for (let i = 0; i < 14; i++) noise({ dur: .07, peak: .20, f: vary(1100, .5), q: 2.4, delay: .1 + i * .08 }); for (const f of [392, 587]) tone({ type: 'triangle', f, f2: f * .9, dur: 1.4, a: .004, peak: .05, delay: .2 }); },
  lampDie: () => { tone({ type: 'triangle', f: 236, f2: 59, dur: 1.7, a: .01, peak: .09 }); noise({ long: true, dur: 1.3, a: .02, peak: .10, f: 3000, f2: 500, q: 1 }); },
  farCannon: () => { boom(58, 34, 1.3, .6); noise({ long: true, dur: 1.8, a: .02, peak: .32, type: 'lowpass', f: 420, f2: 80 }); noise({ long: true, dur: 1.4, a: .3, peak: .12, type: 'lowpass', f: 260, f2: 90, delay: .5 }); },
  seaTake: () => { noise({ long: true, dur: 2.1, a: .7, peak: .4, type: 'lowpass', f: 300, f2: 1300, q: .6 }); noise({ long: true, dur: 1.9, a: .5, peak: .16, f: 700, f2: 300, q: 1 }); boom(60, 38, 1.8, .4, .5); for (let i = 0; i < 10; i++) tone({ f: vary(340, .4), f2: 620, dur: .1, peak: .045, delay: .7 + i * .12 }); },
  lampOut: () => { noise({ dur: .5, a: .01, peak: .16, f: 3400, f2: 1200, q: .8 }); tone({ type: 'triangle', f: 523, f2: 262, dur: .8, a: .01, peak: .07 }); },
  iceThud: () => { crack(.4, 2600); boom(62, 30, .9, .95); boom(124, 60, .5, .35); noise({ dur: .4, peak: .22, type: 'lowpass', f: 700, f2: 120 }); },
  iceBurst: () => { crack(.75, 4800); boom(56, 28, 1.6, 1); noise({ long: true, dur: 1.1, a: .01, peak: .45, f: 3600, f2: 700, q: .5 }); for (let i = 0; i < 14; i++) tone({ type: 'triangle', f: vary(2100, .5), dur: .35, peak: .04, delay: .05 + i * .055 }); },
  freezeUp: () => { noise({ long: true, dur: 2, a: 1.2, peak: .16, type: 'highpass', f: 3800 }); for (let i = 0; i < 16; i++) tone({ type: 'triangle', f: 900 + i * 110 + Math.random() * 80, dur: .28, peak: .035, delay: i * .12 }); boom(70, 60, 2, .25); },
  anvil: () => { crack(.45, 3800); boom(120, 60, .25, .5); for (const [f, p] of [[1244, .13], [1867, .09], [2794, .06], [3520, .035]]) tone({ type: 'triangle', f: vary(f, .008), dur: 1.1, peak: p }); for (let i = 0; i < 5; i++) noise({ dur: .04, peak: .08, f: vary(5200, .3), q: 3, delay: .05 + i * .05 }); },
  heatUp: () => { noise({ long: true, dur: 1.1, a: .9, peak: .32, type: 'lowpass', f: 260, f2: 2200 }); tone({ type: 'sawtooth', f: 62, f2: 124, dur: 1.05, a: .9, peak: .14 }); },
  forgeWave: () => { noise({ long: true, dur: 1.4, a: .1, peak: .4, type: 'lowpass', f: 2600, f2: 200 }); for (let i = 0; i < 9; i++) tone({ type: 'triangle', f: 196 + i * 41, dur: .5, peak: .06, delay: i * .06 }); boom(52, 28, 1.6, .8); },
  fireOut: () => { crack(.5, 2200); boom(64, 26, 1.8, .9); noise({ long: true, dur: 2.2, a: .04, peak: .42, f: 4200, f2: 700, q: .5 }); tone({ type: 'sawtooth', f: 140, f2: 38, dur: 1.6, a: .02, peak: .13 }); },
  coolIron: () => { for (let i = 0; i < 6; i++) tone({ type: 'triangle', f: vary(700 - i * 60, .1), dur: .16, peak: .07, delay: i * .11 + Math.random() * .05 }); noise({ long: true, dur: 1, a: .2, peak: .09, type: 'highpass', f: 4600 }); },
  // RUNS: dungeon-run gates and the treasure chest
  gateOpen: () => { tone({ type: 'sine', f: 70, f2: 45, dur: 1.1, a: .05, peak: .35 }); noise({ dur: 1, a: .1, peak: .16, type: 'lowpass', f: 900, f2: 160 }); [523, 659, 784].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .07, delay: .5 + i * .12 })); },
  gateShut: () => { tone({ type: 'sine', f: 95, f2: 40, dur: .5, peak: .45 }); noise({ dur: .35, peak: .25, type: 'lowpass', f: 1400, f2: 200 }); tone({ type: 'square', f: 180, f2: 150, dur: .12, peak: .05, delay: .05 }); },
  chestOpen: () => { noise({ dur: .4, peak: .12, type: 'bandpass', f: 700, f2: 300, q: 2 }); [659, 784, 988, 1318, 1568].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .1, delay: .25 + i * .09 })); },
  eliteSplit: () => { noise({ dur: .3, peak: .25, type: 'bandpass', f: 600, f2: 200, q: 1.2 }); tone({ type: 'sine', f: 300, f2: 120, dur: .3, peak: .2 }); },
  // UNLOCK (js/game/unlocks.js): an ability comes back: air and a climbing shimmer while the light flies, then a warm chord as it lands
  remember: () => { noise({ dur: 1.15, a: .9, peak: .07, f: 900, f2: 6200, q: 1.4 }); [392, 494, 587, 740, 880].forEach((f, i) => tone({ type: 'sine', f: f * 2, dur: .3, a: .02, peak: .035, delay: .2 + i * .16 }));
    tone({ type: 'sine', f: 98, f2: 74, dur: .8, peak: .3, delay: 1.13 }); for (const [f, d] of [[392, 0], [494, .03], [587, .06], [784, .1], [1175, .17]]) tone({ type: 'triangle', f, dur: 1.7, a: .01, peak: .095, delay: 1.13 + d }); [1568, 1976, 2349, 3136].forEach((f, i) => tone({ f, dur: .9, a: .01, peak: .035, delay: 1.32 + i * .1 })); },
  rememberBig: () => { noise({ dur: 1.15, a: 1, peak: .12, f: 500, f2: 5200, q: 1 }); [196, 294, 392].forEach(f => tone({ type: 'sawtooth', f, f2: f * 1.5, dur: 1, a: .8, peak: .025 })); [392, 494, 587, 740, 880, 988].forEach((f, i) => tone({ type: 'sine', f: f * 2, dur: .3, a: .02, peak: .035, delay: .15 + i * .15 }));
    boom(62, 38, 1.5, .6, 1.13); noise({ dur: .8, a: .01, peak: .16, type: 'lowpass', f: 2600, f2: 300, delay: 1.13 }); for (const [f, d] of [[196, 0], [294, 0], [392, .03], [494, .06], [587, .09], [784, .13], [1175, .2], [1568, .28]]) tone({ type: 'triangle', f, dur: 2.5, a: .012, peak: .085, delay: 1.13 + d }); [1568, 1976, 2349, 3136, 3951].forEach((f, i) => tone({ f, dur: 1.2, a: .01, peak: .032, delay: 1.4 + i * .11 })); },
  asleep: () => { tone({ type: 'sine', f: 262, f2: 208, dur: .18, peak: .3 }); tone({ type: 'triangle', f: 131, dur: .14, peak: .2, delay: .03 }); },   // a key that isn't remembered yet
  soulChime: () => { [1175, 1568, 2349].forEach((f, i) => tone({ f, dur: .9, a: .02, peak: .05, delay: i * .12 })); },
  soulGet: () => { [784, 1047, 1319].forEach((f, i) => tone({ type: 'triangle', f, dur: .45, peak: .09, delay: i * .06 })); noise({ dur: .4, peak: .04, type: 'highpass', f: 6000 }); },
  soulFirst: () => { [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone({ type: 'triangle', f, dur: .7, peak: .09, delay: i * .08 })); tone({ f: 262, dur: 1.4, a: .1, peak: .08 }); noise({ dur: .9, a: .2, peak: .05, type: 'highpass', f: 5000 }); },
  soulRank: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone({ type: 'sine', f, dur: .6, peak: .09, delay: i * .07 })); tone({ type: 'triangle', f: 196, dur: .9, a: .05, peak: .1 }); },
  soulRelease: () => { [1319, 988, 784].forEach((f, i) => tone({ f, dur: .6, a: .03, peak: .06, delay: i * .1 })); noise({ dur: .8, a: .2, peak: .05, type: 'bandpass', f: 2400, f2: 600, q: .7 }); },
  soulPlace: () => { tone({ type: 'sine', f: 330, f2: 660, dur: .3, peak: .1 }); tone({ f: 1320, dur: .5, peak: .05, delay: .12 }); },
  soulGhost: () => { tone({ type: 'sine', f: 440, f2: 330, dur: .9, a: .15, peak: .07, detune: 12 }); tone({ type: 'sine', f: 660, f2: 495, dur: .9, a: .15, peak: .05 }); },
  soulCannon: () => { [0, .22, .44].forEach(d => { tone({ type: 'sine', f: 70, f2: 40, dur: .35, peak: .35, delay: d }); noise({ dur: .25, peak: .2, type: 'lowpass', f: 900, f2: 200, delay: d }); }); },
  soulFire: () => { noise({ dur: .6, peak: .35, type: 'lowpass', f: 2400, f2: 300 }); tone({ type: 'sawtooth', f: 120, f2: 50, dur: .5, peak: .12 }); },
  soulTide: () => { noise({ dur: 1, a: .15, peak: .2, type: 'bandpass', f: 400, f2: 1600, q: .6 }); [523, 659, 784].forEach((f, i) => tone({ f, dur: .7, peak: .08, delay: .2 + i * .08 })); },
  // STONEFX: a stoneword wakes in your weapon (js/stones/weaponLooks.js; which one plays is the look's `wake` list)
  wakeFire: () => { noise({ dur: .7, a: .08, peak: .26, type: 'lowpass', f: 300, f2: 3200, q: .7 }); tone({ type: 'sawtooth', f: 90, f2: 180, dur: .5, a: .05, peak: .06 }); tone({ type: 'triangle', f: 660, f2: 990, dur: .4, peak: .06, delay: .25 }); },
  wakeFrost: () => { [2093, 1760, 1568, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: .5, peak: .06, delay: i * .07 })); noise({ dur: .8, a: .1, peak: .08, type: 'highpass', f: 5000 }); tone({ f: 523, dur: .9, a: .1, peak: .05 }); },
  wakeStorm: () => { for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .2, f: vary(2600, .4), q: 2.5, delay: i * .045 }); tone({ type: 'sawtooth', f: 880, f2: 110, dur: .35, peak: .07 }); tone({ type: 'square', f: 55, dur: .4, peak: .05, delay: .05 }); },
  wakeTide: () => { tone({ f: 196, f2: 392, dur: .9, a: .25, peak: .12 }); noise({ dur: 1, a: .3, peak: .14, type: 'lowpass', f: 400, f2: 1400, q: .5 }); [587, 784].forEach((f, i) => tone({ f, dur: .5, peak: .05, delay: .45 + i * .1 })); },
  // STRANGE: the shout for a rare event, three sizes, and a giant nobody sees
  // TIDEMARKS (js/data/tidemarks.js)
  // SHOPS (js/smith/)
  smithHit1: () => { tone({ f: 1240, f2: 1180, dur: .5, peak: .13 }); tone({ f: 1860, dur: .3, peak: .06 }); noise({ dur: .05, peak: .3, type: 'highpass', f: 2400 }); tone({ f: 120, f2: 70, dur: .16, peak: .22 }); },
  smithHit2: () => { tone({ f: 1390, f2: 1330, dur: .6, peak: .17 }); tone({ f: 2090, dur: .4, peak: .08 }); noise({ dur: .06, peak: .38, type: 'highpass', f: 2400 }); tone({ f: 126, f2: 68, dur: .18, peak: .28 }); },
  smithHit3: () => { [1560, 2340, 3120].forEach((f, i) => tone({ f, dur: 1.2 - i * .25, peak: .19 / (1 + i) })); noise({ dur: .08, peak: .5, type: 'highpass', f: 2200 }); tone({ f: 134, f2: 60, dur: .26, peak: .36 }); },
  smithBreak: () => { noise({ dur: .22, peak: .32, type: 'bandpass', f: 1800, f2: 500 }); [880, 660, 1100, 740].forEach((f, i) => tone({ type: 'triangle', f, dur: .16, peak: .07, delay: .03 + i * .045 })); },
  smithWake: () => { tone({ f: 98, f2: 196, dur: 1.2, peak: .2 }); [294, 440, 587, 880, 1175].forEach((f, i) => tone({ f, dur: 1.3 - i * .12, peak: .1, delay: .35 + i * .12 })); noise({ dur: 1.2, peak: .08, type: 'bandpass', f: 300, f2: 4200 }); },
  cardDeal: () => { [0, .12, .24].forEach(d => noise({ dur: .09, peak: .16, type: 'bandpass', f: 1400, f2: 3400, delay: d })); },
  stoneSong: () => { [659, 831, 988, 1319, 1661, 1976].forEach((f, i) => tone({ f, dur: 1.5 - i * .12, peak: .12 / (1 + i * .15), delay: i * .075 })); noise({ dur: .9, peak: .05, type: 'highpass', f: 5200, delay: .3 }); },
  markNotYet: () => { tone({ f: 196, f2: 392, dur: .5, peak: .2 }); [523, 659, 784, 1047].forEach((f, i) => tone({ f, dur: .9, peak: .12, delay: .12 + i * .07 })); noise({ dur: .6, peak: .16, type: 'bandpass', f: 500, f2: 3800 }); },
  markCloseCall: () => { tone({ f: 880, f2: 1320, dur: .13, peak: .13 }); tone({ f: 1760, dur: .22, peak: .07, delay: .09 }); },
  markAgain: () => { [988, 1319, 1568].forEach((f, i) => tone({ f, dur: .2, peak: .1, delay: i * .06 })); },
  markBell: () => { [262, 523, 659, 1046, 1571].forEach((f, i) => tone({ f, dur: 1.7 - i * .24, peak: .2 / (1 + i * .7) })); noise({ dur: .08, peak: .2, type: 'highpass', f: 2600 }); },
  calloutRare: () => { [0, .2].forEach((d, i) => { noise({ dur: .3, peak: .3, type: 'lowpass', f: 900, f2: 90, delay: .16 + d }); tone({ f: 130 - i * 20, f2: 52, dur: .4, peak: .34, delay: .16 + d }); tone({ type: 'sawtooth', f: [392, 587][i], dur: .5, peak: .06, delay: .16 + d }); }); [784, 1175, 1568].forEach((f, i) => tone({ type: 'triangle', f, dur: .7, peak: .05, delay: .5 + i * .05 })); },
  calloutUltra: () => { [0, .3, .6].forEach((d, i) => { noise({ dur: .4, peak: .36, type: 'lowpass', f: 1100, f2: 80, delay: .16 + d }); tone({ f: 120 - i * 14, f2: 42, dur: .55, peak: .4, delay: .16 + d }); [1, 1.498].forEach(m => tone({ type: 'sawtooth', f: [294, 392, 587][i] * m, dur: .55, peak: .05, delay: .16 + d })); }); [880, 1175, 1480, 1760, 2349].forEach((f, i) => tone({ type: 'triangle', f, dur: 1, peak: .045, delay: .85 + i * .06 })); },
  calloutLegend: () => { noise({ dur: 1, a: .8, peak: .12, f: 300, f2: 3000, q: .7 }); [0, .42, .84].forEach((d, i) => { noise({ dur: .7, peak: .42, type: 'lowpass', f: 1300, f2: 60, delay: .16 + d }); tone({ f: 105 - i * 12, f2: 32, dur: .95, peak: .5, delay: .16 + d }); [1, 1.26, 1.498, 2].forEach(m => tone({ type: 'sawtooth', f: [220, 262, 330][i] * m, dur: i === 2 ? 1.8 : .6, peak: .042, delay: .16 + d, detune: m * 5 })); }); tone({ f: 660, dur: 2.4, peak: .08, delay: 1.1 }); tone({ f: 1320, dur: 2, peak: .04, delay: 1.1 }); [1319, 1760, 2217, 2637].forEach((f, i) => tone({ f, dur: 1.3, peak: .03, delay: 1.4 + i * .08 })); },
  giantStep: () => { tone({ f: 58, f2: 26, dur: .7, peak: .5 }); noise({ dur: .5, peak: .2, type: 'lowpass', f: 260, f2: 50 }); noise({ dur: .35, peak: .05, f: 2400, delay: .1, q: .6 }); },
  wakeCrown: () => { [523, 659, 784, 1047].forEach((f, i) => tone({ type: 'triangle', f, dur: .6, peak: .08, delay: i * .06 })); tone({ f: 2093, dur: 1, peak: .04, delay: .3 }); },
  // ULTIMATES. Built in layers, so they are big on small speakers too: a deep one for size, its copy an octave up,
  // a sharp crack at the very start, and a long tail that the echo carries on. How loud and how echoing: js/data/sounds.js.
  ultGather: () => { noise({ dur: .36, a: .33, peak: .3, f: 350, f2: 3800, q: .9 }); tone({ type: 'triangle', f: 110, f2: 330, dur: .36, a: .32, peak: .13 }); tone({ f: 660, f2: 1320, dur: .36, a: .33, peak: .05 }); },
  ultWar: () => { boom(62, 36, 1.3, .85); boom(124, 74, .7, .3); crack(.34, 2600); noise({ dur: .6, peak: .3, type: 'lowpass', f: 1100, f2: 160 });
    // the horn: a fifth and an octave, each a little out of tune with itself, opening up and holding
    for (const [f, p, d] of [[147, .13, 0], [148.4, .11, 0], [220, .1, .03], [221.7, .08, .03], [294, .08, .06], [440, .035, .09]]) tone({ type: 'sawtooth', f: f * .97, f2: f, dur: 1.9, a: .07, peak: p, delay: .02 + d });
    boom(70, 40, .8, .4, .42); [587, 880, 1175].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.5, a: .02, peak: .035, delay: .1 + i * .05 })); },
  ultStorm: () => { crack(.55, 4200); noise({ dur: .22, peak: .5, f: 1700, f2: 500, q: .5 }); boom(66, 30, 1.6, .8, .03); boom(132, 60, .9, .28, .03);
    noise({ long: true, dur: 2.4, a: .06, peak: .5, type: 'lowpass', f: 520, f2: 90, delay: .06 }); for (const d of [.42, .8, 1.25]) noise({ long: true, dur: .6, a: .12, peak: .26, type: 'lowpass', f: 380, f2: 120, delay: d }); },
  stormBolt: () => { crack(.3, vary(5200, .2)); for (let i = 0; i < 4; i++) noise({ dur: .045, peak: .2, f: vary(3000, .4), q: 2, delay: .02 + i * .04 }); tone({ type: 'sawtooth', f: vary(980), f2: 120, dur: .22, peak: .09 }); boom(110, 55, .3, .3); },
  stormEnd: () => { crack(.75, 5200); boom(58, 28, 2, 1); boom(116, 52, 1.2, .42); noise({ dur: .4, peak: .6, f: 2200, f2: 300, q: .4 }); noise({ long: true, dur: 2.6, a: .02, peak: .5, type: 'lowpass', f: 900, f2: 80 });
    for (let i = 0; i < 9; i++) noise({ dur: .05, peak: .16 - i * .012, f: vary(4200, .35), q: 3, delay: .16 + i * .075 }); },
  ultNight: () => { noise({ long: true, dur: 1.7, a: .25, peak: .22, f: 1900, f2: 220, q: .7 }); boom(82, 41, 1.7, .5); tone({ type: 'triangle', f: 164, f2: 82, dur: 1.5, a: .1, peak: .16 });
    for (const [f, d] of [[311, .06], [466, .12], [622, .2]]) tone({ f, f2: f * .94, dur: 1.5, a: .25, peak: .06, delay: d, detune: 9 }); },
  nightDash: () => { noise({ dur: .17, a: .04, peak: .32, f: vary(5200, .15), f2: 1700, q: 2.2 }); tone({ type: 'triangle', f: vary(2500, .1), f2: 1500, dur: .2, a: .03, peak: .05 }); },
  nightEnd: () => { crack(.6, 6000); for (const f of [1244, 1867, 2489, 3322]) tone({ type: 'triangle', f: vary(f, .01), dur: 1.3, peak: .07 }); noise({ dur: .3, peak: .45, f: 5200, f2: 1300, q: 1.1 }); boom(74, 33, 1.3, .95, .01); boom(148, 66, .6, .35, .01); },
  ultBloom: () => { for (let i = 0; i < 6; i++) tone({ type: 'triangle', f: 130 + i * 24, f2: 190 + i * 40, dur: .22, a: .05, peak: .08, delay: i * .085 }); noise({ long: true, dur: .8, a: .5, peak: .16, type: 'lowpass', f: 300, f2: 1500 });
    for (const f of [131, 196, 262]) tone({ type: 'triangle', f, f2: f * 1.5, dur: .85, a: .5, peak: .09 }); },
  bloomOpen: () => { boom(78, 44, 1.2, .8); boom(156, 88, .7, .3); noise({ dur: .7, a: .04, peak: .3, type: 'lowpass', f: 2200, f2: 300 }); for (const f of [262, 330, 392, 523]) tone({ type: 'triangle', f, dur: 2, a: .04, peak: .085 });
    [1047, 1319, 1568, 2093, 2637, 3136].forEach((f, i) => tone({ f, dur: .9, a: .01, peak: .055, delay: .08 + i * .075 })); },
  ultStars: () => { for (let i = 0; i < 12; i++) { const f = [2637, 2093, 1760, 1568, 1319, 1047][i % 6] * (i < 6 ? 1 : .5); tone({ f, f2: f * .82, dur: .5, a: .01, peak: .06, delay: i * .11 }); }
    noise({ long: true, dur: 1.6, a: .3, peak: .14, f: 4200, f2: 900, q: .8 }); boom(98, 65, 1.2, .3); },
  starHit: () => { boom(vary(120), 60, .3, .4); [1568, 2349, 3136].forEach((f, i) => tone({ type: 'triangle', f: vary(f, .04), dur: .3, peak: .06, delay: i * .03 })); noise({ dur: .12, peak: .2, f: 3200, q: .8 }); },
  starEnd: () => { tone({ f: 2300, f2: 420, dur: .5, a: .3, peak: .11 }); noise({ dur: .5, a: .45, peak: .24, f: 4000, f2: 900, q: 1.2 }); const d = .5;   // the fall; it lands half a second in
    crack(.65, 3600, d); boom(60, 30, 1.8, 1, d); boom(120, 58, 1, .4, d); noise({ long: true, dur: 1.4, peak: .5, type: 'lowpass', f: 2400, f2: 120, delay: d }); [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone({ type: 'triangle', f, dur: 1.3, a: .01, peak: .07, delay: d + .05 + i * .05 })); },
  ultArmy: () => { crack(.4, 1500); boom(55, 32, 1.8, .85); boom(110, 62, 1, .34); noise({ long: true, dur: 2.2, a: .1, peak: .36, type: 'lowpass', f: 260, f2: 950, q: .7 });
    for (const [f, d] of [[147, 0], [175, .12], [220, .24], [294, .36], [349, .5]]) for (const c of [-9, 9]) tone({ type: 'triangle', f, dur: 2, a: .5, peak: .075, delay: d, detune: c }); for (let i = 0; i < 10; i++) noise({ dur: .045, peak: .17, f: vary(2200, .35), q: 4, delay: .3 + i * .085 }); },
  packHowl: () => { for (const [m, p, c] of [[1, .15, 0], [1, .09, 12], [2, .045, 0], [3, .018, 0]]) { tone({ f: 262 * m, f2: 523 * m, dur: .42, a: .16, peak: p, detune: c }); tone({ f: 523 * m, f2: 494 * m, dur: 1, a: .16, peak: p, delay: .24, detune: c }); tone({ f: 494 * m, f2: 330 * m, dur: .5, a: .12, peak: p * .7, delay: .95, detune: c }); }
    noise({ long: true, dur: 1.2, a: .3, peak: .05, f: 1500, f2: 900, q: 1 }); },
  hitHeavy: () => { boom(vary(98), 40, .3, .5); boom(196, 80, .14, .2); crack(.2, 1900); },
  // MINIONS: necromancy (bones rattling up out of the ground, crumbling, commands, bone armor, the army)
  boneRise: () => { noise({ dur: .45, a: .05, peak: .16, type: 'lowpass', f: 300, f2: 1400, q: .7 }); for (let i = 0; i < 4; i++) noise({ dur: .04, peak: .14, f: vary(2200, .3), q: 4, delay: .15 + i * .06 }); tone({ type: 'sine', f: 196, f2: 294, dur: .5, a: .1, peak: .05, detune: 15 }); },
  boneCrumble: () => { for (let i = 0; i < 5; i++) noise({ dur: .05, peak: .12, f: vary(1800, .4), q: 3, delay: i * .045 }); noise({ dur: .4, peak: .1, type: 'lowpass', f: 900, f2: 200, delay: .05 }); },
  // SKILLS: Piercing Shot. The string snaps, a long thin whistle flies away
  pierceShot: () => { tone({ type: 'triangle', f: 420, f2: 210, dur: .10, peak: .14 }); noise({ dur: .04, peak: .16, f: 2600, q: 1 }); noise({ dur: .34, a: .02, peak: .13, f: 5200, f2: 1700, q: 5, delay: .02 }); tone({ f: 1900, f2: 900, dur: .26, a: .02, peak: .025, delay: .02 }); },
  // SKILLS: Venom Cloud. The flask breaks right away, then the poison hisses and bubbles
  vialSmash: () => { noise({ dur: .06, peak: .26, f: 3800, q: .8, delay: .13 }); for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: vary(2900, .35), dur: .10, peak: .04, delay: .14 + i * .03 }); noise({ long: true, dur: 1.1, a: .10, peak: .10, f: 2600, f2: 800, q: .8, delay: .16 }); for (let i = 0; i < 5; i++) tone({ f: vary(240, .3), f2: vary(520, .2), dur: .07, peak: .06, delay: .32 + i * .13 }); },
  // SKILLS: Briar Lash. The vine swishes out, cracks at its end
  whipCrack: () => { noise({ dur: .2, a: .07, peak: .12, f: 700, f2: 3200, q: 1.4 }); noise({ dur: .05, peak: .3, f: 3600, f2: 1500, q: .9, delay: .19 }); tone({ type: 'triangle', f: 900, f2: 170, dur: .08, peak: .10, delay: .19 }); for (let i = 0; i < 3; i++) noise({ dur: .05, peak: .07, f: vary(1500, .3), q: 3, delay: .27 + i * .05 }); },
  boneCommand: () => { tone({ type: 'sawtooth', f: 147, f2: 220, dur: .35, a: .02, peak: .07 }); tone({ type: 'sawtooth', f: 156, f2: 233, dur: .35, a: .02, peak: .05 }); noise({ dur: .3, peak: .12, f: 700, f2: 2400, q: 1.2 }); },
  boneArmor: () => { for (let i = 0; i < 6; i++) noise({ dur: .05, peak: .1, f: vary(2600, .3), q: 4, delay: i * .05 }); tone({ type: 'triangle', f: 392, f2: 523, dur: .5, peak: .06, delay: .1 }); },
  armyRise: () => { tone({ type: 'sawtooth', f: 65, f2: 98, dur: 1.4, a: .3, peak: .1 }); tone({ type: 'sawtooth', f: 69, f2: 104, dur: 1.4, a: .3, peak: .08 }); noise({ dur: 1.4, a: .2, peak: .2, type: 'lowpass', f: 250, f2: 1200, q: .6 }); [294, 349, 440].forEach((f, i) => tone({ f, dur: .9, a: .1, peak: .04, delay: .4 + i * .1, detune: 20 })); },
};

Object.assign(SOUNDS, orrenSounds({ tone, noise, boom, crack, vary }), orrenNewSounds({ tone, noise, boom, crack, vary }));   // THE GUARDIAN: js/audio/orrenSounds.js
Object.assign(SOUNDS, butterflySounds({ tone, noise, boom, vary }), wanderSounds({ tone, noise, boom, crack, vary }));   // FLUTTER: js/audio/butterflySounds.js · PEACE: js/audio/wanderSounds.js

// Throttle: the same sound can't restart faster than this (seconds).
// MINIONS: boneRise/boneCrumble throttled
const GAP = { boneRise: .07, boneCrumble: .08, evolveTick: .03, iceSpike: .07, icicle: .09, shatter: .12, cardTick:.095, turn:.09, sparkles:.16, hit: .045, crit: .06, block: .08, hurt: .12, coin: .05, poof: .06, arrow: .08, swing: .05, eliteSpawn: .4, stormBolt: .09, nightDash: .07, starHit: .07, hitHeavy: .12, soulChime: .25, rareSpawn: 1.2, rareDrop: .3 };
const last = {};

// more = changes for this one time, in the words of js/data/sounds.js: sfx('roar', { big: true, echo: .5, duck: 1.5 })
let count = 0; export const soundCount = () => count, lastSound = { name: '', at: -1e9 };   // FREESOUNDS: has anything been heard since? (js/audio/menuSounds.js)
let quiet = false; export const hush = on => { quiet = on; };   // SCENE VIEWER: silent while a scene is run up to a moment
export function sfx(name, more) {
  if (name) name = pickName(name);   // FREESOUNDS
  if (quiet || !ctx || vol <= 0 || (!SOUNDS[name] && !recorded.has(name))) return;
  const now = ctx.currentTime;
  if (now - (last[name] ?? -1) < (SOUNDS_DATA[name]?.gap ?? GAP[name] ?? .03) || crowded(SOUNDS_DATA[name], now)) return;
  last[name] = now; count++; lastSound.name = name; lastSound.at = performance.now();
  try { make(name, more); } catch (e) { /* never let sound break the game */ }
}
function make(name, more) {
  const own = SOUNDS_DATA[name], s = more ? { ...own, ...more, ...(own?.free ? { volume: own.volume * (more.volume ?? 1), pitch: own.pitch } : {}) } : own, list = recorded.get(name);
  out = pathFor(!list?.length && s?.code ? { ...s, volume: s.code * (more?.volume ?? 1) } : s, s?.seconds ?? 3);
  if (s?.duck) duckFor(s.duck);
  if (s?.free) playFree(name, list, s, more); else if (list?.length) playRecording(list, s); else SOUNDS[name]();
  out = bus.master;
}
// CHECKS: makes sounds without speakers and hands back the samples, so loudness, clipping and length can be measured
// (tools/sound-check.mjs). what = a name, or [[name, start in seconds], ...] to hear them on top of each other.
export async function renderSound(what, seconds = 5, rate = 44100, code = false) {   // code = the backup sounds, as if no file were there
  const off = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate); if (code) recorded.clear(); else await Promise.all(loadRecordings(off));
  const was = { ctx, bus, noiseBuf, vol, out };
  try {
    test = true; vol = 1; ctx = off; bus = wire(off); noiseBuf = hiss(off);
    for (const [name, at] of typeof what === 'string' ? [[what, 0]] : what) { when = at; make(pickName(name)); }
  } finally { ({ ctx, bus, noiseBuf, vol, out } = was); when = 0; test = false; }
  return off.startRendering();
}
export const soundNames = () => Object.keys(SOUNDS);
export const hasRecording = name => recorded.get(name)?.length || 0;   // how many of its files are here (free-sounds-test.html)

export function cycleVolume() {
  init();
  vol = vol >= 1 ? .5 : vol > 0 ? 0 : 1;
  setLevel();
  try { localStorage.setItem('tf_vol', String(vol)); } catch (e) { /* storage blocked */ }
  dispatchEvent(new Event('tf-volume'));
  return vol;
}
export function volumeLabel() { return vol > 0 ? 'Sound' : 'Muted'; }
// The HUD button's drawn icon (a name from js/ui/icons.js) for the current volume.
export function volumeIcon() { return vol >= .75 ? 'soundHigh' : vol > 0 ? 'soundLow' : 'soundOff'; }
export function getVolume() { return vol; }
// The shared audio context (null until the player's first click or key press). Music uses it too.
export function audioContext() { return ctx; }
export const mixOut = () => bus?.all || null;
export const softOut = () => bus?.master || null;   // the way of the small sounds: follows the Volume slider and steps back for big moments (js/audio/ambience.js)
export function setVolume(v) {
  init(); vol = Math.max(0, Math.min(1, v));
  setLevel();
  try { localStorage.setItem('tf_vol', String(vol)); } catch (e) { /* storage blocked */ }
  dispatchEvent(new Event('tf-volume'));
}
