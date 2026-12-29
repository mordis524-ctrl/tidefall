// A SHORT FINISHED VIDEO IN THE GAME, over the whole picture, with its own sound. For any place:   const clip = createClip({ G, file, seconds })
//   clip.load()    long before it is needed (it is fetched whole, so it never stops in the middle)      clip.state = 'none' | 'loading' | 'ready' | 'on' | 'over' | 'failed'
//   clip.play()    it stands still while the game is paused or the window is hidden, and is as loud as the game's Sound setting says
//   clip.end()     away with it, also in the middle          Skipping and the dark around it: stage.js. It can't play = state 'failed', and the story goes on without it
import { getVolume } from '../../../audio.js';
const CSS = '.gameClip{position:fixed;inset:0;z-index:59;width:100%;height:100%;object-fit:cover;background:#000;pointer-events:none}.gameClip.under{z-index:29}html.clipHeld .gameClip,html.clipHeld .raidStage{z-index:19}';          // held: the pause menu (20) lies over it
export function createClip({ G, file, seconds, under = false /* under the bars and the skip line of a boss scene (js/boss/entrance.js) */ }) {
  let v = null, url = null, watch = 0, left = 0; const root = document.documentElement;
  const loud = () => { v.muted = false; }, wake = on => { for (const n of ['keydown', 'pointerdown']) on ? addEventListener(n, loud, true) : removeEventListener(n, loud, true); };
  const start = () => v.play().catch(e => { if (me.state !== 'on' || e.name === 'AbortError') return; if (v.muted || e.name !== 'NotAllowedError') { me.state = 'failed'; return; } v.muted = true; wake(true); start(); });          // no click yet on this page: the browser only allows it without sound, until the first key
  const me = {
    state: 'none', get video() { return v; },
    load() {
      if (me.state !== 'none') return; me.state = 'loading';
      fetch(file).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).then(b => {
        url = URL.createObjectURL(b.type.startsWith('video') ? b : new Blob([b], { type: 'video/mp4' })); v = document.createElement('video'); v.className = under ? 'gameClip under' : 'gameClip'; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true;
        v.oncanplaythrough = () => { if (me.state === 'loading') me.state = 'ready'; }; v.onerror = () => { me.state = 'failed'; }; v.onended = () => { if (me.state === 'on') me.state = 'over'; }; v.src = url; v.load();
      }).catch(e => { me.state = 'failed'; console.warn('clip', e.message); });
    },
    play() {
      if (me.state !== 'ready') return false; me.state = 'on'; if (!document.getElementById('gameClipCss')) { const s = document.createElement('style'); s.id = 'gameClipCss'; s.textContent = CSS; document.head.append(s); } v.volume = Math.min(1, getVolume()); document.body.append(v); start(); left = seconds * 2 + 4;
      watch = setInterval(() => { if (me.state !== 'on') return; const held = G.paused || !G.running || document.hidden; root.classList.toggle('clipHeld', G.paused); v.volume = Math.min(1, getVolume()); if (held) { if (!v.paused) v.pause(); } else { if (v.paused && !v.ended) start(); if ((left -= .1) < 0) me.state = 'over';/* it hangs: nobody waits for ever */ } }, 100); return true;
    },
    end() { clearInterval(watch); wake(false); root.classList.remove('clipHeld'); if (v) { v.onerror = v.onended = null; v.pause(); v.remove(); v.removeAttribute('src'); v.load(); v = null; } if (url) URL.revokeObjectURL(url); url = null; me.state = 'none'; },
  };
  return me;
}
