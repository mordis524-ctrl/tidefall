// CO-OP SCREEN PARTS: the friend's name and health in the corner, loot and system messages, "you're down", the
// connection card and the end card. Only draws what js/game/coopGame.js tells it.
import { RAR } from '../data/items.js';

export function createPanel({ sfx }) {
  const el = document.createElement('div'); el.id = 'coop';
  el.innerHTML = `<div class="coFriend" hidden><div class="coWho"><b></b><span></span></div><div class="bar"><i></i><em></em></div><small></small></div>
    <div class="coFeed" aria-live="polite"></div>
    <div class="coDown" hidden><h3></h3><p></p><div class="bar"><i></i></div></div>
    <div class="coCard screen" hidden><div class="panel"><h2></h2><p></p><div class="row"><button type="button" data-a></button><button type="button" class="alt" data-b></button></div></div></div>`;
  document.body.append(el);
  const $ = s => el.querySelector(s), who = $('.coFriend'), feed = $('.coFeed'), down = $('.coDown'), card = $('.coCard');
  const set = (n, v) => { if (n.textContent !== v) n.textContent = v; };
  let cardId = null;
  return {
    friend(f, ping, tier = '') {   // tier: STORY, the difficulty both play on
      who.hidden = !f; if (!f) return;
      set(who.querySelector('b'), f.name); set(who.querySelector('span'), 'Lv ' + (f.lvl || 1));
      const k = Math.max(0, Math.min(1, f.hp / (f.max || 1))); who.querySelector('i').style.width = k * 100 + '%';
      set(who.querySelector('em'), f.dead ? 'Down' : Math.ceil(f.hp) + ' / ' + Math.round(f.max)); who.classList.toggle('down', !!f.dead);
      set(who.querySelector('small'), [tier && tier + ' difficulty', ping == null ? '' : 'Connection: ' + Math.round(ping) + ' ms'].filter(Boolean).join(', '));
    },
    // parts = [text, { text, rar }, ...]: a rarity colors its piece
    say(...parts) {
      const p = document.createElement('p');
      for (const x of parts) { const s = document.createElement('span'); s.textContent = x.text ?? x; if (x.rar) s.style.color = RAR[x.rar]?.c || '#fff'; if (x.rar) s.className = 'it'; p.append(s); }
      feed.append(p); while (feed.children.length > 5) feed.firstChild.remove();
      setTimeout(() => p.classList.add('old'), 9000); setTimeout(() => p.remove(), 10000);
    },
    down(title, line, k = 0) { down.hidden = !title; if (!title) return; set(down.querySelector('h3'), title); set(down.querySelector('p'), line); down.querySelector('.bar').hidden = !k; down.querySelector('i').style.width = k * 100 + '%'; },
    // One card at a time. a / b = { label, go }
    card(id, title, text, a, b) {
      if (cardId === id && id) { set(card.querySelector('p'), text); return; }
      cardId = id; card.hidden = !id; card.classList.toggle('on', !!id); card.classList.toggle('small', id === 'end'); if (!id) return;
      set(card.querySelector('h2'), title); set(card.querySelector('p'), text);
      for (const [sel, x] of [['[data-a]', a], ['[data-b]', b]]) { const n = card.querySelector(sel); n.hidden = !x; if (x) { n.textContent = x.label; n.onclick = () => { sfx('ribbon'); x.go(); }; } }
    },
    get cardId() { return cardId; },
  };
}
