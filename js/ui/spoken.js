// WORDS SOMEBODY SAYS WHILE THE GAME GOES ON: a line or two low in the picture, no window, nothing to click away. The butterfly
// (js/butterfly/) and the boss stories (js/stories/) use it. One at a time; a new one waits for nobody and takes the place of the old.
//   say({ look, parts, voice: [folder, name], skip, onDone(heard) })   look = 'butterfly' | 'story' · parts = the words, cut where the picture changes
//   update(dt, free)   once a frame. free = false (a window is open): it hides and waits, then goes on
//   stop()             away with it, without onDone
// A VOICE LATER: put the file in assets/audio/voices/<folder>/ and one line in its lines.json: { "<name>.0": ["file.mp3", seconds] }.
// One file for all parts of a line. The words then follow the voice. No file, no sound, or the Voices slider at 0 = the words alone.
import { recorded } from '../quests/recorded.js';

const CSS = `
#spoken{position:fixed;left:50%;bottom:27%;transform:translateX(-50%);width:max-content;max-width:min(84vw,1080px);z-index:19;pointer-events:none;text-align:center;opacity:0;transition:opacity .35s}
#spoken.on{opacity:1}#spoken p{margin:0;text-wrap:balance;-webkit-text-stroke:7px #0a1030;paint-order:stroke fill}
#spoken.butterfly p{font:800 max(23px,min(1.75vw,3.1vh))/1.25 Nunito,sans-serif;color:#d2f4ff;filter:drop-shadow(0 0 12px #2f8dff99)}
#spoken.story{bottom:25%;padding:14px 46px;background:radial-gradient(closest-side,#070d22c4,#070d2288 62%,#070d2200)}
#spoken.story p{font:500 max(24px,min(1.85vw,3.3vh))/1.38 Fraunces,Georgia,serif;color:#fff3d4;-webkit-text-stroke-width:5px}
#spoken p{animation:spokenIn .5s ease-out both}@keyframes spokenIn{from{opacity:0;transform:translateY(8px)}}
#spoken button{pointer-events:auto;margin:10px auto 0;display:block;font:700 max(14px,min(1vw,1.8vh)) Nunito,sans-serif;color:#cfeef2;background:#082a4ad9;border:2px solid #4fb7b0aa;border-radius:999px;padding:5px 18px;cursor:pointer}
#spoken button[hidden]{display:none}#spoken button:hover{background:#12486e;color:#fff}#spoken:not(.on) button{pointer-events:none}
body.inMenu #spoken{visibility:hidden}@media (prefers-reduced-motion:reduce){#spoken p{animation:none}}`;
export const WORDS_A_SECOND = 2.5;
export const secondsFor = text => Math.max(1.7, text.split(/\s+/).length / WORDS_A_SECOND + .55);

let box = null, now = null;
function build() {
  if (box) return box; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  box = document.createElement('div'); box.id = 'spoken'; box.setAttribute('role', 'status'); box.innerHTML = '<p></p><button type="button" hidden>Skip</button>';
  box.lastChild.addEventListener('click', e => { e.stopPropagation(); now?.skip(); }); document.body.append(box); return box;
}
function draw(text) { const p = box.firstChild, q = p.cloneNode(false); q.textContent = text; p.replaceWith(q); }   // a new paragraph, so it comes in again

export function say({ look = 'story', parts, voice = null, skip = false, onDone = () => {} }) {
  stop(); build(); const all = parts.join(' '), me = now = { i: -1, t: 0, over: false, waiting: false, hidden: false, sound: null, look, times: parts.map(secondsFor) };
  box.className = look; box.lastChild.hidden = !skip;
  const end = heard => { if (me.over) return; me.over = true; me.sound?.stop(); if (now === me) { now = null; box.classList.remove('on'); } onDone(heard); };
  me.skip = () => end(false); me.kill = () => { me.over = true; me.sound?.stop(); };
  function part(i) { me.i = i; me.t = 0; draw(parts[i]); }
  me.start = () => {   // from the top: at the beginning, and again after a window was open if there is a voice
    me.waiting = true; const found = voice && recorded.find(voice[0], voice[1], 0);
    Promise.resolve(found).catch(() => null).then(s => {
      if (me.over) return; me.waiting = false; if (!s) { part(Math.max(0, me.i)); return; }
      let at = 0; const ends = parts.map(p => at += p.length + 1); part(0); me.voiced = true;   // the words follow the voice
      me.sound = recorded.play(s, all, { onLetters(n) { if (me.over || me.hidden) return; const i = ends.findIndex(e => n < e); if (i > me.i) part(i); }, onDone() { if (!me.hidden) setTimeout(() => end(true), 500); } });
    });
  };
  me.step = (dt, free) => {
    if (me.over || me.waiting) return;
    if (!free) { if (!me.hidden) { me.hidden = true; box.classList.remove('on'); if (me.voiced) { me.sound.stop(); me.i = -1; } } return; }
    if (me.hidden) { me.hidden = false; if (me.voiced) { me.voiced = false; me.start(); return; } part(me.i); }
    box.classList.add('on'); if (me.voiced) return;
    if ((me.t += dt) < me.times[me.i]) return; if (me.i + 1 < parts.length) part(me.i + 1); else end(true);
  };
  me.start(); return { skip: me.skip, get over() { return me.over; }, get part() { return me.i; } };
}
export const update = (dt, free = true) => now?.step(dt, free);
export function stop() { if (!now) return; now.kill(); now = null; box?.classList.remove('on'); }
export const speaking = () => now?.look || null;
