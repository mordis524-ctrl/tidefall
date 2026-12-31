// THE SOUL BOARD IN THE BAG (switch `soulBoard`): its Souls page. One board is built behind the loading screen and kept for the whole game: closed it draws nothing and hears no key.
//   const page = await createBagPage({ G, saveNow, close, test })     page.open()   page.isOpen (the game draws nothing under it then: js/game/start.js)
//   G.hero.soulBoard   joined, left, right, filled, memories (js/soulBoard/rules.js, tidied in js/save.js)
//   G.onOwnBoat        a function some land may set: does he stand on his own boat right now? Only there memories come out again.   G.hero.ownBoat   he has one
//   test   ?soulTest: four souls, 24 memories, and he counts as standing on his boat (js/data/soulBoard.js TEST)
import { SOULS, TEST } from '../data/soulBoard.js';
import { openSoulBoard } from './index.js';
import { createSounds } from './sounds.js';
import { join, tidyBoard } from './rules.js';
import { audioContext, getVolume, mixOut } from '../audio.js';
import { PAD_KEEP } from '../controls/pad.js';
import { padRun } from '../controls/padRun.js';
import { padIcon } from '../ui/padIcons.js';
import { sony } from '../ui/stillSigns.js';

const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/soulBoardPage.css', import.meta.url).href; const styled = new Promise(ok => { css.onload = css.onerror = ok; }); document.head.append(css);
export async function createBagPage({ G, saveNow, close, test = false }) {
  const el = document.createElement('div'); el.id = 'soulBoardPage'; el.className = 'screen'; el.setAttribute('aria-label', 'Souls'); document.body.append(el); await styled;
  // a shadow root: the Bag's styles stay outside, only the player's text size (--ts) comes in
  const room = el.attachShadow({ mode: 'open' }), look = document.createElement('link'); look.rel = 'stylesheet'; look.href = new URL('../../css/soulBoard.css', import.meta.url).href; const dressed = new Promise(ok => { look.onload = look.onerror = ok; }); room.append(look); await dressed;
  let pad = null, awake = false, last = 0;
  // the controller: everything but the shoulder buttons (the Bag's pages) and Options (closes the Bag) belongs to the board
  const buttons = s => { if (s.hit.l1 || s.hit.r1) return turn(s.hit.l1 ? -1 : 1); if (s.hit.start) return close(); pad = s; };
  function turn(by) { if (board.moments.busy || board.asking) return; const all = [...document.querySelectorAll('#hubTabs button')].filter(b => !b.hidden && b.checkVisibility()), i = all.findIndex(b => b.dataset.hub === 'souls'); all[(i + by + all.length) % all.length]?.click(); }
  const board = await openSoulBoard({ host: room, souls: SOULS, state: tidyBoard(), high: true, sound: createSounds({ context: audioContext, out: mixOut, volume: getVolume }), readPad: () => { const s = pad; pad = null; return s; }, rumble: r => padRun.rumble(r),
    sign: b => sony() ? null : padIcon(b), boat: () => ({ on: test || !!G.onOwnBoat?.(), has: test || !!G.hero?.ownBoat }), onChange: () => saveNow(), onClose: close });
  board.sleep();
  function state() { const h = G.hero; h.soulBoard ??= tidyBoard(); if (test && !h.soulBoard.joined.length) { for (const s of SOULS) join(h.soulBoard, s.id); h.soulBoard.memories = TEST.memories; } return h.soulBoard; }
  function loop(t) {
    if (!el.classList.contains('hubPage')) { awake = false; pad = null; if (PAD_KEEP.page === buttons) PAD_KEEP.page = null; board.sleep(); return; }          // another page, or the Bag was closed
    const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t; board.frame(dt); requestAnimationFrame(loop);
  }
  addEventListener('tf-signs', () => { if (awake) board.redraw(); });
  return {
    board, el, get isOpen() { return awake && el.classList.contains('hubPage'); },
    open() { if (!G.hero) return; const was = awake; awake = true; PAD_KEEP.page = buttons; board.words.pad = padRun.on; board.wake(state()); last = performance.now(); if (!was) requestAnimationFrame(loop); board.frame(.001); },
  };
}
