// THE OPENING FILM (switch `openingFilm`): the painted wall with the Seer's voice, between New Hero and Nolan's island. Numbers and words: OPENING_FILM in js/data/evershore.js.
//   openingFilm.ready(now)   the title is there: the browser may begin to fetch it (now = nobody has a hero yet, so it is wanted for sure)
//   openingFilm.play(then)   plays it over everything, then() comes exactly once: at the end, skipped, or when it can't play
// It runs on the title's page, because the click on New Hero lets it have sound. It is fetched while it plays (25 MB), unlike the short clips (js/land/newvale/raid/clip.js).
// Hold Space (X on a controller) to skip, Esc or P (the menu button) pauses, another window in front pauses too. How the film is made: branch `originals`, cutscenes/opening-painted/JOB.md
import { OPENING_FILM as N } from '../data/evershore.js';
import { getVolume } from '../audio.js';
import { holdMusic } from '../music.js';
import { PAD_KEEP } from '../controls/pad.js';
const CSS = `#openFilm{position:fixed;inset:0;z-index:2000;background:#000;cursor:none;color:#fffbe9;font:600 max(16px,1.7vh) Nunito,system-ui,sans-serif}#openFilm video{width:100%;height:100%;object-fit:contain;display:block}
  #openFilm p{position:absolute;right:3vw;bottom:3vh;margin:0;display:flex;gap:.6em;opacity:0;transition:opacity .5s;text-shadow:0 1px 4px #000}#openFilm.say p,#openFilm.still p{opacity:.9}#openFilm u{position:relative;text-decoration:none;padding:.35em .9em;border-radius:99px;overflow:hidden;background:#0008}
  #openFilm u:first-child:before{content:"";position:absolute;inset:0;transform-origin:0 0;transform:scaleX(var(--k,0));background:#ffffff50}#openFilm b{position:absolute;inset:0;display:none;place-content:center;font-size:max(34px,5vh);background:#0007;text-shadow:0 2px 10px #000}#openFilm.still b{display:grid}`;
let v = null, on = false;
function make() { if (v) return v; v = document.createElement('video'); v.playsInline = true; v.disablePictureInPicture = true; v.preload = 'none'; v.src = N.file; return v; }
export const openingFilm = {
  get on() { return on; }, get video() { return v; },
  ready(now) { make().preload = now ? 'auto' : 'metadata'; },
  play(then) {
    if (on) return; on = true; make().preload = 'auto';
    const css = document.createElement('style'), ui = document.createElement('div'); css.textContent = CSS; ui.id = 'openFilm'; ui.innerHTML = '<p><u></u><u></u></p><b></b>'; ui.prepend(v); document.head.append(css); document.body.append(ui);
    const [skip, rest] = ui.querySelectorAll('u'), big = ui.querySelector('b'), root = document.documentElement; big.textContent = N.words.paused;
    let still = false, key = false, pad = false, held = 0, sayT = N.say, stuck = 0, was = 0, last = performance.now(), asked = false;
    const words = () => { const p = root.classList.contains('padOn') ? 'pad' : 'keys'; skip.textContent = N.words.skip[p]; rest.textContent = N.words[still ? 'go' : 'pause'][p]; };
    const wanted = () => !still && !document.hidden;
    const start = () => { if (asked) return; asked = true; v.play().then(() => { asked = false; }, e => { asked = false; if (on && e.name !== 'AbortError') { console.warn('opening film', e.message); end(); } }); };
    const pause = () => { still = !still; ui.classList.toggle('still', still); held = 0; sayT = N.say; if (still) v.pause(); };
    const keys = e => {          // every key belongs to the film, F keys and the system's own stay
      if (/^F\d+$/.test(e.code) || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopImmediatePropagation(); const down = e.type === 'keydown';
      if (down && !e.repeat) sayT = N.say; if (e.code === 'Space') { if (!down) key = false; else if (!e.repeat) key = true; } else if (down && !e.repeat && (e.code === 'Escape' || e.code === 'KeyP')) pause(); };
    const mouse = e => { e.stopImmediatePropagation(); sayT = N.say; }, blur = () => { key = pad = false; };
    const MOUSE = ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'pointermove', 'contextmenu'];
    let free = false; const grab = s => { if (!s.down.south) free = true; pad = free && !!s.down.south; if (s.any) sayT = N.say; if (s.hit.start) pause(); };          // the X that pressed New Hero has to be let go first
    const before = PAD_KEEP.grab; PAD_KEEP.grab = grab;
    for (const t of ['keydown', 'keyup']) addEventListener(t, keys, true); for (const t of MOUSE) addEventListener(t, mouse, true); addEventListener('blur', blur); v.onerror = () => end(); v.onended = () => end(); holdMusic(true);
    const watch = setInterval(() => {
      const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now; v.volume = Math.min(1, getVolume()); words();
      held = !still && (key || pad) ? held + dt : 0; skip.style.setProperty('--k', Math.min(1, held / N.hold)); if (held) sayT = Math.max(sayT, 1); sayT -= dt; ui.classList.toggle('say', sayT > 0); if (held >= N.hold) return end();
      if (!wanted()) { if (!v.paused) v.pause(); stuck = 0; return; } if (v.paused && !v.ended) start();
      stuck = v.currentTime > was + .001 ? 0 : stuck + dt; was = v.currentTime; if (stuck > N.patience) end();          // the line is dead: nobody waits for ever
    }, 50);
    function end() {
      if (!on) return; on = false; clearInterval(watch); for (const t of ['keydown', 'keyup']) removeEventListener(t, keys, true); for (const t of MOUSE) removeEventListener(t, mouse, true); removeEventListener('blur', blur);
      if (PAD_KEEP.grab === grab) PAD_KEEP.grab = before; v.onerror = v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); v = null;
      try { then(); } finally { setTimeout(() => { ui.remove(); css.remove(); holdMusic(false); }, N.dark); }          // black until the loading screen of the island has taken over
    }
    start(); words();
  },
};
