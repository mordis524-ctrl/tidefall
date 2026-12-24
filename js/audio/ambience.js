// BIRDS, WIND AND WATER of Bellwake Vale, made in code, nothing to download. Numbers: js/data/ambience.js.
//   createBed(ctx, out)       the sounds themselves (also used by tools/ambience-check.mjs, without speakers)
//   placeAt(x, z, demo)       pure: what can be heard where
//   createAmbience(...)       the game's side: once a frame from js/game/start.js
import { audioContext, getVolume, softOut } from '../audio.js';
import { AMBIENCE as A } from '../data/ambience.js';
import { along, brook, radius, region } from '../zones/bellwake.js';
import { FALL, inCave } from '../data/demo/cave.js';

const between = ([a, b]) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

// ---- what can be heard where ----
const bank = brook.flatMap(b => Array.from({ length: 41 }, (_, i) => along(b, i / 40)));
const fade = (d, [full, gone]) => { const k = Math.min(1, Math.max(0, (gone - d) / (gone - full))); return k * k; };
const side = (dx, d) => d < 1 ? 0 : Math.max(-.7, Math.min(.7, dx / d * Math.min(1, d / 14)));   // left or right on the screen
export function placeAt(x, z, demo = false) {
  if (demo && inCave(x, z)) return { id: 'cave', wind: A.places.cave.wind, leaves: 0, brook: A.places.cave.brook, sea: 0, fall: 0, pan: { brook: 0, sea: 0, fall: 0 } };
  const edge = radius - Math.hypot(x, z), away = edge < -8 && x > -150, id = away ? 'hill' : region(x, z), P = A.places[id];
  let d = 1e9, bx = 0; for (const [a, b] of bank) { const q = Math.hypot(a - x, b - z); if (q < d) { d = q; bx = a - x; } }
  const f = Math.hypot(FALL.lip[0] - x, FALL.lip[1] - z), den = x < -154;   // den = the hollow under the hill in the west, no sky there
  return { id, wind: den ? .2 : P.wind, leaves: den || away ? 0 : P.wind, brook: fade(d, A.reach.brook), sea: den ? 0 : away ? .2 : fade(Math.max(0, edge), A.reach.sea), fall: demo ? fade(f, A.reach.fall) : 0,
    pan: { brook: side(bx, d), sea: away ? 0 : side(x, Math.max(8, edge)) * .7, fall: side(FALL.lip[0] - x, f) } };
}

// ---- the recordings nobody recorded: a few seconds of noise that joins up with itself ----
const RATE = 32000;
function loop(seconds, fill) {   // the end is blended into the start, so nobody hears where it turns over
  const n = seconds * RATE, over = RATE, b = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: RATE });
  for (let ch = 0; ch < 2; ch++) {
    const d = fill(n + over, ch), o = b.getChannelData(ch); let sum = 0;
    for (let i = 0; i < n; i++) { const k = i / over; o[i] = k < 1 ? d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k) : d[i]; sum += o[i] * o[i]; }
    const g = .25 / Math.sqrt(sum / n); for (let i = 0; i < n; i++) o[i] *= g;
  }
  return b;
}
function pink(n) {
  const d = new Float32Array(n); let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; a = .997 * a + .029 * w; b = .985 * b + .032 * w; c = .95 * c + .048 * w; d[i] = a + b + c + w * .05; }
  return d;
}
function babble(n) {   // a brook: soft hiss, and hundreds of small bubbles that each ring for a moment
  const d = new Float32Array(n); let low = 0, slow = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; low += (w - low) * .22; slow += (low - slow) * .05; d[i] = (low - slow) * .16; }
  for (let k = n / RATE * 55; k > 0; k--) {
    const at = Math.floor(Math.random() * n), f = 380 * 2 ** (Math.random() * 1.9), long = .02 + Math.random() * .05, len = Math.min(n - at, Math.floor(long * 5 * RATE)), loud = .05 + .3 * Math.random() ** 3; let ph = 0;
    for (let i = 0; i < len; i++) { const t = i / RATE; ph += 2 * Math.PI * f * (1 + t * 3.2) / RATE; d[at + i] += Math.sin(ph) * loud * Math.exp(-t / long) * Math.min(1, t / .003); }
  }
  return d;
}
let made = null;
const sources = () => made ??= { air: loop(9, pink), water: loop(11, babble) };

// ---- the birds. Each one is a handful of whistled notes: [start, length, from, to, loudness] ----
const BIRDS = {
  song() { const out = []; let t = 0, f = 2300 + Math.random() * 500; for (let i = 0, n = 4 + Math.floor(Math.random() * 4); i < n; i++) { const len = .07 + Math.random() * .13, to = Math.max(1900, Math.min(3700, f * 2 ** ((Math.random() - .5) * .7))); out.push([t, len, f, to, .6 + Math.random() * .4]); t += len + .03 + Math.random() * .09; f = to * 2 ** ((Math.random() - .5) * .4); } return out; },
  twoNote() { const f = 3000 + Math.random() * 450; return [[0, .34, f, f * .985, .9], [.42, .42, f * .84, f * .82, 1]]; },
  trill() { const f = 2700 + Math.random() * 600, n = 7 + Math.floor(Math.random() * 6); return Array.from({ length: n }, (_, i) => [i * .072, .05, f * 1.12, f * .94, .5 + .5 * Math.sin(Math.PI * (i + 1) / (n + 1))]); },
  coo() { const f = 480 + Math.random() * 70; return [[0, .24, f * .9, f, .6], [.3, .55, f * 1.08, f * .98, 1], [1.02, .34, f * .95, f * .9, .7], [1.45, .34, f * .95, f * .88, .5]]; },
};

export function createBed(ctx, out) {
  const S = sources(), all = ctx.createGain(); all.gain.value = 0; all.connect(out);
  const layer = (buffer, rate, ...filters) => {
    const s = ctx.createBufferSource(); s.buffer = buffer; s.loop = true; s.playbackRate.value = rate; let end = s;
    for (const [type, f, q = .5] of filters) { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; end.connect(n); end = n; }
    const swing = ctx.createGain(), g = ctx.createGain(), p = ctx.createStereoPanner(); g.gain.value = 0; end.connect(swing); swing.connect(g); g.connect(p); p.connect(all); s.start(0, Math.random() * buffer.duration);
    return { s, g: g.gain, swing: swing.gain, pan: p.pan };
  };
  const L = {
    wind: layer(S.air, .8, ['highpass', 90], ['lowpass', 620, .4]), leaves: layer(S.air, 1.35, ['highpass', 2400], ['lowpass', 6500]),
    brook: layer(S.water, 1, ['highpass', 260], ['lowpass', 4200]), sea: layer(S.air, .62, ['highpass', 110], ['lowpass', 1500]), fall: layer(S.air, 1.1, ['highpass', 220], ['lowpass', 3600]),
  };
  // birds sit a little way off: soft top, and a faint echo from the hills
  const far = ctx.createBiquadFilter(), echo = ctx.createDelay(1), back = ctx.createGain(), dark = ctx.createBiquadFilter(); far.type = dark.type = 'lowpass'; far.frequency.value = 5200; dark.frequency.value = 2600; echo.delayTime.value = .27; back.gain.value = .2;
  far.connect(all); far.connect(dark); dark.connect(echo); echo.connect(back); back.connect(all);
  let gust = 0, wave = 0;
  return {
    all: all.gain,
    // levels = placeAt(...), beds = how much of them is left (a fight pushes them down)
    set(P, beds = 1, soon = .7) { const t = ctx.currentTime; for (const k in L) { L[k].g.setTargetAtTime(P[k] * A.beds[k] * beds, t, soon); if (P.pan[k] !== undefined) L[k].pan.setTargetAtTime(P.pan[k], t, soon); } },
    // called now and then: writes the next gust and the next wave as soon as the last one is over
    breathe(t = ctx.currentTime) {
      if (t >= gust) { const n = between(A.gust.every), v = A.gust.low + Math.random() * (A.gust.high - A.gust.low); for (const k of ['wind', 'leaves']) { L[k].swing.setTargetAtTime(v, t, n * .22); L[k].swing.setTargetAtTime(A.gust.low, t + n * .6, n * .2); } gust = t + n; }
      if (t >= wave) { const n = between(A.swell.every); L.sea.swing.setTargetAtTime(A.swell.high * (.7 + .3 * Math.random()), t, n * .13); L.sea.swing.setTargetAtTime(A.swell.low, t + n * .42, n * .2); wave = t + n; }
    },
    bird(kind, pan = 0, near = 1, t = ctx.currentTime + .02) {
      const p = ctx.createStereoPanner(), loud = A.birds[kind] * near; p.pan.value = pan; p.connect(far); let end = t, last;
      for (const [at, len, f, to, v] of BIRDS[kind]()) {
        const o = ctx.createOscillator(), g = ctx.createGain(), a = t + at; o.frequency.setValueAtTime(f, a); o.frequency.exponentialRampToValueAtTime(to, a + len);
        g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(loud * v, a + Math.min(.035, len * .3)); g.gain.setTargetAtTime(0, a + len * .6, len * .16); o.connect(g); g.connect(p); o.start(a); o.stop(a + len * 1.6); if (a + len * 1.6 >= end) { end = a + len * 1.6; last = o; }
      }
      last.onended = () => p.disconnect(); return end - t;
    },
    stop() { for (const k in L) try { L[k].s.stop(); } catch { /* already */ } all.disconnect(); },
  };
}

// ---- the game's side ----
// here() = is somebody in the Vale to hear it, foes() = the enemies
export function createAmbience({ player, foes, here, demo = false }) {
  sources();   // made behind the loading screen, not on the first click
  let bed = null, tick = 0, next = 2, war = 0, on = false, bye = false, shown = null;
  const level = v => { if (bed) bed.all.setTargetAtTime(v, audioContext().currentTime, v ? .9 : .15); };
  addEventListener('tf-leave', () => { bye = true; on = false; level(0); });
  document.addEventListener('visibilitychange', () => { if (on) level(document.hidden ? 0 : A.all); });
  return {
    state: () => ({ on, war, place: shown?.id, levels: shown, playing: !!bed }),
    update(dt) {
      const ctx = audioContext(), out = softOut(); if (!ctx || !out || bye) return;
      const now = !!here(); if (now !== on) { on = now; if (on) bed ??= createBed(ctx, out); level(on && !document.hidden ? A.all : 0); tick = 0; }
      if (!on || getVolume() <= 0) return;
      const { x, z } = player.position; war = Math.max(0, war - dt);
      if ((tick -= dt) <= 0) {
        tick = .25; if (foes().some(e => !e.dead && !e.calm && Math.hypot(e.g.position.x - x, e.g.position.z - z) < A.near)) war = A.fight.calmAfter;
        shown = placeAt(x, z, demo); bed.set(shown, war > 0 ? A.fight.beds : 1); bed.breathe();
      }
      if (war > 0) { next = Math.max(next, 1.5); return; }
      if ((next -= dt) > 0) return;
      const P = A.places[shown.id]; next = between(P.every); if (!P.birds.length) return;
      const kind = pick(P.birds), pan = Math.random() * 1.6 - .8, near = .45 + Math.random() * .55, len = bed.bird(kind, pan, near);
      if (Math.random() < A.answer) bed.bird(kind, -pan * .9, near * .6, ctx.currentTime + len + .3 + Math.random() * .6);
    },
  };
}
