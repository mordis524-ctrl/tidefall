// THE SOUL FIGHT, what stands on the screen. The owner, Dec 28, 9:54 pm: "way messy, too much stuff". So only this is left, and only while there is a fight:
//   right   his three abilities in glass marbles, each with its button and what it costs, over them his soul flames
//   left    Nell and Wick, their health, and around each picture a flame in her or his own color that fills up: full = the ultimate is ready, then its button shows too.
//           Under them his own health, thin. The potion shows only while he is hurt
//   both ultimates ready = lightning between the two pictures = the combo
// What the buttons do is taught by the lessons (`tip`, `goal`; lesson.js) and stands in the pause under Controls (js/ui/controlsPage.js). An order is said out loud (`told`).
// Every place asks PAD what stands on it, so a changed button moves along. Numbers and words: js/data/soulDemo.js. Dark, calm water as in the Bag (css/stillWater.css).
import { ABILITIES, HERO, LESSON as L, PLACE, SCREEN, SOULS, SPARK, SPOKEN, WORDS as W } from '../data/soulDemo.js';
import { KEYS, PAD } from '../data/openCamera.js';
import { padKeys } from '../controls/scheme.js';
import { keyWord, of, real } from '../openCamera/buttons.js';
import { brand, padIcon } from '../ui/padIcons.js';
import { still } from '../hud/glassTide.js';
import { chosen } from '../screens/textSize.js';
import { AURA, FLAME, mask } from './flameShape.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
// one clear thing in each marble, drawn in plain white: a dash with its cut, a blade that comes down and cracks the ground, three cuts in the air
const ART = {
  dash: '<path d="M10 41L52 17C41 30 28 38 10 41Z" fill="#fff"/><path d="M8 27H24M6 34H17M36 46H50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
  leap: '<path d="M32 42L27 34V13L32 6L37 13V34Z" fill="#fff"/><path d="M22 19H42" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M32 45L25 50L28 54M32 45L41 49L39 55M22 46L12 49M42 45L53 48" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>',
  hang: '<path d="M10 47C10 30 17 18 28 11C22 22 19 34 10 47Z" fill="#fff" opacity=".7"/><path d="M23 52C22 34 29 20 41 11C36 25 33 39 23 52Z" fill="#fff" opacity=".85"/><path d="M37 53C36 38 42 25 54 16C50 30 47 42 37 53Z" fill="#fff"/>',
};
const CSS = `@font-face{font-family:Figtree;src:url(${new URL('../../assets/fonts/Figtree.woff2', import.meta.url)}) format('woff2');font-weight:300 900;font-display:swap}
@font-face{font-family:'Reem Kufi';src:url(${new URL('../../assets/fonts/ReemKufi.woff2', import.meta.url)}) format('woff2');font-weight:400 700;font-display:swap}
html.soulDemo :is(#bottom,#ocKeys,#ocMore,#tfMini,#top,#wave,#gold,#lvl,.gtName,.gtGold){display:none!important}
.sd{--s:clamp(9px,min(.92vw,1.64vh),27px);--ink:#04121b;position:fixed;z-index:12;pointer-events:none;color:#eaf6f7;font:600 calc(var(--s)*1.4)/1.2 Figtree,Nunito,system-ui,sans-serif;text-shadow:0 0 6px var(--ink),0 1px 3px var(--ink);user-select:none}
.sdLeft,.sdRight{bottom:max(18px,3vh);transition:opacity .35s,transform .35s}.sdLeft{left:max(20px,2vw)}.sdRight{right:max(20px,2vw);display:grid;justify-items:center;gap:calc(var(--s)*1.1)}
.sdLeft.gone,.sdRight.gone{opacity:0;transform:translateY(10px)}
.sd kbd{display:inline-grid;place-items:center;box-sizing:border-box;min-width:1.6em;height:1.5em;padding:0 .4em;border-radius:.42em;font:700 calc(var(--s)*1.35)/1 Figtree,Nunito,sans-serif;color:#f3fbff;text-shadow:none;background:linear-gradient(#3f6a76 0,#12303c 16%,#0a222d 60%,#1b4d5a);box-shadow:inset 0 0 0 1.5px #cdeef3,0 0 0 1px #04121bcc;white-space:nowrap}
.sdFl{position:relative;display:block;filter:drop-shadow(0 0 1.5px var(--ink)) drop-shadow(0 0 2px var(--ink))}.sdFl>b{position:absolute;inset:0;background:#0b2733d9;-webkit-mask:${mask(FLAME)} center/contain no-repeat;mask:${mask(FLAME)} center/contain no-repeat}
.sdFl u{position:absolute;inset:0;background:radial-gradient(60% 42% at 50% 72%,#fff 0,#f4f8ff 45%,#fff0 100%),linear-gradient(#fff,#cfdcff 60%,#8ea5e2);clip-path:inset(100% 0 0 0);opacity:.5}
.sdFl.full{filter:drop-shadow(0 0 1.5px var(--ink)) drop-shadow(0 0 calc(var(--s)*.45) #d5e1ffcc)}.sdFl.full u{opacity:1}.sdFl.full>b{animation:sdLick 1.1s ease-in-out infinite alternate;animation-delay:var(--d)}.sdFl.pop{animation:sdPop .34s}.sdFl.born{animation:sdBorn .9s}
@keyframes sdLick{0%{transform:skewX(-2.5deg) scaleY(.97)}50%{transform:skewX(2deg) scaleY(1.03)}100%{transform:skewX(-1deg) scaleY(1)}}@keyframes sdPop{40%{transform:scale(1.45)}}@keyframes sdBorn{0%{transform:scale(0)}55%{transform:scale(2)}}@keyframes sdNo{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.sdFlames{display:flex;justify-content:center;gap:calc(var(--s)*.55)}.sdFlames .sdFl{width:calc(var(--s)*2.5);height:calc(var(--s)*3.75)}.sdFlames.no{animation:sdNo .3s}
.sdMoves{display:flex;gap:calc(var(--s)*1.5)}.sdMove{display:grid;justify-items:center;position:relative;transition:opacity .15s,filter .15s}
.sdBall{position:relative;width:calc(var(--s)*6);height:calc(var(--s)*6);border-radius:50%;background:radial-gradient(circle at 50% 118%,#a8bcf6 0,#5569b4 26%,#223468 52%,#0c1736 78%);box-shadow:inset 0 0 0 calc(var(--s)*.16) #c6d6ffaa,inset 0 calc(var(--s)*-.5) calc(var(--s)*1) #0006,0 0 0 2px #04121bcc,0 3px 9px #0008}
.sdBall::after{content:'';position:absolute;left:19%;top:7%;width:48%;height:25%;border-radius:50%;background:linear-gradient(#ffffffb8,#fff0);transform:rotate(-17deg)}.sdBall svg{position:absolute;inset:14%;width:72%;height:72%;filter:drop-shadow(0 1px 2px #04121b)}
.sdCost{display:flex;gap:calc(var(--s)*.12);height:calc(var(--s)*1.6);margin-bottom:calc(var(--s)*.4)}.sdCost .sdFl{width:calc(var(--s)*1.02);height:calc(var(--s)*1.53)}.sdCost .sdFl u{clip-path:none;opacity:1}
.sdSign{display:grid;place-items:center;height:calc(var(--s)*2.7);margin-top:calc(var(--s)*-1.05);z-index:1}.sdSign .pad-ic{width:calc(var(--s)*2.7);height:calc(var(--s)*2.7);filter:drop-shadow(0 1px 3px #04121b)}
.sdMove.cant .sdBall{filter:grayscale(.85) brightness(.5)}.sdMove.cant :is(.sdCost,.sdSign){opacity:.5}.sdMove.armed .sdBall{animation:sdArmed .8s ease-in-out infinite alternate}.sdMove.armed .sdCost{visibility:hidden}.sdMove.no{animation:sdNo .3s}@keyframes sdArmed{to{box-shadow:inset 0 0 0 calc(var(--s)*.22) #fff,0 0 calc(var(--s)*1.6) #d5e1ff}}
.sdFaces{display:flex;gap:calc(var(--s)*2.4);margin-left:calc(var(--s)*.4)}.sdFace{position:relative;width:calc(var(--s)*7.4);height:calc(var(--s)*9.77)}
.sdAura{position:absolute;inset:0;filter:drop-shadow(0 0 1.5px var(--ink)) drop-shadow(0 0 3px #04121bcc)}.sdAura>b{position:absolute;inset:0;transform-origin:50% 80%;background:#0b2733c4;-webkit-mask:${mask(AURA)} center/contain no-repeat;mask:${mask(AURA)} center/contain no-repeat}
.sdAura u{position:absolute;inset:0;background:linear-gradient(var(--b),var(--a));clip-path:inset(100% 0 0 0);transition:clip-path .2s linear}
.sdFace.full .sdAura{filter:drop-shadow(0 0 1.5px var(--ink)) drop-shadow(0 0 calc(var(--s)*.7) var(--b))}.sdFace.full .sdAura>b{animation:sdLick .75s ease-in-out infinite alternate}.sdFace.full .sdAura u{background:linear-gradient(var(--c) 4%,var(--b) 34%,var(--a))}.sdFace.hop .sdAura{animation:sdFlare .6s}@keyframes sdFlare{35%{transform:scale(1.32,1.42);transform-origin:50% 80%}}
.sdFace img{position:absolute;left:18%;width:64%;top:37%;height:auto;aspect-ratio:1;border-radius:50%;object-fit:cover;background:#0a222d;box-shadow:0 0 0 2px #04121b}.sdFace.down img{filter:grayscale(.95) brightness(.5)}.sdFace.ow{animation:sdNo .3s}.sdFace.no{animation:sdNo .3s}
.sdBar{position:relative;height:calc(var(--s)*.62);border-radius:9em;background:#04121bd9;box-shadow:0 0 0 1.5px #04121b,0 0 0 2.5px #9fc9d244;overflow:hidden}.sdBar :is(i,s){position:absolute;inset:0;transform-origin:left;border-radius:inherit}.sdBar s{background:#fff2c9;transition:transform .5s .15s}.sdBar i{background:linear-gradient(#b8f5d2,#46c58c)}.sdBar.low i{background:linear-gradient(#ffcdb0,#ee7048)}.sdFace .sdBar{position:absolute;left:8%;right:8%;bottom:calc(var(--s)*-.75)}.sdFace.down .sdBar i{background:#8fa8b4}
.sdUlt{position:absolute;left:50%;top:calc(var(--s)*-2.3);transform:translateX(-50%) scale(.6);opacity:0;transition:opacity .2s,transform .2s;display:grid;place-items:center}.sdUlt .pad-ic{width:calc(var(--s)*3.1);height:calc(var(--s)*3.1)}.sdFace.full .sdUlt{opacity:1;transform:translateX(-50%)}
.sdMe{display:flex;align-items:center;gap:calc(var(--s)*.9);height:calc(var(--s)*2.3);margin-top:calc(var(--s)*1.5)}.sdMe .sdBar{width:calc(var(--s)*18.6);height:calc(var(--s)*.85)}.sdMe .sdBar i{background:linear-gradient(#ff9aa4,#d8405c)}.sdMe .sdBar.low i{background:linear-gradient(#ffc0b0,#ff4a3c)}
.sdPot{display:flex;align-items:center;gap:calc(var(--s)*.35);opacity:0;transition:opacity .2s}.sdPot.on{opacity:1}.sdPot .pad-ic{width:calc(var(--s)*2.2);height:calc(var(--s)*2.2)}.sdPot svg.bottle{width:calc(var(--s)*1.7);height:calc(var(--s)*2)}
#sdArc{position:fixed;inset:0;width:100%;height:100%;z-index:13;pointer-events:none;overflow:visible}#sdArc path{fill:none;stroke-linejoin:round;stroke-linecap:round}
.sdSay{left:50%;bottom:max(70px,15vh);transform:translateX(-50%);font:600 calc(var(--s)*2.2)/1.2 'Reem Kufi',Figtree,sans-serif;opacity:0;transition:opacity .18s;white-space:nowrap}.sdSay.on{opacity:1}
.sdGoal{left:50%;top:max(28px,6vh);transform:translateX(-50%);display:flex;align-items:center;gap:calc(var(--s)*.6);font:600 calc(var(--s)*1.9)/1.2 'Reem Kufi',Figtree,sans-serif;white-space:nowrap;padding:.3em 1.6em;background:radial-gradient(closest-side,#030b12cc,#030b1200)}.sdGoal[hidden]{display:none}.sdGoal .pad-ic{width:calc(var(--s)*2.8);height:calc(var(--s)*2.8)}.sdGoal.good{color:#a9f2cb}
body:has(:is(#sdOver[open],#sdTip[open],#pause.on,#settings.on,#tfControls[open])) :is(.sd:not(.sdKeep),#sdArc),html:is(.bossScene,.qTalking) :is(.sd,#sdArc),body:is(.inMenu,.led) :is(.sd,#sdArc),body:has(#inv.open) :is(.sd,#sdArc){display:none}
/* this letter sets its words very close */
:is(.sdSay,.sdGoal,#sdTip h2,#sdTip button,#sdOver h2,#sdOver button){word-spacing:.18em}
/* while the first two tips are read, what they talk about stays bright over the dark water */
body:has(#sdTip.moves[open]) .sdRight,body:has(#sdTip.faces[open]) .sdLeft{display:grid!important;opacity:1!important;transform:none!important;z-index:61}
:is(#sdTip,#sdOver){position:fixed;inset:0;margin:auto;width:min(92vw,calc(var(--k)*31));height:max-content;max-height:94vh;overflow:auto;border:0;padding:0;background:none;color:#eaf6f7;font:500 calc(var(--k)*1.18)/1.5 Figtree,Nunito,system-ui,sans-serif;--k:clamp(15px,min(1.14vw,2.05vh),34px);z-index:60;text-shadow:0 0 10px #020a10,0 0 20px #020a10;outline:0}
:is(#sdTip,#sdOver)[open]{animation:sdIn .25s}@keyframes sdIn{from{opacity:0}}
:is(#sdTip,#sdOver)::before{content:'';position:fixed;inset:0;z-index:-1;background:radial-gradient(60% 62% at 50% 50%,#030b12f2 0,#04121be0 45%,#04121b8c 100%)}
#sdTip .row{display:flex;align-items:center;gap:calc(var(--k)*1.7)}#sdTip .who{flex:none;display:grid;justify-items:center;gap:calc(var(--k)*.35);font:600 calc(var(--k)*1.15)/1 'Reem Kufi',Figtree,sans-serif;color:#b6d3da}#sdTip .who img{width:calc(var(--k)*7.4);height:calc(var(--k)*7.4);border-radius:50%;object-fit:cover;box-shadow:0 0 0 calc(var(--k)*.1) #8fc4cf,0 0 calc(var(--k)*2) #3fb4ff55}
:is(#sdTip,#sdOver) h2{margin:0 0 .3em;font:600 calc(var(--k)*2)/1.1 'Reem Kufi',Figtree,sans-serif;color:#f0d58c}#sdTip p{margin:0 0 .5em}#sdTip p .pad-ic{display:inline-block;width:1.75em;height:1.75em;vertical-align:-.5em;margin:0 .08em}#sdTip kbd{display:inline-grid;place-items:center;min-width:1.5em;height:1.4em;padding:0 .4em;border-radius:.42em;font:700 .92em/1 Figtree,sans-serif;color:#f3fbff;text-shadow:none;background:linear-gradient(#3f6a76 0,#12303c 16%,#0a222d 60%,#1b4d5a);box-shadow:inset 0 0 0 1.5px #cdeef3}
:is(#sdTip,#sdOver) .acts{display:flex;align-items:center;justify-content:center;gap:calc(var(--k)*1.6);margin-top:calc(var(--k)*1.3)}:is(#sdTip,#sdOver) button{display:inline-flex;align-items:center;gap:.5em;border:0;border-radius:99px;padding:.42em 1.5em;font:600 calc(var(--k)*1.25)/1.2 'Reem Kufi',Figtree,sans-serif;color:#04121b;background:linear-gradient(#e6fbfd,#9fdbe4);cursor:pointer;text-shadow:none}:is(#sdTip,#sdOver) button.alt{background:none;color:#a9cbd3;font-size:calc(var(--k)*1.05);padding:.42em .8em}:is(#sdTip,#sdOver) button:focus-visible{outline:3px solid #dffcff;outline-offset:4px}:is(#sdTip,#sdOver) button.alt:hover{color:#fff}:is(#sdTip,#sdOver) button .pad-ic{width:1.5em;height:1.5em}
#sdOver{text-align:center;width:min(92vw,calc(var(--k)*28))}#sdOver h2{font-size:calc(var(--k)*3)}#sdOver p{margin:.1em 0}#sdOver .acts{flex-direction:column;gap:calc(var(--k)*.6)}
@media (prefers-reduced-motion:reduce){.sd *,#sdTip,#sdOver{animation:none!important}}`;
export function createHud(D, { again, lesson }) {
  const { st, rings, game } = D, root = document.documentElement, style = el('style'); style.textContent = CSS; document.head.append(style); root.classList.add('soulDemo');
  const on = (e, c, v) => { v = !!v; if (e.classList.contains(c) !== v) e.classList.toggle(c, v); }, pulse = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }, bar = () => { const b = el('div', 'sdBar'), s = el('s'), i = el('i'); b.append(s, i); return { b, s, i, had: -1 }; }, fill = (b, v) => { if (Math.abs(v - b.had) < .002) return; b.had = v; b.i.style.transform = b.s.style.transform = `scaleX(${v.toFixed(3)})`; on(b.b, 'low', v < .35); };
  const flame = () => { const f = el('i', 'sdFl'), b = el('b'), u = el('u'); b.append(u); f.append(b); f.style.setProperty('--d', (-Math.random()).toFixed(2) + 's'); return { f, u, k: -1, full: false }; };

  // ---------- right: his flames and his three abilities ----------
  const right = el('div', 'sd sdRight gone'), flames = el('div', 'sdFlames'), row = el('div', 'sdMoves'), lit = [], moves = {}; right.append(flames, row);
  for (const id of ABILITIES) { const m = el('div', 'sdMove'), ball = el('div', 'sdBall'), cost = el('div', 'sdCost'), sign = el('div', 'sdSign'); ball.innerHTML = `<svg viewBox="0 0 64 60">${ART[id]}</svg>`; for (let i = 0; i < HERO[id].cost; i++) { const { f } = flame(); cost.append(f); } m.append(cost, ball, sign); row.append(m); moves[id] = { m, sign }; }
  // ---------- left: the two souls and his own health ----------
  const left = el('div', 'sd sdLeft gone'), faces = el('div', 'sdFaces'), mine = el('div', 'sdMe'), my = bar(), pot = el('div', 'sdPot'), potSign = el('span'), potN = el('span'), souls = {};
  for (const id in SOULS) { const S = SOULS[id], box = el('div', 'sdFace'), aura = el('div', 'sdAura'), b = el('b'), u = el('u'), img = el('img'), life = bar(), sign = el('div', 'sdUlt'); ['--a', '--b', '--c'].forEach((n, i) => box.style.setProperty(n, S.flame[i])); img.src = S.face; img.alt = S.name; b.append(u); aura.append(b); box.append(aura, img, life.b, sign); faces.append(box); souls[id] = { box, u, img, life, sign, shown: -1 }; }
  pot.innerHTML = '<svg class="bottle" viewBox="0 0 34 40"><path d="M12 3H22V13C29 16 32 22 32 27C32 34 26 38 17 38C8 38 2 34 2 27C2 22 5 16 12 13Z" fill="#04121b"/><path d="M14 5H20V14.500C27 17 30 22 30 27C30 33 25 36 17 36C9 36 4 33 4 27C4 22 7 17 14 14.500Z" fill="#e8eef6"/><path d="M6 25H28C29 32 24 34 17 34C10 34 5 32 6 25Z" fill="#e2475f"/></svg>'; pot.append(potN, potSign); mine.append(my.b, pot); left.append(faces, mine);
  const goal = el('div', 'sd sdGoal'), said = el('div', 'sd sdSay'); goal.hidden = true;
  const arc = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); arc.id = 'sdArc'; arc.style.display = 'none'; arc.innerHTML = `<path stroke="#0b1c4a" stroke-width="9" opacity=".6"/><path stroke="${SOULS.nell.flame[1]}" stroke-width="5"/><path stroke="${SOULS.wick.flame[1]}" stroke-width="4"/><path stroke="#fff" stroke-width="2"/>`; const paths = [...arc.children]; let drawnAt = -1;
  document.body.append(left, right, goal, said, arc);
  // lightning from Nell's picture to Wick's: a new jagged line a few times while it jumps
  function spark(t) {
    const show = t >= 0 && t < SPARK.seconds && !still(); if (!show) { if (arc.style.display !== 'none') arc.style.display = 'none'; drawnAt = -1; return; } arc.style.display = ''; arc.style.opacity = String(1 - (t / SPARK.seconds) ** 3); const n = Math.floor(t * SPARK.jumps); if (n === drawnAt) return; drawnAt = n;
    const [A, B] = Object.values(souls).map(s => s.img.getBoundingClientRect()), x0 = A.left + A.width * .86, x1 = B.left + B.width * .14, y0 = A.top + A.height * .45, line = (wild, many) => { let d = ''; for (let i = 0; i <= many; i++) { const k = i / many, e = Math.sin(k * 3.1416); d += `${i ? 'L' : 'M'}${(x0 + (x1 - x0) * k).toFixed(0)} ${(y0 + (Math.random() - .5) * wild * e).toFixed(0)}`; } return d; }, one = line(A.height * .7, 7); paths[0].setAttribute('d', one); paths[1].setAttribute('d', one); paths[2].setAttribute('d', line(A.height, 6)); paths[3].setAttribute('d', one);
  }
  // ---------- the two windows ----------
  const over = el('dialog'); over.id = 'sdOver'; const head = el('h2'), say = el('div'), go = el('button'), more = el('button', 'alt', L.again), acts = el('div', 'acts'); go.type = more.type = 'button'; acts.append(go, more); over.append(head, say, acts); go.addEventListener('click', () => again()); more.addEventListener('click', () => lesson());
  const tip = el('dialog'), T = SOULS[L.who]; tip.id = 'sdTip'; tip.innerHTML = `<div class="row"><div class="who"><img src="${T.face}" alt=""><span>${T.name}</span></div><div><h2></h2><div class="say"></div></div></div><div class="acts"></div>`; const ok = el('button'), skip = el('button', 'alt', L.skip); ok.type = skip.type = 'button'; tip.querySelector('.acts').append(ok, skip); let opened = 0;
  const ready = () => D.real0() - opened > L.hush * 1000; ok.addEventListener('click', () => { if (ready()) D.lesson.read(); }); skip.addEventListener('click', () => { if (ready()) D.lesson.read(true); }); tip.addEventListener('cancel', e => { e.preventDefault(); if (ready()) D.lesson.read(); }); D.real0 = () => performance.now(); document.body.append(over, tip);
  addEventListener('keydown', e => { if (!tip.open || !['Enter', 'Space', 'Escape'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && ready()) D.lesson.read(document.activeElement === skip && e.code !== 'Escape'); }, true);

  // ---------- the signs ----------
  let key = '', at = null, goalKey = '', full = false, calm = 0, told = 0;
  const sign = what => { if (padKeys()) { const b = real(of(PAD, what)); return b ? padIcon(b) : ''; } const k = of(KEYS, what); return k ? `<kbd>${keyWord(k)}</kbd>` : ''; };
  const words = t => t.replace(/\{(\w+)\}/g, (_, w) => sign(w));
  function paintTip() { if (at === null) return; const S = L.steps[at]; tip.className = S.needs === 'ultimate' || S.done === 'order' ? 'faces' : 'moves'; tip.querySelector('h2').textContent = S.title; tip.querySelector('.say').innerHTML = S.text.map(t => `<p>${words(t)}</p>`).join(''); }
  function signs() {
    const pad = !!padKeys(), now = pad + brand() + JSON.stringify(PAD) + JSON.stringify(KEYS); if (now === key) return; key = now; goalKey = ''; for (const id in moves) moves[id].sign.innerHTML = sign(id); souls.nell.sign.innerHTML = sign('nellUlt'); souls.wick.sign.innerHTML = sign('wickUlt'); potSign.innerHTML = sign('potion');
    ok.innerHTML = (pad ? padIcon('south') : '<kbd>Enter</kbd>') + `<span>${L.go}</span>`; go.innerHTML = (pad ? padIcon('south') : '<kbd>Enter</kbd>') + `<span>${W.button}</span>`; paintTip();
  }
  return {
    step() {
      signs(); const M = D.hero.marks, armed = D.hero.hanging > 0, alive = !st.dead && !D.over, giant = D.powers.giant, both = rings.both, hurt = st.hp / st.maxHp;
      // only while there is a fight. "Always on" in Settings keeps it there
      const fight = D.enemies.some(e => !e.dead && !e.dying) || D.gift.on; calm = fight ? 0 : calm + D.real; const show = !!chosen.fade || calm < SCREEN.rest; on(right, 'gone', !show); on(left, 'gone', !show && hurt >= SCREEN.hurt);
      while (lit.length > M.most) lit.pop().f.remove(); while (lit.length < M.most) { const f = flame(); lit.push(f); flames.append(f.f); }
      lit.forEach((q, i) => { const k = Math.min(1, Math.max(0, M.v - i)), whole = k > .999; if (Math.abs(k - q.k) > .004) { q.k = k; q.u.style.clipPath = `inset(${((1 - k) * 100).toFixed(1)}% 0 0 0)`; } if (whole && !q.full && !q.f.classList.contains('born')) pulse(q.f, 'pop'); q.full = whole; on(q.f, 'full', whole); });
      for (const id in moves) { const can = alive && (M.whole >= HERO[id].cost || id === 'hang' && armed); on(moves[id].m, 'cant', !can); } on(moves.hang.m, 'armed', armed);
      for (const id in souls) {
        const s = souls[id], v = rings.v[id], whole = rings.full(id), S = D.souls.by[id], life = S.down > 0 ? 1 - S.down / PLACE.down : S.life; if (Math.abs(v - s.shown) > .002) { if (whole && s.shown < 1 && s.shown >= 0) { pulse(s.box, 'hop'); game.sfx('comboReady', { volume: .7 }); } s.shown = v; s.u.style.clipPath = `inset(${(whole ? 0 : 96 - 92 * v).toFixed(1)}% 0 0 0)`; }
        on(s.box, 'full', whole); on(s.box, 'down', S.down > 0); if (life < s.life.had - .02 && !(S.down > 0)) pulse(s.box, 'ow'); fill(s.life, life);
      }
      fill(my, Math.max(0, hurt)); on(pot, 'on', alive && st.pots > 0 && hurt < SCREEN.hurt); const n = '×' + st.pots; if (potN.textContent !== n) potN.textContent = n;
      const go2 = both && alive && !giant; spark(go2 && show ? D.sign.beat : -1); if (both && !full) game.sfx('ultGather', { volume: .35 }); full = both; if (told > 0 && (told -= D.real) <= 0) on(said, 'on', false);
    },
    // the tip he reads while the game stands still: the number of the step, or null = away
    tip(i) { at = i; if (i === null) { if (tip.open) tip.close(); return; } signs(); paintTip(); opened = D.real0(); if (!tip.open) tip.show(); ok.focus({ preventScroll: true }); }, get tipOpen() { return tip.open; },
    // the few words that stay while he tries it: null, { i, good } or { end }
    goal(q) { const k = q ? JSON.stringify(q) : ''; if (k === goalKey && (q || goal.hidden)) return; goalKey = k; goal.hidden = !q; if (!q) return; on(goal, 'good', q.good || q.end); goal.innerHTML = q.end ? `<span>${L.end}</span>` : words(L.steps[q.i].goal).replace(/([^>]+)$/, '<span>$1</span>'); },
    grew() { const f = flame(); f.f.classList.add('born'); lit.push(f); flames.append(f.f); },
    empty(id) { pulse(flames, 'no'); if (moves[id]) pulse(moves[id].m, 'no'); game.sfx('cardTick', { volume: .5, pitch: .6 }); },
    told(k) { said.textContent = `“${SPOKEN[k]}”`; told = SPOKEN.seconds; on(said, 'on', true); },
    // one of the souls says something: her name in her own color
    says(id, words) { said.innerHTML = `<b style="color:${SOULS[id].flame[1]};font-weight:600">${SOULS[id].name}:</b> “${words}”`; told = SPOKEN.seconds; on(said, 'on', true); },
    no(...ids) { for (const id of ids) pulse(souls[id].box, 'no'); },
    board(won, facts) { head.textContent = won ? W.won : W.lost; say.replaceChildren(...facts.map(([a, b]) => el('p', '', `${a}: ${b}`))); if (!over.open) over.show(); go.focus({ preventScroll: true }); },
    close() { if (over.open) over.close(); }, get open() { return over.open; }, get other() { return document.activeElement === more; },          // he stands on the other button of the board
  };
}
