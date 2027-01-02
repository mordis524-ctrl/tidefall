// INVENTORY HUB (Dec 20, owner: "everything accessible from one inventory hub"). I (or the Bag button) opens the
// Character screen with a row of tabs along the top: Bag, Skills, Souls, Pets, Minions, Looks. The hero window stays
// on the left for every tab; the right side shows that tab's page.
//
// The pages are the game's existing screens (#skills, #souls, #pets, #wardrobe) plus the Minions page: while a tab is
// open its screen element is moved into #inv (so its own CSS, ids and renderers keep working) and moved back to where
// it was when another tab opens or the hub closes. Their Back buttons are hidden in the hub (css/hub.css).
//
//   const hub = createHub({ inv, pages: { skills: { screen: 'skills', open() {...} }, ... }, onTab(id) {...} });
//   hub.select('skills')   hub.tab   hub.reset()   (reset = back to the Bag tab, the moved screen put back)
//
// Later: the skill tree replaces the Skills page (docs/design: skill tree design doc).
import { GLASS } from './hud/glassTide.js';
import { TAB_ICONS } from './hud/glassBag.js';
import { NEW } from './data/newLooks.js';
import { icon } from './ui/icons.js';
import { STILL } from './ui/stillSigns.js';   // STILL WATER: no Pets page for now (the owner, Dec 28)

const TABS = [
  { id: 'bag', name: 'Bag', key: 'i' },
  { id: 'skills', name: 'Skills', key: 'k' },
  { id: 'souls', name: 'Souls', key: 'o' },
  { id: 'pets', name: 'Pets', key: 'p' },
  { id: 'minions', name: 'Minions' },
  { id: 'looks', name: 'Looks' },
];
export const HUB_TABS = NEW.keepDemo ? TABS.slice(0, 1) : TABS;   // KEEPDEMO: only the Bag

export function createHub({ inv, pages, onTab }) {
  const nav = document.createElement('nav');
  nav.id = 'hubTabs'; nav.className = 'hubTabs'; nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', 'Hub');
  for (const t of HUB_TABS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.hub = t.id; b.setAttribute('role', 'tab');
    b.innerHTML = (GLASS ? `<i class="gtTab">${icon(TAB_ICONS[t.id])}</i>` : '') + `<span>${t.name}</span>` + (t.key ? `<kbd>${t.key.toUpperCase()}</kbd>` : '');
    b.addEventListener('click', () => select(t.id));
    nav.append(b);
  }
  inv.prepend(nav);

  let tab = 'bag', hosted = null, home = null;
  function release() {
    if (!hosted) return;
    hosted.classList.remove('on', 'hubPage');
    home.parent.insertBefore(hosted, home.next);
    hosted = null; home = null;
  }
  function mark() { for (const b of nav.children) b.setAttribute('aria-selected', b.dataset.hub === tab); }
  function select(id) {
    if (!HUB_TABS.some(t => t.id === id) || STILL && id === 'pets') id = 'bag';
    release();
    tab = id;
    inv.classList.toggle('hubOther', id !== 'bag');
    inv.dataset.hub = id;
    mark();
    if (id !== 'bag') {
      const p = pages[id], el = document.getElementById(p.screen);
      home = { parent: el.parentNode, next: el.nextSibling };
      el.classList.add('hubPage', 'on');
      inv.append(el);
      hosted = el;
      el.querySelector('.panel')?.scrollTo?.(0, 0);
      p.open();
    }
    onTab?.(id);
  }
  // A glowing dot on a tab (e.g. Souls: a soul is waiting for the altar). css/hub.css .hubTabs button.alert
  function alert(id, on) {
    const b = nav.querySelector(`[data-hub="${id}"]`); if (!b) return;
    const dot = b.querySelector('.hubDot');
    if (on && !dot) { const i = document.createElement('i'); i.className = 'hubDot'; i.setAttribute('aria-hidden', 'true'); b.append(i); }
    if (!on && dot) dot.remove();
  }
  function show(id, on) { const b = nav.querySelector(`[data-hub="${id}"]`); if (b) b.hidden = !on; }
  function reset() { release(); tab = 'bag'; inv.classList.remove('hubOther'); inv.dataset.hub = 'bag'; mark(); }
  if (STILL) show('pets', false);
  mark();
  return { select, reset, alert, show, get tab() { return tab; } };
}
