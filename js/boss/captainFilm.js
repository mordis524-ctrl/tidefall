// THE CAPTAIN'S ENTRANCE AS A SHORT FILM (switch `newCaptain`): the owner's two Google Flow clips, cut together (Dec 29). His guests come with the candles, stare at you and are gone; he shoots up, swings the anchor
// and brings it down. It plays the first time a hero meets him, over the picture, then the game goes on where he salutes. Too slow a line, two players, or a browser that can't: his entrance in the game plays as before.
// How it was made, and how to make it again: branch `originals`, bosses/captain/flow/JOB.md. Numbers: FILM in js/data/captainNew.js
import { FILM } from '../data/captainNew.js';
import { createClip } from '../land/newvale/raid/clip.js';
import { holdMusic } from '../music.js';
import { coop } from '../coop/state.js';

let clip = null, on = false;
export function loadFilm(G) { if (coop.on) return; clip ??= createClip({ G, file: FILM.file, seconds: FILM.seconds, under: true }); if (clip.state === 'none') clip.load(); }
export function stopFilm() { if (!on) return; on = false; clip.end(); holdMusic(false); }
// For an act: film(c) every frame before its own time moves, c = the scene that runs (js/boss/entrance.js). 'film' = only the video is seen, 'ready' = the act stands at FILM.to behind the last moment of the video, null = the act goes on
export function filmFor(first, arrive) {
  let state = first && !coop.on ? 'wait' : 'over', there = false; const jump = c => { if (there) return; there = true; c.t = FILM.to; while (c.act.events?.[c.i]?.[0] < FILM.to) c.i++; arrive(); };
  return c => {
    if (state === 'over') return null;
    if (state === 'wait') { if (!clip || clip.state !== 'ready' || !clip.play()) { state = 'over'; return null; } state = 'on'; on = true; holdMusic(true); }
    if (clip.state === 'on') { const v = clip.video; if (v && v.duration - v.currentTime < FILM.under) { jump(c); return 'ready'; } return 'film'; }
    if (clip.state !== 'failed') jump(c); state = 'over'; stopFilm(); return null;
  };
}
