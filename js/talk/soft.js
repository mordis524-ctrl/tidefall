// THE ONE SOFT SOUND OF A CONVERSATION: when he picks an answer, and once when a line appears that nobody has recorded. Made in code, no bells, no chimes.
//   soft.play()           the chosen one, never twice within a blink        soft.next()   the next of the three (test links)
//   make(ctx, out, id)    writes one into any sound context, also for the check in tools/talk/check.mjs
import { audioContext, getVolume, mixOut } from '../audio.js';
import { SOFT } from '../data/talkLook.js';

const ids = Object.keys(SOFT.list), KEY = 'tf_talk_sound'; let id = SOFT.first, last = -9; const airs = new WeakMap();
try { const s = localStorage.getItem(KEY); if (ids.includes(s)) id = s; } catch { /* this visit only */ }
function air(c) { if (!airs.has(c)) { const b = c.createBuffer(1, c.sampleRate * .4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; airs.set(c, b); } return airs.get(c); }
function low(c, out, t, { f, to, slide, attack, fade, peak, type = 'sine' }) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + slide);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.setTargetAtTime(0, t + attack, fade); o.connect(g); g.connect(out); o.start(t); o.stop(t + attack + fade * 8);
}
function breath(c, out, t, { f, to, slide, attack, fade, peak, q = .7, type = 'lowpass' }) {
  const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = air(c); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + slide);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.setTargetAtTime(0, t + attack, fade); s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t + Math.min(.39, attack + fade * 8));
}
const MAKE = {
  // a fingertip on felt over wood
  tap(c, o, t) { low(c, o, t, { f: 210, to: 128, slide: .05, attack: .004, fade: .028, peak: .62 }); breath(c, o, t, { f: 900, to: 320, slide: .05, attack: .003, fade: .012, peak: .3 }); },
  // one page turned over
  page(c, o, t) { breath(c, o, t, { f: 500, to: 1500, slide: .1, attack: .05, fade: .03, peak: .9, type: 'bandpass' }); breath(c, o, t + .085, { f: 1100, to: 420, slide: .07, attack: .008, fade: .024, peak: .75, type: 'bandpass' }); },
  // a drop into still water: it rises a little, that is the bubble closing
  drop(c, o, t) { low(c, o, t, { f: 300, to: 520, slide: .07, attack: .008, fade: .026, peak: .42 }); low(c, o, t, { f: 150, to: 120, slide: .05, attack: .005, fade: .02, peak: .2 }); },
};
export const make = (c, out, which, at = 0) => MAKE[which](c, out, at);
export const soft = {
  get id() { return id; }, get name() { return SOFT.list[id]; }, get place() { return ids.indexOf(id) + 1; }, count: ids.length, heard: 0,
  play() {
    const now = performance.now() / 1000; if (now - last < .45) return; last = now; soft.heard++;      // a pick and the line that answers it are one press, so one sound
    const c = audioContext(), to = mixOut(); if (!c || !to || getVolume() <= 0) return;
    const g = c.createGain(); g.gain.value = getVolume() * SOFT.volume; g.connect(to); make(c, g, id, c.currentTime + .005); setTimeout(() => g.disconnect(), 700);
  },
  next() { id = ids[(ids.indexOf(id) + 1) % ids.length]; try { localStorage.setItem(KEY, id); } catch { /* this visit only */ } last = -9; soft.play(); },
};
