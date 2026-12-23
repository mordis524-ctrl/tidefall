// THE SHOPS IN TOWN: wires the blacksmith and the Gambler to the running game (rules, screens and people: js/smith/). Switch: shops.
import { $, glowTex, rng, scene } from '../core.js';
import { sfx } from '../audio.js';
import { NEW } from '../data/newLooks.js';
import { FOLK } from '../data/smith.js';
import { CLASSES } from '../data/classes.js';
import { openShop } from '../menus.js';
import { circles, groundY } from '../world.js';
import { createTownFolk } from '../smith/townFolk.js';
import { renderGambler, renderSmith } from '../smith/shopUi.js';
import { deedDone, hasNews, sawNews } from '../smith/smithRules.js';
import { stoneTipHtml } from '../stones/stoneUi.js';
import { speak } from '../talk/mumble.js';
import { G, IS_TOWN, PARAMS, hideTip, player, renderInv, recalc, saveNow, showTip, st, toast } from './index.js';

// The screens change the hero's own lists, the same ones the game plays with.
const hero = () => { const h = G.hero; if (!h) return null; h.inv = st.inv; h.eq = st.eq; h.gold = st.gold; h.lvl = st.lvl; return h; };
export const folk = NEW.shops && IS_TOWN ? createTownFolk({ scene, player, groundY, circles, glowTex, news: id => G.hero && hasNews(hero(), id) ? 'shop' : '', open: id => openShop(id) }) : null;
let last = -1;
// what just happened takes the place of the shopkeeper's line for a while: never over a name, a card or a button
function note(id, text) {
  const line = $(id + 'Line'), p = document.createElement('b'); talk?.stop(); p.className = 'shopNote'; p.textContent = text; line.replaceChildren(p);
}
let talk = null;
export function showShop(id) {
  const h = hero(), box = $(id + 'Body'), who = FOLK.find(f => f.id === id), ctx = {
    hero, kinds: CLASSES[h.cls]?.weapons, rng, sfx, toast: t => note(id, t),
    changed() { st.inv = h.inv; st.eq = h.eq; st.gold = h.gold; $('gold').textContent = st.gold + ' gold'; recalc(); renderInv(); saveNow(); },
    // a won weapon goes to the Bag, or waits with the treasure when the Bag is full
    taken(r) { if (r.what === 'weapon' && st.inv.length < 20) { const i = h.overflow.indexOf(r.card); if (i >= 0) h.overflow.splice(i, 1); st.inv.push(r.card); } },
    tip: { weapon: (it, e) => showTip(it, e, false), stone: (key, e) => { const t = $('tip'); t.innerHTML = stoneTipHtml(key); t.style.display = 'block'; t.style.left = Math.min(innerWidth - 330, e.clientX + 16) + 'px'; t.style.top = Math.min(innerHeight - 240, e.clientY + 12) + 'px'; }, hide: hideTip },
  };
  // one line, never the same twice in a row
  const line = $(id + 'Line'); last = (last + 1 + Math.floor(Math.random() * (who.hello.length - 1))) % who.hello.length; const words = who.hello[last], said = document.createElement('span'), rest = document.createElement('span');
  // the whole line can be read from the start; it lights up as it is spoken
  rest.className = 'unsaid'; rest.textContent = words; line.replaceChildren(said, rest);
  talk = speak(words, id, { onLetters: n => { said.textContent = words.slice(0, n); rest.textContent = words.slice(n); } });
  (id === 'smith' ? renderSmith : renderGambler)(box, ctx); sawNews(h, id);
}
// THE SLEEPING ORANGE: what this run looked like when the boss fell (js/data/smith.js DEEDS)
export function checkDeed(boss) {
  const w = st.eq.weapon; if (!w?.power || !G.hero) return;
  if (deedDone(w, { boss, died: !!G.run.died, drinks: G.run.drinks || 0, dodged: G.run.dodged || 0, sinceUltimate: G.t - (G.run.ultimateAt ?? -99), pet: G.hero.pets?.active })) setTimeout(() => { toast(w.name + ' got what it wanted. Something stirs inside it.'); sfx('smithWake'); }, 3200);
}
if (PARAMS.has('shops') && IS_TOWN) globalThis.tfShops = { hero, showShop };
