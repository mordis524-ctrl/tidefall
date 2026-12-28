// THE SOUL FIGHT, what stands on the screen: the two faces in their rings, the powers with their buttons, the combo when both rings are full, and the board at the end.
// The hero's health bar is the game's own. Words and names: js/data/soulDemo.js.
import { SOULS, ULTIMATES, WORDS as W } from '../data/soulDemo.js';
import { KEYS, PAD } from '../data/openCamera.js';
import { padKeys } from '../controls/scheme.js';
import { keyWord, of, real } from '../openCamera/buttons.js';
import { padIcon } from '../ui/padIcons.js';

const RIM = 2 * Math.PI * 45, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const CSS = `html.soulDemo :is(#abil,#ocKeys,#ocMore,#tfMini,#xpb,#top,#wave,#gold,#lvl,.gtName,.gtGold){display:none!important}
.sd{--s:clamp(13px,1.02vw,22px);position:fixed;z-index:12;pointer-events:none;color:#f4fffd;font:800 calc(var(--s)*1.12)/1.15 Nunito,system-ui,sans-serif;text-shadow:0 0 4px #07122e,0 1px 3px #07122e,0 0 2px #07122e;user-select:none}
.sdSoul{bottom:max(18px,2.6vh);display:flex;align-items:flex-end;gap:calc(var(--s)*.9)}.sdSoul.nell{left:max(20px,2.4vw)}.sdSoul.wick{right:max(20px,2.4vw);flex-direction:row-reverse}
.sdRing{position:relative;width:calc(var(--s)*8.4);height:calc(var(--s)*8.4);flex:none}.sdRing img{position:absolute;inset:11%;width:78%;height:78%;border-radius:50%;object-fit:cover;background:#0a1c44}.sdRing svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}
.sdRing circle{fill:none;stroke-width:9}.sdRing .bed{stroke:#07122ecc;stroke-width:12}.sdRing .fill{stroke:var(--c);stroke-linecap:round;transition:stroke-dashoffset .18s linear}.sdRing .mark{stroke:#fff7;stroke-width:1.5}
.sdSoul.full .fill{stroke:#ffd45e;filter:drop-shadow(0 0 6px #ffc64a)}.sdSoul.down img{filter:grayscale(.9) brightness(.55)}.sdSoul b.nm{position:absolute;left:50%;bottom:-.25em;transform:translateX(-50%);font:700 calc(var(--s)*1.15)/1 Fraunces,Georgia,serif;color:#ffe9b0}
.sdBoth .fill{animation:sdPulse 1s ease-in-out infinite}@keyframes sdPulse{50%{stroke:#fff3c4;filter:drop-shadow(0 0 16px #ffd45e);stroke-width:12}}
.sdRing.hop{animation:sdHop .28s}@keyframes sdHop{40%{transform:scale(1.10)}}.sdRing.no{animation:sdNo .3s}@keyframes sdNo{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.sdList{display:grid;gap:calc(var(--s)*.5);margin-bottom:calc(var(--s)*.5)}.sdBtn{position:relative;display:flex;align-items:center;gap:.5em;padding:.32em .8em .32em .4em;border-radius:99px;background:#07173bd9;box-shadow:inset 0 0 0 2px #4fb9bd88;overflow:hidden;white-space:nowrap}.sdSoul.wick .sdBtn{flex-direction:row-reverse;padding:.32em .4em .32em .8em}
.sdBtn i{position:relative;display:flex;align-items:center;justify-content:center;min-width:1.7em;height:1.7em;font-style:normal;color:#ffe08a}.sdBtn .pad-ic{width:1.7em;height:1.7em}.sdBtn kbd{font:inherit;padding:.02em .5em;border-radius:7px;background:#0d2a5c}.sdBtn span,.sdBtn em{position:relative}.sdBtn em{font-style:normal;min-width:1.1em;text-align:center;color:#bfe9ff}
.sdBtn u{position:absolute;inset:0;background:#000a;transform-origin:right;transform:scaleX(0)}.sdBtn.wait span{opacity:.6}.sdBtn.ult:not(.ready){opacity:.55}.sdBtn.ult.ready{box-shadow:inset 0 0 0 2px #ffd45e,0 0 14px #ffc64a88;color:#fff3c8}
.sdMid{left:50%;bottom:max(86px,12.2vh);transform:translateX(-50%);display:grid;justify-items:center;gap:calc(var(--s)*.6)}.sdMid>div{display:flex;gap:calc(var(--s)*.6)}
.sdCombo{font-size:calc(var(--s)*1.45);color:#fff3c8;box-shadow:inset 0 0 0 3px #ffd45e,0 0 22px #ffc64aaa;opacity:0;transform:translateY(8px) scale(.94);transition:opacity .2s,transform .2s;padding-right:1em}.sdCombo.on{opacity:1;transform:none;animation:sdGlow 1s ease-in-out infinite}@keyframes sdGlow{50%{box-shadow:inset 0 0 0 3px #fff3c4,0 0 38px #ffd45e}}
html:is(.bossScene,.qTalking) .sd,body:is(.inMenu,.led) .sd,body:has(#inv.open) .sd{display:none}
#sdOver{position:fixed;inset:0;margin:auto;width:min(92vw,560px);height:max-content;padding:28px 34px 30px;border:0;border-radius:26px;background:#07173bee;box-shadow:inset 0 0 0 3px #4fb9bd,0 20px 60px #000a;color:#f4fffd;font:700 clamp(18px,1.35vw,26px)/1.35 Nunito,system-ui,sans-serif;text-align:center;z-index:60}
#sdOver h2{margin:0 0 .3em;font:700 clamp(34px,3.2vw,58px)/1.1 Fraunces,Georgia,serif;color:#ffe08a}#sdOver p{margin:.15em 0}#sdOver button{display:inline-flex;align-items:center;gap:.5em;margin-top:1em;padding:.5em 1.4em;border:0;border-radius:99px;background:linear-gradient(#ffe08a,#f0a93c);color:#2a1606;font:800 1.15em/1.2 Nunito,system-ui,sans-serif;cursor:pointer}#sdOver kbd{font:inherit;padding:0 .4em;border-radius:7px;background:#2a160622}#sdOver .pad-ic{width:1.6em;height:1.6em}
@media (prefers-reduced-motion:reduce){.sd *{animation:none!important}}`;
export function createHud(D, { again }) {
  const { st, rings, game } = D, root = document.documentElement, style = el('style'); style.textContent = CSS; document.head.append(style); root.classList.add('soulDemo'); const souls = {}, btns = [];
  function button(what, word, cls = '') { const b = el('div', 'sdBtn ' + cls), u = el('u'), i = el('i'), em = el('em'); b.append(u, i, el('span', '', word), em); btns.push({ b, i, what }); return { b, u, em }; }
  for (const [id, S] of Object.entries(SOULS)) {
    const box = el('div', 'sd sdSoul ' + id), ring = el('div', 'sdRing'), list = el('div', 'sdList'), img = el('img'); box.style.setProperty('--c', S.paint.light); img.src = S.face; img.alt = S.name;
    ring.innerHTML = `<svg viewBox="0 0 100 100"><circle class="bed" cx="50" cy="50" r="45"/><circle class="fill" cx="50" cy="50" r="45" stroke-dasharray="${RIM}" stroke-dashoffset="${RIM}"/></svg>`; ring.prepend(img); ring.append(el('b', 'nm', S.name));
    const ult = button(id + 'Ult', S.ultimate.name, 'ult'), pow = button(id, S.power.name); list.append(ult.b, pow.b); box.append(ring, list); document.body.append(box); souls[id] = { box, ring, fill: ring.querySelector('.fill'), ult, pow, shown: -1 };
  }
  const mid = el('div', 'sd sdMid'), row = el('div'), slash = button('Q', W.slash), potion = button('potion', W.potion), combo = button('combo', ULTIMATES.harbor.name, 'sdCombo'); row.append(slash.b, potion.b); mid.append(combo.b, row); document.body.append(mid);
  const over = el('dialog'); over.id = 'sdOver'; const head = el('h2'), say = el('div'), go = el('button'); go.type = 'button'; over.append(head, say, go); document.body.append(over); go.addEventListener('click', () => again());
  const text = (e, t) => { if (e.textContent !== t) e.textContent = t; }, on = (e, c, v) => { if (e.classList.contains(c) !== v) e.classList.toggle(c, v); }, wait = (q, left, all) => { on(q.b, 'wait', left > 0); text(q.em, left > 0 ? String(Math.ceil(left)) : ''); q.u.style.transform = `scaleX(${left > 0 ? Math.min(1, left / all).toFixed(3) : 0})`; };
  const pulse = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }; let said = '', was = false;
  const sign = what => { const pad = !!padKeys(); if (what === 'combo' && pad) return padIcon(real(of(PAD, 'nellUlt')) || 'l2') + padIcon(real(of(PAD, 'wickUlt')) || 'r2'); if (pad) { const b = real(of(PAD, what)); return b ? padIcon(b) : ''; } return `<kbd>${keyWord(of(KEYS, what))}</kbd>`; };
  function signs() { const key = !!padKeys() + JSON.stringify(PAD) + JSON.stringify(KEYS); if (key === said) return; said = key; for (const q of btns) q.i.innerHTML = sign(q.what); go.innerHTML = (padKeys() ? padIcon('south') : '<kbd>Enter</kbd>') + `<span>${W.button}</span>`; }
  return {
    step() {
      signs(); const both = rings.both; for (const id in souls) { const s = souls[id], v = rings.v[id], full = rings.full(id); if (Math.abs(v - s.shown) > .002) { if (full && s.shown < 1 && s.shown >= 0) { pulse(s.ring, 'hop'); game.sfx('comboReady', { volume: .7 }); } s.shown = v; s.fill.style.strokeDashoffset = (RIM * (1 - v)).toFixed(1); s.fill.style.opacity = v > .008 ? 1 : 0; } on(s.box, 'full', full); on(s.box, 'sdBoth', both); on(s.ult.b, 'ready', full); on(s.box, 'down', D.souls.by[id].down > 0); wait(s.pow, D.cd[id], D.cdLong[id]); }
      on(combo.b, 'on', both); wait(slash, st.cd.Q, game.G.kit.Q?.cooldownSeconds || 3); text(potion.em, '×' + st.pots); on(potion.b, 'wait', !(st.pots > 0) || st.potCd > 0); if (both && !was) game.sfx('ultGather', { volume: .35 }); was = both;
    },
    no(...ids) { for (const id of ids) pulse(souls[id].ring, 'no'); },
    board(won, facts) { head.textContent = won ? W.won : W.lost; say.replaceChildren(...facts.map(([a, b]) => el('p', '', `${a}: ${b}`))); if (!over.open) over.show(); go.focus({ preventScroll: true }); },
    close() { if (over.open) over.close(); }, get open() { return over.open; },
  };
}
