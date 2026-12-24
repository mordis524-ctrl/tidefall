// CO-OP LOBBY, DEMO (?demo&coop): which hero comes along. Your own heroes of the demo, or a new one: name, class, color.
//   hero()        the hero that is picked right now ({ id, name, ... })     ready(say)  true, or says what is missing
//   keep()        the game starts: a new hero is saved now, not before      back()      where the Back button goes
//   returning     this page was in this very game a moment ago (a refresh): straight back in
// Test options: &hero=<id>   &cls=mage&name=Finn (a new one)
import { listHeroes, newHero, saveHero, MAX_HEROES } from '../save.js';
import { CLASSES } from '../data/classes.js';
import { lineOf, formOf } from '../data/classLines.js';
import { DYES, STARTING_DYES } from '../data/dyes.js';
import { CLASS_WORDS } from '../data/demo/classes.js';
import { icon } from '../ui/icons.js';
import { coop } from './state.js';
import { NEW } from '../data/newLooks.js';

const PICTURE = { warrior: 'sword', rogue: 'daggers', ranger: 'bow', mage: 'staff', summoner: 'orb' };
const BACK = 'tf_coop_demo';   // sessionStorage { code, hero }: this tab's game, for a refresh
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };

export function heroPick(box, params, code) {
  const $ = s => box.querySelector(s), mine = listHeroes(), full = mine.length >= MAX_HEROES;
  let was = null; try { was = JSON.parse(sessionStorage.getItem(BACK)); } catch (e) { /* nothing kept */ }
  const again = code && was?.code === code && mine.find(h => h.id === was.hero), forced = params.get('cls');
  let own = again || (forced ? null : mine.find(h => h.id === params.get('hero')) || mine[0] || null);
  let cls = CLASSES[forced] ? forced : 'warrior', dye = code ? STARTING_DYES[1] ?? null : null, made = null;

  box.classList.add('demo'); $('h2').textContent = 'Play with a friend';
  $('.coSub').textContent = 'The Drowned Keep, for the two of you. Bring one of your heroes, or make a new one.';
  $('#coBack').textContent = params.get('from') === 'town' ? 'Back to Applebell' : 'Back';
  const who = el('div', 'coHeroes'), fresh = el('div', 'coFresh'), label = $('label[for=coName]'), input = $('#coName');
  label.textContent = 'Your hero'; label.removeAttribute('for'); label.after(who, fresh);
  input.placeholder = 'Name your hero'; input.setAttribute('aria-label', 'Name your hero'); input.maxLength = 14; input.value = params.get('name') || '';
  const classes = el('div', 'coClasses'), says = el('p', 'coSays'), dyes = el('div', 'coDyes'); fresh.append(classes, says, input, dyes);
  const rule = el('p', 'coRule', 'Different levels? The lower one fights with the higher one’s strength. XP, gold and loot are everybody’s own, and they are kept.');
  if (NEW.coopTown) $('.coSub').textContent = 'You meet in Applebell Green, and go into the Drowned Keep together. Bring one of your heroes, or make a new one.';
  const vale = el('p', 'coRule', 'Bellwake Vale only fits one of you for now. The Keep set the table for thirty.');
  $('.coSay').after(rule, vale);

  const card = (pic, name, line, on, go) => { const b = el('button', 'coHero' + (on ? ' on' : '')), i = el('i'); i.innerHTML = icon(pic); b.setAttribute('aria-pressed', !!on); b.append(i, el('b', '', name), el('span', '', line)); b.onclick = go; return b; };
  function draw() {
    who.replaceChildren(...mine.map(h => card(PICTURE[h.cls] || 'sword', h.name, `${formOf(h).title}, level ${h.lvl}`, own === h, () => { own = h; draw(); })));
    if (!full && mine.length) who.append(card('star', 'New hero', 'Name and class', !own, () => { own = null; draw(); input.focus(); }));
    who.hidden = !mine.length; fresh.hidden = !!own;
    classes.replaceChildren(...Object.entries(CLASSES).map(([id, c]) => { const b = el('button', 'coClass' + (id === cls ? ' on' : '')), i = el('i'); i.innerHTML = icon(PICTURE[id]); b.append(i, el('b', '', c.name)); b.setAttribute('aria-pressed', id === cls); b.onclick = () => { cls = id; draw(); }; return b; }));
    says.textContent = CLASS_WORDS[cls][1];
    dyes.replaceChildren(...STARTING_DYES.map(id => { const b = el('button', id === dye ? 'on' : ''); if (id) b.style.background = DYES[id].hex; else b.innerHTML = icon('none'); b.setAttribute('aria-label', id ? 'Color: ' + DYES[id].name : 'The outfit’s own colors'); b.title = id ? DYES[id].name : 'Outfit colors'; b.setAttribute('aria-pressed', id === dye); b.onclick = () => { dye = id; draw(); }; return b; }));
  }
  draw();
  function hero() {
    if (own) return own;
    const name = input.value.trim().slice(0, 14);
    if (!made || made.cls !== cls) made = newHero({ name, cls, body: lineOf(cls).gender });
    made.name = name; made.cosmetics.wardrobe.dye = { main: dye, trim: null, metal: null }; return made;
  }
  return {
    hero, own: () => !!own, returning: !!again && !params.has('auto'),
    ready(say) { if (!own && !input.value.trim()) { say('Your hero needs a name.', true); input.focus(); return false; } coop.heroId = hero().id; return true; },
    keep() { const h = hero(); saveHero(h); coop.heroId = h.id; coop.name = h.name; try { if (coop.guest) sessionStorage.setItem(BACK, JSON.stringify({ code: coop.code, hero: h.id })); } catch (e) { /* storage blocked */ } },
    lock(on) { for (const b of box.querySelectorAll('.coHeroes button, .coFresh button')) b.disabled = on; },
    back() { const h = params.get('from') === 'town' && mine.find(x => x.id === params.get('hero')); return location.pathname + (h ? '?demo&zone=applebellGreen&travel=' + encodeURIComponent(h.id) : '?demo'); },
  };
}
