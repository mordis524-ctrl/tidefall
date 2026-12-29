// OPEN CAMERA, what stands on the screen: the buttons, the rows in Settings, smaller health bars up close.
import { CAMERA as C, KEYS, PAD, SAVED, SETTINGS, WORDS } from '../data/openCamera.js';
import { createButtons, keyWord, of, real } from './buttons.js';
import { padKeys } from '../controls/scheme.js';
import { PAD_KEEP } from '../controls/pad.js';
import { brand, padIcon } from '../ui/padIcons.js';
import { peace } from '../places/calm.js';
import { say } from '../ui/say.js';          // SPEED

const $ = id => document.getElementById(id), el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const CSS = `#ocKeys{position:fixed;right:max(14px,2vw);bottom:max(48px,7.5vh);z-index:12;display:grid;grid-template-columns:auto auto;gap:5px 14px;pointer-events:none;color:#f4fffd;font:700 max(14px,min(1.05vw,20px))/1.2 Nunito,system-ui,sans-serif;text-shadow:0 0 4px #07122e,0 1px 3px #07122e,0 0 2px #07122e}
#ocKeys div{display:flex;align-items:center;gap:7px}#ocKeys .pad-ic{width:1.9em;height:1.9em}#ocKeys b{min-width:2.2em;padding:.1em .45em;border-radius:7px;background:#07122ed9;color:#ffe08a;text-align:center;font-weight:800}#ocKeys .on span{color:#ffe08a}
.bossScene #ocKeys,.bossScene #ocMore,.inMenu #ocKeys,.led #ocKeys,.landFilmOn #ocKeys,.qTalking #ocKeys{display:none}
#ocKeys .pad-two,#ocMap .pad-two{width:1.55em;height:1.55em}html.openCam #abil .ab small:has(.pad-two){white-space:nowrap}html.openCam.padOn #bottom #abil .ab small .pad-two{width:calc(50*var(--u,.43px));height:calc(50*var(--u,.43px))}
#ocMore{position:fixed;right:max(22px,3vw);bottom:max(64px,10vh);transform:translateY(8px);z-index:13;display:flex;gap:clamp(14px,1.6vw,30px);opacity:0;transition:opacity .09s,transform .09s;pointer-events:none;color:#f4fffd;font:800 max(16px,min(1.2vw,23px))/1.15 Nunito,system-ui,sans-serif;text-shadow:0 0 4px #07122e,0 1px 3px #07122e,0 0 2px #07122e}
#ocMore.on{opacity:1;transform:none}.ocHold #ocKeys{opacity:0!important}#abil .ab{transition:scale .1s,opacity .1s}.ocHold #abil .ab:not(.ocNow){opacity:.4}.ocHold #abil .ab.ocNow{scale:1.28;z-index:4}
#ocMore div{position:relative;display:grid;justify-items:center;gap:5px;min-width:6.2em}#ocMore i{position:relative;display:block;width:4.1em;height:4.1em}#ocMore img{width:100%;height:100%;border-radius:50%;box-shadow:0 0 0 3px #7fe3da,0 4px 14px #07122ecc}
#ocMore .pad-ic{position:absolute;left:50%;top:-1.15em;transform:translateX(-50%);width:2.1em;height:2.1em}#ocMore .wait img{filter:grayscale(.9) brightness(.45)}#ocMore em{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-size:1.6em}
.inMenu #ocMore,.led #ocMore,.landFilmOn #ocMore,.qTalking #ocMore{display:none}
#ocCatch{position:fixed;left:50%;bottom:2.2vh;transform:translateX(-50%);z-index:30;padding:.35em 1.1em;border-radius:99px;background:#07122eb8;color:#ffe08a;font:800 max(13px,.9vw)/1.3 Nunito,system-ui,sans-serif;pointer-events:none}
html.openCam .num{font-size:20px;-webkit-text-stroke:4px #1c1030;paint-order:stroke fill}html.openCam .num.big{font-size:28px}
html.openCam #tfMini .chartNote b{white-space:normal;overflow:visible;text-overflow:clip;text-wrap:balance;font-size:clamp(13px,1.05vw,16px);line-height:1.15}
#ocDark{position:fixed;inset:0;background:#05070f;opacity:0;pointer-events:none;z-index:11}
#ocSet{display:grid;gap:6px;margin-top:8px}#ocSet .ocRow{display:grid;grid-template-columns:1fr 1fr;gap:6px 22px}#ocMap{margin-top:14px}.ocTip{margin:4px 0 8px}.ocMapRows{display:grid;grid-template-columns:1fr minmax(84px,auto) minmax(110px,auto);gap:6px 10px;align-items:center}.ocMapRows button{min-height:40px;scroll-margin:110px}.ocMapRows .pad-ic{width:1.8em;height:1.8em;vertical-align:middle}.ocAsk{outline:3px solid #ffe08a}#ocMap>button{margin-top:10px}#padUse kbd{display:inline-block;margin-right:.4em;padding:.02em .5em;border-radius:7px;background:#07122e;color:#ffe08a;font:inherit}`;
const KEYS_FOR = 75;          // seconds of playing the list of buttons stays
export function createScreen(O) {
  const { G, enemies, game, P } = O, style = el('style'); style.textContent = CSS; document.head.append(style);
  const settings = { speed: 1, far: C.far, fov: C.fov, flip: 0, follow: 1, pad: 0, tap: 1, jump: 1 }; try { const w = JSON.parse(localStorage.getItem(SAVED) || '{}'); for (const k in settings) if (typeof w[k] === 'number' && Number.isFinite(w[k])) settings[k] = w[k]; } catch { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(SAVED, JSON.stringify(settings)); } catch { /* this visit only */ } };

  // ---------- Settings ----------
  const box = el('div'); box.id = 'ocSet'; const paint = [];
  {
    box.append(el('div', 'lbl', WORDS.title)); const grid = el('div', 'ocRow'); box.append(grid);
    for (const [k, s] of Object.entries(SETTINGS)) {
      const cell = el('div'), name = el('label', 'lbl', s.name + ' '), v = el('span'); name.append(v); cell.append(name); grid.append(cell);
      if (s.range) { const r = el('input'); r.type = 'range'; r.id = 'oc_' + k; name.htmlFor = r.id; [r.min, r.max, r.step] = s.range; r.addEventListener('input', () => { settings[k] = +r.value; v.textContent = s.show(+r.value); save(); }); cell.append(r); paint.push(() => { r.value = settings[k]; v.textContent = s.show(settings[k]); }); }
      else { const row = el('div', 'row'); s.words.forEach((w, i) => { const b = el('button', '', w); b.type = 'button'; b.addEventListener('click', () => { settings[k] = i; save(); paint.forEach(f => f()); }); row.append(b); paint.push(() => b.setAttribute('aria-pressed', settings[k] === i)); }); cell.append(row); }
    }
    $('moveMode')?.closest('.setPair')?.after(box); const mode = $('moveMode')?.parentNode; if (mode) mode.hidden = true; paint.forEach(f => f());
  }
  // does the game see a controller? A sleeping one can't be seen, and nothing told him so
  const seenPad = el('div', 'lbl'); box.append(seenPad); const pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(Boolean); } catch { return []; } }; let had = pads().length > 0;
  function lookForPad() { const p = pads(), now = p.length > 0; say(seenPad, now ? `Controller found: ${p[0].id.replace(/\s*\(.*$/, '')}. Press any of its buttons to play with it.` : 'No controller found. Press its PS or Xbox button until the light stays on, then any other button.'); if (now !== had) { had = now; game.toast(now ? 'Controller found' : 'The controller went to sleep. Press its PS or Xbox button.'); } PAD_KEEP.on = !!settings.pad && now; }
  // ---------- the buttons ----------
  let seen = 0; const keys = el('div'); keys.id = 'ocKeys'; keys.style.transition = 'opacity .8s'; document.body.append(keys); let shown = '';
  const row = (pic, word, on) => { const d = el('div', on ? 'on' : ''); d.innerHTML = pic; d.append(el('span', '', word)); return d; };
  function buttons() {
    const pad = !!padKeys(), key = [pad, brand(), peace.on, !!G.screens, settings.jump, ...'QWER'.split('').map(k => G.kit[k]?.name), JSON.stringify(pad ? PAD : KEYS)].join(); if (key === shown) return; shown = key; seen = Math.min(seen, KEYS_FOR - 15); mapped.paint();
    const list = [['light', WORDS.light], ['use', pad && settings.jump && !of(PAD, 'jump') ? WORDS.jumpToo : WORDS.talk], ...'QWER'.split('').map(k => [k, G.kit[k]?.name || '']), ['dodge', WORDS.dash], ['potion', 'Potion'], ...(pad ? [] : [['jump', WORDS.jump], ['lock', WORDS.lock]]), ...(G.screens ? [...(pad ? [['lock', WORDS.lock], ['bag', 'Bag'], ['map', 'Map']] : []), ['show', 'Show everything']] : [])/* SCREENS */].filter(([w]) => of(pad ? PAD : KEYS, w) && !(peace.on && (w === 'light' || w === 'lock' || 'QWER'.includes(w)))/* TOWNCALM: what does nothing here isn't listed */ && (w !== 'jump' || settings.jump));
    keys.replaceChildren(...list.map(([w, word]) => row(G.screens ? G.screens.pic(w) : pad ? padIcon(real(of(PAD, w))) : `<b>${keyWord(of(KEYS, w))}</b>`, word)));
  }
  // ---------- L2 is held: the two big in the corner, and lit in the row at the bottom. Never over him or the ones he fights ----------
  const more = el('div'), cells = []; more.id = 'ocMore'; document.body.append(more); let moreKey = '', shows = false;
  function second() {
    const on = O.playing && O.hands.holding; if (on !== shows) { shows = on; more.classList.toggle('on', on); document.documentElement.classList.toggle('ocHold', on); for (const [k, what] of Object.entries({ Q: 'Q', W: 'W', E: 'E', R: 'R', S: 'dodge', P: 'potion' })) $('a' + k)?.classList.toggle('ocNow', on && !!of(PAD, what)?.startsWith('more+')); } if (!on) return; const L = Object.keys(PAD).filter(b => b.startsWith('more+')), key = L.map(b => b + PAD[b] + ($('a' + (PAD[b] === 'dodge' ? 'S' : PAD[b] === 'potion' ? 'P' : PAD[b]))?.querySelector('img')?.src)).join() + brand();
    if (key !== moreKey) { moreKey = key; cells.length = 0; more.replaceChildren(...L.map(b => { const what = PAD[b], d = el('div'), pic = el('i'), src = $('a' + (what === 'dodge' ? 'S' : what === 'potion' ? 'P' : what))?.querySelector('img')?.src, wait = el('em'); if (src) { const m = el('img'); m.src = src; m.alt = ''; pic.append(m); } pic.insertAdjacentHTML('beforeend', padIcon(b.slice(5))); pic.append(wait); d.append(pic, el('span', '', G.kit[what]?.name || (what === 'dodge' ? WORDS.dash : 'Potion'))); cells.push({ what, d, wait }); return d; })); }
    for (const c of cells) { const left = O.st.cd[c.what === 'dodge' ? 'S' : c.what] || 0; c.d.classList.toggle('wait', left > 0); const t = left > 0 ? String(Math.ceil(left)) : ''; if (c.wait.textContent !== t) c.wait.textContent = t; }
  }
  const mapped = createButtons(O, () => { shown = ''; }); box.append(mapped.box);

  let t = 0, padT = 0, still = 0; const was = { x: 0, z: 0 };
  return {
    settings, zoom(by) { settings.far = Math.max(C.near, Math.min(C.most, settings.far + by)); save(); paint.forEach(f => f()); }, 
    nextZoom() { const i = C.steps.findIndex(s => Math.abs(s - settings.far) < .6); settings.far = C.steps[(i + 1) % C.steps.length]; save(); paint.forEach(f => f()); },
    mapped, useKey: () => padKeys() ? padIcon(of(PAD, 'use') || 'south') : `<kbd>${keyWord(of(KEYS, 'use'))}</kbd>`,
    step(dt) { second(); if ((t -= dt) < 0) { t = .1; buttons(); } if ((padT -= dt) < 0) { padT = 1; lookForPad(); } if (!padKeys()) G.pad?.around?.(dt); keys.style.visibility = O.playing ? 'visible' : 'hidden';
      // after a while he knows them: the list goes, and comes back when he stands still for a moment or holds the skills button
      const p = O.P, go = Math.hypot(p.x - was.x, p.z - was.z) > .01; was.x = p.x; was.z = p.z; still = go ? 0 : still + dt; if (O.playing) seen += dt; keys.style.opacity = seen < KEYS_FOR || still > 6 ? 1 : 0; },
    // health bars keep about the same size on the screen: near the camera they shrink
    bars(cam) { for (const e of enemies) { if (!e.fg || e.dead) continue; const bg = e.g.children.find(c => c.isSprite && c !== e.fg && c.renderOrder === 10); if (!bg) continue; e.ocBar ??= { w: e.bw, h: bg.scale.y }; const mine = !!(e.hp < e.max - 1 || e === O.fight.locked || e === O.fight.target || e.elite || e.rare);          /* a real true or false: three.js draws `undefined`, and the heights then forget it (bars at everybody's feet) */ if (e.lab || e === G.boss || e === G.barFoe /* a boss has the big bar, never a little one as well (the owner, Dec 27) */ || e.markSight?.to === 0 && e !== O.fight.locked /* too far away, or behind a hill: js/marks/sight.js */) { bg.visible = e.fg.visible = false; continue; } bg.visible = e.fg.visible = mine;          // a full bar says nothing: only whoever was hit, is meant or is special shows his
      const p = e.g.position, d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z), k = Math.max(.34, Math.min(1.1, d / 15)); e.bw = e.ocBar.w * k; bg.scale.set(e.bw, e.ocBar.h * k, 1); e.fg.scale.y = .1 * k; e.fg.scale.x = Math.max(0, e.hp / e.max) * e.bw; } },
    stop() { PAD_KEEP.on = false; keys.remove(); more.remove(); document.documentElement.classList.remove('ocHold'); box.remove(); style.remove(); mapped.stop(); const mode = $('moveMode')?.parentNode; if (mode) mode.hidden = false; },
  };
}
