// Background music. One looping track per zone, played with Web Audio so the loop has no gap.
// Starts after the player's first click or key press (browsers block sound before that).
import { audioContext, getVolume, mixOut, onDuck } from './audio.js';
import { DUCK } from './data/sounds.js';
import { trackFor } from './data/music.js';

const KEY_VOL = 'tf_music', KEY_ON = 'tf_music_on';
let musicVol = .7, musicOn = true, held = false;   // held = THE HUSH: no music while she says so
try {
  const v = parseFloat(localStorage.getItem(KEY_VOL)); if (!isNaN(v)) musicVol = Math.max(0, Math.min(1, v));
  if (localStorage.getItem(KEY_ON) === '0') musicOn = false;
} catch (e) { /* storage blocked */ }

let want = null, gain = null, dip = null, src = null, current = null, loading = null, ctxFor = null;
const buffers = new Map();

function target() {
  if (document.hidden || held || !musicOn || getVolume() <= 0) return 0;
  return musicVol;
}
function apply(fast) {
  const ctx = audioContext(); if (!ctx || !gain) return;
  gain.gain.setTargetAtTime(target(), ctx.currentTime, fast ? .12 : 1);
}
// Fetched and unpacked while the game loads (an offline context may do that before the first click), so it starts at once later on.
function load(track) {
  if (!buffers.has(track.file)) {
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 44100);
    buffers.set(track.file, fetch(track.file, { priority: 'low' }).then(r => r.arrayBuffer()).then(b => off.decodeAudioData(b)));
    buffers.get(track.file).catch(() => buffers.delete(track.file));
  }
  return buffers.get(track.file);
}
async function begin() {
  const ctx = audioContext();
  if (!ctx || !want || current === want.name || loading === want.name) return;
  const track = want; loading = track.name;
  try {
    const buf = await load(track);
    if (want !== track) return; // the wanted track changed while loading
    if (src) { try { src.stop(); } catch (e) { /* already stopped */ } }
    if (!gain || ctxFor !== ctx) { gain = ctx.createGain(); dip = ctx.createGain(); gain.connect(dip); dip.connect(mixOut()); ctxFor = ctx; }
    gain.gain.value = 0;
    src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    src.loopStart = Math.min(track.loopStart, buf.duration - 1); src.loopEnd = buf.duration;
    src.connect(gain); src.start();
    const first = !current; current = track.name;
    apply(first);   // the first one is there right away, a change of track comes in slowly
  } catch (e) { /* missing file or no audio: the game plays on without music */ }
  finally { if (loading === track.name) loading = null; }
}

export function startMusic(zone) { want = trackFor(zone); if (musicOn) load(want).catch(() => {}); begin(); }
// A fight without music: the track runs on unheard and swells up again when it is let go.
export function holdMusic(on) { if (held === !!on) return; held = !!on; apply(false); }
// Fade out quickly (used right before travelling to another zone).
export function fadeMusic() {
  const ctx = audioContext(); if (!ctx || !gain) return;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  gain.gain.setTargetAtTime(0, ctx.currentTime, .2);
}
// Step back for a big moment (an ultimate, a boss's entrance), then come back by itself. depth = how much stays (0 to 1).
let duckedTo = 0;
export function duckMusic(seconds, depth = DUCK.music) {
  const ctx = audioContext(); if (!ctx || !dip) return;
  const t = ctx.currentTime, end = t + seconds; if (end < duckedTo) return; duckedTo = end;   // a longer one already runs
  const p = dip.gain; p.cancelScheduledValues(t); p.setTargetAtTime(depth, t, DUCK.down); p.setTargetAtTime(1, end, DUCK.up);
}
onDuck(s => duckMusic(s));
export function getMusicVolume() { return musicVol; }
export function setMusicVolume(v) {
  musicVol = Math.max(0, Math.min(1, v));
  try { localStorage.setItem(KEY_VOL, String(musicVol)); } catch (e) { /* storage blocked */ }
  apply(true);
}
export function isMusicOn() { return musicOn; }
export function setMusicOn(on) {
  musicOn = !!on;
  try { localStorage.setItem(KEY_ON, musicOn ? '1' : '0'); } catch (e) { /* storage blocked */ }
  apply(true);
}
export function musicState() { const ctx = audioContext(); return { want: want?.name, current, gain: gain ? gain.gain.value : null, dip: dip ? dip.gain.value : null, ctx: ctx?.state, time: ctx?.currentTime }; }

for (const t of ['pointerdown', 'pointerup', 'keydown', 'tf-begin', 'tf-volume']) addEventListener(t, () => begin());   // tf-volume also comes when sound was allowed from the start (soundAllowed in js/audio.js)
addEventListener('tf-volume', () => apply(true));
addEventListener('tf-leave', fadeMusic);
document.addEventListener('visibilitychange', () => apply(true));
