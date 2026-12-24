// DIFFICULTY (switch `storyMode`): the Story / Normal / Hard buttons, one row for every place that asks: the travel screen
// (js/travel.js), the pause menu and the co-op lobby. The numbers are TIERS in js/data/scaling.js, the rules are js/scaling.js.
//   drawTiers(row, { hero, now, pick(id), locked, note })
//     now    the difficulty that counts here          pick   a button was pressed (missing = nobody can change it here)
//     only   a zone id: show the ones open there      locked a sentence instead of the buttons' own line ("You can change it in town.")
import { TIERS } from '../data/scaling.js';
import { TIER_IDS, anyTierUnlocked, tierUnlocked } from '../scaling.js';

const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; };
const pay = t => t.xp < 1 ? ` You get ${Math.round(t.xp * 100)}% of the XP and gold.` : t.xp > 1 ? ` You get ${Math.round((t.xp - 1) * 100)}% more XP and gold.` : '';
export const tierLine = id => (TIERS[id]?.blurb || '') + (TIERS[id] ? pay(TIERS[id]) : '');
export const tierOpen = (hero, id, zone) => TIERS[id].unlock === 'always' || (zone ? tierUnlocked(hero, id, zone) : anyTierUnlocked(hero, id));

export function drawTiers(row, { hero, now, pick, only, locked }) {
  row.classList.add('tierRow'); row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Difficulty');
  const had = row.contains(document.activeElement) && document.activeElement.dataset.tier;
  const kids = [el('span', 'tierName', 'Difficulty')];
  for (const id of TIER_IDS) {
    const open = tierOpen(hero, id, only); if (only && !open) continue; if (!pick && id !== now) continue;
    const b = el('button', id === now ? 'on' : '', TIERS[id].name); b.dataset.tier = id; b.disabled = !open || !pick; b.setAttribute('aria-pressed', id === now);
    b.title = open ? tierLine(id) : 'Beat a zone’s boss to unlock ' + TIERS[id].name + ' there';
    if (pick) b.onclick = () => { if (id !== now) pick(id); };
    kids.push(b);
  }
  kids.push(el('small', 'tierLine', [now === 'normal' ? '' : tierLine(now), locked || ''].filter(Boolean).join(' ')));
  row.replaceChildren(...kids); if (had) row.querySelector(`[data-tier="${had}"]`)?.focus({ preventScroll: true });
}
